import {finalFiveEntryEligible} from '../src/final_five_entry.mjs';
import {noFinalCheckpoint,pairedExternalMatch} from './support/no_final_checkpoint_mock.mjs';
import {noAskTimeout,waitingOnAsk,NO_ASK_RETIRED,noAskKey} from './support/no_ask_mock.mjs';

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {tagNoPreflight,validNoPreflight,lateNoPreflightProgress} from '../src/late_no_preflight.mjs';
import {eligibleNoFinal,launchImmediateNoFinalFixtures,immediateNoFinalProof,dueNoFinalWindows} from '../src/no_final_priority.mjs';
import {readFileSync} from 'node:fs';
import {gameState,orderSize,estimatedCostCents} from '../src/strategy.mjs';
import {soccerNoMarketSpec,soccerTotalNo,soccerStoppageNoWindow} from '../src/soccer_total_no.mjs';
import {validFreshEspnSoccerNo,pairedFreshEspnSoccerNo,SOCCER_ESPN_POLICY} from '../src/soccer_espn_no.mjs';
import {bestNoAsk,noDepthAtAsk} from '../src/no_strategy.mjs';
import {sameSportsContract,overContractKey} from '../src/over_verification.mjs';
import {rememberIndependentEntry} from '../src/entry_verification.mjs';
import {goalNoWindow} from '../src/goal_no_windows.mjs';

const milestone={id:'soccer-scanner',title:'Away at Home',type:'soccer_match',
  start_date:'2026-11-20T17:00:00Z',
  details:{league:'EPL',main_game_event_ticker:'KXEPLGAME-26NOV20AWAYHOME'}};
const state=(seconds=540,home=2,away=1)=>gameState(milestone,{
  milestone_id:milestone.id,_observed_at:new Date().toISOString(),
  details:{status:'inprogress',home_score:home,away_score:away,half:'2nd',
    time:seconds<0?"90+2'":Math.floor((5400-seconds)/60)+':'+String((5400-seconds)%60).padStart(2,'0')+"'",
    home_team_name:'Home',away_team_name:'Away',last_updated_ts:Date.now()/1000}});
const market={ticker:'KXEPLTOTAL-26NOV20AWAYHOME-6',
  event_ticker:'KXEPLTOTAL-26NOV20AWAYHOME',
  title:'Will over 5.5 goals be scored?',yes_sub_title:'Over 5.5 goals scored',
  floor_strike:5.5,strike_type:'greater',status:'active',
  rules_primary:'If over 5.5 goals are scored in the Away vs Home professional EPL soccer game originally scheduled for Nov 20, 2026 after 90 minutes plus stoppage time (does not include extra time or penalties), then the market resolves to Yes.'};
const events=new Map([[market.event_ticker,{event_ticker:market.event_ticker,category:'Sports',markets:[market]}]]);

test('a valid external score with too little NO cushion is labelled as a cushion failure',async()=>{
 const h=harness({firstProofOverride:{home:4,away:0}});
 assert.equal(await h.scan(540,'initial'),0);
 assert.match(h.dashboard.get(milestone.id)?.[0]?.execution||'',/score verified; NO goal cushion or entry clock requirement not met/i);
});

test('a 1.5 NO line at two goals cannot be bought as a winning contract',()=>{
 const line={...market,ticker:'KXEPLTOTAL-26NOV20AWAYHOME-2',
  title:'Will over 1.5 goals be scored?',yes_sub_title:'Over 1.5 goals scored',
  floor_strike:1.5,rules_primary:market.rules_primary.replaceAll('5.5','1.5')};
 assert.equal(soccerTotalNo(state(360,1,1),line),null);
 const source=readFileSync(new URL('../src/index.mjs',import.meta.url),'utf8');
 assert.match(source,/NO cannot win:.*goals already scored, exceeding the over/);
});

