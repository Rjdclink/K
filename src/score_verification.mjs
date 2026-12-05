import {playerValueQualifies,externalScoresQualify} from './external_values.mjs';
import {espnScoreboardUrls,espnSoccerLeagueFeed} from './espn_scoreboards.mjs';
import { alternateCheck } from './alternate_scores.mjs';
import { teamAbbreviationVariants } from './team_identity.mjs';
import { relaxedTeamCompatibility } from './fixture_aliases.mjs';
import {loadOfficialScores,officialFallbackSport} from './official_score_fallback.mjs';
import {scoreFeedAgeMs} from './score_feed_freshness.mjs';
// ESPN and FOX publish the scoreboards used by their sites. These endpoints
// are not contractual data APIs; a changed schema or unavailable fixture must
// fail closed, never silently turn into permission to buy an over.
import { periodValue, playerOverSpec, basketballCloseoutEntry, basketballCloseoutMinimum } from './strategy.mjs';
const FOX_KEY='jE7yBJVRNAwdDesMgTzTXUUSx1It41Fq'; // Public key in foxsports.com scoreboard URLs.
const clean=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]/g,'');
const score=v=>v===null||v===undefined||v===''?NaN:Number(v);
const dateKey=ms=>new Date(ms).toISOString().slice(0,10).replaceAll('-','');
const dateCandidates=ms=>{
  const hour=new Date(ms).getUTCHours();
  const days=[ms];
  if(hour<6)days.push(ms-86400000);
  if(hour>=21)days.push(ms+86400000);
  return days.map(dateKey);
};

function lacrosseFeed(game,milestone){
  const aliases={pll:'pll',premierlacrosseleague:'pll',nll:'nll',nationallacrosseleague:'nll',
    ncaam:'mens-college-lacrosse',ncaamlax:'mens-college-lacrosse',ncaamenslacrosse:'mens-college-lacrosse',ncaamenscollegelacrosse:'mens-college-lacrosse',menscollegelacrosse:'mens-college-lacrosse',mensncaalacrosse:'mens-college-lacrosse'};
  const labels=[game.competition,game.sport,milestone?.details?.league,milestone?.details?.competition].map(clean);
  if(labels.some(s=>/women|female|^wll$/.test(s)))return null;
  const matches=new Set(labels.map(s=>aliases[s]).filter(Boolean));
  const series={KXPLLGAME:'pll',KXNLLGAME:'nll',KXNCAAMLAXGAME:'mens-college-lacrosse'};
  for(const ticker of [game.mainEvent,...(milestone?.primary_event_tickers||[])]){
    const league=series[String(ticker||'').split('-')[0]];if(league)matches.add(league);
  }
  // One matching league is sufficient. Never borrow a different league's
  // scoreboard when metadata is absent or contradictory.
  return matches.size===1?`lacrosse/${[...matches][0]}`:null;
}
function feeds(game,milestone){
  if(/lacrosse/.test(game.type))return {espn:lacrosseFeed(game,milestone),fox:null};
  if(/soccer/.test(game.type))return {espn:'soccer/all',fox:'soccer'};
  if(/^tennis_/.test(game.type))return /^(?:ATP|WTA)$/i.test(game.tour)?{espn:`tennis/${game.tour.toLowerCase()}`,fox:null}:{espn:null,fox:null};
  const league=game.sport;
  const supported={NBA:['basketball/nba','nba'],WNBA:['basketball/wnba','wnba'],NCAAB:['basketball/mens-college-basketball','cbk'],NCAAW:['basketball/womens-college-basketball',null],NFL:['football/nfl','nfl'],CFB:['football/college-football','cfb'],NHL:['hockey/nhl','nhl'],
    'College Hockey':['hockey/mens-college-hockey',null],MLB:['baseball/mlb','mlb']};
  // Explicit ESPN league feeds; team aliases still use the unchanged identity checks.
  const international={'Australia NBL':'nbl',NBL:'nbl','FIBA World Cup':'fiba',FIBA:'fiba',
    "Olympics Men's Basketball":'mens-olympics-basketball',"Olympics Women's Basketball":'womens-olympics-basketball'};
  const [espn,fox]=supported[league]||(/basketball/.test(game.type)&&international[league]?[`basketball/${international[league]}`,null]:[]);
  return {espn,fox};
}
// Share the established league-specific external source list with the
// held-winner protective exit path. This returns addresses only, not proof.
export const externalScoreFeeds=(game,milestone)=>feeds(game,milestone);

