import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchIndependentMatchScore,scorePairMatches,pairedExternalMatch} from '../src/independent_match_score.mjs';
import {tagNoPreflight,validNoPreflight,NO_PREFLIGHT_POLICY} from '../src/late_no_preflight.mjs';
const start=new Date(Date.now()-15*60000).toISOString();
const m={id:'foo',title:'Alpha vs Beta',type:'soccer_match',start_date:start,details:{league:'Soccer'}};
const g={id:'foo',sport:'Soccer',type:'soccer_match',home:3,away:3,homeName:'Alpha',awayName:'Beta',period:2,soccerMinute:84,verifiedLive:true};
const espnScore=(a=3,b=3)=>({events:[{id:'espn-foo',date:start,competitions:[{status:{period:2,displayClock:"62'",type:{state:'in'}},competitors:[
 {homeAway:'home',score:String(a),team:{displayName:'Alpha'}},
 {homeAway:'away',score:String(b),team:{displayName:'Beta'}}]}]}]});
const foxScore=(a=3,b=3)=>({sectionList:[{events:[{eventTime:start,eventStatus:1,statusLine:"61'",entityLink:{layout:{tokens:{id:'12233',homeUri:'h',awayUri:'a'}}},
 upperTeam:{uri:'a',name:'Beta',score:b},lowerTeam:{uri:'h',name:'Alpha',score:a}}]}]});
const read=(data,ok=true)=>({ok,json:async()=>data});

test('two unavailable ESPN attempts precede BBC Sport exact fixture verification',async()=>{
 const fixture={id:'s-123456',startDateTime:start,status:'MidEvent',periodLabel:{value:"84'"},
  home:{fullName:'Alpha',score:'3'},away:{fullName:'Beta',score:'3'}};
 const html='window.__INITIAL_DATA__='+JSON.stringify(JSON.stringify({data:{
  'sport-data-scores-fixtures?test':{data:{eventGroups:[{secondaryGroups:[{events:[fixture]}]}]}}
 }}));
 const calls=[],fetcher=async url=>{
  calls.push(url);
  return /espn/.test(url)?read({events:[]}):{ok:true,text:async()=>html};
 };
 const result=await fetchIndependentMatchScore(g,m,{fetcher,espnFeed:'soccer/all',foxFeed:'soccer'});
 assert.equal(result?.source,'BBC Sport');
 assert.equal(result?.eventId,'s-123456');
 assert.equal(result?.home,3);
 assert.equal(result?.away,3);
 const hour=new Date(start).getUTCHours();
 assert.equal(calls.filter(url=>/espn/.test(url)).length,2*(hour<6||hour>=21?2:1));
 assert.ok(calls.findIndex(url=>/bbc.com/.test(url))>calls.findLastIndex(url=>/espn/.test(url)));
 const proof=tagNoPreflight(result);
 assert.equal(proof?.preflight_policy,NO_PREFLIGHT_POLICY);
 assert.equal(validNoPreflight({game_id:'foo',contract_key:'key',period:2,first_clock:420,first_evidence:proof,first_at:new Date(Date.now()-61000)},
  {gameId:'foo',contractKey:'key',period:2,maxFirstSeconds:540}),true);
});
test('uniquely matched ESPN fixture supplies authoritative score and prevents unnecessary FOX fallback',async()=>{
 const calls=[],fetcher=async url=>{calls.push(url);return read(/espn/.test(url)?espnScore(2,3):foxScore())};
 const result=await fetchIndependentMatchScore(g,m,{fetcher,espnFeed:'soccer/all',foxFeed:'soccer'});
 assert.deepEqual([result?.source,result?.home,result?.away],['ESPN',2,3],'independent ESPN score controls the NO cushion');
 assert.ok(calls.every(url=>/espn/.test(url)));
});
test('first matching ESPN fixture stops the retry and prevents FOX use',async()=>{
 const calls=[],fetcher=async url=>{calls.push(url);return read(/espn/.test(url)?espnScore():foxScore())};
 const result=await fetchIndependentMatchScore(g,m,{fetcher,espnFeed:'soccer/all',foxFeed:'soccer'});
 assert.equal(result?.source,'ESPN');
 assert.equal(result?.home,3);
 const hour=new Date(start).getUTCHours();
 assert.equal(calls.filter(url=>/espn/.test(url)).length,hour<6||hour>=21?2:1);
 assert.ok(calls.every(url=>/espn/.test(url)));
});
test('wrong teams and ambiguous fixtures fail closed; source scores need not equal Kalshi',async()=>{
 assert.equal(scorePairMatches({source:'FOX Sports',eventId:'123',home:4,away:3},g),true);
 assert.equal(scorePairMatches({source:'ESPN',eventId:'',home:3,away:3},g),false);
 const mismatch=foxScore();mismatch.sectionList[0].events[0].lowerTeam.name='Gamma';
 const bad=await fetchIndependentMatchScore(g,m,{fetcher:async url=>read(/espn/.test(url)?{events:[]}:mismatch),espnFeed:'soccer/all',foxFeed:'soccer'});
 assert.equal(bad,null);
 const duplicate=espnScore();duplicate.events.push({...duplicate.events[0],id:'other'});
 const uncertain=await fetchIndependentMatchScore(g,m,{fetcher:async()=>read(duplicate),espnFeed:'soccer/all',foxFeed:'soccer'});
 assert.equal(uncertain,false);
});