test('dashboard shows saved NO preflight and the initial pass completes a newly due final check',async()=>{
 const h=harness();
 await h.scan(540,'initial');
 await h.scan(480,'final');
 assert.match(h.dashboard.get(milestone.id)?.[0]?.execution||'',/First independent score check saved/);
 assert.doesNotMatch(h.dashboard.get(milestone.id)?.[0]?.execution||'',/first.*pending/i);
 assert.equal(await h.scan(479,'initial'),1,'the same pass completes final ESPN and buys only after all gates pass');
 assert.equal(h.verifications,2);
 assert.equal(h.dashboard.get(milestone.id)?.[0]?.final_verification_passed,true);
});

function harness({canVerify=true,hasSeller=true,unprofitable=false,initialAgeMs=61000,existingExposure=false,
  afterRefreshScore=3,missingClock=false,finalExternalFails=false,duplicate=false,globalPending=false,
  firstProofOverride=null,finalProofOverride=null,noAskPolicy=noAskTimeout}={}){
  const src=readFileSync(new URL('../src/index.mjs',import.meta.url),'utf8');
  const a=src.indexOf('async function scanSoccerTotalNos('),b=src.indexOf('async function scan(cachedMilestones',a);
  assert.ok(a>0&&b>a,'soccer NO scanner must be confined to a dedicated function');
  const code=src.slice(a,b);
  const windows=new Map(),dashboard=new Map(),trace=[],diagnostics=[];
  let verified=0,orders=0,lastBudget=null,lastFraction=null,lastQuantity=null,scanSeconds=540;
  const held={ticker:'KXEPLTOTAL-OLDER',position_fp:-1,market_exposure_dollars:'4.00',fees_paid_dollars:'0.50'};
  const context=vm.createContext({finalFiveEntryEligible,eligibleNoFinal,launchImmediateNoFinalFixtures,immediateNoFinalProof,dueNoFinalWindows,noFinalCheckpoint,noAskTimeout:noAskPolicy,waitingOnAsk,NO_ASK_RETIRED,noAskKey,scheduleNoLiquidityRecheck:()=>{},recordDecision:async decision=>{diagnostics.push(decision)},pairedExternalMatch,tagNoPreflight,validNoPreflight,lateNoPreflightProgress,goalNoWindow,
    Date,JSON,Number,Math,Promise,console,live:()=>true,
    liveBatch:async()=>new Map(),
    linkedEventTickers:()=>[market.event_ticker],
    soccerNoMarketSpec,soccerTotalNo,soccerStoppageNoWindow,validFreshEspnSoccerNo,pairedFreshEspnSoccerNo,
    verifyIndependentSoccerTotalNo:async game=>{
      verified++;trace.push('external');
      if(!canVerify||finalExternalFails&&verified>1)return null;
      const proof={source:'ESPN',verificationPolicy:SOCCER_ESPN_POLICY,checkedAt:Date.now(),
        requestId:'independent-soccer-espn-request-'+verified,
        gameId:game.id,eventId:'espn-soccer',home:game.home,away:game.away,
        period:2,elapsedMinute:game.soccerMinute,live:true};
      return {...proof,...(verified===1?firstProofOverride:finalProofOverride)};
    },
    overContractKey,sameSportsContract,
    pool:{query:async(sql,args=[])=>{
      if(sql.startsWith('SELECT * FROM soccer_total_no_windows')&&sql.includes('game_id=ANY'))
        return {rows:[...windows.values()].filter(w=>args[0].includes(w.game_id)&&
          Date.now()-new Date(w.first_at).getTime()>=30000)};
      if(sql.startsWith('SELECT * FROM soccer_total_no_windows'))
        return {rows:windows.has(args[0])?[windows.get(args[0])]:[]};
      if(sql.startsWith('INSERT INTO soccer_total_no_windows')){
        windows.set(args[0],{market_ticker:args[0],game_id:args[1],contract_key:args[2],
          period:args[3],first_clock:args[4],first_evidence:JSON.parse(args[5]),
          first_at:new Date(Date.now()-initialAgeMs)});
        return {rows:[],rowCount:1};
      }
      if(sql.startsWith('SELECT 1 FROM trade_attempts')){
        const isGlobal=sql.includes("WHERE strategy='no'");
        const blocked=isGlobal?globalPending:duplicate||orders>0;
        return {rows:blocked?[{id:'existing'}]:[],rowCount:blocked?1:0};
      }
      if(sql.startsWith('SELECT market_ticker,fill_count'))
        return {rows:existingExposure?[{market_ticker:held.ticker}]:[]};
      return {rows:[],rowCount:1};
    }},
    liveMilestone:async()=>({
      milestone_id:milestone.id,_observed_at:new Date().toISOString(),
      details:{status:'inprogress',home_score:afterRefreshScore===3?2:3,away_score:1,half:'2nd',
        time:missingClock?'garbled':scanSeconds<0?"90+3'":
          Math.floor((5400-scanSeconds)/60)+':'+
            String((5400-scanSeconds)%60).padStart(2,'0')+"'", 
        home_team_name:'Home',away_team_name:'Away',last_updated_ts:Date.now()/1000}}),
    gameState,
    kalshi:async(path,opts)=>{
      if(path.endsWith('/orderbook')){
        trace.push('orderbook');
        return {orderbook_fp:{yes_dollars:hasSeller?[['0.50','100']]:[]}};
      }
      if(path.startsWith('/markets/'))return {market};
      if(path==='/portfolio/events/orders'){
        orders++;trace.push('order');
        assert.equal(opts.body.side,'ask');
        assert.equal(opts.body.time_in_force,'fill_or_kill');
        opts.beforeDispatch();
        return {fill_count_fp:'1',order_id:'filled'};
      }
      throw Error(path);
    },
    bestNoAsk,noDepthAtAsk,minimumCount:()=>.01,
    allOpenPositions:async()=>({market_positions:existingExposure?[held]:[]}),
    accountBalance:async()=>({balance:10000,portfolio_value:0}),
    shardCash:()=>10000,marketShard:()=>0,singleSpendableCash:v=>v,feeReserve:()=>2,
    orderSize:(cash,price,depth,fraction,min,bankroll,budget,fees)=>{
      lastFraction=fraction;lastBudget=budget;
      lastQuantity=orderSize(cash,price,depth,fraction,min,bankroll,budget,fees);
      return lastQuantity;
    },
    profitableCount:n=>!unprofitable&&n>0,estimatedCostCents,
    auditTable:async()=>{},randomUUID:()=> 'soccer-verification',rememberIndependentEntry,
    reserve:async signal=>{
      trace.push('reserve');assert.equal(signal.fraction,1);return 'soccer-order';
    },
    withEntryProfitFloor:async(options,send)=>{
      assert.equal(options.fraction,1);return send();
    },
    invalidateBalance:async()=>{}
  });
  vm.runInContext(code,context);
  return {
    scan:(seconds,phase='all')=>{scanSeconds=seconds;return context.scanSoccerTotalNos([{milestone,state:state(seconds)}],events,dashboard,phase)},
    get windows(){return windows;},get trace(){return trace;},
    get dashboard(){return dashboard;},get diagnostics(){return diagnostics;},get verifications(){return verified;},
    get orders(){return orders;},get lastBudget(){return lastBudget;},
    get lastFraction(){return lastFraction;},get lastQuantity(){return lastQuantity;}
  };
}