// Resolve missing display names only when an exact selected team in the
// live Kalshi winner contract maps to a distinct Kalshi home/away team ID,
// and that selected name occurs exactly once in the named fixture title.
// No identity can be inferred from a versus title alone or a total contract.
export function contractBoundFixtureIdentity(game,milestone,market){
  if(!game||!milestone||!market||game.homeName||game.awayName||
    !/hockey|soccer/.test(String(game.type||'')))return game;
  const sport=/hockey/.test(game.type)?'hockey':'soccer';
  const selected=market.custom_strike?.[sport+'_team'];
  const home=game.homeTeamId,away=game.awayTeamId;
  if(typeof selected!=='string'||!selected||typeof home!=='string'||!home||
    typeof away!=='string'||!away||home===away)return game;
  const chosen=selected===home?'home':selected===away?'away':null;
  if(!chosen)return game;
  const label=String(market.yes_sub_title||'').trim();
  const named=String(milestone.title||'').trim().split(/\s+(?:vs\.?|at)\s+/i)
    .map(name=>name.trim());
  if(named.length!==2||named.some(name=>!name)||clean(label).length<3)return game;
  const matches=named.map(name=>clean(name)===clean(label));
  if(matches.filter(Boolean).length!==1)return game;
  const other=named[matches[0]?1:0];
  return {...game,homeName:chosen==='home'?label:other,
    awayName:chosen==='away'?label:other};
}
function expectedNames(game,milestone){
  const title=String(milestone.title||'');
  const at=title.split(/\s+at\s+/i),versus=title.split(/\s+vs\.?\s+/i);
  const fallback=at.length===2?{away:at[0],home:at[1]}:versus.length===2?{home:versus[0],away:versus[1]}:{};
  // The live feed sometimes omits names; use the milestone title only when
  // its home/away order is explicit.
  return {home:game.homeName||fallback.home||'',away:game.awayName||fallback.away||''};
}
function sameTeam(expected,aliases,sport,league=''){
  const key=clean(expected);
  const variants=teamAbbreviationVariants(expected,sport).map(clean);
  // Kalshi NHL milestones often use only a city, while ESPN/FOX append the
  // franchise. Map explicitly to avoid matching two clubs from one city.
  const hockey={Anaheim:'Anaheim Ducks',Boston:'Boston Bruins',Buffalo:'Buffalo Sabres',Calgary:'Calgary Flames',
    Carolina:'Carolina Hurricanes',Chicago:'Chicago Blackhawks',Colorado:'Colorado Avalanche',
    Columbus:'Columbus Blue Jackets',Dallas:'Dallas Stars',Detroit:'Detroit Red Wings',Edmonton:'Edmonton Oilers',
    Florida:'Florida Panthers','Los Angeles':'Los Angeles Kings',Minnesota:'Minnesota Wild',
    Montreal:'Montreal Canadiens',Nashville:'Nashville Predators','New Jersey':'New Jersey Devils',
    'New York I':'New York Islanders','New York R':'New York Rangers',Ottawa:'Ottawa Senators',
    Philadelphia:'Philadelphia Flyers',Pittsburgh:'Pittsburgh Penguins','San Jose':'San Jose Sharks',
    Seattle:'Seattle Kraken','St. Louis':'St Louis Blues','Tampa Bay':'Tampa Bay Lightning',
    Toronto:'Toronto Maple Leafs',Utah:'Utah Mammoth',Vancouver:'Vancouver Canucks',
    Vegas:'Vegas Golden Knights',Washington:'Washington Capitals',Winnipeg:'Winnipeg Jets'};
  const leagueAliases={
    'ligue 2':{'Sochaux-Montbeliard':'Sochaux'},
    'bolivia premier division':{'GV Club Deportivo San Jose de Oruro':'GV San José'},
    'apf division de honor':{'CS 2 de Mayo':'2 de Mayo','San Lorenzo':'Sportivo San Lorenzo'},
    'uruguay primera division':{'Las Piedras':'Juventud','Defensor':'Defensor Sporting'}
  };
  const soccer={'Atletico Mineiro':'Atletico MG','Al Ahli Saudi':'Al Ahli','GA Eagles':'Go Ahead Eagles',
    ...(leagueAliases[String(league).toLowerCase()]||{})};
  const franchise=sport==='NHL'&&hockey[expected]?clean(hockey[expected]):soccer[expected]?clean(soccer[expected]):null;
  // ESPN shortens Chilean club names such as "Deportes La Serena" to
  // "La Serena". Remove only the generic, standalone soccer club prefix;
  // both teams and the exact scheduled kickoff must still match separately.
  const clubName=name=>clean(String(name||'')
    .replace(sport==='Soccer'?/^Deportes\s+/i:/^(?!)$/,'')
    .replace(/^(?:AC|FC|CF|SC|AFC)\s+/i,'')
    .replace(/\s+(?:AC|FC|CF|SC|AFC)$/i,''));
  const stripped=clubName(expected);
  const shortCode=variants.length>1&&/^[A-Za-z]{2}$/.test(String(expected||''));
  return (key.length>=3||shortCode) && aliases.some(name=>variants.includes(clean(name))||franchise&&clean(name)===franchise||
    stripped.length>=5&&clubName(name)===stripped);
}
function teamAliases(t,fox=false,includeLocation=false){
  if(fox)return [t?.imageAltText,t?.longName,t?.stackedNameBottom,t?.abbreviation,t?.shortName,t?.name,`${t?.name||''} ${t?.longName||''}`,`${t?.stackedNameTop||''} ${t?.stackedNameBottom||''}`];
  return [t?.displayName,t?.shortDisplayName,t?.name,t?.abbreviation,`${t?.abbreviation||''} ${t?.name||''}`,`${t?.location||''} ${t?.name||''}`,
    ...(includeLocation?[t?.location]:[])];
}
function clockSeconds(clock){
  const text=String(clock||''),plain=text.match(/^(\d{1,2}):(\d{2})$/),iso=text.match(/^PT(?:(\d+)M)?([\d.]+)S$/);
  return plain&&Number(plain[2])<60?Number(plain[1])*60+Number(plain[2]):
    iso&&Number(iso[2])<60?Number(iso[1]||0)*60+Number(iso[2]):NaN;
}
// A provider clock never has to equal Kalshi's displayed clock. When ESPN
// publishes one, carry it through independently instead of dropping it.
export function soccerClockMinute(value){
 const text=String(value||'').trim().replace(/[′’]/g,"'");
 const m=text.match(/^(\d{1,3})(?::([0-5]\d))?'?(?:\+(\d{1,2}))?'?$/);
 return m?Number(m[1])+Number(m[2]||0)/60+Number(m[3]||0):NaN;
}
function clockCompatible(){return true;}
export function sameFixture(game,milestone,home,away,time,externalScores=null,{identityOnly=false}={}){
  const names=expectedNames(game,milestone),start=Date.parse(milestone.start_date||'');
  const other=Date.parse(time||'');
  if(!Number.isFinite(start)||!Number.isFinite(other)||Math.abs(start-other)>3*3600000)return false;
  const aliasLeague=Math.abs(start-other)<=15*60000?milestone?.details?.league:'';
  if(sameTeam(names.home,home,game.sport,aliasLeague)&&
    sameTeam(names.away,away,game.sport,aliasLeague))return true;
  // Relaxed names identify a possible fixture, not a confirmed score.
  // The source still must present BOTH independently identifiable teams
  // within fifteen minutes of Kalshi's kickoff; downstream score checks
  // require an unambiguous independently scored two-team fixture.
  if(Math.abs(start-other)>15*60000||!milestone?.details?.league)return false;
  // Independent fixture identity is based on identified teams and kickoff.
  // Kalshi's displayed score must not veto an independently identified score.
  return relaxedTeamCompatibility(names.home,home,game.sport)>=2&&
    relaxedTeamCompatibility(names.away,away,game.sport)>=2;
}
export function espnMatches(data,game,milestone,{identityOnly=false}={}){
  if(!Array.isArray(data?.events))return [];
  return data.events.flatMap(e=>{
    const c=e.competitions?.[0],home=c?.competitors?.find(t=>t.homeAway==='home'),away=c?.competitors?.find(t=>t.homeAway==='away');
    const locationAliases=['CFB','NCAAB','NCAAW'].includes(game.sport)||/lacrosse/.test(game.type);
    if(!home||!away||!sameFixture(game,milestone,teamAliases(home.team,false,locationAliases),teamAliases(away.team,false,locationAliases),e.date,
      {home:score(home.score),away:score(away.score)},{identityOnly}))return [];
    const status=c.status||e.status;
    const periods=(home.linescores||[]).map((part,i)=>({number:i+1,home:score(part.value),away:score(away.linescores?.[i]?.value)}));
    // Use the last play only when scoring events account for the full score.
    const plays=Array.isArray(c.details)?c.details.filter(p=>p.scoringPlay===true):[];
    const values=plays.map(p=>Number(p.scoreValue));
    const total=score(home.score)+score(away.score);
    const documentedGoals=values.every(v=>Number.isInteger(v)&&v>0)?values.reduce((a,b)=>a+b,0):NaN;
    const lastScoringPlay=values.length&&documentedGoals===total?values.at(-1):null;
    return [{source:'ESPN',eventId:e.id,home:score(home.score),away:score(away.score),periods,period:Number(status?.period),remainingSeconds:clockSeconds(status?.displayClock),
      elapsedMinute:/soccer/.test(game.type)?soccerClockMinute(status?.displayClock):NaN,
      live:status?.type?.state==='in',clockOk:clockCompatible(game,status?.period,status?.displayClock),documentedGoals,lastScoringPlay}];
  });
}
export function tennisMatches(data,game,milestone){
  if(!Array.isArray(data?.events))return [];
  const names=expectedNames(game,milestone);
  const nameMatches=(expected,actual)=>{
    const key=clean(expected),full=clean(actual);
    return key.length>=4&&(full===key||full.endsWith(key));
  };
  return data.events.flatMap(e=>(e.groupings||[]).flatMap(group=>(group.competitions||[]).flatMap(c=>{
    const first=c.competitors?.find(x=>x.homeAway==='home'),second=c.competitors?.find(x=>x.homeAway==='away');
    const firstName=first?.athlete?.displayName||first?.roster?.displayName;
    const secondName=second?.athlete?.displayName||second?.roster?.displayName;
    const start=Date.parse(milestone.start_date||''),time=Date.parse(c.date||'');
    if(!first||!second||!Number.isFinite(start)||!Number.isFinite(time)||Math.abs(start-time)>3*3600000||
      !nameMatches(names.home,firstName)||!nameMatches(names.away,secondName))return [];
    const homeSets=(first.linescores||[]).map(part=>score(part.value)),awaySets=(second.linescores||[]).map(part=>score(part.value));
    if(!homeSets.length||homeSets.length!==awaySets.length||[...homeSets,...awaySets].some(n=>!Number.isInteger(n)||n<0||n>7))return [];
    return [{source:'ESPN',home:homeSets.at(-1),away:awaySets.at(-1),totalGames:[...homeSets,...awaySets].reduce((a,b)=>a+b,0),live:c.status?.type?.state==='in',clockOk:true}];
  })));
}
export function tableTennisMatches(data,game,milestone){
  if(!Array.isArray(data?.events))return [];
  const names=expectedNames(game,milestone),start=Date.parse(milestone.start_date||'');
  return data.events.flatMap(e=>{
    const time=Number(e.startTimestamp)*1000;
    if(!Number.isFinite(start)||!Number.isFinite(time)||Math.abs(start-time)>3*3600000||
      !sameTeam(names.home,[e.homeTeam?.name])||!sameTeam(names.away,[e.awayTeam?.name]))return [];
    const set=game.tableTennis?.setNumber;
    const home=score(e.homeScore?.['period'+set]),away=score(e.awayScore?.['period'+set]);
    return [{home,away,homeSets:score(e.homeScore?.current),awaySets:score(e.awayScore?.current),live:e.status?.type==='inprogress'}];
  });
}
function tableTennisScoreQualifies(game,m){
  if(![m.home,m.away].every(n=>Number.isInteger(n)&&n>=0))return false;
  const home=game.home>game.away,expected=home?game.home:game.away,actual=home?m.home:m.away;
  return actual>=expected&&(home?m.home-m.away:m.away-m.home)>=Math.abs(game.home-game.away);
}
export async function verifyIndependentTableTennisLeadDecision(game,milestone,{fetcher=fetch}={}){
  if(!game.tableTennis||![3,5,7].includes(game.tableTennis.setNumber)||!game.verifiedLive)return false;
  const start=Date.parse(milestone.start_date||'');
  if(!Number.isFinite(start))return null;
  try{
    const dates=dateCandidates(start).map(s=>`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6)}`);
    const results=await Promise.allSettled(dates.map(day=>json(`https://www.sofascore.com/api/v1/sport/table-tennis/scheduled-events/${day}`,fetcher)));
    const seen=new Set(),matches=[];
    for(const r of results.filter(r=>r.status==='fulfilled')){
      const found=tableTennisMatches(r.value,game,milestone),key=JSON.stringify(found);
      if(!seen.has(key)){seen.add(key);matches.push(...found)}
    }
    if(matches.length>1)return false;
    if(!matches.length)return null;
    const m=matches[0];
    return m.live&&tableTennisScoreQualifies(game,m)&&
      m.homeSets===(game.tableTennis.firstIsHome?game.tableTennis.firstSets:game.tableTennis.secondSets)&&
      m.awaySets===(game.tableTennis.firstIsHome?game.tableTennis.secondSets:game.tableTennis.firstSets);
  }catch{return null}
}
export async function verifyIndependentTableTennisLead(game,milestone,options={}){
  return (await verifyIndependentTableTennisLeadDecision(game,milestone,options))===true;
}
export async function verifyIndependentTableTennisMatch(game,milestone,{fetcher=fetch}={}){
  const t=game.tableTennis,start=Date.parse(milestone.start_date||'');
  if(!t||!Number.isFinite(start)||!game.verifiedLive||!Number.isInteger(t.setNumber))return false;
  try{
    const dates=dateCandidates(start).map(s=>`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6)}`);
    const data=await Promise.allSettled(dates.map(day=>json(`https://www.sofascore.com/api/v1/sport/table-tennis/scheduled-events/${day}`,fetcher)));
    const matches=data.filter(r=>r.status==='fulfilled').flatMap(r=>tableTennisMatches(r.value,game,milestone));
    const unique=[...new Map(matches.map(m=>[JSON.stringify(m),m])).values()];
    return unique.length===1&&unique[0].live&&tableTennisScoreQualifies(game,unique[0])&&
      unique[0].homeSets===(t.firstIsHome?t.firstSets:t.secondSets)&&
      unique[0].awaySets===(t.firstIsHome?t.secondSets:t.firstSets);
  }catch{return false}
}
export function foxMatches(data,game,milestone,{identityOnly=false}={}){
  if(!Array.isArray(data?.sectionList))return [];
  return data.sectionList.flatMap(section=>(section.events||[]).flatMap(e=>{
    // The visual row order varies by sport; use the explicit team URIs.
    const homeUri=e.entityLink?.layout?.tokens?.homeUri,awayUri=e.entityLink?.layout?.tokens?.awayUri;
    const teams=[e.upperTeam,e.lowerTeam];
    const home=teams.find(t=>homeUri&&t?.uri===homeUri),away=teams.find(t=>awayUri&&t?.uri===awayUri);
    if(!homeUri||!awayUri||homeUri===awayUri||home===away)return [];
    if(!home||!away||!sameFixture(game,milestone,teamAliases(home,true),teamAliases(away,true),e.eventTime,
      {home:score(home.score),away:score(away.score)},{identityOnly}))return [];
    const eventId=String(e.entityLink?.layout?.tokens?.id||'');
    const period=String(e.statusLine||'').match(/\b([1-4])(?:ST|ND|RD|TH)\b/i);
    const soccerMinute=/soccer/.test(game.type)?soccerClockMinute(e.statusLine):NaN;
    // FOX's soccer status is commonly a match minute (for example 90+3'),
    // rather than a numbered half. Minute 45 is ambiguous without a label.
    const soccerBase=String(e.statusLine||'').trim().match(/^(\d{1,3})(?::[0-5]\d)?['′]?(?:\+\d{1,2})?['′]?$/)?.[1];
    const soccerPeriod=Number(soccerBase)<45?1:Number(soccerBase)>=46?2:NaN;
    const reportedPeriod=period?Number(period[1]):Number.isFinite(soccerMinute)?soccerPeriod:NaN;
    const clock=String(e.statusLine||'').match(/\b\d{1,2}:\d{2}\b/)?.[0]||'';
    // A source still showing the previous period cannot veto an exact,
    // current independent scoreboard. A disagreement in the current period
    // remains a veto.
    return [{source:'FOX Sports',eventId:/^\d+$/.test(eventId)?eventId:null,home:score(home.score),away:score(away.score),period:reportedPeriod,remainingSeconds:clockSeconds(clock),elapsedMinute:soccerMinute,live:e.eventStatus===1,clockOk:clockCompatible(game,reportedPeriod,/soccer/.test(game.type)?e.statusLine:clock),stale:Number.isFinite(game.period)&&Number.isFinite(reportedPeriod)&&reportedPeriod<game.period}];
  }));
}
export function scoreAgreement(game,bySource,market,{minimumOverValue,onOverValue}={}){
  // Only independent feeds decide scores. When two identified providers
  // disagree, neither the Kalshi display nor a favorable total can break the tie.
  const independent=(bySource||[]).flat();
  if(independent.length>1&&independent.some(p=>
    p.home!==independent[0].home||p.away!==independent[0].away))return false;
  const segment=String(market?.event_ticker||'').split('-')[0].match(/([1-9])(?:Q|P|H|INNING)(?:TEAM)?TOTAL$/);
  const tennisTotal=/^KX(?:ATP|WTA)GTOTAL$/.test(String(market?.event_ticker||'').split('-')[0]);
  const closeout=basketballCloseoutEntry(game)&&/win|winner|victory/i.test(`${market?.title||''} ${market?.rules_primary||''}`);
  let agrees=0;
  for(const matches of bySource){
    if(matches.length>1)return false; // Ambiguous fixture identity.
    if(!matches.length)continue;
    const m=matches[0];
    if(!m.live||![m.home,m.away].every(Number.isInteger))return false;
    if(closeout&&Number.isFinite(m.period)&&m.period!==game.period)return false;
    const player=Boolean(playerOverSpec(game,market));
    let expected=game,actual=m;
    if(segment){
      // Period scoring comes exclusively from the independently attributed
      // source periods, not from Kalshi's optional period breakdown.
      actual=periodValue({type:game.type,sport:game.sport,periodScores:m.periods},market);
      if(!actual)continue;
      expected={};
    }
    if(tennisTotal&&(!Number.isInteger(m.totalGames)||m.totalGames<0))return false;
    if(!externalScoresQualify(game,m,market,{expected,actual,player,
      minimumMargin:closeout?basketballCloseoutMinimum(game):undefined,minimumOverValue,onOverValue}))return false;
    agrees++;
  }
  return agrees>=1;
}
export function playerStatValue(summary,player,{participated=false}={}){
  const matches=(summary?.boxscore?.players||[]).flatMap(team=>(team.statistics||[]).flatMap(group=>{
    const yardType={PASSYDS:'passing',RUSHYDS:'rushing',RECYDS:'receiving'}[player.metric];
    if(yardType&&!String(group.name||group.displayName||'').toLowerCase().includes(yardType))return [];
    const headers=group.names||group.labels;
    // ESPN hockey skater columns are A=assists, HT=hits and S=shots.
    // Its SOG column is SHOOTOUT goals, never player shots on goal.
    // Basketball still uses AST, and football uses group-specific YDS.
    const hockeySkaters=['forwards','defenses','skaters'].includes(String(group.name||'').toLowerCase())&&
      headers?.includes('A')&&headers?.includes('HT')&&headers?.includes('S');
    const hockeyLabel={AST:'A',HITS:'HT',SOG:'S'};
    const label=hockeySkaters&&hockeyLabel[player.metric]||
      {PTS:'PTS',REB:'REB',AST:'AST','3PT':'3PT',STL:'STL',BLK:'BLK',PRA:'PTS',GOALS:'G',SAVES:'SV',SOG:'SOG',HITS:'H',RBI:'RBI',HR:'HR',PASSYDS:'YDS',RUSHYDS:'YDS',RECYDS:'YDS'}[player.metric];
    const index=headers?.findIndex(name=>name===label);
    if(!Number.isInteger(index)||index<0)return [];
    return (group.athletes||[]).filter(a=>clean(a.athlete?.displayName)===clean(player.name)&&
      !a.didNotPlay&&(!participated||Number(a.stats?.[headers?.indexOf(player.metric==='RECYDS'?'TGTS':'CAR')])>0)).map(a=>{
      const at=label=>headers?.indexOf(label);
      const read=label=>{const n=at(label);return n<0?NaN:score(String(a.stats?.[n]||'').split('-')[0])};
      return player.metric==='PRA'?read('PTS')+read('REB')+read('AST'):read(label);
    });
  }));
  // An absent player or statistic is unavailable, not a contrary reading.
  return matches.length===1&&Number.isInteger(matches[0])?matches[0]:null;
}
export function playerStatAgreement(summary,player){
  const value=playerStatValue(summary,player);
  return value===null?null:playerValueQualifies(value,player);
}
// NO requires the exact independently observed zero; the over comparison
// accepts larger values and cannot be reused for this decision.
export async function verifyIndependentYardageZero(game,milestone,player,{fetcher=fetch}={}){
  if(!['NFL','CFB'].includes(game?.sport)||!Number.isInteger(game.period)||game.period<3)return false;
  const feed=game.sport==='NFL'?'football/nfl':'football/college-football';
  const start=Date.parse(milestone?.start_date||'');
  if(!Number.isFinite(start))return false;
  const read=async url=>{const response=await fetcher(url,{signal:AbortSignal.timeout(7000)});if(!response.ok)throw Error('ESPN unavailable');return response.json()};
  try{
    const fixtures=(await Promise.all(espnScoreboardUrls(feed,game,milestone,dateCandidates(start)).map(read)))
      .flatMap(data=>espnMatches(data,game,milestone));
    if(!fixtures.length||fixtures.some(match=>match.period!==game.period||match.home!==game.home||match.away!==game.away))return false;
    const ids=[...new Set(fixtures.map(match=>match.eventId))];
    if(ids.length!==1)return false;
    const summary=await read(`https://site.api.espn.com/apis/site/v2/sports/${feed}/summary?event=${encodeURIComponent(ids[0])}`);
    return playerStatValue(summary,player,{participated:true})===0;
  }catch{return false}
}
// FOX supplies a player statistic only when ESPN cannot verify this fixture
// or stat. Parse the named player table, not a recap or similarly named rival.
export function foxPlayerStat(data,player,eventId){
  if(String(data?.header?.id)!==String(eventId))return null;
  const yardType={PASSYDS:'PASSING',RUSHYDS:'RUSHING',RECYDS:'RECEIVING'}[player.metric];
  const regular=yardType?'YDS':{PTS:'PTS',REB:'REB',AST:'AST','3PT':'3FG',STL:'STL',BLK:'BLK'}[player.metric];
  const nhlSkater={GOALS:'G',AST:'A',SOG:'S',HITS:'H'};
  const nhlGoalie={SAVES:'SV'};
  if(!regular&&!nhlSkater[player.metric]&&!nhlGoalie[player.metric]&&player.metric!=='PRA')return null;
  const matches=[];
  for(const section of data?.boxscore?.boxscoreSections||[])for(const item of section.boxscoreItems||[]){
    const table=item.boxscoreTable;
    if(!table)continue;
    const headers=table.headers?.[0]?.columns||[];
    if(yardType&&!headers.some(h=>String(h.text).toUpperCase()===yardType))continue;
    // FOX NHL skaters: G/A/S/H; NHL goalkeepers: SV. Other sports,
    // especially basketball AST, must retain their own unrelated columns.
    const skaters=headers.some(h=>h.text==='SKATERS');
    const goalies=headers.some(h=>h.text==='GOALKEEPERS');
    const column=skaters?nhlSkater[player.metric]:goalies?nhlGoalie[player.metric]:regular;
    if(!column&&player.metric!=='PRA')continue;
    const indexes=(player.metric==='PRA'?['PTS','REB','AST']:[column]).map(label=>headers.find(h=>h.text===label)?.index);
    if(indexes.some(n=>!Number.isInteger(n)))continue;
    for(const row of table.rows||[]){
      if(clean(row.entityLink?.title)!==clean(player.name))continue;
      const values=indexes.map(n=>score(String(row.columns?.find(c=>c.index===n)?.text||'').split('/')[0]));
      if(values.every(Number.isInteger))matches.push(values.reduce((a,b)=>a+b,0));
    }
  }
  // Starters and bench are separate tables; duplicate player entries are
  // ambiguous unless their values agree.
  return matches.length&&matches.every(n=>n===matches[0])?matches[0]:null;
}
async function json(url,fetcher){
  const response=await fetcher(url,{headers:{accept:'application/json'},signal:AbortSignal.timeout(7000)});
  if(!response.ok||scoreFeedAgeMs(response)===null)throw Error(`Scoreboard ${response.status} or stale`);
  return response.json();
}
async function verifyExistingOver(game,milestone,{fetcher=fetch,cache,market,source='ESPN',unavailableReasons=[],minimumOverValue,onOverValue}={}){
  const start=Date.parse(milestone.start_date||'');
  if(!Number.isFinite(start))return null; // ESPN supplies its own score.
  const {espn,fox}=feeds(game,milestone);
  if(!espn&&!fox)return null;
  const dates=dateCandidates(start);
  const matchedGame=contractBoundFixtureIdentity(game,milestone,market);
  const read=url=>{
    const cached=cache?.get(url);
    if(cached&&Date.now()-cached.at<3000)return cached.value;
    const value=json(url,fetcher);
    cache?.set(url,{at:Date.now(),value});
    return value;
  };
  const check=async(source,feed,{forceAll=false}={})=>{
    if(!feed)return null;
    const foxBase=`https://api.foxsports.com/bifrost/v1/${feed}`;
    const foxQuery=`apikey=${FOX_KEY}&api-version=1.1`;
    let requests;
    if(source==='ESPN')requests=espnScoreboardUrls(feed,game,milestone,dates,{forceAll});
    else if(feed==='nfl'||feed==='cfb'){
      // Football score segments are season/week IDs, never calendar dates.
      // Discover the provider's current segment instead of guessing its week.
      try{
        const selection=await read(`${foxBase}/league/scores?${foxQuery}`);
        const id=String(selection?.currentSelectionId||'');
        if(!/^\d{4}-\d{1,2}-\d$/.test(id))throw Error('missing current score segment');
        requests=[`${foxBase}/league/scores-segment/${id}?${foxQuery}${feed==='cfb'?'&groupId=-4':''}`];
      }catch(error){unavailableReasons.push(`${source}: ${error.message}`);return null}
    }else requests=dates.map(day=>feed==='soccer'
      ?`${foxBase}/scoreboard/segment/c0d${day}?${foxQuery}&groupId=0`
      :`${foxBase}/league/scores-segment/${day}?${foxQuery}${feed==='cbk'?'&groupId=-4':''}`);
    const results=await Promise.allSettled(requests.map(read));
    const seen=new Set(),matches=[];
    for(const result of results){
      if(result.status!=='fulfilled')continue;
      const found=source==='ESPN'?/^tennis_/.test(game.type)?tennisMatches(result.value,game,milestone):espnMatches(result.value,matchedGame,milestone,{identityOnly:true}):foxMatches(result.value,matchedGame,milestone,{identityOnly:true});
      const signature=JSON.stringify(found);
      if(seen.has(signature))continue;
      seen.add(signature);matches.push(...found.filter(m=>!m.stale));
    }
    if(matches.length>1)return false;
    if(!matches.length){
      if(source==='ESPN'&&!forceAll&&feed==='soccer/all'&&espnSoccerLeagueFeed(milestone))
        return check(source,feed,{forceAll:true});
      const errors=results.filter(r=>r.status==='rejected').map(r=>String(r.reason?.message||'request failed'));
      unavailableReasons.push(`${source}: ${errors.length===results.length?errors.join(', '):'no exact matching fixture'}`);
      return null;
    }
    const selectedValues=[];
    if(!scoreAgreement(game,[matches],market,{minimumOverValue,onOverValue:value=>selectedValues.push(value)}))return false;
    const series=String(market?.event_ticker||'').split('-')[0];
    const soccerGameOver=source==='ESPN'&&/soccer/.test(game.type)&&/TOTAL$/.test(series)&&
      !/TEAMTOTAL$/.test(series)&&!/[1-9](?:Q|P|H|INNING)(?:TEAM)?TOTAL$/.test(series);
    if(soccerGameOver&&!(matches[0].documentedGoals>Number(market.floor_strike))){
      game.verificationIssue=`ESPN goal list confirms ${Number.isFinite(matches[0].documentedGoals)?matches[0].documentedGoals:'no reliable'} of ${game.home+game.away} displayed goals; over ${market.floor_strike} not independently established`;
      return false;
    }
    if(soccerGameOver&&minimumOverValue!==undefined&&!(matches[0].documentedGoals>=minimumOverValue))return false;
    const player=playerOverSpec(game,market);
    if(!player){for(const value of selectedValues)onOverValue?.(soccerGameOver?Math.min(value,matches[0].documentedGoals):value);if(source==='ESPN'&&Number.isInteger(matches[0].lastScoringPlay))game.lastScoringPlay=matches[0].lastScoringPlay;return true;}
    const matched=matches[0];
    if(!matched.eventId)return null;
    try{
      if(source==='ESPN'){
        const summary=await read(`https://site.api.espn.com/apis/site/v2/sports/${feed}/summary?event=${encodeURIComponent(matched.eventId)}`);
        const result=summary?.boxscore?.players?.length?playerStatAgreement(summary,player):null;
        if(result===null)unavailableReasons.push(`${source}: ${player.name} ${player.metric} statistic unavailable`);
        return result;
      }
      if(!['nba','wnba','nfl','cfb'].includes(feed)){
        unavailableReasons.push(`${source}: ${player.metric} player-stat coverage unavailable`);return null;
      }
      const box=await read(`https://api.foxsports.com/bifrost/v1/${feed}/event/${matched.eventId}/data?apikey=${FOX_KEY}&api-version=1.1`);
      const value=foxPlayerStat(box,player,matched.eventId);
      if(value===null)unavailableReasons.push(`${source}: ${player.name} ${player.metric} statistic unavailable`);
      return value===null?null:playerValueQualifies(value,player);
    }catch(error){unavailableReasons.push(`${source}: ${error.message}`);return null}
  };
  return source==='ESPN'?check('ESPN',espn):source==='FOX'?check('FOX Sports',fox):null;
}

