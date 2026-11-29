import test from 'node:test';
import assert from 'node:assert/strict';
import {createNoAskTimeout,NO_ASK_GRACE_MS,NO_ASK_RECHECK_MS,NO_ASK_RETIRED,marketExpired} from '../src/no_ask_timeout.mjs';

function database(){
 let now=0,create=0,read=0,writes=0;
 const records=new Map(),recovery=new Map(),expiry=new Map(),key=x=>[x.ticker||x.market_ticker,x.game_id,x.side].join(':');
 const query=async(sql,args=[])=>{
  if(sql.startsWith('CREATE TABLE')){create++;return {rows:[]}};
  if(sql.startsWith('ALTER TABLE'))return {rows:[]};
  if(sql.startsWith('UPDATE no_ask_timeouts')){
    const [ticker,gameId,side,updated]=args,id=key({ticker,game_id:gameId,side});
    const first=records.get(id),last=recovery.get(id),timestamp=updated?Date.parse(updated):null;
    if(first===undefined||now-first<NO_ASK_GRACE_MS||expiry.get(id)<=Date.now()+now)return {rows:[]};
    if(last&&now-last.checked<NO_ASK_RECHECK_MS)return {rows:[]};
    recovery.set(id,{checked:now,market:timestamp??0});return {rows:[{market_ticker:ticker}]};
  }
   if(sql.startsWith('DELETE FROM no_ask_timeouts WHERE')){
    for(const [id,at] of expiry)if(at<=Date.now()+now){records.delete(id);recovery.delete(id);expiry.delete(id)}
    return {rows:[]};
   }
   const [raw,side]=args;const items=JSON.parse(raw);
  if(sql.startsWith('SELECT')){read++;return {rows:items.filter(x=>{
   const t=records.get(key({...x,side}));return t!==undefined&&now-t>=NO_ASK_GRACE_MS&&
     (!expiry.has(key({...x,side}))||expiry.get(key({...x,side}))>Date.now()+now);
  }).map(x=>({market_ticker:x.ticker,game_id:x.game_id}))};}
  if(sql.startsWith('INSERT')){writes++;return {rows:items.map(x=>{
    const id=key({...x,side});if(!records.has(id))records.set(id,now);
    if(x.expires_at)expiry.set(id,Date.parse(x.expires_at));
    const elapsed=Math.max(0,now-records.get(id));
    return {market_ticker:x.ticker,game_id:x.game_id,retired:elapsed>=NO_ASK_GRACE_MS,
      elapsed_ms:Math.min(NO_ASK_GRACE_MS,elapsed)};
  })};}
  if(sql.startsWith('DELETE')){writes++;for(const x of items){const id=key({...x,side});
    records.delete(id);recovery.delete(id);
  }return {rows:[]};}
  throw Error('Unexpected SQL '+sql);
 };
 return {query,advance:ms=>{now+=ms},get now(){return now},get create(){return create},
  get read(){return read},get writes(){return writes},records};
}
const market=(ticker='SOCCER-OVER',id='fixture')=>({market:{ticker},state:{id}});
test('one candidate receives two minutes and then one live-book opportunity per minute',async()=>{
 const db=database(),a=createNoAskTimeout(db.query),b=createNoAskTimeout(db.query),m=market();
 assert.equal(NO_ASK_GRACE_MS,120_000);
 assert.equal(NO_ASK_RECHECK_MS,60_000);
 assert.match(NO_ASK_RETIRED,/2 minutes/);
 assert.equal((await a.observeMissing(m,'yes')).retired,false);
 db.advance(80_000);
 assert.equal((await b.observeMissing(m,'yes')).retired,false);
 assert.equal((await a.retired([m],'yes')).size,0);
 db.advance(39_999);
 assert.equal((await a.observeMissing(m,'yes')).retired,false);
 db.advance(1);
 assert.equal((await b.observeMissing(m,'yes')).retired,true);
 assert.equal(await a.isRetired(m,'yes'),true);
 assert.equal(await b.claimRecovery(m,'yes'),true);
 db.advance(59_999);assert.equal(await b.claimRecovery(m,'yes'),false);
 db.advance(1);assert.equal(await b.claimRecovery(m,'yes'),true);
 assert.equal(db.records.size,1,'repeat checks must never refresh initial absence');
 assert.equal(db.create,2,'one create per runtime instance');
});
test('YES and NO liquidity are different sides and each independent game retains a separate timer',async()=>{
 const db=database(),gate=createNoAskTimeout(db.query),soccer=market('TOTAL','game-one');
 await gate.missing([soccer],'yes');db.advance(NO_ASK_GRACE_MS);
 assert.equal(await gate.isRetired(soccer,'yes'),true);
 assert.equal(await gate.isRetired(soccer,'no'),false,'YES absence must never suppress a NO order');
 assert.equal((await gate.observeMissing(soccer,'no')).retired,false);
 assert.equal(await gate.isRetired(market('TOTAL','another-game'),'yes'),false);
 const another=market('TOTAL','another-game');
 assert.equal((await gate.observeMissing(another,'yes')).retired,false);
 assert.equal((await gate.retired([soccer,another],'yes')).size,1);
});
test('a quote arriving before two minutes cancels only that candidate timeout',async()=>{
 const db=database(),gate=createNoAskTimeout(db.query);
 const a=market('A'),b=market('B');
 await gate.missing([a,b],'yes');db.advance(119_000);
 await gate.available([a],'yes');db.advance(2_000);
 assert.equal(await gate.isRetired(a,'yes'),false);
 assert.equal(await gate.isRetired(b,'yes'),true);
 assert.equal((await gate.observeMissing(a,'yes')).retired,false,'new empty period begins after recovery');
 db.advance(NO_ASK_GRACE_MS);
 await gate.available([a],'yes'); // Only after actual executable seller depth is confirmed.
 assert.equal(await gate.isRetired(a,'yes'),false,'a confirmed live quote never expires because of an older missing-liquidity timer');
 assert.equal(await gate.isRetired(b,'yes'),true,'the genuinely empty other market remains retired');
});
test('dedupe multi-scan candidates and ignore invalid game IDs and sides',async()=>{
 const db=database(),gate=createNoAskTimeout(db.query),m=market();
 const one=await gate.missing([m,m,{ticker:'BAD'},m],'no');
 assert.equal(one.size,1);
 assert.equal((await gate.retired([m,m,{ticker:'BAD'}],'no')).size,0);
 assert.equal((await gate.missing([m],'invalid')).size,0);
 assert.equal(db.records.size,1);
});
test('an expired absent-ask candidate can recheck current liquidity despite a stale exchange summary',async()=>{
 const db=database(),gate=createNoAskTimeout(db.query),c=market('SOC-NO','game-42');
 await gate.observeMissing(c,'no');db.advance(NO_ASK_GRACE_MS);
 assert.equal(await gate.isRetired(c,'no'),true);
 assert.equal(await gate.claimRecovery(c,'no'),true,'an eligible contract may check its live book even with no summary ask');
 const offered={...c,market:{...c.market,no_ask_dollars:'0.2500',updated_time:'2026-11-20T20:35:00Z'}};
 assert.equal(await gate.claimRecovery(offered,'no'),false,'one probe per minute');
 db.advance(NO_ASK_RECHECK_MS);
 assert.equal(await gate.claimRecovery(offered,'no'),true,'the recovery check is allowed after one minute');
 await gate.available([offered],'no');
 assert.equal(await gate.isRetired(offered,'no'),false,'the live NO book, not elapsed timer, decides if the quote is executable');
});
test('qualifying opportunities recheck the live orderbook every minute even without a new summary ask',async()=>{
 const db=database(),gate=createNoAskTimeout(db.query),m=market('RECOVER-LIVE','game');
 await gate.observeMissing(m,'yes');db.advance(NO_ASK_GRACE_MS);
 assert.equal(await gate.isRetired(m,'yes'),true);
 assert.equal(await gate.claimRecovery(m,'yes'),true,'summary asks may be absent despite new live-book depth');
 assert.equal(await gate.claimRecovery(m,'yes'),false,'no duplicate book recheck in the same minute');
 db.advance(NO_ASK_RECHECK_MS-1);assert.equal(await gate.claimRecovery(m,'yes'),false);
 db.advance(1);assert.equal(await gate.claimRecovery(m,'yes'),true);
 await gate.available([m],'yes');
 assert.equal(await gate.isRetired(m,'yes'),false,'confirmed executable depth cancels earlier retirement');
});
test('an expired market is dropped from liquidity scanning and its timer is pruned',async()=>{
 const db=database(),gate=createNoAskTimeout(db.query);
 const c=market('EXPIRES','fixture');c.market.close_time=new Date(Date.now()+1000).toISOString();
 assert.equal(marketExpired(c),false);
 await gate.observeMissing(c,'yes');
 c.market.close_time=new Date(Date.now()-1000).toISOString();
 assert.equal(marketExpired(c),true);
 assert.equal((await gate.retired([c],'yes')).size,0);
 assert.equal(await gate.claimRecovery(c,'yes'),false);
 db.advance(2000);
 await gate.pruneExpired();
 assert.equal(db.records.size,0);
 assert.equal(await gate.observeMissing(c,'yes'),null);
});