test('a saved independent soccer preflight checks live NO liquidity once a minute after two minutes',async()=>{
 let elapsed=0,firstAt=null,lastProbe=-Infinity;
 const gate={
  claimRecovery:async()=>{if(elapsed-lastProbe<60_000)return false;lastProbe=elapsed;return true},
  isRetired:async()=>firstAt!==null&&elapsed-firstAt>=120_000,
  observeMissing:async()=>{
   if(firstAt===null)firstAt=elapsed;
   const age=elapsed-firstAt;
   return {retired:age>=120_000,elapsedMs:Math.min(120_000,age)};
  },
  available:async()=>{},retired:async()=>new Set(),missing:async()=>new Map()
 };
 const h=harness({hasSeller:false,noAskPolicy:gate});
 assert.equal(await h.scan(540),0,'first ESPN score check remains scheduled');
 assert.equal(h.windows.size,1);
 assert.equal(await h.scan(479),0,'first missing NO ask begins its two-minute grace');
 assert.equal(h.trace.filter(t=>t==='orderbook').length,1);
 elapsed=119_999;
 assert.equal(await h.scan(479),0,'another probe may occur within the two-minute grace');
 assert.equal(h.trace.filter(t=>t==='orderbook').length,2);
 elapsed=120_000;
 assert.equal(await h.scan(479),0,'still no seller after two real minutes');
 assert.equal(h.trace.filter(t=>t==='orderbook').length,3,
   'verified preflight receives its first minute-gated live book recheck');
 elapsed=179_999;await h.scan(479);
 assert.equal(h.trace.filter(t=>t==='orderbook').length,3);
 elapsed=180_000;await h.scan(479);
 assert.equal(h.trace.filter(t=>t==='orderbook').length,4);
 assert.equal(h.verifications,1,'without executable depth, no final ESPN check or order occurs');
 assert.match((h.dashboard.get(milestone.id)||[]).find(x=>x.ticker===market.ticker)?.execution||'',
   /Verified ESPN preflight retained; no executable NO seller/);
 assert.equal(h.orders,0);
});