const nbaAliases=t=>[`${t?.teamCity||''} ${t?.teamName||''}`,`${t?.teamTricode||''} ${t?.teamName||''}`,t?.teamTricode,t?.teamName];
export function nbaFixtures(data,game,milestone){
  return (data?.scoreboard?.games||[]).filter(g=>/^\d{10}$/.test(String(g.gameId))&&sameFixture(game,milestone,nbaAliases(g.homeTeam),nbaAliases(g.awayTeam),g.gameTimeUTC));
}
// null = unavailable; false = a positively identified statistic disagrees.
export function nbaAgreement(data,game,milestone,market,eventId,{minimumOverValue,onOverValue}={}){
  const g=data?.game;
  if(!g||String(g.gameId)!==String(eventId)||!sameFixture(game,milestone,nbaAliases(g.homeTeam),nbaAliases(g.awayTeam),g.gameTimeUTC))return null;
  if(![2,3].includes(g.gameStatus))return null;
  const player=playerOverSpec(game,market);
  if(player){
    const players=[...(g.homeTeam?.players||[]),...(g.awayTeam?.players||[])].filter(p=>clean(p.name||`${p.firstName||''} ${p.familyName||''}`)===clean(player.name));
    if(players.length!==1)return null;
    const stats=players[0].statistics||{};
    const keys=player.metric==='PRA'?['points','reboundsTotal','assists']:[{PTS:'points',REB:'reboundsTotal',AST:'assists','3PT':'threePointersMade',STL:'steals',BLK:'blocks'}[player.metric]];
    const values=keys.map(k=>score(stats[k]));
    return values.every(n=>Number.isInteger(n)&&n>=0)?playerValueQualifies(values.reduce((a,b)=>a+b,0),player):null;
  }
  const home=score(g.homeTeam?.score),away=score(g.awayTeam?.score);
  if(!Number.isInteger(home)||!Number.isInteger(away))return null;
  const periods=(g.homeTeam.periods||[]).map(p=>({number:Number(p.period),home:score(p.score),away:score(g.awayTeam.periods?.find(a=>a.period===p.period)?.score)}));
  if(periodValue(game,market)&&!periodValue({...game,periodScores:periods},market))return null;
  return scoreAgreement(game,[[{home,away,periods,live:true,clockOk:true,
    period:Number(g.period),remainingSeconds:clockSeconds(g.gameClock)}]],market,{minimumOverValue,onOverValue});
}
async function verifyNbaOver(game,milestone,{fetcher=fetch,market,minimumOverValue,onOverValue}={}){
  if(game.sport!=='NBA')return null;
  try{
    const board=await json('https://cdn.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json',fetcher);
    const fixtures=nbaFixtures(board,game,milestone);
    if(fixtures.length!==1)return null;
    const id=fixtures[0].gameId;
    const box=await json(`https://cdn.nba.com/static/json/liveData/boxscore/boxscore_${id}.json`,fetcher);
    return nbaAgreement(box,game,milestone,market,id,{minimumOverValue,onOverValue});
  }catch{return null}
}
// null means no exact independent fixture/stat was available. A definite
// contradiction remains false and never authorizes a Kalshi-only fallback.
export async function verifyIndependentOverDecision(game,milestone,options={}){
  delete game.verificationIssue;
  const unavailableReasons=[],rankedOptions={...options,unavailableReasons};
  const knownGap=Boolean(officialFallbackSport(game));
  const nbaTask=verifyNbaOver(game,milestone,options);
  const preferred=await verifyExistingOver(game,milestone,rankedOptions);
  // Repeat ESPN once, only for a competition confirmed to lack ESPN coverage.
  // Do not reuse a cached response for the retry.
  const retried=knownGap&&preferred===null?
    await verifyExistingOver(game,milestone,{...rankedOptions,cache:undefined}):null;
  const nba=await nbaTask;
  if(nba===false||preferred===false||retried===false)return false;
  if(nba!==null)return nba;
  if(preferred!==null)return preferred;
  if(retried!==null)return retried;
  const foxLast=async()=>{
    const result=await verifyExistingOver(game,milestone,{...rankedOptions,source:'FOX'});
    if(result===null&&unavailableReasons.length)game.verificationIssue='External verification unavailable: '+[...new Set(unavailableReasons)].join('; ');
    return result;
  };
  if(knownGap){
    const named=contractBoundFixtureIdentity(game,milestone,options.market);
    const readings=await loadOfficialScores(game,milestone,{...rankedOptions,
      matchFixture:r=>sameFixture(named,milestone,r.homeAliases,r.awayAliases,r.time)});
    if(readings===false)return false;
    if(!Array.isArray(readings))return foxLast();
    const candidates=readings.filter(r=>sameFixture(named,milestone,r.homeAliases,
      r.awayAliases,r.time));
    const matches=[...new Map(candidates.map(r=>[r.eventId,r])).values()];
    if(candidates.some(r=>{
      const other=matches.find(m=>m.eventId===r.eventId);
      return other&&(other.home!==r.home||other.away!==r.away||
        other.period!==r.period||other.live!==r.live);
    }))return false;
    if(matches.length>1)return false;
    if(!matches.length)return foxLast();
    const match=matches[0];
    if(!match.live||!Number.isInteger(match.period)||
      Number.isInteger(game.period)&&match.period!==game.period)return false;
    if(playerOverSpec(game,options.market))return foxLast();
    // A soccer full-game total needs a documented goal timeline to establish
    // that its line was passed; the alternate source's score alone cannot supply one.
    if(/soccer/.test(game.type)&&/TOTAL$/.test(String(options.market?.event_ticker||'').split('-')[0]))return null;
    if(periodValue(game,options.market)&&!periodValue({...game,periodScores:match.periods},options.market))return foxLast();
    return scoreAgreement(game,[[match]],options);
  }
  // Non-gap leagues keep their existing CBS/Yahoo/FOX fallback order.
  for(const source of ['CBS','Yahoo']){
    const result=await alternateCheck(source,game,milestone,options);
    if(result!==null)return result;
  }
  return foxLast();
}
// Retired source: kept as a harmless compatibility entry point for callers.
// No Sportradar requests may occur in any verification path.
export async function verifySportradarOver(){return null;}
export async function verifyIndependentOver(game,milestone,options={}){
  return (await verifyIndependentOverDecision(game,milestone,options))===true;
}