test('CFB checks FOX only after two ESPN absences, when no official league fallback exists',async()=>{
 const football={...g,sport:'CFB',type:'football_game',period:4,remainingSeconds:120};
 const fixture={...m,type:'football_game',details:{league:'CFB'}};
 const fox=foxScore();fox.sectionList[0].events[0].statusLine='4TH 2:00';
 const calls=[],fetcher=async url=>{
   calls.push(url);
   return read(/espn/.test(url)?{events:[]}:/\/league\/scores\?/.test(url)?
     {currentSelectionId:'2026-13-1'}:fox);
 };
 const proof=await fetchIndependentMatchScore(football,fixture,{fetcher,
   espnFeed:'football/college-football',foxFeed:'cfb'});
 assert.equal(proof?.source,'FOX Sports');
 assert.equal(proof?.period,4);
 assert.ok(calls.findIndex(url=>url.includes('foxsports.com'))>
   calls.findLastIndex(url=>url.includes('espn.com')));
});

test('FOX is the last resort after ESPN and the sport-specific source are unavailable',async()=>{
 const calls=[],fetcher=async url=>{
  calls.push(url);return read(/espn/.test(url)?{events:[]}:foxScore(4,3));
 };
 const result=await fetchIndependentMatchScore(g,m,{fetcher,
  espnFeed:'soccer/all',foxFeed:'soccer',officialLoad:async()=>{
   calls.push('BBC unavailable');return null;
  }});
 assert.deepEqual([result?.source,result?.home,result?.away],['FOX Sports',4,3]);
 assert.ok(calls.indexOf('BBC unavailable')>calls.findLastIndex(url=>url.includes('espn.com')));
 assert.ok(calls.findIndex(url=>url.includes('foxsports.com'))>calls.indexOf('BBC unavailable'));
});

test('a contradictory sport-specific reading blocks FOX fallback',async()=>{
 const calls=[],fetcher=async url=>{calls.push(url);return read({events:[]})};
 const result=await fetchIndependentMatchScore(g,m,{fetcher,espnFeed:'soccer/all',foxFeed:'soccer',
  officialLoad:async()=>false});
 assert.equal(result,false);
 assert.ok(calls.every(url=>url.includes('espn.com')));
});

test('ESPN first and BBC Sport second can verify one matched Kalshi game without sharing provider event IDs',()=>{
 const first={source:'ESPN',eventId:'espn-first',gameId:'foo',home:2,away:2};
 const second={source:'BBC Sport',eventId:'s-123456',gameId:'foo',home:3,away:3};
 assert.equal(pairedExternalMatch(first,second,g),true);
 assert.equal(pairedExternalMatch(first,{...second,gameId:'unrelated'},g),false);
 assert.equal(pairedExternalMatch({...first,source:'BBC Sport',eventId:'other'},second,g),false);
 assert.equal(pairedExternalMatch(first,{...second,home:1},g),false,'external score must not regress');
});