test('a valid live NO quote remains tradable at the next minute liquidity recheck',async()=>{
 let retired=true,claims=0,clears=0;
 const gate={
  isRetired:async()=>retired,
  claimRecovery:async()=>{claims++;return true},
  available:async()=>{retired=false;clears++},
  observeMissing:async()=>({retired:false,elapsedMs:0}),
  retired:async()=>new Set(),missing:async()=>new Map()
 };
 const h=harness({noAskPolicy:gate});
 assert.equal(await h.scan(540),0,'first independent ESPN proof is never blocked by an old no-ask timer');
 assert.equal(await h.scan(479),1,'confirmed executable NO quote clears an old timer on its due recheck');
 assert.equal(h.verifications,2);
 assert.equal(h.orders,1);
 assert.equal(claims,1,'the old timer permits one due live book query');
 assert.ok(clears>=1,'live orderbook depth clears the previous missing-ask record');
 assert.equal(retired,false);
 const final=(h.dashboard.get(milestone.id)||[]).find(x=>x.ticker===market.ticker);
 assert.equal(final?.final_verification_passed,true,'final verification remains visible even after later trade gates');
});

test('a qualifying soccer NO cushion is not mislabeled when external score coverage is unavailable',async()=>{
  const blocked=harness({canVerify:false});
  await blocked.scan(540);
  assert.equal(blocked.orders,0);
  assert.equal(blocked.diagnostics.length,1);
  assert.equal(blocked.diagnostics[0].source,'soccer_total_no');
  assert.equal(blocked.diagnostics[0].stage,'independent_score');
  assert.match(blocked.diagnostics[0].detail,/No current live ESPN fixture, score and minute verified/);
  assert.doesNotMatch(blocked.diagnostics[0].detail,/cushion/i);
  assert.equal((blocked.dashboard.get(milestone.id)||[])[0].execution,blocked.diagnostics[0].detail);
  const verified=harness();
  await verified.scan(540);
  assert.equal(verified.diagnostics.length,1);
  assert.match(verified.diagnostics[0].detail,/score check recorded/);
  assert.equal(verified.orders,0,'the first check never authorizes an immediate order');
});

test('soccer NO checks once near 11:00 and once just before entry strictly under 5:00',async()=>{
  const h=harness();
  assert.equal(await h.scan(661),0);
  assert.equal(h.verifications,0);
  assert.equal(await h.scan(540),0);
  assert.equal(h.windows.size,1);
  assert.equal(h.orders,0);
  assert.equal(await h.scan(480),0);
  assert.equal(h.verifications,1,'waiting at eight minutes must not repeat external proof');
  assert.equal(await h.scan(479),1);
  assert.equal(h.verifications,2);
  assert.equal(h.orders,1);
  assert.equal(h.lastFraction,1);
  assert.ok(h.lastQuantity>0);
  assert.ok(h.trace.lastIndexOf('orderbook')<h.trace.lastIndexOf('external'),
     'final independent score check must occur AFTER executable liquidity evaluation');
  assert.ok(h.trace.lastIndexOf('external')<h.trace.lastIndexOf('reserve'));
  assert.ok((h.dashboard.get(milestone.id)||[]).some(s=>s.strategy==='no'&&s.ticker===market.ticker));
});

test('soccer NO recovers a missed 11:00 checkpoint and enters after 60 elapsed seconds even with unchanged clock',async()=>{
  const h=harness();
  assert.equal(await h.scan(479),0,'late initial check is recorded but never an immediate order');
  assert.equal(h.orders,0);
  assert.equal(h.verifications,1);
  assert.equal(h.windows.size,1);
  assert.equal(await h.scan(479),1,'same match clock is allowed after a full real minute');
  assert.equal(h.verifications,2);
  assert.equal(h.orders,1);
});

test('soccer NO blocks final order on a missing or contradictory external reading',async()=>{
  for(const opts of [{canVerify:false},{finalExternalFails:true},{afterRefreshScore:4},{missingClock:true}]){
    const h=harness(opts);
    await h.scan(540);
    assert.equal(await h.scan(479),0,JSON.stringify(opts));
    assert.equal(h.orders,0,JSON.stringify(opts));
  }
});

test('soccer NO requires executable NO liquidity and refuses a future-dated initial proof',async()=>{
  for(const opts of [{hasSeller:false},{initialAgeMs:-1000}]){
    const h=harness(opts);await h.scan(540);
    assert.equal(await h.scan(479),0,JSON.stringify(opts));
    assert.equal(h.orders,0,JSON.stringify(opts));
    if(opts.hasSeller===false)assert.equal(h.verifications,1,'empty soccer NO book must not trigger a final ESPN call');
  }
  const paused=harness({initialAgeMs:61000});
  await paused.scan(540);
  assert.equal(await paused.scan(479),1,'a valid saved proof permits a fresh final check inside five minutes');
});

test('pending soccer NO order does not prevent first independent preflight of another market',async()=>{
 const h=harness({globalPending:true});
 assert.equal(await h.scan(540),0);
 assert.equal(h.windows.size,1,'first proof must still be recorded');
 assert.equal(h.verifications,1);
 assert.equal(await h.scan(479),0,'unresolved order must still block new execution');
 assert.equal(h.orders,0);
});

test('soccer NO cumulatively caps held exposure plus fees at 100 percent',async()=>{
  const h=harness({existingExposure:true});
  await h.scan(540);
  await h.scan(479);
  assert.equal(h.lastFraction,1);
  assert.equal(h.lastBudget,9550,'$100.00 cap less $4 exposure and 50-cent fees leaves $95.50');
  assert.ok(estimatedCostCents(h.lastQuantity,.5,2)<=9550,'new trade including fees fits the remaining $95.50');
});

test('live 90+ stoppage NO still requires a first independent score check and 60 real seconds before final entry',async()=>{
 const h=harness({initialAgeMs:29000});
 assert.equal(await h.scan(0),0,'90:00 alone is not explicit added time');
 assert.equal(h.verifications,0);
 assert.equal(await h.scan(-120),0,'first check is recorded at 90+2');
 assert.equal(h.windows.size,1);
 assert.equal(h.verifications,1);
 const prior=h.windows.get(market.ticker);
 assert.equal(prior.first_clock,0,'first proof uses the actual expired regulation clock');
 assert.equal(await h.scan(-120),0,'29 real seconds is not enough');
 assert.equal(h.verifications,1,'second proof was not prematurely requested');
 prior.first_at=new Date(Date.now()-61000);
 assert.equal(await h.scan(-120),1,'new separate live verification at 90+3 authorizes profitable market entry');
 assert.equal(h.verifications,2);
 assert.equal(h.orders,1);
 const trace=h.trace;
 assert.ok(trace.indexOf('external')<trace.indexOf('orderbook'));
});

test('soccer NO never stores an untrusted ESPN preflight',async()=>{
 for(const bad of [
  {checkedAt:Date.now()-25000},{source:'Sportradar'},
  {verificationPolicy:'old'},{live:false},{period:1},
  {elapsedMinute:NaN},{away:-1}
 ]){
  const h=harness({firstProofOverride:bad});
  assert.equal(await h.scan(540),0);
  assert.equal(h.windows.size,0,'first ESPN evidence must be current and exact');
  assert.equal(h.orders,0);
 }
});
test('soccer NO blocks entry after invalid final ESPN evidence',async()=>{
 for(const bad of [
  {checkedAt:Date.now()-25000},{source:'Sportradar'},
  {verificationPolicy:'old'},{live:false},{period:1},
  {elapsedMinute:NaN},{away:-1}
 ]){
  const h=harness({finalProofOverride:bad});
  assert.equal(await h.scan(540),0);
  assert.equal(h.windows.size,1,'first ESPN evidence was valid');
  assert.equal(await h.scan(479),0);
  assert.equal(h.orders,0,'final ESPN evidence did not authorize the order');
 }
});
test('the second ESPN response must have a new HTTP request identity or no soccer NO order is sent',async()=>{
 const h=harness({finalProofOverride:{requestId:'independent-soccer-espn-request-1'}});
 assert.equal(await h.scan(540),0);
 assert.equal(h.windows.size,1);
 assert.equal(await h.scan(479),0,'replayed ESPN response cannot count as second check');
 assert.equal(h.orders,0);
 assert.equal(h.verifications,2);
});

test('soccer NO signals are published to the dashboard without removing other strategies',()=>{
  const src=readFileSync(new URL('../src/index.mjs',import.meta.url),'utf8');
  assert.match(src,/scanSoccerTotalNos\(marketGames,events,soccerNoSignals,'final'\)/);
  assert.match(src,/scanSoccerTotalNos\(marketGames,events,soccerNoSignals,'initial'\)/);
  const begin=src.indexOf('for(const [id,candidates] of snapshotCandidates){');
  const end=src.indexOf('// Expire only the current ten-minute attempt.',begin);
  assert.ok(begin>0&&end>begin);
  const row=Array(18).fill(null);row.leadWatch=null;
  const snapshotRows=new Map([['game',row]]);
  const snapshotCandidates=new Map([['game',[]]]);
  const soccerNoSignals=new Map([['game',[{strategy:'no',ticker:market.ticker,title:market.title,execution:'Preflight pending'}]]]);
  const hockeyNoSignals=new Map([['game',[{strategy:'no',ticker:'NHL',execution:'NHL state'}]]]);
  const basketballNoSignals=new Map([['game',[{strategy:'watch',execution:'Basketball state'}]]]);
  vm.runInNewContext(src.slice(begin,end),{
    snapshotRows,snapshotCandidates,soccerNoSignals,hockeyNoSignals,basketballNoSignals,variableOverSignals:new Map(),
    crossingRows:[],filled:new Set(),account:{},balance:0,bankroll:0,signalExecution:()=>''});
  assert.deepEqual(JSON.parse(row[14]).map(s=>s.ticker||s.execution),[market.ticker,'NHL']);
});

test('due soccer final ESPN check runs before ordinary first checks',async()=>{
 const h=harness();
 assert.equal(await h.scan(540,'final'),0);
 assert.equal(h.verifications,0);
 assert.equal(await h.scan(540,'initial'),0);
 assert.equal(h.verifications,1);
 assert.equal(await h.scan(480,'final'),0,'8:00 is outside the strict eight-minute entry boundary');
 assert.equal(await h.scan(479,'final'),1);
 assert.equal(h.verifications,2);
 assert.equal(h.orders,1);
 assert.equal(await h.scan(479,'initial'),0);
 assert.equal(h.verifications,2,'an already-due final does not reenter initial proof processing');
});

test('soccer NO does not request final ESPN verification for a quote with insufficient net profit',async()=>{
 const h=harness({unprofitable:true});
 await h.scan(540);
 assert.equal(h.verifications,1);
 assert.equal(await h.scan(479),0);
 assert.equal(h.verifications,1,'final score verification must not occur without net profitability');
 assert.equal(h.orders,0);
 assert.ok(h.trace.includes('orderbook'));
});
