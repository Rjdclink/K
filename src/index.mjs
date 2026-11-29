import {scanTier,fastEntryCandidates,prioritizeNearCheckGames,runScanTierWindow} from './scan_tiers.mjs';
import {parallelBasketballVerification,assertBasketballVerification} from './basketball_verification.mjs';
import {verifyExternalOverExposure,assertOverExposure} from './over_exposure.mjs';
import {rememberIndependentEntry,independentEntryValid,assertExternalPurchase} from './entry_verification.mjs';
import {finalFiveEntryEligible} from './final_five_entry.mjs';
import {createComboPlanner} from './combo_planner.mjs';
import { sameSportsContract, overContractKey, freshOverObservation, freshOverState, overCushion, overTiming, sameOverReading, timedOverEntryValid, OVER_FRESH_MS, OVER_EXTERNAL_DELAY_MS } from './over_verification.mjs';
import { golfSignal, verifyGolfDecision } from './golf.mjs';
import { randomUUID } from 'node:crypto';
import { apiPriority, withApiPriority, createPriorityGate } from './api_priority.mjs';
import { createExecutionAudit } from './execution_audit.mjs';
import {overRetryExplanation} from './over_retry_status.mjs';
import { finalLeadFraction, directLeadFraction, leadEntryFraction, lateCommandingLead, verifiedOverFraction } from './lead_allocation.mjs';
import { createFillComboQueue } from './fill_combo_queue.mjs';
import pg from 'pg';
import { page } from './ui.mjs';
import { historyPage } from './history_ui.mjs';
import { completedTrade, completedNoTrade, manualSaleFill, reconcileManualSaleFills, settlementLookupCandidates } from './history.mjs';
import {syncAccountHistory,ensureAccountHistoryTables} from './account_history_sync.mjs';
import {syncAccountPositions} from './account_positions_sync.mjs';
import {automaticEntryFraction,tradeBudgetCents,MAX_TRADE_CENTS} from './automatic_entry_policy.mjs';
import {allowsNewEntry,entryExclusionReason} from './entry_exclusions.mjs';
import {publishVerifiedPositions,ensureVerifiedPositionTables} from './account_position_profit.mjs';
import {accountHistoryListSQL,accountHistorySummarySQL} from './account_history_query.mjs';
import { ensureExitLedger, recordExitFill } from './exit_ledger.mjs';
import { gameState, overSignal, PLAYER_PROP_MAX_FRACTION, BASKETBALL_COUNT_PROP_MAX_FRACTION, BASKETBALL_WINNER_ENTRY_SECONDS, playerOverSpec, playerPropEarlyWindow, confirmedOver, fallbackScoringUnits, confirmedExternalLead, leadSignal, isTieOutcomeMarket, proBasketballLeadRules, basketballCloseoutEntry, basketballCloseoutMinimum, nbaSingleReadLead, kalshiSingleReadLead, confirmedSoccerWinnerClock, soccerWinnerWindowOpen, soccerRegulationSeconds, leadWatchReason, additionalLeadSignal, cricketLeadSignal, earlyLeadSignal, tennisSignal, tableTennisSignal, orderSize, estimatedCostCents, profitableCount, minimumProfitCents, netSettlementProfitCents, comeback, teamScorePosition } from './strategy.mjs';
import {authoritativeGameState,verifiedSourceReady} from './external_authority.mjs';
import {fetchIndependentMatchScore} from './independent_match_score.mjs';
import {uncushionedPlayerSpec,verifyNoncushionedPlayerStat,noncushionedPlayerState,noncushionedTwoProofs,FIRST_NONCUSHIONED_CHECK_MS,rankNoncushionedReplacements} from './noncushioned_player_over.mjs';
import {openNoncushionedPlayerTickers,NONCUSHIONED_PLAYER_TAG} from './noncushioned_prop_slots.mjs';
import { reviewMiss } from './ai.mjs';
import { kalshiSignature } from './auth.mjs';
import { marketShard, shardCash, transferPlan, comboShardBudget, awaitShardCash } from './funding.mjs';
import { icons } from './icons.mjs';
import { manifest, worker } from './pwa.mjs';
import { vapidIdentity, validateSubscription, deliverPush } from './push.mjs';
import { favorableSettlement } from './settlements.mjs';
import { authorized, checkCredentials, sessionCookie, loginPage } from './dashboard_auth.mjs';
import { refreshDiscovery, scanMilestones, supportedScannerSport, isScannerExcludedSport, eligibleForMarkets, internationalBasketball, prioritizeMarketGames, linkedEventTickers, playerPropEntryClosed, entryEventTickers, winnerEventTickers, readyOverTickets, prioritizeReadyOverTickets, gameTimeLabel, storedClockSeconds, mapBatches, mergeScannerMilestones } from './discovery.mjs';
import {upcomingScannedGames} from './dashboard_upcoming.mjs';
import {publishPendingSportsPreview} from './scanner_pending_preview.mjs';
import {nearScanExternalObservations,promotedFromExternalObservation} from './scanner_external_observation.mjs';
import {selectStaleReviews,classifyStaleLive,retainedAfterStaleReview} from './stale_review.mjs';
import { tieRefundPreference } from './settlement_preference.mjs';
import { verifyIndependentOverDecision, verifyIndependentTableTennisLeadDecision, verifyIndependentTableTennisMatch, externalScoreFeeds } from './score_verification.mjs';
import {officialFallbackSport} from './official_score_fallback.mjs';
import { verificationStatus, completedOverWait, verificationWindowStatus } from './verification_status.mjs';
import { COMBO_ATTEMPT_MS, VERIFY_DWELL_MS, COMBO_RFQ_PLANS, singleSpendableCash, comboAllocation, comboLegAllocation, comboHeldFraction, comboAllowedCents, comboMinimumCents, comboMeetsMinimum, comboRfqTargetCents, remainingVerifiedComboCents, availableComboFills, comboPairDiagnostics, comboExclusionKey, exchangeComboExclusion, comboLegs, filledComboWindow, heldComboLeg, quoteForYes, collectionsForEvents, selectedComboMarkets, liveComboMarket, missingQuoteFill, comboFillPages } from './combos.mjs';
import { selectedTeamName, selectedTeamSide } from './selected_team.mjs';
import { estimatedSaleProfitCents, halfPotentialProfitExitEligible, oneAndHalfExitEligible, profitTargetAllowed, overCorrectionAffects, correctionExitTargets, untrackedOpenPositions } from './positions.mjs';
import {noNearLossScore,profitableNoReductionQuote} from './no_protective_exit.mjs';
import {threatenedLead,leadExitMonitorable} from './lead_profit_protection.mjs';
import {eligibleProfitExit,firstProfitableLeadQuote} from './profit_exits.mjs';
import { remainingVerifiedOverCents, upgradeEligible } from './upgrades.mjs';
import { weatherContract } from './weather.mjs';
import { sellQuote,cashoutQuote } from './sell.mjs';
import {takerFeeSpec,manualPositionQuote,cashoutEstimate} from './manual_position.mjs';
import { manualComboQuote } from './combo_manual.mjs';
import { yesDepthAtAsk, bestYesAsk, bestAsksForTickers, createMissingAskProbe } from './orderbook.mjs';
import {createNoAskTimeout,NO_ASK_GRACE_MS,NO_ASK_RETIRED,marketExpired} from './no_ask_timeout.mjs';
import {createNoFinalCheckpoint} from './no_final_checkpoint.mjs';
import {createEntryRechecks,groupEntryRechecks} from './entry_rechecks.mjs';
import {runEligibleFinalLeadChecks,finalLeadKey} from './final_lead_eligibility.mjs';
import { filledOrderGateCount } from './entry_floor.mjs';
import {thirdQuarterYardageNo,collegeFootballTotalNo,collegeBasketballTotalNo,highestYardageNos,bestNoAsk,noDepthAtAsk} from './no_strategy.mjs';
import {verifyIndependentCollegeTotalNo} from './college_total_no.mjs';
import {tagNoPreflight,validNoPreflight,lateNoPreflightProgress} from './late_no_preflight.mjs';
import {eligibleNoFinal,dueNoFinalWindows,runImmediateNoFinalPass} from './no_final_priority.mjs';
import {localNoPurchaseFailure,reconcileUnresolvedNoOrders} from './no_order_reconciliation.mjs';
import {goalNoWindow} from './goal_no_windows.mjs';
import {leadFirstProofValid,leadFirstProofReady,leadFinalProofValid} from './lead_verification_timer.mjs';
import {pairedExternalMatch,configureIndependentFixtureCache} from './independent_match_score.mjs';
import {validFreshEspnSoccerNo,pairedFreshEspnSoccerNo} from './soccer_espn_no.mjs';
import {validFreshEspnHockeyNo,pairedFreshEspnHockeyNo} from './hockey_espn_no.mjs';
import {createFixtureEventCache} from './fixture_event_cache.mjs';
import {hockeyNoMarketSpec,hockeyTotalNo,verifyIndependentHockeyTotalNo} from './hockey_total_no.mjs';
import {hockeyEarlyNoMarketSpec,hockeyEarlyPeriodNo,verifyIndependentEarlyHockeyNo} from './hockey_early_period_no.mjs';
import {soccerFirstHalfNoSpec,soccerFirstHalfNo,verifyIndependentSoccerFirstHalfNo,soccerFirstHalfSeconds} from './soccer_first_half_no.mjs';
import {basketballEarlyQuarterNoSpec,basketballEarlyQuarterNo,verifyIndependentBasketballEarlyQuarterNo} from './basketball_early_quarter_no.mjs';
import {soccerNoMarketSpec,soccerTotalNo,soccerStoppageNoWindow,verifyIndependentSoccerTotalNo} from './soccer_total_no.mjs';
import {VARIABLE_CONFIRM_DELAY_MS,variablePlayerOverSpec,variableProofValid,verifyIndependentVariableOver} from './variable_player_over.mjs';
import {verifyIndependentYardageZero} from './score_verification.mjs';
import {mentionContract,mentionDay,mentionEventTime,mentionEntryPrice,pairedMentionProof,remainingMentionCents} from './mentions.mjs';
import {officialMentionSources,fetchOfficialMentionTranscript} from './mentions_source.mjs';
import {scanMentionMarkets} from './mentions_scanner.mjs';

const API='https://external-api.kalshi.com/trade-api/v2';
const pool = new pg.Pool({connectionString:process.env.DATABASE_URL, max:4, idleTimeoutMillis:15000});
// One provider event ID per confirmed Kalshi fixture; always recheck live scores.
configureIndependentFixtureCache(createFixtureEventCache((...args)=>pool.query(...args)));
pool.on('error', e=>console.error('Idle database connection:',e.message));
const comboPlanner=createComboPlanner(pool);
let exitLedgerReady;
const ensureExitFills=()=>exitLedgerReady??=ensureExitLedger((...args)=>pool.query(...args)).catch(e=>{exitLedgerReady=null;throw e});
let manualComboReady;
const ensureManualCombos=()=>manualComboReady??=(async()=>{
  await pool.query(`CREATE TABLE IF NOT EXISTS manual_combo_buys(id uuid PRIMARY KEY,ticker text NOT NULL,status text NOT NULL,
    result jsonb,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`);
  await pool.query('ALTER TABLE manual_combo_buys ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()');
})().catch(e=>{manualComboReady=null;throw e});
let manualSalesReady;
const ensureManualSales=()=>manualSalesReady??=(async()=>{
  await pool.query(`CREATE TABLE IF NOT EXISTS manual_sales(id uuid PRIMARY KEY,ticker text NOT NULL,status text NOT NULL,
    result jsonb,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`);
  await pool.query('ALTER TABLE manual_sales ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()');
})().catch(e=>{manualSalesReady=null;throw e});
const executionAudit=createExecutionAudit((...args)=>pool.query(...args));
const probeMissingAsks=createMissingAskProbe((...args)=>pool.query(...args));
const noAskTimeout=createNoAskTimeout((...args)=>pool.query(...args));
const entryRechecks=createEntryRechecks((...args)=>pool.query(...args));
const coreNoFinalCheckpoint=createNoFinalCheckpoint((...args)=>pool.query(...args));
const noFinalCheckpoint=async options=>{
  const result=await coreNoFinalCheckpoint(options);
  if((result.attempted===true||result.newCheck===true)&&options.market?.ticker&&options.game?.id){
    // Never delay a valid trade merely to write retry telemetry.
    void entryRechecks.register(options.market.ticker,options.game.id,'no')
      .catch(error=>console.warn('NO entry recheck registration deferred:',error.message));
  }
  return result;
};
const noAskKey=c=>String(c.market?.ticker||c.ticker)+'\0'+String(c.state?.id||c.game?.id||c.game_id||c.milestone?.id);
const waitingOnAsk=gap=>gap?.retired?NO_ASK_RETIRED:
  'No executable ask; waiting '+Math.max(1,Math.ceil((NO_ASK_GRACE_MS-(gap?.elapsedMs||0))/1000))+'s before minute rechecks';
const recordDecision=decision=>executionAudit(decision).catch(e=>console.warn('Execution audit deferred:',e.message));
const fillComboQueue=createFillComboQueue((fill,options)=>withApiPriority('normal',()=>checkCurrentHeldCombinations(fill,options)),
  {onError:(error,fill)=>console.warn('Post-fill combo check deferred:',fill?.market_ticker||'held positions',error.message)});
async function confirmedSingleFill(id,market_ticker){
  // A failed balance refresh or combo check must never undo a confirmed fill.
  await invalidateBalance().catch(e=>console.warn('Post-fill balance invalidation deferred:',e.message));
  if(live())void fillComboQueue.enqueue({id,market_ticker});
}

const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const configured=()=>Boolean((process.env.KALSHI_API_KEY||process.env.KALSHI_API_KEY_ID) && process.env.KALSHI_PRIVATE_KEY);
const live=()=>configured() && process.env.LIVE_TRADING==='true';
const exitOnly=()=>configured() && process.env.EXIT_ONLY==='true' && !live();
const credentials=()=>({key:process.env.KALSHI_API_KEY||process.env.KALSHI_API_KEY_ID,privateKey:process.env.KALSHI_PRIVATE_KEY});
const pushIdentity=()=>vapidIdentity(process.env.KALSHI_PRIVATE_KEY);
const response=(body,type)=>new Response(body,{headers:{'content-type':type,'cache-control':'no-store','x-content-type-options':'nosniff'}});
const dashboardAuth=req=>authorized(req,process.env.DASHBOARD_PASSWORD);
const priorityLiveRead=priority=>['risk_exit','preflight_final','preflight','interactive','live'].includes(priority);
const reserveKalshiSlot=async(method,priority)=>{
  const kind=method==='GET'?'read':'write';
  const spacing=method==='GET'?250:150;
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(83027545)');
    await client.query('CREATE TABLE IF NOT EXISTS kalshi_rate_limits (kind text PRIMARY KEY, next_at timestamptz NOT NULL)');
    if(method==='GET'&&priorityLiveRead(priority))await client.query(`INSERT INTO kalshi_rate_limits(kind,next_at)
      VALUES('read_live',clock_timestamp()+interval '250 milliseconds')
      ON CONFLICT(kind) DO UPDATE SET next_at=EXCLUDED.next_at`);
    await client.query(`INSERT INTO kalshi_rate_limits(kind,next_at) VALUES($1,clock_timestamp()) ON CONFLICT DO NOTHING`,[kind]);
    const {rows:[slot]}=await client.query(`SELECT GREATEST(0,
      EXTRACT(EPOCH FROM (next_at-clock_timestamp()))*1000,
      CASE WHEN $1='read' AND $2 NOT IN ('risk_exit','preflight_final','preflight','interactive','live') THEN LEAST(COALESCE((SELECT EXTRACT(EPOCH FROM (next_at-clock_timestamp()))*1000
        FROM kalshi_rate_limits WHERE kind='read_live'),0),
        COALESCE((SELECT EXTRACT(EPOCH FROM (next_at-clock_timestamp()))*1000
        FROM kalshi_rate_limits WHERE kind='read_deferred'),0)) ELSE 0 END) AS wait_ms
      FROM kalshi_rate_limits WHERE kind=$1`,[kind,priority]);
    const delay=Number(slot.wait_ms);
    if(!Number.isFinite(delay)||delay<0)throw Error('Invalid shared API slot');
    // Do not reserve future slots: pending live requests can take the next
    // slot even while another instance is paging through the catalog.
    if(delay<=0){
      await client.query(`UPDATE kalshi_rate_limits SET next_at=clock_timestamp()+($2 * interval '1 millisecond') WHERE kind=$1`,[kind,spacing]);
      if(method==='GET'&&!priorityLiveRead(priority))await client.query(`INSERT INTO kalshi_rate_limits(kind,next_at)
        VALUES('read_deferred',clock_timestamp()+interval '1 second')
        ON CONFLICT(kind) DO UPDATE SET next_at=EXCLUDED.next_at`);
    }
    await client.query('COMMIT');
    return delay;
  }catch(e){await client.query('ROLLBACK').catch(()=>{});throw e}
  finally{client.release()}
};
const readGate=createPriorityGate(priority=>reserveKalshiSlot('GET',priority));
const writeGate=createPriorityGate(priority=>reserveKalshiSlot('POST',priority));
const kalshiRateLimit=method=>(method==='GET'?readGate:writeGate)(apiPriority());
const kalshiBackoff=async(ms)=>{
  const delay=Math.min(60000,Math.max(1000,ms));
  await pool.query(`UPDATE kalshi_rate_limits SET next_at=GREATEST(next_at,clock_timestamp()+($1 * interval '1 millisecond')) WHERE kind='read'`,[delay]);
};
const retryDelay=(header,attempt)=>{const seconds=Number(header);const date=Date.parse(header||'');return Number.isFinite(seconds)&&seconds>=0?seconds*1000:Number.isFinite(date)?Math.max(0,date-Date.now()):500*2**attempt};
async function kalshi(path,opts={}){
  const method=opts.method||'GET';const headers={'accept':'application/json'};
  if(opts.body)headers['content-type']='application/json';
  for(let attempt=0;;attempt++){
    opts.signal?.throwIfAborted();
    await kalshiRateLimit(method);
    opts.signal?.throwIfAborted();
    if(opts.auth){const {key,privateKey}=credentials();if(!key||!privateKey)throw Error('Kalshi credentials unavailable');const timestamp=String(Date.now());const unsignedPath='/trade-api/v2'+path.split('?')[0];const signature=kalshiSignature(privateKey,timestamp,method,unsignedPath);Object.assign(headers,{'KALSHI-ACCESS-KEY':key,'KALSHI-ACCESS-TIMESTAMP':timestamp,'KALSHI-ACCESS-SIGNATURE':signature})}
    opts.beforeDispatch?.();
    assertExternalPurchase(path,method,opts.body,opts.entryVerifications);
    opts.onDispatch?.();
    const response=await fetch(API+path,{method,headers,body:opts.body?JSON.stringify(opts.body):undefined,
      signal:opts.signal?AbortSignal.any([opts.signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000)});
    const data=await response.json().catch(()=>({}));
    if(response.status===429 && method==='GET'){await kalshiBackoff(retryDelay(response.headers.get('retry-after'),attempt));if(attempt<4)continue}
    if(!response.ok){const detail=data.message||data.error?.message||data.error?.code||data.error||data.code||'request failed';const extra=data.details||data.error?.details;throw Error(`Kalshi ${response.status} ${method} ${path.split('?')[0]}: ${String(typeof detail==='object'?JSON.stringify(detail):detail).slice(0,140)}${extra?' details='+JSON.stringify(extra).slice(0,400):''}`)}
    return data;
  }
}
// The balance endpoint's Basic tier bucket is shared by every function instance.
// Serialize refreshes through Postgres and reuse a recent verified account snapshot.
let balanceQueue=Promise.resolve();
let candidateTableReady;
function candidateTable(){return candidateTableReady??=pool.query(`CREATE TABLE IF NOT EXISTS candidate_windows (market_ticker text NOT NULL, strategy text NOT NULL, first_seen timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(market_ticker,strategy))`).catch(e=>{candidateTableReady=null;throw e})}
let propWindowsReady;
function ensurePropWindows(){return propWindowsReady??=pool.query(`CREATE TABLE IF NOT EXISTS player_prop_windows (
  market_ticker text PRIMARY KEY,game_id text NOT NULL,first_crossed timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),last_value integer NOT NULL)`).catch(e=>{propWindowsReady=null;throw e})}
let scanStatusReady;
function ensureScanStatus(){return scanStatusReady??=(async()=>{
  await pool.query('ALTER TABLE scan_status ADD COLUMN IF NOT EXISTS discovered integer NOT NULL DEFAULT 0');
  await pool.query('ALTER TABLE scan_status ADD COLUMN IF NOT EXISTS early_market_at timestamptz');
})().catch(e=>{scanStatusReady=null;throw e})}
let scoreTimeReady;
function ensureScoreTime(){return scoreTimeReady??=pool.query('ALTER TABLE game_snapshots ADD COLUMN IF NOT EXISTS score_observed_at timestamptz').catch(e=>{scoreTimeReady=null;throw e})}
let leadWatchReady;
function ensureLeadWatch(){return leadWatchReady??=(async()=>{
  await pool.query(`CREATE TABLE IF NOT EXISTS lead_watch_milestones (
    game_id text PRIMARY KEY,milestone jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now())`);
  await pool.query('ALTER TABLE lead_watch_milestones ADD COLUMN IF NOT EXISTS watchable boolean NOT NULL DEFAULT false');
  await pool.query('ALTER TABLE lead_watch_milestones ADD COLUMN IF NOT EXISTS live_score jsonb');
})().catch(e=>{leadWatchReady=null;throw e})}
let balanceSchemaReady;
function ensureBalanceFreshness(){return balanceSchemaReady??=pool.query('ALTER TABLE account_cache ADD COLUMN IF NOT EXISTS invalidated_at timestamptz').catch(e=>{balanceSchemaReady=null;throw e})}
function accountBalance({fresh=false}={}){
  const refresh=async()=>{
    await ensureBalanceFreshness();
    const client=await pool.connect();let deadline;const controller=new AbortController();
    try{
      await client.query('BEGIN');
      // An exchange stall must not hold the shared balance lock indefinitely.
      // A timed-out balance refresh fails closed for new orders.
      await client.query("SET LOCAL idle_in_transaction_session_timeout = '20s'");
      await client.query("SET LOCAL lock_timeout = '20s'");
      await client.query('SELECT pg_advisory_xact_lock(83027544)');
      const {rows:[cached]}=await client.query('SELECT balance_json,updated_at,last_request_at,invalidated_at FROM account_cache WHERE id=1 FOR UPDATE');
      const elapsed=Date.now()-new Date(cached?.updated_at||0).getTime();
      if(!fresh&&cached?.balance_json&&elapsed<2000&&(!cached.invalidated_at||new Date(cached.invalidated_at)<=new Date(cached.updated_at))){await client.query('COMMIT');return cached.balance_json}
      const sinceRequest=Date.now()-new Date(cached?.last_request_at||0).getTime();
      const delay=1250-sinceRequest;if(delay>0&&delay<1250)await new Promise(resolve=>setTimeout(resolve,delay));
      await client.query('UPDATE account_cache SET last_request_at=clock_timestamp() WHERE id=1');
      const value=await Promise.race([
        kalshi('/portfolio/balance',{auth:true,signal:controller.signal}),
        new Promise((_,reject)=>{deadline=setTimeout(()=>{
          const error=Error('Kalshi balance refresh timed out');controller.abort(error);reject(error);
        },15000)})
      ]);
      if(value.balance==null||value.portfolio_value==null||![Number(value.balance),Number(value.portfolio_value)].every(n=>Number.isFinite(n)&&n>=0))throw Error('Kalshi returned an incomplete balance response');
      value.as_of=new Date().toISOString();
      await client.query('UPDATE account_cache SET balance_json=$1,updated_at=clock_timestamp(),invalidated_at=NULL WHERE id=1',[JSON.stringify(value)]);
      await client.query('COMMIT');
      return value;
    }catch(e){await client.query('ROLLBACK').catch(()=>{});throw e}
    finally{clearTimeout(deadline);client.release()}
  };
  // Interactive readers join the database lock directly instead of waiting
  // behind every queued scanner refresh in this process.
  const interactive=apiPriority()==='interactive';
  const job=interactive?refresh():balanceQueue.catch(()=>{}).then(refresh);
  if(!interactive)balanceQueue=job.catch(()=>{});return job;
}
async function invalidateBalance(){await ensureBalanceFreshness();await pool.query('UPDATE account_cache SET invalidated_at=clock_timestamp() WHERE id=1')}
let auditReady;
async function auditTable(){return auditReady??=pool.query(`CREATE TABLE IF NOT EXISTS verification_records(id uuid PRIMARY KEY,market_ticker text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),passed boolean NOT NULL,evidence jsonb NOT NULL)`).catch(e=>{auditReady=null;throw e})}
let upgradesReady;
function upgradeTables(){return upgradesReady??=Promise.all([
  pool.query(`CREATE TABLE IF NOT EXISTS position_upgrades (market_ticker text PRIMARY KEY,id uuid NOT NULL UNIQUE,original_id uuid NOT NULL,verification_id uuid NOT NULL,status text NOT NULL,count numeric(12,2) NOT NULL,limit_price numeric NOT NULL,available_cents integer NOT NULL,order_id text,fill_count numeric NOT NULL DEFAULT 0,error text,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`),
  pool.query(`CREATE TABLE IF NOT EXISTS robust_over_upgrades (market_ticker text PRIMARY KEY,id uuid NOT NULL UNIQUE,original_id uuid NOT NULL,verification_id uuid NOT NULL,status text NOT NULL,count numeric(12,2) NOT NULL,limit_price numeric NOT NULL,available_cents integer NOT NULL,order_id text,fill_count numeric NOT NULL DEFAULT 0,error text,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`),
  pool.query(`CREATE TABLE IF NOT EXISTS external_cushion_upgrades (market_ticker text PRIMARY KEY,id uuid NOT NULL UNIQUE,original_id uuid NOT NULL,verification_id uuid NOT NULL,status text NOT NULL,count numeric(12,2) NOT NULL,limit_price numeric NOT NULL,available_cents integer NOT NULL,order_id text,fill_count numeric NOT NULL DEFAULT 0,error text,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`),
  pool.query(`CREATE TABLE IF NOT EXISTS double_cushion_upgrades (market_ticker text PRIMARY KEY,id uuid NOT NULL UNIQUE,original_id uuid NOT NULL,verification_id uuid NOT NULL,status text NOT NULL,count numeric(12,2) NOT NULL,limit_price numeric NOT NULL,available_cents integer NOT NULL,order_id text,fill_count numeric NOT NULL DEFAULT 0,error text,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`),
  pool.query(`CREATE TABLE IF NOT EXISTS fallback_verifications (market_ticker text PRIMARY KEY,original_id uuid NOT NULL,verification_id uuid NOT NULL,first_verified_at timestamptz NOT NULL DEFAULT now(),verified_at timestamptz NOT NULL DEFAULT now())`),
  pool.query(`CREATE TABLE IF NOT EXISTS combo_upgrades (market_ticker text PRIMARY KEY,original_id uuid NOT NULL,verification_ids jsonb NOT NULL,status text NOT NULL,rfq_id text NOT NULL,quote_id text NOT NULL,order_id text,fill_count numeric NOT NULL DEFAULT 0,error text,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`)
]).catch(e=>{upgradesReady=null;throw e})}
// Legacy held winners get the same precisely identified ESPN/FOX league
// coverage as initial entry verification, even when their sport is no longer
// eligible for NEW scanning or buying. Unsupported feeds fail closed.
const externalSportFeeds=(game,milestone=null)=>{
 const {espn,fox}=externalScoreFeeds(game,milestone);
 if(espn||fox)return [espn,fox];
 return officialFallbackSport(game)?[null,null]:null;
};
// Candidate discovery may reuse the same public league scoreboard for up to
// 2 seconds. Independent preflight/final proof always bypasses this cache.
const sourceScoreReads=new Map();
const candidateScoreboards=new Map();
async function sharedCandidateScoreboardFetch(url,opts={}){
 const now=Date.now(),existing=candidateScoreboards.get(url);
 let entry=existing&&now-existing.at>=0&&now-existing.at<=2000?existing:null;
 if(!entry){
  const task=(async()=>{
   const response=await fetch(url,{...opts,cache:'no-store'});
   if(!response.ok)throw Error('External scoreboard unavailable: '+response.status);
   const raw=await response.text();let data;
   try{data=JSON.parse(raw)}catch{data=raw}
   return {data,raw,headers:response.headers};
  })();
  entry={task,at:now};candidateScoreboards.set(url,entry);
  if(candidateScoreboards.size>180){
   for(const [key,other] of candidateScoreboards){
    if(now-other.at>2000)candidateScoreboards.delete(key);
   }
  }
 }
 try{
  const {data,raw,headers}=await entry.task;
  return {ok:true,headers,json:async()=>data,text:async()=>raw};
 }catch(error){
  if(candidateScoreboards.get(url)===entry)candidateScoreboards.delete(url);
  throw error;
 }
}
async function externallyScoredGame(game,milestone,{fresh=false,market=null}={}){
 if(!game?.verifiedLive||!milestone?.id)return null;
 const feeds=externalSportFeeds(game,milestone);
 if(!feeds)return null;
 const cached=sourceScoreReads.get(game.id),now=Date.now();
 let reading=!fresh&&cached&&now-cached.at<2500?cached.reading:null;
 if(!reading){
  reading=await fetchIndependentMatchScore(game,milestone,{espnFeed:feeds[0],foxFeed:feeds[1],market,
   fetcher:fresh?fetch:sharedCandidateScoreboardFetch});
  if(!reading||reading===false)return null;
  sourceScoreReads.set(game.id,{reading,at:Date.now()});
 }
 return authoritativeGameState(game,reading,Date.now());
}

async function externallyScoredOverState(game,milestone,market){
 const source=await externallyScoredGame(game,milestone,{fresh:true,market});
 if(!source)return null;
 const player=market&&playerOverSpec(source,market);
 if(!player)return source;
 // Variable-value props retain their own two-proof/play-sequence evaluator.
 if(['PASSYDS','RUSHYDS','RECYDS','PTS','PRA','RBI'].includes(player.metric))return source;
 const reading=await verifyNoncushionedPlayerStat(source,milestone,market);
 return reading?noncushionedPlayerState(source,market,reading):null;
}
async function auditedOver(game,milestone,options={}){
  delete game.independentEntry;
  if(externalSportFeeds(game)){
    const authoritative=await externallyScoredOverState(game,milestone,options.market);
    if(!authoritative){game.verificationIssue='Fresh independently verified external game/player score unavailable';return false;}
    Object.assign(game,authoritative);
  }
  const signal=options.market&&overSignal(game,options.market);
  if(signal){
    const cushion=overCushion(game,options.market);
    if(cushion===null)return false;
    if(!playerOverSpec(game,options.market))options={...options,
      minimumOverValue:Math.max(options.minimumOverValue??0,Math.floor(signal.strike+cushion)+1)};
  }
  const requestedAt=Date.now();
  const observations=[],externalValues=[];
  const onOverValue=value=>{if(Number.isInteger(value)&&value>=0)externalValues.push(value)};
  const fetcher=async(url,opts)=>{
    const at=new Date().toISOString();
    const task=(async()=>{
      const r=await fetch(url,{...opts,cache:'no-store'}),raw=await r.text();let data;try{data=JSON.parse(raw)}catch{data=raw}
      return {ok:r.ok,status:r.status,headers:r.headers,data,raw,requested_at:at,received_at:new Date().toISOString()};
    })();
    try{const r=await task;observations.push({source:url.includes('espn.com')?'ESPN':url.includes('nhle.com')?'NHL':url.includes('bbc.com')?'BBC Sport':url.includes('nfl.com')?'NFL':url.includes('cdn.nba.com')?'NBA':url.includes('cbssports.com')?'CBS':url.includes('yahoo.com')?'Yahoo':'FOX',url,requested_at:r.requested_at,received_at:r.received_at,status:r.status,data:r.data});return {ok:r.ok,status:r.status,headers:r.headers,json:async()=>r.data,text:async()=>r.raw}}
    catch(e){observations.push({url,requested_at:at,error:String(e.message)});throw e}
  };
  // Separate reads retain the exact source response used for this decision.
  const decision=game.golf?options.event?await verifyGolfDecision(game,milestone,options.event,fetcher):null:
    game.tableTennis?await verifyIndependentTableTennisLeadDecision(game,milestone,{fetcher}):
    await verifyIndependentOverDecision(game,milestone,{...options,cache:undefined,fetcher,onOverValue});
  const completedAt=Date.now();
  const requested=observations.some(o=>o.status>=200&&o.status<300&&
    Date.parse(o.requested_at)>=requestedAt&&Date.parse(o.received_at)>=Date.parse(o.requested_at)&&
    Date.parse(o.received_at)<=completedAt);
  const passed=decision===true&&requested;
  if(decision===true&&!requested)game.verificationIssue='No fresh external response recorded; entry blocked';
  await auditTable();const id=randomUUID();
  await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,$3,$4)',[id,options.market?.ticker||'',passed,JSON.stringify({mode:'independent_external',externalVerified:passed,externalRequestedAt:requestedAt,externalCompletedAt:completedAt,game,milestone,observations,firstObservation:options.firstObservation,externalOverValues:externalValues,minimumOverValue:options.minimumOverValue,independentUnavailable:decision===null})]);
  if(passed){game.verificationId=id;rememberIndependentEntry(game,options.market,id,requestedAt,externalValues.length?Math.min(...externalValues):undefined)}
  return options.allowUnavailable?(passed?true:decision===null?null:false):passed;
}
let leadExternalWindowsReady;
function ensureLeadExternalWindows(){
 return leadExternalWindowsReady??=pool.query(`CREATE TABLE IF NOT EXISTS lead_external_windows (
  market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,
  first_at timestamptz NOT NULL,first_verification_id text NOT NULL,
  first_evidence jsonb NOT NULL)`).catch(error=>{leadExternalWindowsReady=null;throw error});
}
function approachingGoalLead(game,market){
 const family=String(game?.type||''),hockey=family.startsWith('hockey_'),
   soccer=family.startsWith('soccer_');
 if(!hockey&&!soccer||!game.verifiedLive||!game.scoreKnown||
   !game.scoreConsistent||!game.periodConsistent||
   !Number.isInteger(game.home)||!Number.isInteger(game.away)||
   game.home+game.away>(soccer?5:4)||
   !/GAME(?:-|$)/.test(String(market?.event_ticker||''))||
   !['active','open'].includes(market?.status))return false;
 const leader=game.home>game.away?game.homeTeamId:game.awayTeamId;
 if(!leader||market.custom_strike?.[(hockey?'hockey':'soccer')+'_team']!==leader)return false;
 const seconds=hockey?game.remainingSeconds:soccerRegulationSeconds(game);
 const margin=Math.abs(game.home-game.away),total=game.home+game.away;
 const firstWindow=hockey?margin===2?420:0:
   total===5?margin>=3?630:0:margin>=3?990:margin===2?420:0;
 return (hockey?game.period===3:game.period===2&&!game.soccerExtraTime)&&
   Number.isFinite(seconds)&&seconds>0&&seconds<=firstWindow;
}
const leadCandidate=(game,market)=>leadSignal(game,market)||
  additionalLeadSignal(game,market)||earlyLeadSignal(game,market);
async function leadFirstCheck(game,milestone,market){
 if(!game?.id||!market?.ticker||
   !leadCandidate(game,market)&&!approachingGoalLead(game,market))return null;
 await ensureLeadExternalWindows();
 const key=overContractKey(game,market);
 const read=()=>pool.query('SELECT * FROM lead_external_windows WHERE market_ticker=$1',[market.ticker]);
 const {rows:[prior]}=await read();
 if(leadFirstProofValid(prior,game,market))return prior;
 const first={...game};
 if(await auditedOver(first,milestone,{market,allowUnavailable:true})!==true||
   !leadCandidate(first,market)&&!approachingGoalLead(first,market)||!first.verificationId||
   !verifiedSourceReady(first))return null;
 const proof=first.externalScore;
 await pool.query(`INSERT INTO lead_external_windows
  (market_ticker,game_id,contract_key,first_at,first_verification_id,first_evidence)
  VALUES($1,$2,$3,clock_timestamp(),$4,$5::jsonb)
  ON CONFLICT(market_ticker) DO UPDATE SET
   game_id=EXCLUDED.game_id,contract_key=EXCLUDED.contract_key,
   first_at=EXCLUDED.first_at,first_verification_id=EXCLUDED.first_verification_id,
   first_evidence=EXCLUDED.first_evidence
  WHERE lead_external_windows.game_id IS DISTINCT FROM EXCLUDED.game_id
    OR lead_external_windows.contract_key IS DISTINCT FROM EXCLUDED.contract_key
    OR ($6 AND (lead_external_windows.first_evidence->>'home' IS DISTINCT FROM $7
      OR lead_external_windows.first_evidence->>'away' IS DISTINCT FROM $8))`,
  [market.ticker,game.id,key,first.verificationId,JSON.stringify(proof),
    /^soccer_/.test(game.type),String(proof.home),String(proof.away)]);
 return (await read()).rows[0]||null;
}
async function verifyCommandingLead(game,milestone,market,cache,event){
  const window=await leadFirstCheck(game,milestone,market);
  if(!leadFirstProofReady(window,game,market))return false;
  const closeout=basketballCloseoutEntry(game);
  if(closeout)try{assertBasketballVerification(game,market)}catch{return false}
  // The second independent request requires 120 real seconds for soccer/hockey
  // two-goal leads; all other commanding leads retain 60 seconds.
  // A first-check record alone never authorizes a buy.
  const passed=await auditedOver(game,milestone,{market,event,cache,allowUnavailable:true});
  const finalAt=Date.now();
  if(passed!==true||!verifiedSourceReady(game,finalAt)||
    !pairedExternalMatch(window.first_evidence,game.externalScore,game))return false;
  game.leadVerification={contractKey:overContractKey(game,market),
    firstId:window.first_verification_id,finalId:game.verificationId,
    firstAt:new Date(window.first_at).getTime(),finalAt,
    firstEvidence:window.first_evidence};
  if(!leadFinalProofValid(game,market,finalAt))return false;
  if(closeout)return Boolean(game.basketballVerification&&game.verificationId);
  // Preserve existing winning-margin and allocation rules.
  return lateCommandingLead(game,market)&&leadSignal(game,market)?true:null;
}
async function verifiedEntryQuote(game,milestone,market,cache,strategy='lead',onRawQuote){
  // The exact entry preflight always reads current executable depth;
  // an old no-ask timeout can never override a confirmed live orderbook.
  const readQuote=async()=>{
    const current=await recoverSummaryAsk((await kalshi('/markets/'+encodeURIComponent(market.ticker))).market,{fresh:true});
    onRawQuote?.(current);
    const executable=current&&hasAsk(current)?await executableQuote(current):null;
    if(!executable)await noAskTimeout.observeMissing({market,game},'yes');
    else await noAskTimeout.available([{market,game}],'yes');
    return executable;
  };
  if(strategy!=='lead'||!basketballCloseoutEntry(game))return readQuote();
  if(Date.now()-game.observedAt>5000){
    const raw=await liveMilestone(milestone.id);if(!raw)return null;
    raw._observed_at=new Date().toISOString();Object.assign(game,gameState(milestone,raw));
    if(externalSportFeeds(game)){
      const external=await externallyScoredGame(game,milestone,{fresh:true});
      if(!external)return null;
      Object.assign(game,external);
    }
    if(!basketballCloseoutEntry(game))return null;
  }
  delete game.basketballVerification;
  return parallelBasketballVerification(game,market,{readQuote,
    verify:()=>auditedOver(game,milestone,{market,cache,allowUnavailable:true})});
}
function assertFreshLead(game,market){
  if(!leadFinalProofValid(game,market)||!independentEntryValid(game,market))throw Object.assign(Error('Independent lead verification expired before dispatch'),{code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'});
  assertBasketballVerification(game,market);
  if(!Number.isFinite(game.observedAt)||Date.now()-game.observedAt>30000)
    throw Object.assign(Error('Lead score expired before order dispatch'),{code:'LOCAL_LEAD_SCORE_EXPIRED'});
}
let overWindowsReady;
function ensureOverWindows(){return overWindowsReady??=pool.query(`CREATE TABLE IF NOT EXISTS over_verification_windows (
  market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,
  generation uuid NOT NULL,initial_at bigint NOT NULL,last_seen bigint NOT NULL,
  first_external_at bigint,first_external_id uuid,contract jsonb NOT NULL,initial_state jsonb NOT NULL
)`).catch(e=>{overWindowsReady=null;throw e})}
async function overProgress(game,market,timing,initialAt){
  const now=Date.now();
  const seconds=Math.ceil(timing.remainingMs/1000);
  const message=timing.stage==='first_wait'?`Waiting for first external check (${seconds}s; minimum 20s)`:
    timing.stage==='final_wait'?`First external check passed; waiting for paired checks (${seconds}s remaining)`:
    'Awaiting score verification';
  await reportVerifiedGate(game,market.ticker,message,false,{dueAt:Number(initialAt)+(timing.stage==='first_wait'?OVER_EXTERNAL_DELAY_MS:timing.minimumMs),updatedAt:now});
}
async function pairedOverRead(first,milestone,market,decorate=state=>state){
  // Start the external request at actual Kalshi HTTP dispatch, after its shared
  // rate-limit queue. The two checks never await one another or reuse a cache.
  let external,pairedAt;
  const raw=await liveMilestone(milestone.id,{onDispatch:()=>{
    if(external)return;
    pairedAt=Date.now();
    external=auditedOver(first,milestone,{market,allowUnavailable:true});
    external.catch(()=>{});
  }}).catch(async e=>{if(external)await external.catch(()=>{});throw e});
  const decision=external?await external:null;
  if(!raw||decision!==true)return {state:null,decision};
  raw._observed_at=new Date().toISOString();
  let second=decorate(gameState(milestone,raw));
  if(externalSportFeeds(second)){
    const independent=await externallyScoredOverState(second,milestone,market);
    if(!independent)return {state:null,decision:false};
    second=decorate(independent);
  }
  if(!overSignal(second,market))return {state:null,decision:false};
  if(!confirmedOver(first,second,market,0)||!sameOverReading(first,second,market)||
    !freshOverState(second,market)||Date.now()-pairedAt>OVER_FRESH_MS)return null;
  second.lastScoringPlay=first.lastScoringPlay;
  return {state:second,pairedAt,externalId:first.verificationId,overValue:first.independentEntry?.overValue};
}
async function confirmedIndependentOver(first,milestone,market,{decorate=state=>state}={}){
  const original=first;
  // An actual executable YES offer is required before any external
  // scoreboard request, including the ESPN-first independent score lookup.
  // Do not accept an advertised ask without resting orderbook depth.
  const current=(await kalshi('/markets/'+encodeURIComponent(market.ticker))).market;
  if(!current||overContractKey(first,current)!==overContractKey(first,market)){
    original.verificationIssue='Selected OVER contract is no longer the same live market';
    return null;
  }
  const quoted=await recoverSummaryAsk(current,{fresh:true});
  const seller=quoted&&hasAsk(quoted)?await executableQuote(quoted):null;
  if(!seller){
    original.verificationIssue='No executable YES seller in live Kalshi orderbook; quoted ask is not executable depth';
    await noAskTimeout.observeMissing({market,game:first},'yes');return null;
  }
  await noAskTimeout.available([{market,game:first}],'yes');
  if(await noAskTimeout.isRetired({market,game:first},'yes'))return null;
  if(externalSportFeeds(first)){
    const independent=await externallyScoredOverState(first,milestone,seller);
    if(!independent){
      original.verificationIssue=original.verificationIssue||
        'No independently verified live fixture and score from a supported provider';
      return null;
    }
    first=decorate(independent);
  }
  await ensureOverWindows();
  if(overCushion(first,market)===null){
    original.verificationIssue='Independent score did not establish the required removable OVER scoring cushion';
    await pool.query('DELETE FROM over_verification_windows WHERE market_ticker=$1 AND game_id=$2',[market.ticker,first.id]);
    return null;
  }
  const {rows:[prior]}=await pool.query('SELECT * FROM over_verification_windows WHERE market_ticker=$1',[market.ticker]);
  if(prior?.first_external_id){
    const proof=await pool.query(`SELECT 1 FROM verification_records WHERE id=$1 AND passed=true
      AND evidence @> '{"externalVerified":true}'::jsonb
      AND evidence->'externalRequestedAt'>=to_jsonb($2::bigint)
      AND market_ticker=$3 AND evidence->'game'->>'id'=$4`,[prior.first_external_id,Number(prior.first_external_at),market.ticker,first.id]);
    if(!proof.rowCount){
      await pool.query(`UPDATE over_verification_windows SET first_external_at=NULL,first_external_id=NULL
        WHERE market_ticker=$1 AND generation=$2`,[market.ticker,prior.generation]);
      prior.first_external_at=null;prior.first_external_id=null;
    }
  }
  if(!freshOverState(first,seller)){
    const raw=await liveMilestone(milestone.id);
    if(!raw)return null;
    raw._observed_at=new Date().toISOString();first=decorate(gameState(milestone,raw));
    if(externalSportFeeds(first)){
      const verified=await externallyScoredOverState(first,milestone,seller);
      if(!verified)return null;
      first=decorate(verified);
    }
  }
  if(!freshOverState(first,seller)){
    await pool.query('DELETE FROM over_verification_windows WHERE market_ticker=$1',[market.ticker]);
    return null;
  }
  if(overCushion(first,seller)===null){
    original.verificationIssue='Fresh live score no longer satisfies the required removable OVER scoring cushion';
    return null;
  }
  const now=Date.now(),key=overContractKey(first,seller);
  if(overCushion(first,seller)!==null){
    const id=randomUUID(),proof={route:'seller_cushion',contractKey:key,sellerAt:now,cushionUnits:overCushion(first,seller)};
    await auditTable();await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,false,$3)',
      [id,seller.ticker,JSON.stringify({mode:'seller_backed_cushioned_over_preflight',game:first,timing:proof})]);
    first.verificationId=id;first.overVerification=proof;
    if(await auditedOver(first,milestone,{market:seller,allowUnavailable:true})!==true)return null;
    await verifyExternalOverExposure(first,seller);
    return timedOverEntryValid(first,seller)?first:null;
  }
  const {rows:[window]}=await pool.query(`INSERT INTO over_verification_windows
    (market_ticker,game_id,contract_key,generation,initial_at,last_seen,contract,initial_state)
    VALUES($1,$2,$3,$4,$5,$5,$6,$7)
    ON CONFLICT(market_ticker) DO UPDATE SET
      contract_key=EXCLUDED.contract_key,game_id=EXCLUDED.game_id,contract=EXCLUDED.contract,
      generation=CASE WHEN over_verification_windows.contract_key=EXCLUDED.contract_key AND
        over_verification_windows.game_id=EXCLUDED.game_id THEN over_verification_windows.generation ELSE EXCLUDED.generation END,
      initial_at=CASE WHEN over_verification_windows.contract_key=EXCLUDED.contract_key AND
        over_verification_windows.game_id=EXCLUDED.game_id THEN over_verification_windows.initial_at ELSE EXCLUDED.initial_at END,
      initial_state=CASE WHEN over_verification_windows.contract_key=EXCLUDED.contract_key AND
        over_verification_windows.game_id=EXCLUDED.game_id THEN over_verification_windows.initial_state ELSE EXCLUDED.initial_state END,
      first_external_at=CASE WHEN over_verification_windows.contract_key=EXCLUDED.contract_key AND
        over_verification_windows.game_id=EXCLUDED.game_id THEN over_verification_windows.first_external_at ELSE NULL END,
      first_external_id=CASE WHEN over_verification_windows.contract_key=EXCLUDED.contract_key AND
        over_verification_windows.game_id=EXCLUDED.game_id THEN over_verification_windows.first_external_id ELSE NULL END,
      last_seen=GREATEST(over_verification_windows.last_seen,EXCLUDED.last_seen)
    RETURNING *`,[seller.ticker,first.id,key,randomUUID(),now,JSON.stringify(seller),JSON.stringify(first)]);
  let timing=overTiming(window,first,seller);
  if(timing.stage==='first_external'){
    const requestedAt=Date.now();
    const decision=await auditedOver(first,milestone,{market:seller,allowUnavailable:true});
    if(decision!==true){
      if(decision===false)await pool.query('DELETE FROM over_verification_windows WHERE market_ticker=$1 AND generation=$2',[seller.ticker,window.generation]);
      return null;
    }
    const {rows:[updated]}=await pool.query(`UPDATE over_verification_windows
      SET first_external_at=COALESCE(first_external_at,$3),first_external_id=COALESCE(first_external_id,$4)
      WHERE market_ticker=$1 AND generation=$2 RETURNING *`,[seller.ticker,window.generation,requestedAt,first.verificationId]);
    if(!updated)return null;
    Object.assign(window,updated);
    timing=overTiming(window,first,seller);
  }
  if(timing.stage!=='paired'){await overProgress(first,seller,timing,window.initial_at);return null}
  // Refresh an old baseline before launching the simultaneous final reads.
  if(!freshOverState(first,seller)){
    const raw=await liveMilestone(milestone.id);if(!raw)return null;
    raw._observed_at=new Date().toISOString();first=decorate(gameState(milestone,raw));
    if(!freshOverState(first,seller)){
      await pool.query('DELETE FROM over_verification_windows WHERE market_ticker=$1 AND generation=$2',[seller.ticker,window.generation]);return null;
    }
  }
  const pair=await pairedOverRead(first,milestone,seller,decorate);
  if(!pair?.state){
    if(pair?.decision===false)await pool.query('DELETE FROM over_verification_windows WHERE market_ticker=$1 AND generation=$2',[seller.ticker,window.generation]);
    return null;
  }
  const finalTiming=overTiming(window,pair.state,seller,pair.pairedAt);
  if(finalTiming.stage!=='paired')return null;
  const proof={contractKey:key,initialAt:Number(window.initial_at),firstExternalAt:Number(window.first_external_at),
    firstExternalId:window.first_external_id,pairedAt:pair.pairedAt,pairedExternalId:pair.externalId,
    route:finalTiming.route,cushionUnits:finalTiming.cushionUnits};
  const id=randomUUID();await auditTable();
  await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
    [id,seller.ticker,JSON.stringify({mode:'independent_timed_over',externalVerified:true,game:pair.state,initial:window.initial_state,timing:proof})]);
  pair.state.verificationId=id;pair.state.overVerification=proof;
  rememberIndependentEntry(pair.state,seller,id,pair.pairedAt,pair.overValue);
  // If another observer reset this crossing, its old timer cannot authorize entry.
  const valid=await pool.query('SELECT 1 FROM over_verification_windows WHERE market_ticker=$1 AND generation=$2',[seller.ticker,window.generation]);
  return valid.rowCount&&timedOverEntryValid(pair.state,seller)?pair.state:null;
}
// Start the timed external checks while a live whole-game total is still one
// ordinary scoring play from crossing. A pre-cross check never authorizes entry.
async function preflightNearOver(game,milestone,market){
  const series=String(market.event_ticker||'').split('-')[0];
  const signal=overSignal(game,market,{allowUncrossed:true}),units=fallbackScoringUnits(game);
  if(!/TOTAL$/.test(series)||/TEAMTOTAL$|[1-9](?:Q|P|H|INNING)(?:TEAM)?TOTAL$/.test(series)||
    !signal||playerOverSpec(game,market)||!Number.isInteger(units)||
    signal.scored>signal.strike||signal.strike-signal.scored>=units||!freshOverObservation(game))return;
  await ensureOverWindows();
  const current=(await kalshi('/markets/'+encodeURIComponent(market.ticker))).market;
  if(!current||overContractKey(game,current)!==overContractKey(game,market))return;
  const quoted=await recoverSummaryAsk(current,{fresh:true});
  const seller=quoted&&hasAsk(quoted)?await executableQuote(quoted):null;
  if(!seller)return;
  const now=Date.now(),key=overContractKey(game,seller);
  const {rows:[window]}=await pool.query(`INSERT INTO over_verification_windows
    (market_ticker,game_id,contract_key,generation,initial_at,last_seen,contract,initial_state)
    VALUES($1,$2,$3,$4,$5,$5,$6,$7)
    ON CONFLICT(market_ticker) DO UPDATE SET
      game_id=EXCLUDED.game_id,contract_key=EXCLUDED.contract_key,contract=EXCLUDED.contract,
      generation=CASE WHEN over_verification_windows.game_id=EXCLUDED.game_id AND over_verification_windows.contract_key=EXCLUDED.contract_key
        THEN over_verification_windows.generation ELSE EXCLUDED.generation END,
      initial_at=CASE WHEN over_verification_windows.game_id=EXCLUDED.game_id AND over_verification_windows.contract_key=EXCLUDED.contract_key
        THEN over_verification_windows.initial_at ELSE EXCLUDED.initial_at END,
      initial_state=CASE WHEN over_verification_windows.game_id=EXCLUDED.game_id AND over_verification_windows.contract_key=EXCLUDED.contract_key
        THEN over_verification_windows.initial_state ELSE EXCLUDED.initial_state END,
      first_external_at=CASE WHEN over_verification_windows.game_id=EXCLUDED.game_id AND over_verification_windows.contract_key=EXCLUDED.contract_key
        THEN over_verification_windows.first_external_at ELSE NULL END,
      first_external_id=CASE WHEN over_verification_windows.game_id=EXCLUDED.game_id AND over_verification_windows.contract_key=EXCLUDED.contract_key
        THEN over_verification_windows.first_external_id ELSE NULL END,
      last_seen=GREATEST(over_verification_windows.last_seen,EXCLUDED.last_seen)
    RETURNING *`,[seller.ticker,game.id,key,randomUUID(),now,JSON.stringify(seller),JSON.stringify(game)]);
  if(window.first_external_at!=null||now-Number(window.initial_at)<20000)return;
  const requestedAt=Date.now(),decision=await auditedOver(game,milestone,{market:seller,allowUnavailable:true});
  if(decision!==true){
    if(decision===false)await pool.query('DELETE FROM over_verification_windows WHERE market_ticker=$1 AND generation=$2',[seller.ticker,window.generation]);
    return;
  }
  await pool.query(`UPDATE over_verification_windows SET first_external_at=COALESCE(first_external_at,$3),
    first_external_id=COALESCE(first_external_id,$4) WHERE market_ticker=$1 AND generation=$2`,
    [seller.ticker,window.generation,requestedAt,game.verificationId]);
}
async function resetLostOverWindow(game,market){
  if(!freshOverObservation(game)||overSignal(game,market))return false;
  await ensureOverWindows();
  const {rows:[window]}=await pool.query('SELECT * FROM over_verification_windows WHERE market_ticker=$1',[market.ticker]);
  if(window&&!overSignal(window.initial_state,window.contract)&&
    overSignal(game,market,{allowUncrossed:true}))return false;
  await pool.query('DELETE FROM over_verification_windows WHERE market_ticker=$1 AND game_id=$2',[market.ticker,game.id]);
  return true;
}
async function pruneOverWindows(games){
  await ensureOverWindows();
  // The cushioned route is immediate; retire any persisted countdown windows.
  const gameIds=games.map(g=>g.state.id);
  if(gameIds.length)await pool.query('DELETE FROM over_verification_windows WHERE game_id=ANY($1::text[])',[gameIds]);
}
async function auditSingleReadNbaLead(game,market,milestone){
  if(basketballCloseoutEntry(game))return Boolean(game.basketballVerification&&game.verificationId);
  if(!nbaSingleReadLead(game,market))return false;
  await auditTable();const id=randomUUID();
  await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
    [id,market.ticker,JSON.stringify({mode:'kalshi_only_basketball_single_read',game,milestoneId:milestone.id,
      allocation:finalLeadFraction(game,game,leadSignal(game,market),false,market)})]);
  game.verificationId=id;
  return true;
}
async function auditSingleReadKalshiLead(game,market,milestone){
  if(basketballCloseoutEntry(game))return Boolean(game.basketballVerification&&game.verificationId);
  if(!kalshiSingleReadLead(game,market)||!hasAsk(market))return false;
  await auditTable();const id=randomUUID();
  await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
    [id,market.ticker,JSON.stringify({mode:'kalshi_only_lead_and_executable_ask',game,
      milestoneId:milestone.id,ask:market.yes_ask_dollars,askSize:market.yes_ask_size_fp,
      allocation:directLeadFraction(game,leadSignal(game,market)||additionalLeadSignal(game,market)||
        cricketLeadSignal(game,market)||earlyLeadSignal(game,market),market)})]);
  game.verificationId=id;
  return true;
}
async function currentSell(ticker,positionsOverride=null,withMarket=false,maximumCount=Infinity){
  const [positions,market,book]=await Promise.all([positionsOverride||allOpenPositions(),kalshi('/markets/'+encodeURIComponent(ticker)),
    kalshi('/markets/'+encodeURIComponent(ticker)+'/orderbook').then(r=>({...r,checkedAt:Date.now()}))]);
  const held=Number(positions.market_positions?.find(p=>p.ticker===ticker)?.position_fp||0);
  const quote=cashoutQuote(book.orderbook_fp,Math.min(held,maximumCount),market.market?.fractional_trading_enabled===false);
  return withMarket?{quote,market:market.market,book:book.orderbook_fp,checkedAt:book.checkedAt}:quote;
}
const feeMetadata=new Map();
async function currentFeeSpec(market,{fresh=false}={}){
  const key=market?.event_ticker;
  if(!key)return null;
  let cached=feeMetadata.get(key);
  if(fresh||!cached||Date.now()-cached.at>60000){
    const value=(async()=>{
      const {event}=await kalshi('/events/'+encodeURIComponent(key));
      if(!event)return null;
      const seriesTicker=event.series_ticker||key.split('-')[0];
      const {series}=await kalshi('/series/'+encodeURIComponent(seriesTicker));
      return {event,series};
    })();
    value.catch(()=>{});cached={at:Date.now(),value};feeMetadata.set(key,cached);
  }
  try{const meta=await cached.value;return meta?takerFeeSpec(market,meta.event,meta.series):null}
  catch{feeMetadata.delete(key);return null}
}
// A held contract never inherits permission from its original fill. Re-read
// the exact fixture and selected statistic, including every leg of a combo.
async function verifiedPurchaseEntries(market,knownLegs=null,visited=new Set()){
  const reject=()=>{throw Object.assign(Error('Fresh independent external verification is mandatory for this contract'),{code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'})};
  if(!market?.ticker||visited.has(market.ticker)||visited.size>=32)reject();
  visited=new Set(visited);visited.add(market.ticker);
  const {rows:[attempt]}=await pool.query(`SELECT game_id,strategy,combo_legs FROM trade_attempts
    WHERE market_ticker=$1 AND status IN ('filled','combo_pending') ORDER BY created_at DESC LIMIT 1`,[market.ticker]);
  const legs=knownLegs||attempt?.combo_legs;
  if(Array.isArray(legs)&&legs.length>=2){
    const selected=market.mve_selected_legs;
    if(!Array.isArray(selected)||selected.length!==legs.length||new Set(legs.map(l=>l.market_ticker)).size!==legs.length||new Set(selected.map(l=>l.market_ticker)).size!==selected.length||
      selected.some(l=>l.side!=='yes'||!legs.some(x=>x.market_ticker===l.market_ticker&&x.event_ticker===l.event_ticker)))reject();
    const components=await Promise.all(legs.map(async leg=>{
      const {market:current}=await kalshi('/markets/'+encodeURIComponent(leg.market_ticker));
      if(current?.event_ticker!==leg.event_ticker)reject();
      return (await verifiedPurchaseEntries(current,null,visited))[0];
    }));
    if(components.some(e=>!independentEntryValid(e.game,e.market)))reject();
    const game={id:'combo:'+market.ticker,verificationId:randomUUID(),entryComponents:components};
    const requestedAt=Math.min(...components.map(e=>e.game.independentEntry.requestedAt));
    await auditTable();await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
      [game.verificationId,market.ticker,JSON.stringify({mode:'independently_verified_combo',
        components:components.map(e=>({market_ticker:e.market.ticker,verificationId:e.game.verificationId,proof:e.game.independentEntry}))})]);
    rememberIndependentEntry(game,market,game.verificationId,requestedAt);
    if(!independentEntryValid(game,market))reject();
    return [{game,market}];
  }
  if(!attempt?.game_id)reject();
  const {rows:[saved]}=await pool.query('SELECT milestone FROM lead_watch_milestones WHERE game_id=$1',[attempt.game_id]);
  const milestone=saved?.milestone;if(!milestone||milestone.id!==attempt.game_id)reject();
  if(!supportedScannerSport(milestone))reject();
  const raw=await liveMilestone(milestone.id);if(!raw)reject();raw._observed_at=new Date().toISOString();
  const game=gameState(milestone,raw);
  if(game.feedId!==milestone.id||!game.scoreKnown)reject();
  const signal=attempt.strategy==='over'?overSignal(game,market):leadSignal(game,market)||additionalLeadSignal(game,market)||
    cricketLeadSignal(game,market)||earlyLeadSignal(game,market);
  if(!signal)reject();
  if(attempt.strategy==='over'&&overCushion(game,market)===null)reject();
  const eventResponse=game.golf?await kalshi('/events/'+encodeURIComponent(market.event_ticker)+'?with_nested_markets=true'):null;
  const event=eventResponse?{...eventResponse.event,markets:eventResponse.markets||eventResponse.event?.markets}:undefined;
  if(await auditedOver(game,milestone,{market,event,allowUnavailable:true})!==true||!independentEntryValid(game,market))reject();
  return [{game,market}];
}
async function currentManualBuy(ticker,amountCents){
  const {rowCount:noOrigin}=await pool.query(
    "SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND strategy IN ('no','mention_no') AND status='filled' AND fill_count>0 LIMIT 1",[ticker]);
  const [positions,account,{market},bookResponse]=await Promise.all([
    allOpenPositions({strict:true}),accountBalance({fresh:true}),
    kalshi('/markets/'+encodeURIComponent(ticker)),kalshi('/markets/'+encodeURIComponent(ticker)+'/orderbook').then(r=>({...r,checkedAt:Date.now()}))]);
  const orderbook_fp=bookResponse.orderbook_fp;
  if(market?.ticker!==ticker)throw Error('Requested contract is unavailable');
  if(!allowsNewEntry(null,market))throw Object.assign(Error(entryExclusionReason(null,market)),{code:'LOCAL_ENTRY_EXCLUDED'});
  const position=positions.market_positions.find(p=>p.ticker===ticker);
  if(!(Number(position?.position_fp??position?.position)>0))throw Error('This contract is no longer held');
  const [fees,entryVerifications]=await Promise.all([currentFeeSpec(market,{fresh:true}),verifiedPurchaseEntries(market)]);
  const local=shardCash(account,marketShard({},market));
  const botNoRestricted=noOrigin>0;
  const quote=botNoRestricted?{reason:'YES purchase blocked: K entered NO on this contract. Buying YES would reverse the NO strategy.'}:
    manualPositionQuote(market,orderbook_fp,position,account,amountCents,local,fees);
  return {positions,position,account,market,book:orderbook_fp,fees,quote,botNoRestricted,entryVerifications,checkedAt:bookResponse.checkedAt};
}
async function lookupSubmittedOrder(ticker,id,createdAt){
  let cursor='';
  for(let page=0;page<5;page++){
    const q=new URLSearchParams({ticker,min_ts:String(Math.floor(new Date(createdAt).getTime()/1000)-60),limit:'1000'});
    if(cursor)q.set('cursor',cursor);
    const result=await kalshi('/portfolio/orders?'+q,{auth:true});
    const order=(result.orders||[]).find(item=>item.client_order_id===id);
    if(order)return order;
    cursor=result.cursor||'';if(!cursor)return null;
  }
  throw Error('Manual order history exceeds pagination safety limit');
}
function resolvedManualOrder(order){
  if(!order||!['executed','canceled','cancelled'].includes(order.status))return null;
  const filled=Number(order.fill_count_fp??order.fill_count??NaN);
  return Number.isFinite(filled)&&filled>=0?{filled,status:filled>0?'complete':'unfilled'}:null;
}
async function reconcileNoAttemptBlocks(){
 return reconcileUnresolvedNoOrders((...args)=>pool.query(...args),lookupSubmittedOrder,
   resolvedManualOrder,{onError:(row,error)=>console.warn('NO order reconciliation deferred:',
     row.market_ticker,error.message)});
}
async function manualSell(body){
  if(!/^[A-Z0-9-]{1,180}$/.test(body.ticker||'')||!Number.isFinite(body.price)||body.price<=0||body.price>=1||!/^[0-9a-f-]{36}$/.test(body.id||''))return json({error:'Invalid sale'},400);
  if(body.count!==undefined&&(!Number.isFinite(body.count)||body.count<=0))return json({error:'Invalid sale quantity'},400);
  await ensureManualSales();
  const client=await pool.connect();
  try{
    await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',['sell:'+body.ticker]);
    const existing=await client.query("SELECT * FROM manual_sales WHERE id=$1 OR (ticker=$2 AND status='pending')",[body.id,body.ticker]);
    if(existing.rows.length){
      const old=existing.rows[0];
      if(old.status==='pending'){
        const found=await lookupSubmittedOrder(body.ticker,old.id,old.created_at);
        const resolved=resolvedManualOrder(found);
        if(resolved){const {filled,status}=resolved;
          await client.query("UPDATE manual_sales SET status=$2,result=$3,updated_at=now() WHERE id=$1",[old.id,status,JSON.stringify(found)]);await client.query('COMMIT');
          if(filled>0)await invalidateBalance();return json({ok:true,filled});
        }
      }
      await client.query('ROLLBACK');return json({error:'Sale already submitted; awaiting reconciliation'},409)
    }
    const q=await currentSell(body.ticker,null,false,body.count??Infinity);
    if(!q||q.price<body.price){await client.query('ROLLBACK');return json({error:'Sale price changed or no buyer is available. Refresh and try again.'},409)}
    await client.query("INSERT INTO manual_sales(id,ticker,status) VALUES($1,$2,'pending')",[body.id,body.ticker]);await client.query('COMMIT');
    try{
      const result=await kalshi('/portfolio/events/orders',{method:'POST',auth:true,body:{ticker:body.ticker,client_order_id:body.id,side:'ask',count:q.count.toFixed(2),price:body.price.toFixed(4),time_in_force:'immediate_or_cancel',self_trade_prevention_type:'taker_at_cross',post_only:false,reduce_only:true}});
      const filled=Number(result.fill_count_fp??result.fill_count??result.order?.fill_count_fp??0);
      await pool.query("UPDATE manual_sales SET status=$2,result=$3,updated_at=now() WHERE id=$1",[body.id,filled>0?'complete':'unfilled',JSON.stringify(result)]);if(filled>0)await invalidateBalance();
      return json({ok:true,filled});
    }catch(e){const terminal=/^Kalshi (400|401|403|404|409|422) POST \/portfolio\/events\/orders/.test(String(e.message));
      if(terminal)await pool.query("UPDATE manual_sales SET status='unfilled',result=$2,updated_at=now() WHERE id=$1",[body.id,JSON.stringify({error:e.message})]);
      return json({error:terminal?'Sale rejected by Kalshi: '+e.message:'Sale response uncertain. It has been recorded; do not resubmit.'},terminal?409:502)}
  }finally{await client.query('ROLLBACK').catch(()=>{});client.release()}
}
async function manualBuyCombo(body){
  if(!live())return json({error:'New buying is paused'},403);
  if(!/^[A-Z0-9-]{1,180}$/.test(body.ticker||'')||!/^[0-9a-f-]{36}$/.test(body.id||'')||
    !Number.isInteger(body.amount_cents)||body.amount_cents<1||!Number.isFinite(body.price)||body.price<=0||body.price>=1)
    return json({error:'Invalid combo purchase'},400);
  await ensureManualCombos();
  const client=await pool.connect();
  try{
    await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',['combo-buy:'+body.ticker]);
    const prior=await client.query("SELECT * FROM manual_combo_buys WHERE id=$1 OR (ticker=$2 AND status='pending')",[body.id,body.ticker]);
    if(prior.rowCount){
      const old=prior.rows[0];
      if(old.status==='pending'){
        const order=await lookupSubmittedOrder(old.ticker,old.id,old.created_at);
        const resolved=resolvedManualOrder(order);
        if(resolved){const {filled,status}=resolved;
          await client.query("UPDATE manual_combo_buys SET status=$2,result=$3,updated_at=now() WHERE id=$1",[old.id,status,JSON.stringify(order)]);
          await client.query('COMMIT');if(filled>0)await invalidateBalance();return json({ok:true,filled});
        }
      }
      await client.query('ROLLBACK');return json({error:'Purchase already submitted; awaiting reconciliation'},409);
    }
    const {rows:[attempt]}=await client.query("SELECT combo_legs,strategy FROM trade_attempts WHERE market_ticker=$1 AND status='filled' AND combo_legs IS NOT NULL LIMIT 1",[body.ticker]);
    if(!attempt){await client.query('ROLLBACK');return json({error:'This is not a held combo'},404)}
    const [positions,account,marketResponse,bookResponse]=await Promise.all([allOpenPositions(),accountBalance({fresh:true}),
      kalshi('/markets/'+encodeURIComponent(body.ticker)),kalshi('/markets/'+encodeURIComponent(body.ticker)+'/orderbook')]);
    const position=positions.market_positions?.find(p=>p.ticker===body.ticker);
    const heldLegs=new Set((positions.market_positions||[]).filter(p=>Number(p.position_fp??p.position)>0).map(p=>p.ticker));
    if(!attempt.combo_legs.every(l=>heldLegs.has(l.market_ticker))){await client.query('ROLLBACK');return json({error:'A combo leg is no longer held'},409)}
    const entryVerifications=await verifiedPurchaseEntries(marketResponse.market,attempt.combo_legs);
    const shardBudget=shardCash(account,marketShard({},marketResponse.market))??0;
    const quote=manualComboQuote(marketResponse.market,bookResponse.orderbook_fp,position,account,
      comboHeldFraction(attempt.combo_legs),Math.min(body.amount_cents,shardBudget));
    if(!quote.count||quote.price>body.price){await client.query('ROLLBACK');return json({error:quote.reason||'Ask changed. Refresh the quote and try again.'},409)}
    await client.query("INSERT INTO manual_combo_buys(id,ticker,status) VALUES($1,$2,'pending')",[body.id,body.ticker]);
    await client.query('COMMIT');
    try{
      const result=await withEntryProfitFloor({ticker:body.ticker,reservationId:body.id,manual:true,count:quote.count,price:quote.price,
        maxCostCents:quote.max_cost_cents,
        fees:Math.max(2,2*Number(marketResponse.market.fee_multiplier_override||0)),strategy:attempt.strategy,
        bankroll:Number(account.balance)+Number(account.portfolio_value)},()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications,body:{ticker:body.ticker,
        client_order_id:body.id,side:'bid',count:quote.count.toFixed(2),price:quote.price.toFixed(4),
        time_in_force:'fill_or_kill',self_trade_prevention_type:'taker_at_cross',post_only:false}}));
      if(!result){await pool.query("UPDATE manual_combo_buys SET status='unfilled',result=$2,updated_at=now() WHERE id=$1",
        [body.id,JSON.stringify({error:'Below filled-order net profit floor'})]);return json({error:'Below filled-order net profit floor'},409)}
      const filled=Number(result.fill_count_fp??result.fill_count??result.order?.fill_count_fp??0);
      await pool.query("UPDATE manual_combo_buys SET status=$2,result=$3,updated_at=now() WHERE id=$1",[body.id,filled>0?'complete':'unfilled',JSON.stringify(result)]);
      if(filled>0)await invalidateBalance();
      return json({ok:true,filled});
    }catch(e){
      const terminal=e.code==='LOCAL_EXTERNAL_VERIFICATION_REQUIRED'||/^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
      if(terminal)await pool.query("UPDATE manual_combo_buys SET status='unfilled',result=$2,updated_at=now() WHERE id=$1",[body.id,JSON.stringify({error:e.message})]);
      return json({error:terminal?'No fill: '+e.message:'Purchase response uncertain. Do not resubmit until the order is reconciled.'},terminal?409:502);
    }
  }finally{await client.query('ROLLBACK').catch(()=>{});client.release()}
}
async function manualBuyPosition(body){
  if(!live())return json({error:'New buying is paused'},403);
  if(body.confirmed!==true||!/^[A-Z0-9-]{1,180}$/.test(body.ticker||'')||!/^[0-9a-f-]{36}$/.test(body.id||'')||
    !Number.isSafeInteger(body.amount_cents)||body.amount_cents<1||!Number.isFinite(body.price)||body.price<=0||body.price>=1||
    !Number.isFinite(body.count)||body.count<=0)return json({error:'Invalid confirmed purchase'},400);
  await ensureManualCombos();
  const client=await pool.connect();let released=false,dispatched=false;
  try{
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',['combo-buy:'+body.ticker]);
    const prior=await client.query("SELECT * FROM manual_combo_buys WHERE id=$1 OR (ticker=$2 AND status='pending')",[body.id,body.ticker]);
    if(prior.rowCount){
      const old=prior.rows[0];
      if(old.ticker!==body.ticker){await client.query('ROLLBACK');return json({error:'Purchase identifier already used'},409)}
      if(['complete','unfilled'].includes(old.status)){
        const r=old.result,filled=old.status==='unfilled'?0:Number(r?.fill_count_fp??r?.fill_count??r?.order?.fill_count_fp??r?.order?.fill_count??0);
        await client.query('ROLLBACK');return json({ok:true,filled});
      }
      if(old.status==='pending'){
        const order=await lookupSubmittedOrder(old.ticker,old.id,old.created_at),resolved=resolvedManualOrder(order);
        if(resolved){
          await client.query('UPDATE manual_combo_buys SET status=$2,result=$3,updated_at=now() WHERE id=$1',[old.id,resolved.status,JSON.stringify(order)]);
          await client.query('COMMIT');if(resolved.filled>0)await invalidateBalance();return json({ok:true,filled:resolved.filled});
        }
      }
      await client.query('ROLLBACK');return json({error:'Purchase already submitted; awaiting reconciliation'},409);
    }
    await client.query("INSERT INTO manual_combo_buys(id,ticker,status,result) VALUES($1,$2,'pending',$3)",
      [body.id,body.ticker,JSON.stringify({manual:true,confirmed_amount_cents:body.amount_cents,confirmed_price:body.price,count:body.count})]);
    await client.query('COMMIT');client.release();released=true;
    const reject=async message=>{
      await pool.query("UPDATE manual_combo_buys SET status='unfilled',result=$2,updated_at=now() WHERE id=$1",[body.id,JSON.stringify({error:message})]);
      return json({error:message},409);
    };
    let current=await currentManualBuy(body.ticker,body.amount_cents);
    if(current.botNoRestricted)return reject(current.quote.reason);
    // A manual addition uses the amount the user confirmed, with actual cash
    // and depth limits. Automatic strategy allocations do not size this order.
    const desired=manualPositionQuote(current.market,current.book,current.position,current.account,
      body.amount_cents,Number(current.account.balance),current.fees);
    const shard=marketShard({},current.market),local=shardCash(current.account,shard);
    if(desired.count&&local!==null&&local<desired.max_cost_cents&&transferPlan(current.account,shard,desired.max_cost_cents)){
      const transferId=await ensureShardFunding({strategy:'manual'},current.market,current.market,current.account,desired.max_cost_cents);
      if(transferId)await awaitShardCash({destination:shard,desiredCents:desired.max_cost_cents,transferId,
        lookup:async id=>(await kalshi('/portfolio/intra_exchange_instance_transfers/'+encodeURIComponent(id),{auth:true})).transfer,
        readBalance:()=>accountBalance({fresh:true}),timeoutMs:5000});
      current=await currentManualBuy(body.ticker,body.amount_cents);
    }
    const q=current.quote;
    if(!q.count||q.price>body.price)return reject(q.reason||'Ask increased. Review and confirm a fresh quote.');
    q.count=Math.min(q.count,body.count);
    if(q.count<(current.market.fractional_trading_enabled===false?1:.01))return reject('Confirmed quantity is too small');
    try{
      const result=await withEntryProfitFloor({ticker:body.ticker,reservationId:body.id,manual:true,
        count:q.count,price:q.price,fees:Math.max(2,2*current.fees.multiplier),
        maxCostCents:estimatedCostCents(q.count,q.price,Math.max(2,2*current.fees.multiplier))+1},
        ()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications:current.entryVerifications,
        beforeDispatch:()=>{if(Date.now()-current.checkedAt>30000)throw Object.assign(Error('Manual purchase quote expired; review a fresh quote'),{code:'LOCAL_MANUAL_QUOTE_EXPIRED'})},onDispatch:()=>{dispatched=true},
        body:{ticker:body.ticker,client_order_id:body.id,side:'bid',count:q.count.toFixed(2),price:q.price.toFixed(4),
          time_in_force:'fill_or_kill',self_trade_prevention_type:'taker_at_cross',post_only:false}}));
      if(!result)return reject('This contract is no longer held');
      const rawFilled=result.fill_count_fp??result.fill_count??result.order?.fill_count_fp??result.order?.fill_count;
      const filled=rawFilled==null?NaN:Number(rawFilled),resolved=resolvedManualOrder(result.order||result);
      const complete=Number.isFinite(filled)&&filled>=q.count-.005||Boolean(resolved);
      const status=complete?(filled>0?'complete':'unfilled'):'pending';
      await pool.query('UPDATE manual_combo_buys SET status=$2,result=$3,updated_at=now() WHERE id=$1',
        [body.id,status,JSON.stringify(result)]);
      if(filled>0)await invalidateBalance();
      return json({ok:true,filled:Number.isFinite(filled)?filled:0,pending:!complete,
        message:complete?undefined:'Purchase submitted; awaiting exchange confirmation. Wait for reconciliation before submitting again.'},complete?200:202);
    }catch(e){
      const terminal=!dispatched||e.code==='LOCAL_EXTERNAL_VERIFICATION_REQUIRED'||e.code==='LOCAL_MANUAL_QUOTE_EXPIRED'||/^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
      if(terminal)await pool.query("UPDATE manual_combo_buys SET status='unfilled',result=$2,updated_at=now() WHERE id=$1",[body.id,JSON.stringify({error:e.message})]);
      return json({error:terminal?'No fill: '+e.message:'Purchase response uncertain. Wait for reconciliation before submitting again.'},terminal?409:502);
    }
  }catch(e){
    if(released&&!dispatched)await pool.query("UPDATE manual_combo_buys SET status='unfilled',result=$2,updated_at=now() WHERE id=$1",[body.id,JSON.stringify({error:String(e.message)})]);
    throw e;
  }finally{if(!released){await client.query('ROLLBACK').catch(()=>{});client.release()}}
}
async function reconcilePendingManualOrders(){
  await ensureManualCombos();
  await ensureManualSales();
  const tables=['manual_sales','manual_combo_buys'];
  for(const table of tables){
    const {rows}=await pool.query(`SELECT id,ticker,created_at FROM ${table} WHERE status='pending' ORDER BY created_at LIMIT 10`);
    for(const row of rows)try{
      const order=await lookupSubmittedOrder(row.ticker,row.id,row.created_at);
      const result=resolvedManualOrder(order);if(!result)continue;
      const updated=await pool.query(`UPDATE ${table} SET status=$2,result=$3,updated_at=now() WHERE id=$1 AND status='pending' RETURNING id`,
        [row.id,result.status,JSON.stringify(order)]);
      if(updated.rowCount&&result.filled>0)await invalidateBalance();
    }catch(e){console.warn('Manual order reconciliation deferred:',table,row.ticker,e.message)}
  }
}
async function syncTradeHistory(settlements){
  await ensureExitFills();
  await ensureManualCombos();
  await ensureManualSales();
  const {rows:[config]}=await pool.query('SELECT started_at FROM trade_history_config WHERE id=1');
  if(!config)return;
  await upgradeTables();
  await pool.query('ALTER TABLE trade_history ADD COLUMN IF NOT EXISTS reconciled_at timestamptz');
  await pool.query(`CREATE TABLE IF NOT EXISTS history_reconciliation_work (trade_id uuid PRIMARY KEY,last_attempt_at timestamptz NOT NULL)`);
  const {rows:pending}=await pool.query(`SELECT a.id,a.market_ticker,a.sport,a.strategy,a.order_id,a.fill_count,a.created_at,a.combo_legs,
      u.order_id AS upgrade_order_id,u.fill_count AS upgrade_fill_count,
      ru.order_id AS robust_upgrade_order_id,ru.fill_count AS robust_upgrade_fill_count,
      eu.order_id AS external_upgrade_order_id,eu.fill_count AS external_upgrade_fill_count,
      du.order_id AS double_upgrade_order_id,du.fill_count AS double_upgrade_fill_count,
      cu.order_id AS combo_upgrade_order_id,cu.fill_count AS combo_upgrade_fill_count,
      (SELECT SUM(e.filled_count) FROM exit_fill_ledger e WHERE e.market_ticker=a.market_ticker) AS expected_sold,
      g.sport_family,g.status AS game_status,COALESCE(g.title,'Sports game') AS teams
    FROM trade_attempts a LEFT JOIN game_snapshots g ON g.id=a.game_id
      LEFT JOIN position_upgrades u ON u.original_id=a.id AND u.status='filled'
      LEFT JOIN robust_over_upgrades ru ON ru.original_id=a.id AND ru.status='filled'
      LEFT JOIN external_cushion_upgrades eu ON eu.original_id=a.id AND eu.status='filled'
      LEFT JOIN double_cushion_upgrades du ON du.original_id=a.id AND du.status='filled'
      LEFT JOIN combo_upgrades cu ON cu.original_id=a.id AND cu.status='filled'
      LEFT JOIN history_reconciliation_work hw ON hw.trade_id=a.id
    WHERE a.created_at>=$1 AND a.status='filled' AND
      (NOT EXISTS (SELECT 1 FROM trade_history h WHERE h.id=a.id AND h.reconciled_at>=GREATEST(a.updated_at,
        COALESCE(u.updated_at,a.updated_at),COALESCE(ru.updated_at,a.updated_at),COALESCE(eu.updated_at,a.updated_at),COALESCE(du.updated_at,a.updated_at),COALESCE(cu.updated_at,a.updated_at),
        COALESCE((SELECT max(s.updated_at) FROM manual_sales s WHERE s.ticker=a.market_ticker AND s.status='complete'),a.updated_at),
        COALESCE((SELECT max(b.updated_at) FROM manual_combo_buys b WHERE b.ticker=a.market_ticker AND b.status='complete'),a.updated_at),
        COALESCE((SELECT max(e.updated_at) FROM exit_fill_ledger e WHERE e.market_ticker=a.market_ticker),a.updated_at))))
    ORDER BY hw.last_attempt_at ASC NULLS FIRST,a.created_at DESC LIMIT 50`,[config.started_at]);
  if(!pending.length)return;
  await pool.query(`INSERT INTO history_reconciliation_work(trade_id,last_attempt_at)
    SELECT id,clock_timestamp() FROM unnest($1::uuid[]) id
    ON CONFLICT(trade_id) DO UPDATE SET last_attempt_at=EXCLUDED.last_attempt_at`,[pending.map(row=>row.id)]);
  const settled=new Map(settlements.map(item=>[item.ticker,item]));
  const direct=settlementLookupCandidates(pending,settled,Date.now(),Math.floor(Date.now()/30000)*5);
  if(direct.length){
    for(const item of direct){
      const ticker=item.market_ticker;
      const result=await kalshi('/portfolio/settlements?'+new URLSearchParams({ticker,limit:'100'}),{auth:true});
      const match=(result.settlements||[]).find(item=>item.ticker===ticker);
      if(match)settled.set(ticker,match);
    }
  }
  // The fills API accepts one ticker, not a comma-joined list. Query each
  // unfinished or exited trade separately so its buy and sale both reconcile.
  const {rows:manualSales}=await pool.query("SELECT ticker,result,created_at FROM manual_sales WHERE status='complete' AND ticker=ANY($1::text[])",[pending.map(item=>item.market_ticker)]);
  const {rows:manualComboBuys}=await pool.query("SELECT ticker,result FROM manual_combo_buys WHERE status='complete' AND ticker=ANY($1::text[])",[pending.map(item=>item.market_ticker)]);
  const {rows:exitOrders}=await pool.query('SELECT market_ticker,order_id FROM exit_fill_ledger WHERE market_ticker=ANY($1::text[])',[pending.map(item=>item.market_ticker)]);
  const manualByTicker=new Map();
  for(const sale of manualSales){
    const fill=manualSaleFill(sale);
    if(!fill)continue;
    const list=manualByTicker.get(sale.ticker)||[];
    list.push(fill);
    manualByTicker.set(sale.ticker,list);
  }
  const tickers=[...new Set(pending.map(item=>item.market_ticker))];
  tickers.sort((a,b)=>Number(manualByTicker.has(b))-Number(manualByTicker.has(a)));
  for(const ticker of tickers){
    const allFills=[];
    let cursor='',complete=false;
    for(let pageNumber=0;pageNumber<10;pageNumber++){
      const query=new URLSearchParams({ticker,min_ts:String(Math.floor(new Date(config.started_at).getTime()/1000)),limit:'1000'});
      if(cursor)query.set('cursor',cursor);
      const result=await kalshi('/portfolio/fills?'+query,{auth:true});
      allFills.push(...result.fills||[]);cursor=result.cursor||'';
      if(!cursor){complete=true;break}
    }
    if(!complete)throw Error('Trade history fills exceed pagination safety limit');
    const manualFills=manualByTicker.get(ticker)||[];
    const known=new Set(allFills.map(fill=>fill.order_id));
    const fills=reconcileManualSaleFills(allFills,manualFills,[...exitOrders.filter(e=>e.market_ticker===ticker).map(e=>e.order_id),...manualSales.filter(e=>e.ticker===ticker).map(e=>e.result?.order?.order_id||e.result?.order_id)]).concat(manualFills.filter(fill=>!known.has(fill.order_id)));
    const addOns=manualComboBuys.filter(b=>b.ticker===ticker).map(b=>({order_id:b.result?.order?.order_id||b.result?.order_id,
      fill_count:Number(b.result?.fill_count_fp??b.result?.fill_count??b.result?.order?.fill_count_fp??b.result?.order?.fill_count)}));
    for(const entry of pending.filter(item=>item.market_ticker===ticker)){
      const completed=entry.strategy==='no'?completedNoTrade(entry,fills,settled.get(ticker)):
        completedTrade({...entry,manual_combo_buys:addOns},fills,settled.get(ticker));
      if(!completed)continue;
      const sport=([['basketball','Basketball'],['hockey','Hockey'],['football','Football'],['baseball','Baseball'],['soccer','Soccer'],['tennis','Tennis']]
        .find(([family])=>String(entry.sport_family||'').includes(family))||[])[1]||entry.sport;
      await pool.query(`INSERT INTO trade_history(id,market_ticker,sport,teams,occurred_at,profit_cents,outcome,reconciled_at)
        VALUES($1,$2,$3,$4,$5,$6,$7,clock_timestamp()) ON CONFLICT(id) DO UPDATE SET
          occurred_at=EXCLUDED.occurred_at,profit_cents=EXCLUDED.profit_cents,outcome=EXCLUDED.outcome,reconciled_at=EXCLUDED.reconciled_at`,
        [entry.id,entry.market_ticker,entry.combo_legs?.length?`${entry.combo_legs.length}-pick combo`:sport,
          entry.combo_legs?.length?entry.combo_legs.map(l=>l.title).join(' / '):entry.teams,completed.occurredAt,completed.profitCents,completed.outcome]);
    }
  }
}
async function syncSettlementAlerts(){
  if(!configured())return;
  // A second scanner instance cannot poll and enqueue the same records simultaneously.
  const claim=await pool.query(`UPDATE settlement_poll SET last_check=now() WHERE id=1 AND last_check<now()-interval '30 seconds' RETURNING id`);
  if(!claim.rowCount)return;
  // Account-wide History includes purchases made directly on Kalshi, not only
  // those in bot trade_attempts. Import both live and archived fills before
  // publishing exchange-authoritative realized profit or loss.
  try{
    const progress=await syncAccountHistory({query:(...args)=>pool.query(...args),
      fetchPage:path=>kalshi(path,{auth:true})});
    if(!progress.skipped)console.info('Account-wide history import:',JSON.stringify(progress));
  }catch(error){
    console.warn('Account-wide history import deferred:',error.message);
    await pool.query('UPDATE account_history_sync SET last_error=$1,updated_at=now() WHERE id=1',
      [String(error.message).slice(0,250)]).catch(()=>{});
  }
  // Position accounting is read-only until its fee semantics are calibrated
  // against actual, already verified transaction history.
  try{
    const result=await syncAccountPositions({query:(...args)=>pool.query(...args),
      fetchPage:path=>kalshi(path,{auth:true})});
    if(!result.skipped)console.info('Kalshi settled position import:',JSON.stringify(result));
    const published=await publishVerifiedPositions({query:(...args)=>pool.query(...args)});
    if(published.status==='published')console.info('Calibrated Kalshi position PnL published:',JSON.stringify(published));
  }catch(error){console.warn('Kalshi settled position import deferred:',error.message)}
  try{
    const observedSettlements=[];
    const held=await pool.query(`SELECT DISTINCT market_ticker FROM trade_attempts WHERE status='filled' AND created_at>now()-interval '14 days'`);
    const tickers=new Set(held.rows.map(r=>r.market_ticker));
    if(tickers.size){
      let cursor='';const minTs=Math.floor(Date.now()/1000)-48*3600;
      for(let pageNumber=0;pageNumber<5;pageNumber++){
        const query=new URLSearchParams({limit:'1000',min_ts:String(minTs)});if(cursor)query.set('cursor',cursor);
        const result=await kalshi('/portfolio/settlements?'+query,{auth:true});
        observedSettlements.push(...result.settlements||[]);
        for(const s of result.settlements||[]){
          if(!tickers.has(s.ticker))continue;
          const profit=favorableSettlement(s),settled=new Date(s.settled_time);
          if(!profit||!Number.isFinite(settled.getTime()))continue;
          const inserted=await pool.query(`INSERT INTO settlement_alerts(ticker,settled_time,profit_cents) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id`,[s.ticker,settled,profit]);
          if(inserted.rows[0])await pool.query(`INSERT INTO push_deliveries(alert_id,endpoint) SELECT $1,endpoint FROM push_subscriptions WHERE created_at<=$2 ON CONFLICT DO NOTHING`,[inserted.rows[0].id,settled]);
        }
        cursor=result.cursor||'';if(!cursor)break;
      }
    }
    try{await reconcilePendingManualOrders()}catch(e){console.error('Manual order reconciliation deferred:',e)}
    try{await syncTradeHistory(observedSettlements)}catch(e){console.error('Trade history reconciliation deferred:',e)}
  }catch(e){console.error('Settlement polling failed:',e);await pool.query(`UPDATE settlement_poll SET last_check=to_timestamp(0) WHERE id=1`).catch(()=>{})}
  const due=await pool.query(`SELECT d.alert_id,d.endpoint,s.subscription,a.ticker,a.profit_cents FROM push_deliveries d JOIN push_subscriptions s USING(endpoint) JOIN settlement_alerts a ON a.id=d.alert_id WHERE d.status='pending' AND d.next_attempt<=now() ORDER BY d.alert_id LIMIT 15`);
  await Promise.all(due.rows.map(async row=>{
    try{
      const status=await deliverPush(row.subscription,{type:'profitable-settlement',id:row.alert_id,body:`${row.ticker} settled profitably · $${(row.profit_cents/100).toFixed(2)} net`},pushIdentity());
      if(status===201||status===202)await pool.query(`UPDATE push_deliveries SET status='sent',attempts=attempts+1 WHERE alert_id=$1 AND endpoint=$2`,[row.alert_id,row.endpoint]);
      else if(status===404||status===410)await pool.query('DELETE FROM push_subscriptions WHERE endpoint=$1',[row.endpoint]);
      else throw Error(`Push provider returned ${status}`);
    }catch(e){console.error('Push delivery failed:',String(e.message));await pool.query(`UPDATE push_deliveries SET attempts=attempts+1,next_attempt=now()+interval '1 minute'*LEAST(60,power(2,LEAST(attempts,6))) WHERE alert_id=$1 AND endpoint=$2`,[row.alert_id,row.endpoint]).catch(()=>{})}
  }));
}
async function allOpenPositions({strict=false}={}){
  const market_positions=[];let cursor='';
  for(let page=0;page<100;page++){
    const q=new URLSearchParams({settlement_status:'unsettled',count_filter:'position',limit:'1000'});
    if(cursor)q.set('cursor',cursor);
    const result=await kalshi('/portfolio/positions?'+q,{auth:true});
    if(strict&&!Array.isArray(result.market_positions))throw Error('Verified over exposure requires a complete position response');
    market_positions.push(...(result.market_positions||[]));
    cursor=result.cursor||'';if(!cursor)return {market_positions};
  }
  throw Error('Open positions exceed the pagination safety limit');
}
// Serialize final buy decisions across the scan's parallel singles, weather and
// combo jobs. Count the same filled, open positions shown on the dashboard;
// recent in-flight attempts occupy a slot until Kalshi reports their fill.
async function withEntryProfitFloor({ticker,reservationId=null,pendingQuoteId=null,count,price,fees,strategy,fraction,bankroll,game,market,manual=false,maxCostCents},send){
  await Promise.all([ensureManualCombos(),upgradeTables()]);
  for(;;){
    const client=await pool.connect();let busy=false;
    try{
      await client.query('BEGIN');
      const {rows:[lock]}=await client.query('SELECT pg_try_advisory_xact_lock(83027546) AS acquired');
      if(!lock.acquired){busy=true;await client.query('ROLLBACK')}
      else{
        const noncushionedPlayer=game?.overVerification?.route==='noncushioned_player_two_proof';
        const positions=await allOpenPositions({strict:true});
        const latestAccount=await accountBalance({fresh:true});
        const latestCash=Number(latestAccount?.balance),latestBankroll=latestCash+Number(latestAccount?.portfolio_value);
        const estimated=estimatedCostCents(count,price,fees);
        const debit=manual?Math.max(estimated,Number(maxCostCents)):estimated;
        if(!Number.isFinite(latestCash)||latestCash<0||!Number.isFinite(latestBankroll)||latestBankroll<=0||
          !Number.isFinite(debit)||debit<=0||debit>Math.floor(latestCash)||debit>Math.floor(latestBankroll)){
          await client.query('COMMIT');return null;
        }
        const stakeLimit=manual?MAX_TRADE_CENTS:tradeBudgetCents({strategy,game,market,price},latestBankroll);
        if(debit>stakeLimit){await client.query('COMMIT');return null}
        let openCost=0;
        for(const position of positions.market_positions){
          if(Number(position.position_fp??position.position)===0)continue;
          const cost=Number(position.market_exposure_dollars),paid=Number(position.fees_paid_dollars);
          if(position.market_exposure_dollars==null||position.fees_paid_dollars==null||
            !Number.isFinite(cost)||!Number.isFinite(paid)||cost<0||paid<0){
            await client.query('COMMIT');return null;
          }
          openCost+=Math.ceil(100*cost-1e-8)+Math.ceil(100*paid-1e-8);
        }
        // Uncertain fills and accepted RFQs can precede the positions feed.
        // Reserve their potential debit until the existing reconciliation finishes.
        const outstanding=await client.query(`SELECT count,limit_price FROM trade_attempts
          WHERE id IS DISTINCT FROM $1::uuid AND status IN ('reserved','check_order','retrying','combo_pending')
          UNION ALL SELECT NULL,NULL FROM manual_combo_buys WHERE id IS DISTINCT FROM $1::uuid AND status='pending'
          UNION ALL SELECT NULL,NULL FROM combo_upgrades WHERE quote_id IS DISTINCT FROM $2 AND status IN ('pending','uncertain')
          UNION ALL SELECT count,limit_price FROM position_upgrades WHERE id IS DISTINCT FROM $1::uuid AND status IN ('reserved','check_order')
          UNION ALL SELECT count,limit_price FROM robust_over_upgrades WHERE id IS DISTINCT FROM $1::uuid AND status IN ('reserved','check_order')
          UNION ALL SELECT count,limit_price FROM external_cushion_upgrades WHERE id IS DISTINCT FROM $1::uuid AND status IN ('reserved','check_order')
          UNION ALL SELECT count,limit_price FROM double_cushion_upgrades WHERE id IS DISTINCT FROM $1::uuid AND status IN ('reserved','check_order')`,[reservationId,pendingQuoteId]);
        const pendingCost=outstanding.rows.reduce((sum,row)=>sum+(row.count==null?MAX_TRADE_CENTS:
          estimatedCostCents(Number(row.count),Number(row.limit_price),Math.max(2,fees))),0);
        if(!Number.isFinite(pendingCost)||debit+pendingCost>latestCash||debit+pendingCost+openCost>latestBankroll){
          await client.query('COMMIT');return null;
        }
        if(manual){
          if(netSettlementProfitCents(count,price,fees)<minimumProfitCents(strategy,latestBankroll,'',NaN,0,{costCents:debit})){
            await client.query('COMMIT');return null;
          }
          const held=positions.market_positions.find(p=>p.ticker===ticker&&Number(p.position_fp??p.position)>0);
          const exposure=Number(held?.market_exposure_dollars),paidFees=Number(held?.fees_paid_dollars);
          if(!held||held.market_exposure_dollars==null||held.fees_paid_dollars==null||
            !Number.isFinite(exposure)||exposure<0||!Number.isFinite(paidFees)||paidFees<0||
            Math.ceil((exposure+paidFees)*100)+debit>Math.floor(latestBankroll)){
            await client.query('COMMIT');return null;
          }
          const result=await send();await client.query('COMMIT');return result;
        }
        const pendingManual=await client.query("SELECT 1 FROM manual_combo_buys WHERE ticker=$1 AND status='pending' LIMIT 1",[ticker]);
        if(pendingManual.rowCount){await client.query('COMMIT');return null}
        if(strategy==='over'&&fraction>=.45){
          const held=positions.market_positions?.find(p=>p.ticker===ticker);
          const remaining=held?remainingVerifiedOverCents(held,latestBankroll,fraction):Math.floor(latestBankroll*automaticEntryFraction({strategy,fraction,game}));
          if(estimatedCostCents(count,price,fees)>remaining){await client.query('COMMIT');return null}
        }
        const {rows}=await client.query(`SELECT market_ticker,status FROM trade_attempts
          WHERE status='filled' OR status IN ('reserved','check_order','retrying','combo_pending')
            AND updated_at>now()-interval '2 minutes'`);
        if(noncushionedPlayer){
          const {rows:tagged}=await client.query(
            "SELECT market_ticker,status,reason FROM trade_attempts WHERE status IN ('filled','reserved','check_order','retrying','combo_pending') AND (reason ILIKE '%Non-cushioned player prop%' OR market_ticker ~* '^KX[A-Z0-9]+(REB|AST|3PT|STL|BLK|GOALS|SAVES|SOG|HITS|HR)-')");
          const {rows:resolved}=await client.query(
            'SELECT DISTINCT ticker FROM account_history_settlements WHERE ticker=ANY($1::text[])',
            [tagged.map(r=>r.market_ticker)]);
          const open=openNoncushionedPlayerTickers(positions.market_positions,tagged,
            new Set(resolved.map(r=>r.ticker)));
          // The current reserved order already occupies one of these slots.
          // Another five unsettled positions must therefore reject this one.
          if(!open||!open.has(ticker)||open.size>5){
            await client.query('COMMIT');return null;
          }
        }
        const appliedFraction=automaticEntryFraction({strategy,fraction,game});
        if(debit>Math.floor(latestBankroll*appliedFraction)){
          await client.query('COMMIT');return null;
        }
        const required=minimumProfitCents(strategy,latestBankroll,'',NaN,filledOrderGateCount(positions,rows,ticker),{game,market,costCents:debit});
        if(netSettlementProfitCents(count,price,fees)<required){await client.query('COMMIT');return null}
        const result=await send();
        await client.query('COMMIT');
        return result;
      }
    }catch(e){await client.query('ROLLBACK').catch(()=>{});throw e}
    finally{client.release()}
    if(busy)await new Promise(resolve=>setTimeout(resolve,100));
  }
}
async function ensureStaleReviewTable(){
  await pool.query('CREATE TABLE IF NOT EXISTS sports_stale_reviews ('+
    'game_id text PRIMARY KEY, checked_at timestamptz NOT NULL, outcome text NOT NULL)');
}
async function prunePreviouslyFinished(milestones){
  await ensureStaleReviewTable();
  const {rows}=await pool.query("SELECT game_id,checked_at,outcome FROM sports_stale_reviews "+
    "WHERE outcome='terminal' AND checked_at>now()-interval '24 hours'");
  return retainedAfterStaleReview(milestones,rows);
}
async function milestones(){
  await pool.query(`CREATE TABLE IF NOT EXISTS sports_discovery_cache (
    id integer PRIMARY KEY, milestones jsonb NOT NULL, discovered_at timestamptz NOT NULL)`);
  await pool.query('ALTER TABLE sports_discovery_cache ADD COLUMN IF NOT EXISTS full_discovered_at timestamptz');
  const {rows:[cached]}=await pool.query(`SELECT milestones FROM sports_discovery_cache
    WHERE id=1 AND discovered_at>now()-interval '60 seconds'`);
  if(cached)return (await prunePreviouslyFinished(cached.milestones)).filter(supportedScannerSport);
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const {rows:[claim]}=await client.query('SELECT pg_try_advisory_xact_lock(83027547) AS acquired');
    if(!claim.acquired){
      const {rows:[stale]}=await client.query('SELECT milestones FROM sports_discovery_cache WHERE id=1');
      if(stale){await client.query('ROLLBACK');return (await prunePreviouslyFinished(stale.milestones)).filter(supportedScannerSport)}
      await client.query('SELECT pg_advisory_xact_lock(83027547)');
    }
    // A competing instance may have filled the cache before this claim.
    const {rows:[current]}=await client.query(`SELECT milestones FROM sports_discovery_cache
      WHERE id=1 AND discovered_at>now()-interval '60 seconds'`);
    if(current){await client.query('COMMIT');return (await prunePreviouslyFinished(current.milestones)).filter(supportedScannerSport)}
    const {rows:[previous]}=await client.query('SELECT milestones,full_discovered_at FROM sports_discovery_cache WHERE id=1');
    const started=Date.now(),catalog=await refreshDiscovery(kalshi,previous),
      found=await prunePreviouslyFinished(catalog.milestones);
    await client.query(`INSERT INTO sports_discovery_cache(id,milestones,discovered_at,full_discovered_at) VALUES(1,$1,clock_timestamp(),$2)
      ON CONFLICT(id) DO UPDATE SET milestones=EXCLUDED.milestones,discovered_at=EXCLUDED.discovered_at,full_discovered_at=EXCLUDED.full_discovered_at`,[JSON.stringify(found),catalog.full_discovered_at]);
    await client.query('COMMIT');
    console.info('Sports discovery:',JSON.stringify({milestones:found.length,elapsedMs:Date.now()-started}));
    return found;
  }catch(e){await client.query('ROLLBACK').catch(()=>{});throw e}
  finally{client.release()}
}
async function liveBatch(ms){
  ms=ms.filter(supportedScannerSport);
  const started=Date.now();
  const map=new Map(),groups=[];
  for(let i=0;i<ms.length;i+=20)groups.push(ms.slice(i,i+20));
  const results=await mapBatches(groups,12,async group=>{const q=new URLSearchParams();group.forEach(m=>q.append('milestone_ids',m.id));
    let list=[];try{list=(await kalshi('/live_data/batch?'+q)).live_datas||[]}catch(e){
      if(!/^Kalshi (400|404|405) /.test(String(e.message)))throw e;
      console.warn('Live batch unsupported; using bounded individual requests:',e.message);
      for(const m of group){try{const result=await kalshi('/live_data/milestone/'+encodeURIComponent(m.id));if(result.live_data)list.push(result.live_data)}catch(error){if(/Kalshi 429 /.test(String(error.message)))throw error}}
    }
    return {list,observedAt:new Date().toISOString()};});
  results.forEach(({list,observedAt})=>list.forEach(d=>map.set(d.milestone_id,{...d,_observed_at:observedAt})));
  const cachedScores=ms.map(m=>map.get(m.id)).filter(Boolean);
  if(cachedScores.length){
    await ensureLeadWatch();
    await pool.query(`UPDATE lead_watch_milestones w SET live_score=s.data
      FROM jsonb_to_recordset($1::jsonb) AS s(id text,data jsonb)
      WHERE w.game_id=s.id AND (w.live_score IS NULL OR w.live_score->>'_observed_at'<s.data->>'_observed_at')`,
      [JSON.stringify(cachedScores.map(data=>({id:data.milestone_id,data})))]);
  }
  if(ms.length>100)console.info('Live batch:',JSON.stringify({milestones:ms.length,groups:groups.length,returned:map.size,elapsedMs:Date.now()-started}));
  return map;
}
// Revalidate a bounded set of old fixtures against fresh Kalshi live data.
// A confirmed terminal fixture leaves discovery only, not historical records.
async function refreshStaleMilestones(milestones){
  await ensureStaleReviewTable();
  const {rows:reviews}=await pool.query('SELECT game_id,checked_at,outcome FROM sports_stale_reviews '+
    'WHERE game_id=ANY($1::text[])',[milestones.map(m=>m.id)]);
  const now=Date.now(),batch=selectStaleReviews(milestones,reviews,now);
  if(!batch.length)return {milestones:retainedAfterStaleReview(milestones,reviews,now),recoveredIds:new Set()};
  let fresh;
  try{fresh=await liveBatch(batch)}
  catch(error){
    console.warn('Stale milestone refresh deferred; retaining unverified candidates:',error.message);
    return {milestones:retainedAfterStaleReview(milestones,reviews,now),recoveredIds:new Set()};
  }
  const checkedAt=new Date(),outcomes=batch.map(m=>({game_id:m.id,
    checked_at:checkedAt.toISOString(),outcome:classifyStaleLive(m,fresh.get(m.id),checkedAt.getTime())}));
  const placeholder=n=>String.fromCharCode(36)+n;
  const values=outcomes.map((_,i)=>'('+placeholder(i*3+1)+','+placeholder(i*3+2)+'::timestamptz,'+placeholder(i*3+3)+')').join(',');
  await pool.query('INSERT INTO sports_stale_reviews(game_id,checked_at,outcome) VALUES '+values+
    ' ON CONFLICT(game_id) DO UPDATE SET checked_at=EXCLUDED.checked_at,outcome=EXCLUDED.outcome',
    outcomes.flatMap(r=>[r.game_id,r.checked_at,r.outcome]));
  const removed=outcomes.filter(r=>r.outcome==='terminal').map(r=>r.game_id);
  if(removed.length){
    await pool.query('UPDATE sports_discovery_cache SET milestones=COALESCE(('+
      'SELECT jsonb_agg(m) FROM jsonb_array_elements(milestones) m '+
      "WHERE NOT (m->>'id'=ANY($1::text[]))), '[]'::jsonb) WHERE id=1",[removed]);
  }
  console.info('Stale milestone refresh:',JSON.stringify({checked:outcomes.length,
    recovered:outcomes.filter(r=>r.outcome==='live').length,pruned:removed.length,
    retry:outcomes.filter(r=>r.outcome==='unknown').length}));
  return {milestones:retainedAfterStaleReview(milestones,[...reviews.filter(r=>
    !outcomes.some(o=>o.game_id===r.game_id)),...outcomes],checkedAt.getTime()),
    recoveredIds:new Set(outcomes.filter(r=>r.outcome==='live').map(r=>r.game_id))};
}
async function liveMilestone(id,options={}){
  const path='/live_data/milestone/'+encodeURIComponent(id);
  try{return (await kalshi(path+'?include_player_stats=true',options)).live_data}
  catch(e){if(!/^Kalshi (400|404) /.test(String(e.message)))throw e;return (await kalshi(path,options)).live_data}
}
const eventCache=new Map();
async function marketMap(tickers){
  const map=new Map();const list=[...new Set(tickers)].filter(Boolean).filter(t=>{const cached=eventCache.get(t);if(cached&&Date.now()-cached.at<7000){map.set(t,{...cached.event,markets:(cached.event.markets||[]).filter(m=>!marketExpired(m))});return false}return true});
  const started=Date.now(),chunks=[];
  for(let i=0;i<list.length;i+=35)chunks.push(list.slice(i,i+35));
  const results=await mapBatches(chunks,8,chunk=>kalshi('/events?'+new URLSearchParams({tickers:chunk.join(','),with_nested_markets:'true',limit:'200',status:'open'})));
  for(const result of results)for(const e of result.events||[]){
    const open={...e,markets:(e.markets||[]).filter(m=>!marketExpired(m))};
    map.set(e.event_ticker,open);eventCache.set(e.event_ticker,{event:open,at:Date.now()});
  }
  if(list.length>100)console.info('Event market map:',JSON.stringify({tickers:list.length,requests:chunks.length,elapsedMs:Date.now()-started}));
  for(const [ticker,item] of eventCache)if(Date.now()-item.at>30000)eventCache.delete(ticker);return map;
}
async function reserve(signal,game,event,market,count,price,balance){
  // A hard purchase cutoff is also checked again at actual Kalshi dispatch.
  // No reserve row is created for an early soccer/hockey entry.
  if(!finalFiveEntryEligible(game,{strategy:signal.strategy,market}))return null;
  if(isTieOutcomeMarket(market))return null;
  const id=randomUUID();
  const {rowCount}=await pool.query(`INSERT INTO trade_attempts(id,market_ticker,event_ticker,game_id,sport,strategy,reason,fraction,count,limit_price,available_cents)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    ON CONFLICT(market_ticker,strategy) DO UPDATE SET
      id=EXCLUDED.id,event_ticker=EXCLUDED.event_ticker,game_id=EXCLUDED.game_id,sport=EXCLUDED.sport,
      reason=EXCLUDED.reason,fraction=EXCLUDED.fraction,count=EXCLUDED.count,limit_price=EXCLUDED.limit_price,available_cents=EXCLUDED.available_cents,
      status='reserved',order_id=NULL,fill_count=0,retries=0,ai_review=NULL,error=NULL,created_at=now(),updated_at=now(),
      attempt_history=trade_attempts.attempt_history||jsonb_build_array(jsonb_build_object('id',trade_attempts.id,'status',trade_attempts.status,'order_id',trade_attempts.order_id,'error',trade_attempts.error,'count',trade_attempts.count,'fill_count',trade_attempts.fill_count,'created_at',trade_attempts.created_at))
    WHERE (trade_attempts.status='unfilled' AND trade_attempts.updated_at<now()-interval '2 seconds')
       OR (trade_attempts.status='rejected' AND trade_attempts.updated_at<now()-interval '15 seconds'
           AND ((trade_attempts.error ILIKE '%insufficient%' AND EXCLUDED.available_cents>trade_attempts.available_cents)
                OR (trade_attempts.error ILIKE '%price%' AND EXCLUDED.limit_price<>trade_attempts.limit_price)))`,
    [id,market.ticker,event.event_ticker,game.id,game.sport,signal.strategy,signal.reason,signal.fraction,count,price,Math.floor(balance)]);
  return rowCount?id:null;
}
function feeReserve(event,market){return Math.max(2,Number(process.env.FEE_MULTIPLIER_RESERVE)||2,2*Number(event?.fee_multiplier_override||0),2*Number(market?.fee_multiplier_override||0))}
const minimumCount=market=>market.fractional_trading_enabled===false?1:0.01;
const hasAsk=market=>Number.isFinite(Number(market.yes_ask_size_fp))&&Number(market.yes_ask_size_fp)>=minimumCount(market);
async function executableQuote(market){
  // A market's advertised best ask can disappear before a FOK order crosses.
  // NO bids are the resting YES offers; use only depth at or below this ask.
  const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(market.ticker)+'/orderbook');
  const available=yesDepthAtAsk(orderbook_fp,market.yes_ask_dollars,market.yes_ask_size_fp);
  return available>=minimumCount(market)?{...market,yes_ask_size_fp:String(available)}:null;
}
async function reportVerifiedGate(game,ticker,reason,clearAsk=false,wait=null){
  console.info('Verified candidate blocked at final gate:',JSON.stringify({ticker,reason}));
  await pool.query(`UPDATE game_snapshots AS g SET signals=(
    SELECT jsonb_agg(CASE WHEN s->>'ticker'=$2 THEN
      CASE WHEN $7::jsonb IS NULL THEN
        (CASE WHEN $6::boolean THEN jsonb_set(jsonb_set(s,'{execution}',to_jsonb($3::text)),'{ask_size}',to_jsonb('0.00'::text))
          ELSE jsonb_set(s,'{execution}',to_jsonb($3::text)) END) - 'verification_wait'
      ELSE jsonb_set(CASE WHEN $6::boolean THEN jsonb_set(jsonb_set(s,'{execution}',to_jsonb($3::text)),'{ask_size}',to_jsonb('0.00'::text))
        ELSE jsonb_set(s,'{execution}',to_jsonb($3::text)) END,'{verification_wait}',$7::jsonb) END
      ELSE s END) FROM jsonb_array_elements(g.signals) s)
    WHERE g.id=$1 AND g.home=$4 AND g.away=$5 AND
      g.signals @> jsonb_build_array(jsonb_build_object('ticker',$2::text))`,
  [game.id,ticker,reason,game.home,game.away,clearAsk,wait&&JSON.stringify(wait)]);
}
async function recoverSummaryAsk(market){
  if(hasAsk(market))return market;
  try{
    const quotes=await probeMissingAsks([market.ticker],async()=>{
      const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(market.ticker)+'/orderbook');
      return new Map([[market.ticker,orderbook_fp?bestYesAsk(orderbook_fp):undefined]]);
    });
    const best=quotes.get(market.ticker);
    const quote=best?{yes_ask_dollars:best.price.toFixed(4),yes_ask_size_fp:best.size.toFixed(2)}:null;
    return quote?{...market,...quote}:market;
  }catch(e){console.warn('Ask depth probe unavailable:',market.ticker,e.message);return market}
}
function contractCount(balance,market,fraction,bankroll,budget,fees,entry={}){
  const count=orderSize(balance,market.yes_ask_dollars,market.yes_ask_size_fp,fraction,Number(process.env.MAX_YES_PRICE||1),bankroll,budget,fees,{...entry,market});
  return market.fractional_trading_enabled===false?Math.floor(count):count;
}
function executableCount(c,balance,bankroll){
  const fees=feeReserve(c.event,c.market),price=Number(c.market.yes_ask_dollars);
  const count=contractCount(balance,c.market,c.signal.fraction,bankroll,Infinity,fees,{strategy:c.signal.strategy,game:c.state});
  return profitableCount(count,price,fees,c.signal.strategy,bankroll,c.state.type,c.state.remainingSeconds,{game:c.state,market:c.market});
}
const signalKey=c=>`${c.market.ticker}:${c.signal.strategy}`;
function signalExecution(c,filled,account,balance,bankroll){
  if(filled.has(signalKey(c)))return 'Already filled';
  if(!hasAsk(c.market))return 'No ask liquidity';
  if(!account)return 'Trading paused';
  const price=Number(c.market.yes_ask_dollars),fees=feeReserve(c.event,c.market);
  if(price>Number(process.env.MAX_YES_PRICE||1))return 'Ask above maximum YES price';
  const player=c.signal.strategy==='over'?playerOverSpec(c.state,c.market):null;
  if(player&&overCushion(c.state,c.market)===null)
    return 'Player prop blocked: one additional credited statistic required';
  const spendable=singleSpendableCash(balance);
  const raw=contractCount(spendable,c.market,c.signal.fraction,bankroll,Infinity,fees,{strategy:c.signal.strategy,game:c.state});
  if(!raw)return 'Insufficient available cash for this trade';
  if(!profitableCount(raw,price,fees,c.signal.strategy,bankroll,c.state.type,c.state.remainingSeconds,{game:c.state,market:c.market})){
    // Fractional contracts and fee rounding can still leave zero net cents.
    if(['over','lead'].includes(c.signal.strategy)&&netSettlementProfitCents(raw,price,fees)<1)
      return 'No positive net profit after fees';
    return 'Below minimum net profit after fees';
  }
  const local=shardCash(account,marketShard(c.event,c.market));
  const singleRead=c.signal.strategy==='lead'&&proBasketballLeadRules(c.state)&&c.state.remainingSeconds<BASKETBALL_WINNER_ENTRY_SECONDS&&
    (Math.abs(c.state.home-c.state.away)>=18||
      c.state.remainingSeconds<390&&Math.abs(c.state.home-c.state.away)>=12);
  if(local===null)return 'Shard balance unavailable';
  if(local<estimatedCostCents(raw,price,fees)){
    if(transferPlan(account,marketShard(c.event,c.market),estimatedCostCents(raw,price,fees)))return player?
      'Shard transfer needed before immediate independent player-stat verification':singleRead?
      'Shard transfer needed; one fresh Kalshi score required':
      'Verification pending; shard transfer needed if confirmed';
    const localCount=contractCount(Math.min(spendable,local),c.market,c.signal.fraction,bankroll,Infinity,fees,{strategy:c.signal.strategy,game:c.state});
    if(!profitableCount(localCount,price,fees,c.signal.strategy,bankroll,c.state.type,c.state.remainingSeconds,{game:c.state,market:c.market}))return 'Insufficient shard cash';
  }
  return player?'Independent player-stat check immediately before entry':
    singleRead?'Eligible for one fresh Kalshi score; checking live ask':
    c.signal.strategy==='over'?'Awaiting score verification':'Eligible for final verification';
}
async function ensureShardFunding(signal,event,market,account,desiredCents,sourceFloorCents=0){
  const destination=marketShard(event,market);
  const plan=transferPlan(account,destination,desiredCents,sourceFloorCents);
  if(!plan)return false;
  const {rows:[pending]}=await pool.query(`SELECT * FROM funding_transfers WHERE market_ticker=$1 AND strategy=$2 AND status IN ('pending','uncertain') ORDER BY created_at DESC LIMIT 1`,[market.ticker,signal.strategy]);
  // Funding belongs to the destination shard, not a market. Do not queue
  // competing transfers against the same source cash while one is settling.
  if(!pending){const inFlight=await pool.query(`SELECT id,transfer_id,destination_shard FROM funding_transfers WHERE status IN ('pending','uncertain') AND (destination_shard=$1 OR source_shard=$2) LIMIT 1`,[destination,plan.sourceShard]);if(inFlight.rowCount)return Number(inFlight.rows[0].destination_shard)===destination?inFlight.rows[0].transfer_id||null:null}
  if(pending){
    const history=await kalshi('/portfolio/intra_exchange_instance_transfers?limit=100',{auth:true});
    const matched=(history.transfers||[]).find(t=>t.client_transfer_id===pending.id);
    if(matched?.status==='complete'){
      await pool.query(`UPDATE funding_transfers SET status='complete',transfer_id=$2,updated_at=now() WHERE id=$1`,[pending.id,matched.transfer_id]);await invalidateBalance();return matched.transfer_id||null;
    }
    return pending.transfer_id||null; // Never resubmit an uncertain transfer blindly.
  }
  const id=pending?.id||randomUUID(),amount=pending?.amount_centicents||plan.amountCenticents;
  if(Number(amount)<100)return false;
  if(!pending)await pool.query(`INSERT INTO funding_transfers(id,market_ticker,strategy,source_shard,destination_shard,amount_centicents) VALUES($1,$2,$3,$4,$5,$6)`,[id,market.ticker,signal.strategy,plan.sourceShard,destination,amount]);
  let result;
  try{
    result=await kalshi('/portfolio/intra_exchange_instance_transfer',{method:'POST',auth:true,body:{source:'event_contract',destination:'event_contract',amount:Number(amount),client_transfer_id:id,source_exchange_shard:pending?.source_shard??plan.sourceShard,destination_exchange_shard:destination,source_subaccount:0,destination_subaccount:0}});
    await pool.query(`UPDATE funding_transfers SET status='pending',transfer_id=$2,error=NULL,updated_at=now() WHERE id=$1`,[id,result.transfer_id||null]);
  }catch(e){
    await pool.query(`UPDATE funding_transfers SET status=$2,error=$3,updated_at=now() WHERE id=$1`,[id,/^Kalshi (400|401|403|404) /.test(String(e.message))?'blocked':'uncertain',String(e.message).slice(0,250)]);
    throw e;
  }
  return result.transfer_id||null; // Caller may wait briefly, then checks actual shard cash.
}
async function stageCashAcrossShards(account,bankroll){
  // Keep a starter amount in every exchange shard before games begin. This is
  // ordinary available cash, never a trading reservation or combo reserve.
  const shards=[...new Set((account.balance_breakdown||[]).map(b=>Number(b.exchange_index)).filter(Number.isInteger))];
  if(!shards.length)return;
  const target=Math.min(Math.floor(bankroll*.15),Math.floor(Number(account.balance)/shards.length));
  if(target<100)return;
  const underfunded=shards.filter(shard=>(shardCash(account,shard)??0)<target)
    .sort((a,b)=>(shardCash(account,a)??0)-(shardCash(account,b)??0));
  for(const shard of underfunded){
    if(!transferPlan(account,shard,target,target))continue;
    const marker={exchange_index:shard,ticker:`STAGING-SHARD-${shard}`};
    await ensureShardFunding({strategy:'staging'},marker,marker,account,target,target);
    break; // One transfer per cycle; the next cycle uses a fresh balance.
  }
}
async function reconcileFundingTransfers(){
  const pending=await pool.query(`SELECT id,transfer_id FROM funding_transfers WHERE status IN ('pending','uncertain') AND updated_at<now()-interval '10 seconds' ORDER BY created_at DESC LIMIT 100`);
  if(!pending.rowCount)return;
  const history=await kalshi('/portfolio/intra_exchange_instance_transfers?limit=500',{auth:true});
  const completed=(history.transfers||[]).filter(t=>t.status==='complete');
  for(const row of pending.rows){const match=completed.find(t=>t.client_transfer_id===row.id||row.transfer_id&&t.transfer_id===row.transfer_id);
    if(match){await pool.query(`UPDATE funding_transfers SET status='complete',transfer_id=$2,updated_at=now() WHERE id=$1`,[row.id,match.transfer_id]);await invalidateBalance()}}
}
// Earlier worker verification is preflight, not the final player-stat proof.
// Obtain a new independent check after seller, funding and profitability gates.
async function freshPlayerPropForEntry(game,milestone,market,decorate=state=>state){
  if(!playerOverSpec(game,market))return game;
  if(overCushion(game,market)===null)return null;
  const checked=await confirmedIndependentOver(game,milestone,market,{decorate});
  return checked&&overCushion(checked,market)!==null&&timedOverEntryValid(checked,market)?checked:null;
}
async function submit(signal,game,event,market,balance,bankroll,budgetCents=Infinity,availableCents=bankroll,cashCents=balance){
  if(!finalFiveEntryEligible(game,{strategy:signal.strategy,market}))return false;
  if(isTieOutcomeMarket(market))return false;
  if(internationalBasketball(game))return false;
  balance=Math.min(balance,singleSpendableCash(cashCents));
  if(signal.strategy==='over'&&!timedOverEntryValid(game,market))return false;
  if(signal.strategy==='lead'&&!leadFinalProofValid(game,market))return false;
  if(signal.strategy==='lead'&&(!Number.isFinite(game.observedAt)||Date.now()-game.observedAt>30000))return false;
  if(signal.strategy==='lead'&&/Kalshi-only live score and executable seller checked/.test(signal.reason||'')&&
    (!kalshiSingleReadLead(game,market)||!hasAsk(market)))return false;
  const price=Number(market.yes_ask_dollars);const count=profitableCount(contractCount(balance,market,signal.fraction,bankroll,budgetCents,feeReserve(event,market),{strategy:signal.strategy,game}),price,feeReserve(event,market),signal.strategy,availableCents,game.type,game.remainingSeconds,{game,market});if(!count)return false;
  if(['over','weather','lead'].includes(signal.strategy)&&!game.verificationId)return false;
  if(/Kalshi-only/i.test(signal.reason||'')){
    // A provisional position consumes its entire allowance for this game.
    // Filled historical trades count only while their market is still held.
    const positions=await allOpenPositions();
    const held=(positions.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)>0).map(p=>p.ticker);
    const existing=await pool.query(`SELECT 1 FROM trade_attempts WHERE game_id=$1
      AND status IN ('filled','reserved','check_order','retrying') AND reason ILIKE '%Kalshi-only%'
      AND (status<>'filled' OR market_ticker=ANY($2::text[])) LIMIT 1`,[game.id,held]);
    if(existing.rowCount)return false;
  }
  const active=await pool.query(`SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND status IN ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1`,[market.ticker]);
  if(active.rowCount)return false;
  if(signal.strategy==='lead'&&!soccerWinnerWindowOpen(game))return false;
  const id=await reserve(signal,game,event,market,count,price,balance);if(!id)return false;
  await pool.query(`CREATE TABLE IF NOT EXISTS order_verifications(order_id uuid PRIMARY KEY,verification_id uuid NOT NULL,created_at timestamptz DEFAULT now())`);
  if(game.verificationId)await pool.query('INSERT INTO order_verifications(order_id,verification_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[id,game.verificationId]);
  if(signal.strategy==='lead'&&!soccerWinnerWindowOpen(game)){
    await pool.query(`UPDATE trade_attempts SET status='unfilled',error='Final whistle window elapsed before submission',updated_at=now() WHERE id=$1`,[id]);
    return false;
  }
  try{
    // A partial IOC fill can be below the minimum net profit. Require the
    // entire quantity at the limit price or no entry at all.
    const result=await withEntryProfitFloor({ticker:market.ticker,reservationId:id,count,price,fees:feeReserve(event,market),strategy:signal.strategy,fraction:signal.fraction,bankroll,game,market},
      ()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications:[{game,market}],beforeDispatch:()=>{if(signal.strategy==='over')assertOverExposure(game,market,signal.fraction);if(signal.strategy==='lead')assertFreshLead(game,market)},body:{ticker:market.ticker,client_order_id:id,side:'bid',count:count.toFixed(2),price:price.toFixed(4),time_in_force:'fill_or_kill',self_trade_prevention_type:'taker_at_cross',post_only:false}}));
    if(!result){await pool.query(`UPDATE trade_attempts SET status='unfilled',error=$2,updated_at=now() WHERE id=$1`,[id,signal.fraction>=.45?'Entry exceeds current position allocation or profit limit':'Below filled-order net profit floor']);return false}
    const filled=Number(result.fill_count_fp??result.fill_count??result.order?.fill_count_fp??0);
    await pool.query(`UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1`,[id,filled>0?'filled':'unfilled',result.order_id||result.order?.order_id||null,filled]);
    if(filled>0)await confirmedSingleFill(id,market.ticker);
    return filled>0;
  }catch(e){const message=String(e.message),noLiquidity=/^Kalshi 409 .*fill or kill insufficient resting volume/i.test(message),terminal=/^Kalshi (400|401|403|404|422) /.test(message);await pool.query(`UPDATE trade_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1`,[id,noLiquidity||['LOCAL_OVER_PROOF_EXPIRED','LOCAL_EXTERNAL_VERIFICATION_REQUIRED'].includes(e.code)||e.code==='LOCAL_LEAD_SCORE_EXPIRED'?'unfilled':terminal?'rejected':'check_order',message.slice(0,250)]);if(/insufficient balance/i.test(message))await invalidateBalance();console.error('Order response:',market.ticker,e.message);return false}
}
async function recoverPending(signal,game,event,market,balance,bankroll,budgetCents=Infinity,availableCents=bankroll,cashCents=balance){
  if(!finalFiveEntryEligible(game,{strategy:signal.strategy,market}))return false;
  balance=Math.min(balance,singleSpendableCash(cashCents));
  if(signal.strategy==='lead'&&/Kalshi-only live score and executable seller checked/.test(signal.reason||'')&&
    (!kalshiSingleReadLead(game,market)||!hasAsk(market)))return false;
  const {rows:[row]}=await pool.query(`SELECT * FROM trade_attempts WHERE market_ticker=$1 AND strategy=$2 AND status IN ('check_order','reserved')`,[market.ticker,signal.strategy]);
  if(!row)return false;
  // Never send a second order until the exchange has been queried for the original client ID.
  try{
    let cursor='',matched,complete=false;
    for(let page=0;page<5;page++){
      const query=new URLSearchParams({ticker:market.ticker,min_ts:String(Math.floor(new Date(row.created_at).getTime()/1000)-60),limit:'1000'});
      if(cursor)query.set('cursor',cursor);
      const orders=await kalshi('/portfolio/orders?'+query,{auth:true});
      matched=(orders.orders||[]).find(o=>o.client_order_id===row.id);
      if(matched){complete=true;break}
      cursor=orders.cursor||'';
      if(!cursor){complete=true;break}
    }
    if(!complete){console.warn('Order history still paginated; retry deferred:',market.ticker);return false}
    if(matched){const filled=Number(matched.fill_count_fp??matched.fill_count??0);await pool.query(`UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1`,[row.id,filled>0?'filled':'unfilled',matched.order_id||null,filled]);if(filled>0)await confirmedSingleFill(row.id,row.market_ticker);return filled>0}
  }catch(e){console.warn('Order history unavailable; retry deferred:',e.message);return false}
  if(row.retries || Date.now()-new Date(row.updated_at).getTime()<15000)return false;
  if(signal.strategy==='over'&&!timedOverEntryValid(game,market))return false;
  if(signal.strategy==='lead'&&!leadFinalProofValid(game,market))return false;
  if(signal.strategy==='lead'&&(!Number.isFinite(game.observedAt)||Date.now()-game.observedAt>30000))return false;
  // Exchange history already ruled out the original order; one bounded retry
  // uses fresh strategy and external evidence without a model call.
  const review=await reviewMiss();
  if(!review.retry){await pool.query(`UPDATE trade_attempts SET status='needs_review',ai_review=$2,updated_at=now() WHERE id=$1`,[row.id,review.reason]);return false}
  if(Number(row.count)>contractCount(balance,{...market,yes_ask_dollars:row.limit_price},signal.fraction,bankroll,budgetCents,feeReserve(event,market),{strategy:signal.strategy,game})||
    !profitableCount(Number(row.count),Number(row.limit_price),feeReserve(event,market),signal.strategy,availableCents,game.type,game.remainingSeconds,{game,market})||
    signal.strategy==='lead'&&!soccerWinnerWindowOpen(game))return false;
  const claim=await pool.query(`UPDATE trade_attempts SET retries=1,status='retrying',ai_review=$2,updated_at=now() WHERE id=$1 AND status IN ('check_order','reserved') AND retries=0 RETURNING id`,[row.id,review.reason]);
  if(!claim.rowCount)return false;
  if(signal.strategy==='lead'&&!soccerWinnerWindowOpen(game)){
    await pool.query(`UPDATE trade_attempts SET status='unfilled',error='Final whistle window elapsed before retry',updated_at=now() WHERE id=$1`,[row.id]);
    return false;
  }
  try{const result=await withEntryProfitFloor({ticker:row.market_ticker,reservationId:row.id,count:Number(row.count),price:Number(row.limit_price),fees:feeReserve(event,market),strategy:signal.strategy,fraction:signal.fraction,bankroll,game,market},
    ()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications:[{game,market}],beforeDispatch:()=>{if(signal.strategy==='over')assertOverExposure(game,market,signal.fraction);if(signal.strategy==='lead')assertFreshLead(game,market)},body:{ticker:row.market_ticker,client_order_id:row.id,side:'bid',count:Number(row.count).toFixed(2),price:Number(row.limit_price).toFixed(4),time_in_force:'fill_or_kill',self_trade_prevention_type:'taker_at_cross',post_only:false}}));
    if(!result){await pool.query(`UPDATE trade_attempts SET status='check_order',retries=0,error=$2,updated_at=now() WHERE id=$1`,[row.id,signal.fraction>=.45?'Entry exceeds current position allocation or profit limit':'Below filled-order net profit floor']);return false}
    const filled=Number(result.fill_count_fp??result.fill_count??result.order?.fill_count_fp??result.order?.fill_count??0);await pool.query(`UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1`,[row.id,filled>0?'filled':'unfilled',result.order_id||result.order?.order_id||null,filled]);if(filled>0)await confirmedSingleFill(row.id,row.market_ticker);return filled>0
  }catch(e){
    if(['LOCAL_OVER_PROOF_EXPIRED','LOCAL_LEAD_SCORE_EXPIRED'].includes(e.code))await pool.query(`UPDATE trade_attempts SET status='check_order',retries=0,error=$2,updated_at=now() WHERE id=$1`,[row.id,String(e.message)]);
    else await pool.query(`UPDATE trade_attempts SET status='check_order',error=$2,updated_at=now() WHERE id=$1`,[row.id,'Recovery response uncertain: '+String(e.message).slice(0,200)]);
    return false;
  }
}
async function reconcileUpgrade(row,robust=false,table=robust?'robust_over_upgrades':'position_upgrades'){
  if(!row||!['reserved','check_order'].includes(row.status))return row;
  try{
    let cursor='';
    for(let page=0;page<5;page++){
      const query=new URLSearchParams({ticker:row.market_ticker,min_ts:String(Math.floor(new Date(row.created_at).getTime()/1000)-60),limit:'1000'});
      if(cursor)query.set('cursor',cursor);
      const orders=await kalshi('/portfolio/orders?'+query,{auth:true});
      const match=(orders.orders||[]).find(o=>o.client_order_id===row.id);
      if(match){
        const filled=Number(match.fill_count_fp??match.fill_count??0);
        await pool.query(`UPDATE ${table} SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE market_ticker=$1`,
          [row.market_ticker,filled>0?'filled':'unfilled',match.order_id||null,filled]);
        if(filled>0)await confirmedSingleFill(row.id,row.market_ticker);
        return {...row,status:filled>0?'filled':'unfilled'};
      }
      cursor=orders.cursor||'';if(!cursor)break;
    }
  }catch(e){console.warn('Upgrade reconciliation deferred:',row.market_ticker,e.message)}
  // An absent order is not proof that a prior submission never executed.
  return row;
}
async function upgradeHeldOver(c,preflight,original,scoreboardCache){
  if(!preflight||preflight.kalshiOnly||!preflight.state?.verificationId)return {verified:false,filled:false};
  let state=preflight.state;
  if(!timedOverEntryValid(state,c.market)){
    state=await confirmedIndependentOver(state,c.milestone,c.market);
    if(!state)return {verified:false,filled:false};
  }
  const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
  const verifiedSignal=current?overSignal(state,current):null;
  if(!sameSportsContract(current,c.market)||current.ticker!==original.market_ticker||current.event_ticker!==original.event_ticker||
    !verifiedSignal||![BASKETBALL_COUNT_PROP_MAX_FRACTION,.15,PLAYER_PROP_MAX_FRACTION,.40].includes(verifiedSignal.fraction))return {verified:false,filled:false};
  await upgradeTables();
  if(/Kalshi-only/i.test(original.reason||''))await pool.query(`INSERT INTO fallback_verifications(market_ticker,original_id,verification_id,verified_at) VALUES($1,$2,$3,now())
    ON CONFLICT(market_ticker) DO UPDATE SET original_id=EXCLUDED.original_id,verification_id=EXCLUDED.verification_id,
      first_verified_at=CASE WHEN fallback_verifications.original_id=EXCLUDED.original_id THEN fallback_verifications.first_verified_at ELSE now() END,verified_at=now()`,
  [current.ticker,original.id,state.verificationId]);
  verifiedSignal.fraction=verifiedOverFraction(verifiedSignal,state,current);
  const enhanced=verifiedSignal.fraction>=.45,robust=verifiedSignal.fraction===.40;
  const upgradeTable=verifiedSignal.fraction===.60?'external_cushion_upgrades':enhanced?'double_cushion_upgrades':robust?'robust_over_upgrades':'position_upgrades';
  const tierTables=['position_upgrades','robust_over_upgrades','double_cushion_upgrades','external_cushion_upgrades'];
  for(const otherTable of tierTables.filter(t=>t!==upgradeTable)){
    let {rows:[other]}=await pool.query(`SELECT * FROM ${otherTable} WHERE market_ticker=$1`,[current.ticker]);
    if(other&&['reserved','check_order'].includes(other.status))other=await reconcileUpgrade(other,otherTable==='robust_over_upgrades',otherTable);
    if(other&&(['reserved','check_order'].includes(other.status)||other.status==='filled'&&
      tierTables.indexOf(otherTable)>tierTables.indexOf(upgradeTable)))return {verified:true,filled:false};
  }
  let {rows:[prior]}=await pool.query(`SELECT * FROM ${upgradeTable} WHERE market_ticker=$1`,[current.ticker]);
  if(prior&&['reserved','check_order'].includes(prior.status))prior=await reconcileUpgrade(prior,robust,upgradeTable);
  if(prior&&!['unfilled','rejected'].includes(prior.status))return {verified:true,filled:false};
  const raw=await recoverSummaryAsk(current,{fresh:true});
  const quote=raw&&hasAsk(raw)?await executableQuote(raw):null;
  if(!quote||verifiedOverFraction(overSignal(state,quote),state,quote)!==verifiedSignal.fraction)return {verified:true,filled:false};
  const [account,positions]=await Promise.all([accountBalance({fresh:true}),allOpenPositions()]);
  const position=positions.market_positions?.find(p=>p.ticker===quote.ticker);
  if(!upgradeEligible(original,position,{...c,market:quote,signal:verifiedSignal}))return {verified:true,filled:false};
  const bankroll=Number(account.balance)+Number(account.portfolio_value);
  const fraction=verifiedSignal.fraction,budget=remainingVerifiedOverCents(position,bankroll,fraction),fees=feeReserve(c.event,quote);
  const spendable=singleSpendableCash(account.balance),price=Number(quote.yes_ask_dollars);
  const desired=profitableCount(contractCount(spendable,quote,fraction,bankroll,budget,fees,{strategy:'over',game:state}),price,fees,'over',bankroll,state.type,state.remainingSeconds,{game:state,market:quote});
  if(!desired)return {verified:true,filled:false};
  const shard=marketShard(c.event,quote),local=shardCash(account,shard);
  if(local===null)return {verified:true,filled:false};
  const desiredCost=estimatedCostCents(desired,price,fees);
  if(local<desiredCost&&transferPlan(account,shard,desiredCost))await ensureShardFunding({strategy:'over'},c.event,quote,account,desiredCost);
  const count=profitableCount(contractCount(Math.min(spendable,local),quote,fraction,bankroll,budget,fees,{strategy:'over',game:state}),price,fees,'over',bankroll,state.type,state.remainingSeconds,{game:state,market:quote});
  if(!count)return {verified:true,filled:false};
  if(playerOverSpec(state,quote)){
    state=await freshPlayerPropForEntry(state,c.milestone,quote);
    if(!state)return {verified:false,filled:false};
  }
  if(!timedOverEntryValid(state,quote))return {verified:false,filled:false};
  const id=randomUUID();
  const reserved=await pool.query(`INSERT INTO ${upgradeTable}(market_ticker,id,original_id,verification_id,status,count,limit_price,available_cents)
    VALUES($1,$2,$3,$4,'reserved',$5,$6,$7)
    ON CONFLICT(market_ticker) DO UPDATE SET id=EXCLUDED.id,original_id=EXCLUDED.original_id,
      verification_id=EXCLUDED.verification_id,status='reserved',count=EXCLUDED.count,limit_price=EXCLUDED.limit_price,
      available_cents=EXCLUDED.available_cents,order_id=NULL,fill_count=0,error=NULL,created_at=now(),updated_at=now()
    WHERE (${upgradeTable}.status='unfilled' AND ${upgradeTable}.updated_at<now()-interval '2 seconds')
       OR (${upgradeTable}.status='rejected' AND ${upgradeTable}.updated_at<now()-interval '15 seconds'
         AND ((${upgradeTable}.error ILIKE '%insufficient%' AND EXCLUDED.available_cents>${upgradeTable}.available_cents)
           OR (${upgradeTable}.error ILIKE '%price%' AND EXCLUDED.limit_price<>${upgradeTable}.limit_price)))
    RETURNING id`,
    [quote.ticker,id,original.id,state.verificationId,count,price,Math.floor(spendable)]);
  if(!reserved.rowCount)return {verified:true,filled:false};
  await pool.query(`CREATE TABLE IF NOT EXISTS order_verifications(order_id uuid PRIMARY KEY,verification_id uuid NOT NULL,created_at timestamptz DEFAULT now())`);
  await pool.query('INSERT INTO order_verifications(order_id,verification_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[id,state.verificationId]);
  try{
    const result=await withEntryProfitFloor({ticker:quote.ticker,reservationId:id,count,price,fees,strategy:'over',fraction:verifiedSignal.fraction,bankroll,game:state,market:quote},
      ()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications:[{game:state,market:quote}],beforeDispatch:()=>{assertOverExposure(state,quote,verifiedSignal.fraction)},body:{ticker:quote.ticker,client_order_id:id,side:'bid',count:count.toFixed(2),price:price.toFixed(4),time_in_force:'fill_or_kill',self_trade_prevention_type:'taker_at_cross',post_only:false}}));
    if(!result){await pool.query(`UPDATE ${upgradeTable} SET status='unfilled',error=$2,updated_at=now() WHERE id=$1`,[id,enhanced?'Entry exceeds current position allocation or profit limit':'Below filled-order net profit floor']);return {verified:true,filled:false}}
    const filled=Number(result.fill_count_fp??result.fill_count??result.order?.fill_count_fp??0);
    await pool.query(`UPDATE ${upgradeTable} SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1`,
      [id,filled>0?'filled':'unfilled',result.order_id||result.order?.order_id||null,filled]);
    if(filled>0)await confirmedSingleFill(id,quote.ticker);
    return {verified:true,filled:filled>0};
  }catch(e){
    const message=String(e.message),noLiquidity=/^Kalshi 409 .*fill or kill insufficient resting volume/i.test(message),terminal=/^Kalshi (400|401|403|404|422) /.test(message);
    await pool.query(`UPDATE ${upgradeTable} SET status=$2,error=$3,updated_at=now() WHERE id=$1`,
      [id,noLiquidity||['LOCAL_OVER_PROOF_EXPIRED','LOCAL_EXTERNAL_VERIFICATION_REQUIRED'].includes(e.code)?'unfilled':terminal?'rejected':'check_order',message.slice(0,250)]);
    console.error('Upgrade order response:',quote.ticker,e.message);
    return {verified:true,filled:false};
  }
}
async function immediatelyUpgradeFilledOver(c,scoreboardCache){
  const second=await confirmedIndependentOver(c.state,c.milestone,c.market);
  if(!second)return false;
  const verifiedSignal=overSignal(second,c.market);
  if(!verifiedSignal||![BASKETBALL_COUNT_PROP_MAX_FRACTION,.15,PLAYER_PROP_MAX_FRACTION,.40].includes(verifiedSignal.fraction))return false;
  const {rows:[fill]}=await pool.query(`SELECT id,market_ticker,event_ticker,game_id,sport,strategy,reason,status,combo_legs
    FROM trade_attempts WHERE market_ticker=$1 AND status='filled'`,[c.market.ticker]);
  if(!fill)return false;
  const result=await upgradeHeldOver({...c,state:second,signal:verifiedSignal},{state:second,kalshiOnly:false},fill,scoreboardCache);
  return result.filled;
}
async function verifyHeldLead(c,original,scoreboardCache){
  const first=tableTennisSignal(c.state,c.market)?
    await verifyIndependentTableTennisLeadDecision(c.state,c.milestone):
    await auditedOver(c.state,c.milestone,{cache:scoreboardCache,market:c.market,allowUnavailable:true});
  if(first!==true)return false;
  const next=await liveMilestone(c.milestone.id);if(!next)return false;
  next._observed_at=new Date().toISOString();const second=gameState(c.milestone,next);
  if(!confirmedExternalLead(c.state,second,c.market))return false;
  const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
  if(!sameSportsContract(current,c.market)||current.ticker!==original.market_ticker||current.event_ticker!==original.event_ticker||
    !(leadSignal(second,current)||additionalLeadSignal(second,current)||cricketLeadSignal(second,current)||earlyLeadSignal(second,current)||tennisSignal(second,current)||tableTennisSignal(second,current)))return false;
  const tableTennis=Boolean(tableTennisSignal(second,current));
  if(tableTennis){
    await auditTable();second.verificationId=randomUUID();
    await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
      [second.verificationId,current.ticker,JSON.stringify({mode:'external_table_tennis_upgrade',first:c.state,second,milestoneId:c.milestone.id})]);
  }else second.verificationId=c.state.verificationId;
  await pool.query(`INSERT INTO fallback_verifications(market_ticker,original_id,verification_id,verified_at) VALUES($1,$2,$3,now())
    ON CONFLICT(market_ticker) DO UPDATE SET original_id=EXCLUDED.original_id,verification_id=EXCLUDED.verification_id,
      first_verified_at=CASE WHEN fallback_verifications.original_id=EXCLUDED.original_id THEN fallback_verifications.first_verified_at ELSE now() END,verified_at=now()`,
    [current.ticker,original.id,second.verificationId]);
  return true;
}
async function reconcileCombos(){
  const pending=await pool.query(`SELECT id,market_ticker,combo_rfq_id,combo_quote_id,created_at FROM trade_attempts
    WHERE status='combo_pending' AND combo_quote_id IS NOT NULL ORDER BY created_at LIMIT 20`);
  for(const row of pending.rows){
    try{
      const path='/communications/rfqs/'+encodeURIComponent(row.combo_rfq_id)+'/quotes/'+encodeURIComponent(row.combo_quote_id);
      const quote=(await kalshi(path,{auth:true})).quote;
      if(!quote)continue;
      if(quote.status==='executed' && quote.executed_ts){
        const orderId=quote.rfq_creator_order_id;
        if(!orderId)continue;
        // Confirm actual account fills; quote acceptance by itself is not execution.
        const fills=await comboFillPages(path=>kalshi(path,{auth:true}),row.market_ticker,row.created_at);
        const mine=fills.filter(f=>f.ticker===row.market_ticker && f.order_id===orderId && new Date(f.created_time||f.ts||0)>=new Date(row.created_at));
        const count=mine.reduce((sum,f)=>sum+Number(f.count_fp??f.count??0),0);
        if(count>0){await pool.query(`UPDATE trade_attempts SET status='filled',fill_count=$2,order_id=$3,updated_at=now() WHERE id=$1`,[row.id,count,orderId||null]);await invalidateBalance()}
      }else if(['cancelled','expired','rejected','voided'].includes(quote.status) ||
        (Date.now()-new Date(row.created_at).getTime()>90000 && quote.status==='open')){
        await pool.query(`UPDATE trade_attempts SET status='unfilled',updated_at=now() WHERE id=$1`,[row.id]);
      }
    }catch(e){
      if(/^Kalshi 404 GET \/communications\/rfqs\//.test(String(e.message))&&Date.now()-new Date(row.created_at).getTime()>90000){
        try{
          const fills=await comboFillPages(path=>kalshi(path,{auth:true}),row.market_ticker,row.created_at);
          const fill=missingQuoteFill(fills,row.market_ticker,row.created_at);
          if(!fill&&fills.some(f=>f.ticker===row.market_ticker&&f.action==='buy'&&
            Date.parse(f.created_time||f.ts||'')>=Date.parse(row.created_at)-1000))throw Error('Ambiguous combo buy fills; reconciliation deferred');
          if(fill){await pool.query(`UPDATE trade_attempts SET status='filled',fill_count=$2,order_id=$3,updated_at=now() WHERE id=$1 AND status='combo_pending'`,[row.id,fill.count,fill.orderId]);await invalidateBalance()}
          else await pool.query(`UPDATE trade_attempts SET status='unfilled',error='Expired maker quote; no matching Kalshi buy fill',updated_at=now() WHERE id=$1 AND status='combo_pending'`,[row.id]);
          continue;
        }catch(checkError){console.warn('Combo fill reconciliation deferred:',row.market_ticker,checkError.message)}
      }
      console.warn('Combo reconciliation deferred:',row.market_ticker,e.message);
    }
  }
}
async function reconcileComboUpgrades(){
  await upgradeTables();
  const {rows}=await pool.query(`SELECT market_ticker,rfq_id,quote_id,created_at FROM combo_upgrades
    WHERE status IN ('pending','uncertain') ORDER BY created_at LIMIT 20`);
  for(const row of rows)try{
    const quote=(await kalshi('/communications/rfqs/'+encodeURIComponent(row.rfq_id)+'/quotes/'+encodeURIComponent(row.quote_id),{auth:true})).quote;
    if(!quote)continue;
    if(quote.status==='executed'&&quote.executed_ts&&quote.rfq_creator_order_id){
      const orderId=quote.rfq_creator_order_id;
      const fills=await comboFillPages(path=>kalshi(path,{auth:true}),row.market_ticker,row.created_at);
      const count=fills.filter(f=>f.ticker===row.market_ticker&&f.order_id===orderId&&
        new Date(f.created_time||f.ts||0)>=new Date(row.created_at))
        .reduce((sum,f)=>sum+Number(f.count_fp??f.count??0),0);
      if(count>0){
        await pool.query(`UPDATE combo_upgrades SET status='filled',order_id=$2,fill_count=$3,updated_at=now()
          WHERE market_ticker=$1 AND status IN ('pending','uncertain')`,[row.market_ticker,orderId,count]);
        await invalidateBalance();
      }
    }else if(['cancelled','expired','rejected','voided'].includes(quote.status)||
      Date.now()-new Date(row.created_at).getTime()>90000&&quote.status==='open'){
      await pool.query(`UPDATE combo_upgrades SET status='unfilled',updated_at=now()
        WHERE market_ticker=$1 AND status IN ('pending','uncertain')`,[row.market_ticker]);
    }
  }catch(e){console.warn('Combo add-on reconciliation deferred:',row.market_ticker,e.message)}
}
async function upgradeVerifiedCombos(scanStarted){
  await upgradeTables();
  const {rows:combos}=await pool.query(`SELECT id,market_ticker,combo_legs,strategy FROM trade_attempts
    WHERE status='filled' AND combo_legs IS NOT NULL AND created_at>now()-interval '14 days' ORDER BY created_at DESC LIMIT 30`);
  if(!combos.length)return false;
  const positions=await allOpenPositions();
  const byTicker=new Map((positions.market_positions||[]).map(p=>[p.ticker,p]));
  for(const combo of combos){
    if(!allowsNewEntry(null,null,combo.combo_legs))continue;
    const fallback=(combo.combo_legs||[]).filter(l=>l.kalshiOnly===true);
    if(!fallback.length)continue;
    const held=byTicker.get(combo.market_ticker);
    if(!held||Number(held.position_fp)<=0)continue;
    const {rows:proofs}=await pool.query(`SELECT market_ticker,verification_id FROM fallback_verifications
      WHERE market_ticker=ANY($1::text[]) AND verified_at >= $2`,[fallback.map(l=>l.market_ticker),scanStarted]);
    if(proofs.length!==fallback.length)continue;
    const prior=await pool.query('SELECT status,updated_at FROM combo_upgrades WHERE market_ticker=$1',[combo.market_ticker]);
    if(prior.rows[0]&&prior.rows[0].status!=='unfilled')continue;
    if(prior.rows[0]&&Date.now()-new Date(prior.rows[0].updated_at).getTime()<20000)continue;
    const market=(await kalshi('/markets/'+encodeURIComponent(combo.market_ticker))).market;
    if(!market||!['active','open'].includes(market.status)||
      market.result&&!['','not_determined'].includes(String(market.result)))continue;
    const account=await accountBalance({fresh:true});
    const bankroll=Number(account.balance)+Number(account.portfolio_value);
    const upgradedFraction=comboLegAllocation((combo.combo_legs||[]).map(leg=>({signal:{strategy:leg.strategy,
      externallyVerified:leg.kalshiOnly===false||proofs.some(p=>p.market_ticker===leg.market_ticker)}})),comboAllocation());
    const remaining=remainingVerifiedComboCents(held,bankroll,upgradedFraction),shard=marketShard({},market);
    const local=shardCash(account,shard),desired=Math.min(remaining,Number(account.balance));
    if(local===null||desired<100)continue;
    if(local<100){if(transferPlan(account,shard,desired))await ensureShardFunding({strategy:combo.strategy},{exchange_index:shard},market,account,desired);continue}
    const budget=comboShardBudget(local,desired);
    if(budget<100)continue;
    const rfq=(await kalshi('/communications/rfqs',{auth:true,method:'POST',body:{market_ticker:combo.market_ticker,
      target_cost_dollars:(budget/100).toFixed(2),rest_remainder:false,obscure_creator_id:true}})).id;
    if(!rfq)continue;
    try{
      const owner=(await kalshi('/communications/id',{auth:true})).communications_id;
      const deadline=Date.now()+COMBO_ATTEMPT_MS;
      while(owner&&Date.now()<deadline){
        const quotes=(await kalshi('/communications/quotes?'+new URLSearchParams({rfq_id:rfq,rfq_creator_user_id:owner,rfq_user_filter:'self',limit:'100'}),{auth:true})).quotes||[];
        const fees=feeReserve(null,market);
        const offers=quotes.map(q=>({q,terms:quoteForYes(q,combo.market_ticker,budget,fees,bankroll)}))
          .filter(o=>o.terms&&comboMeetsMinimum(upgradedFraction,bankroll,o.terms.debitCents,
            Math.ceil(100*(Number(held.market_exposure_dollars)+Number(held.fees_paid_dollars))))&&
            profitableCount(o.terms.count,o.terms.yesCost,fees,combo.strategy,bankroll));
        if(offers.length){
          const {q,terms}=offers.sort((a,b)=>b.terms.profitCents-a.terms.profitCents)[0];
          const fresh=await accountBalance({fresh:true}),currentPositions=await allOpenPositions();
          const current=currentPositions.market_positions?.find(p=>p.ticker===combo.market_ticker);
          const currentBankroll=Number(fresh.balance)+Number(fresh.portfolio_value);
          if(!current||terms.debitCents>remainingVerifiedComboCents(current,currentBankroll,upgradedFraction)||
            !comboMeetsMinimum(upgradedFraction,currentBankroll,terms.debitCents,
              Math.ceil(100*(Number(current.market_exposure_dollars)+Number(current.fees_paid_dollars))))||
            terms.debitCents>Number(fresh.balance)||(shardCash(fresh,shard)??0)<terms.debitCents)break;
          const entryVerifications=await verifiedPurchaseEntries(market,combo.combo_legs);
          const reserved=await pool.query(`INSERT INTO combo_upgrades(market_ticker,original_id,verification_ids,status,rfq_id,quote_id)
            VALUES($1,$2,$3,'pending',$4,$5)
            ON CONFLICT(market_ticker) DO UPDATE SET original_id=EXCLUDED.original_id,
              verification_ids=EXCLUDED.verification_ids,status='pending',rfq_id=EXCLUDED.rfq_id,
              quote_id=EXCLUDED.quote_id,order_id=NULL,fill_count=0,error=NULL,created_at=now(),updated_at=now()
            WHERE combo_upgrades.status='unfilled' AND combo_upgrades.updated_at<now()-interval '20 seconds'
            RETURNING market_ticker`,[combo.market_ticker,combo.id,JSON.stringify(proofs.map(p=>p.verification_id)),rfq,q.id]);
          if(!reserved.rowCount)break;
          try{const accepted=await withEntryProfitFloor({ticker:combo.market_ticker,pendingQuoteId:q.id,count:terms.count,price:terms.yesCost,fees,strategy:combo.strategy,bankroll:currentBankroll},
            ()=>kalshi('/communications/rfqs/'+encodeURIComponent(rfq)+'/quotes/'+encodeURIComponent(q.id)+'/accept',
              {auth:true,method:'PUT',entryVerifications,body:{accepted_side:'no'}}));
            if(!accepted){await pool.query(`UPDATE combo_upgrades SET status='unfilled',error='Below filled-order net profit floor',updated_at=now() WHERE market_ticker=$1`,[combo.market_ticker]);break}
            await reconcileComboUpgrades()}
          catch(e){await pool.query(`UPDATE combo_upgrades SET status='uncertain',error=$2,updated_at=now() WHERE market_ticker=$1`,[combo.market_ticker,String(e.message).slice(0,250)])}
          return true;
        }
        await new Promise(resolve=>setTimeout(resolve,Math.min(500,Math.max(0,deadline-Date.now()))));
      }
    }finally{await kalshi('/communications/rfqs/'+encodeURIComponent(rfq),{auth:true,method:'DELETE'}).catch(()=>{})}
  }
  return false;
}
let comboAuditReady;
function ensureComboAudit(){return comboAuditReady??=Promise.all([
  pool.query(`CREATE TABLE IF NOT EXISTS combo_exclusions (
    exclusion_key text PRIMARY KEY,leg_tickers jsonb NOT NULL,status text NOT NULL,
    detail text NOT NULL,created_at timestamptz NOT NULL DEFAULT now())`),
  pool.query(`CREATE TABLE IF NOT EXISTS combo_diagnostics (
    id bigserial PRIMARY KEY,checked_at timestamptz NOT NULL DEFAULT now(),
    leg_tickers jsonb NOT NULL,collection_ticker text,status text NOT NULL,detail text)`)
]).catch(e=>{comboAuditReady=null;throw e})}
async function recordComboRejection(legs,collection,status,detail){
  await ensureComboAudit();
  await pool.query(`INSERT INTO combo_diagnostics(leg_tickers,collection_ticker,status,detail)
    VALUES($1,$2,$3,$4)`,[JSON.stringify(legs.map(l=>l.market.ticker).sort()),collection,status,detail]);
}
 async function executeCombo(group,account,bankroll,fraction,newTicker,superseded=()=>false){
  group=group.filter(c=>allowsNewEntry(c.state,c.market));
  if(group.length<2){console.warn('Combo held legs unavailable:',group.map(c=>c.market.ticker));return {filled:false,pending:false}}
  const seenMarkets=new Set();
  await ensureComboAudit();
  const {rows:exclusions}=await pool.query('SELECT exclusion_key,leg_tickers,status FROM combo_exclusions');
  const excluded=new Set(exclusions.map(x=>x.exclusion_key));
  for(const leg of group)if(excluded.has(comboExclusionKey([leg])))leg.comboExcluded=true;
  const eligible=group.filter(c=>{
    if(seenMarkets.has(c.market.ticker))return false;
    seenMarkets.add(c.market.ticker);return true;
  });
  if(eligible.length<2)return {filled:false,pending:false};
  const availableCents=Math.max(0,Math.floor(Number(account.balance)||0));
  if(availableCents<100){
    await pool.query(`CREATE TABLE IF NOT EXISTS combo_diagnostics (
      id bigserial PRIMARY KEY,checked_at timestamptz NOT NULL DEFAULT now(),
      leg_tickers jsonb NOT NULL,collection_ticker text,status text NOT NULL,detail text)`);
    await pool.query(`INSERT INTO combo_diagnostics(leg_tickers,status,detail)
      SELECT $1::jsonb,'insufficient_cash',$2 WHERE NOT EXISTS (
        SELECT 1 FROM combo_diagnostics WHERE status='insufficient_cash' AND checked_at>now()-interval '2 minutes')`,[JSON.stringify(eligible.slice(0,2).map(c=>c.market.ticker)),
      `Only $${(availableCents/100).toFixed(2)} available cash; this scanner needs at least $1.00 to buy a separate combination`]);
    console.info('Combo cash unavailable:',availableCents,'cents; held singles',eligible.length);
    return {filled:false,pending:false};
  }
  // Prefer all held, filled legs, then smaller valid combinations.
  const collections=await collectionsForEvents(eligible.map(c=>c.event.event_ticker),kalshi);
  const deadline=Date.now()+COMBO_ATTEMPT_MS;
  const plans=[],funding=[];
  const queued=await comboPlanner.claim(collections,eligible,{requiredTicker:newTicker,excluded,limit:COMBO_RFQ_PLANS});
  const groups=queued.groups;
  for(const pair of comboPairDiagnostics(collections,eligible)){
    const legs=eligible.filter(l=>pair.tickers.includes(l.market.ticker));
    if(pair.rejection||excluded.has(comboExclusionKey(legs)))await recordComboRejection(legs,null,
      pair.rejection||'exchange_rejected','Combo preflight excluded these exact contract terms');
  }
  console.info('Combo coverage:',JSON.stringify({held:eligible.length,possiblePairs:eligible.length*(eligible.length-1)/2,collections:collections.length,persistentScope:queued.scope,exhausted:queued.exhausted,examined:queued.examined,coverage:queued.coverage,plannedBySize:Object.fromEntries([...new Set(groups.map(g=>g.legs.length))].map(n=>[n,groups.filter(g=>g.legs.length===n).length]))}));
  if(!groups.length&&!queued.coverage.length){
    console.warn('Combo no compatible collection for trigger:',newTicker,eligible.map(c=>[c.event.event_ticker,c.market.ticker]),'collections',collections.length);
    await pool.query(`CREATE TABLE IF NOT EXISTS combo_diagnostics (
      id bigserial PRIMARY KEY,checked_at timestamptz NOT NULL DEFAULT now(),
      leg_tickers jsonb NOT NULL,collection_ticker text,status text NOT NULL,detail text)`);
    for(const pair of comboPairDiagnostics(collections,eligible)){
      if(pair.rejection||excluded.has(comboExclusionKey(eligible.filter(l=>pair.tickers.includes(l.market.ticker)))))continue;
      const legTickers=JSON.stringify(pair.tickers);
      const recent=await pool.query(`SELECT 1 FROM combo_diagnostics WHERE leg_tickers=$1::jsonb
        AND status='no_compatible_collection' AND checked_at>now()-interval '2 minutes' LIMIT 1`,[legTickers]);
      if(!recent.rowCount)await pool.query(`INSERT INTO combo_diagnostics(leg_tickers,status,detail)
        VALUES($1,'no_compatible_collection',$2)`,[legTickers,
        `No Kalshi all-YES collection includes both held events among ${collections.length} event-filtered collections`]);
    }
  }
  try{
  await mapBatches(groups,5,async queuePlan=>{
    const {legs,collection}=queuePlan;
    if(superseded()||Date.now()>=deadline)return;
    const n=legs.length;let stage='market_creation';
    try{
      let created;
      if(queuePlan.job.phase==='market_ready'){
        created={market_ticker:queuePlan.job.combo_ticker,event_ticker:queuePlan.job.combo_event_ticker,market:queuePlan.job.combo_market};
      }else{
        if(!await comboPlanner.transition(queuePlan,'planned','creating_market'))return;
        const identifiers=selectedComboMarkets(legs);
        created=await kalshi('/multivariate_event_collections/'+encodeURIComponent(collection.collection_ticker),{auth:true,method:'POST',body:{selected_markets:identifiers,with_market_payload:true}});
        console.info('Combo held-leg market creation:',legs.map(c=>c.market.ticker),created.market_ticker||'missing ticker');
        if(!created.market_ticker||!created.market||created.market.ticker!==created.market_ticker||
          created.market.event_ticker!==created.event_ticker||!['initialized','active','open'].includes(created.market.status))throw Error('Invalid combo market creation response');
        if(!await comboPlanner.transition(queuePlan,'creating_market','market_ready',
          {ticker:created.market_ticker,eventTicker:created.event_ticker,market:created.market}))return;
      }
      const ticker=created.market_ticker,combo=created.market;
      const strategy=legs.some(c=>c.signal.strategy==='over')?'over':'lead';
      // The fallback and independently verified combination ceilings are
      // selected from the current leg verification state.
      const groupFraction=comboLegAllocation(legs,fraction);
      const shard=marketShard({exchange_index:collection.exchange_index},combo),local=shardCash(account,shard);
      const desired=Math.floor(Math.min(Number(account.balance),comboAllowedCents(groupFraction,bankroll)));
      const minimum=Math.max(100,comboMinimumCents(groupFraction,bankroll));
      if(local===null||desired<minimum)return;
      if(local<minimum&&transferPlan(account,shard,desired)){funding.push({strategy,created,combo,desired});return}
      const budget=comboShardBudget(local,desired);
      if(budget<minimum)return;
      const existing=await pool.query(`SELECT status FROM trade_attempts WHERE market_ticker=$1`,[ticker]);
      const prior=existing.rows.find(r=>['filled','combo_pending','reserved','check_order'].includes(r.status));
      if(prior){await comboPlanner.transition(queuePlan,'market_ready',prior.status==='filled'?'filled':'submitted',{outcome:'existing_'+prior.status});return;}
      if(Date.now()>=deadline||superseded())return;
      stage='rfq_creation';
      if(!await comboPlanner.transition(queuePlan,'market_ready','creating_rfq'))return;
      const rfq=(await kalshi('/communications/rfqs',{auth:true,method:'POST',body:{market_ticker:ticker,target_cost_dollars:(comboRfqTargetCents(budget)/100).toFixed(2),rest_remainder:false,obscure_creator_id:true,replace_existing:true}})).id;
      if(!rfq)throw Error('Kalshi RFQ response omitted its ID');
      if(!await comboPlanner.transition(queuePlan,'creating_rfq','rfq_open',{rfq}))return;
      plans.push({legs,created,collection:collection.collection_ticker,ticker,combo,strategy,fraction:groupFraction,shard,budget,rfq,queuePlan});
     }catch(e){
       await comboPlanner.transition(queuePlan,['creating_market','creating_rfq','market_ready','rfq_open'],'complete',{outcome:stage+'_failed: '+String(e.message).slice(0,250)});
       const exclusion=stage==='market_creation'?exchangeComboExclusion(e,legs):null;
       await recordComboRejection(legs,collection.collection_ticker,exclusion?.status||stage+'_failed',String(e.message));
       if(exclusion)await pool.query(`INSERT INTO combo_exclusions(exclusion_key,leg_tickers,status,detail)
         VALUES($1,$2,$3,$4) ON CONFLICT(exclusion_key) DO NOTHING`,
         [exclusion.key,JSON.stringify(exclusion.tickers),exclusion.status,exclusion.detail]);
       console.warn('Combo size unavailable:',n,collection.collection_ticker,legs.map(c=>[c.event.event_ticker,c.market.ticker]),e.message);
     }
  });
  if(!plans.length&&superseded())return {filled:false,pending:false,superseded:true};
  if(!plans.length){console.warn('Combo no executable RFQ plan:',newTicker,'groups',groups.length,'funding',funding.length);if(funding.length){const p=funding[0];await ensureShardFunding({strategy:p.strategy},p.created,p.combo,account,p.desired)}return {filled:false,pending:false}}
  const quoteStats=new Map(plans.map(p=>[p.ticker,{received:0,eligible:0,sellOffers:0}]));
  try{
    const communicationsId=(await kalshi('/communications/id',{auth:true})).communications_id;
    if(!communicationsId)throw new Error('Kalshi communications ID missing');
    console.info('Combo quote owner filter ready:',plans.length,'RFQs');
    while(Date.now()<deadline&&!superseded()){
      const offers=(await mapBatches(plans,6,async plan=>{
        try{
          const list=(await kalshi('/communications/quotes?'+new URLSearchParams({rfq_id:plan.rfq,rfq_creator_user_id:communicationsId,rfq_user_filter:'self',limit:'100'}),{auth:true})).quotes||[];
          const fees=feeReserve({fee_multiplier_override:plan.combo.fee_multiplier_override},plan.combo);
          const eligible=list.map(q=>({plan,q,terms:quoteForYes(q,plan.ticker,plan.budget,fees,bankroll),fees})).filter(x=>x.terms&&
            comboMeetsMinimum(plan.fraction,bankroll,x.terms.debitCents)&&
            profitableCount(x.terms.count,x.terms.yesCost,fees,plan.strategy,bankroll,plan.legs[0].state.type,plan.legs[0].state.remainingSeconds));
          const stats=quoteStats.get(plan.ticker);stats.received=Math.max(stats.received,list.length);stats.eligible=Math.max(stats.eligible,eligible.length);
          stats.sellOffers=Math.max(stats.sellOffers,list.filter(q=>Number(q.no_bid_dollars)>0&&Number(q.no_contracts_fp??q.contracts_fp)>0).length);
          if(list.length&&!stats.sample){const q=list[0],terms=quoteForYes(q,plan.ticker,plan.budget,fees,bankroll);
            stats.sample={status:q.status,no_bid_dollars:q.no_bid_dollars,yes_bid_dollars:q.yes_bid_dollars,no_contracts_fp:q.no_contracts_fp,contracts_fp:q.contracts_fp,age_seconds:Math.round((Date.now()-Date.parse(q.created_ts))/1000),budget_cents:plan.budget,fee_inclusive_cents:quoteForYes(q,plan.ticker,Infinity,fees,bankroll)?.debitCents??null,terms,profit_passed:!!terms&&!!profitableCount(terms.count,terms.yesCost,fees,plan.strategy,bankroll,plan.legs[0].state.type,plan.legs[0].state.remainingSeconds)};
          }
          return eligible;
        }catch(e){console.warn('Combo quotes unavailable:',plan.ticker,e.message);if(e.message.includes('Kalshi 403 GET /communications/quotes'))throw e;return []}
      })).flat();
      const offerCashLimited=offers.reduce((sum,x)=>sum+x.terms.debitCents,0)>Number(account.balance);
      offers.sort((a,b)=>(offerCashLimited?b.terms.profitCents-a.terms.profitCents:0)||b.plan.legs.length-a.plan.legs.length||Number(b.plan.legs.some(c=>c.market.ticker===newTicker))-Number(a.plan.legs.some(c=>c.market.ticker===newTicker))||b.terms.profitCents-a.terms.profitCents);
      for(const {q,terms,plan,fees} of offers){
        if(superseded())break;
        const {legs,ticker,strategy,fraction,shard,rfq,created}=plan;
        // Confirm holdings and tradability immediately before accepting a quote.
        const [positions,latestCombo]=await Promise.all([allOpenPositions(),liveComboMarket(kalshi,ticker)]);
        const held=new Set((positions.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)>0).map(p=>p.ticker));
        if(legs.some(c=>!held.has(c.market.ticker))||!latestCombo)continue;
        if(Date.now()>=deadline||superseded())break;
        const latest=await accountBalance({fresh:true});
        if(Number(latest.balance)<terms.debitCents || (shardCash(latest,shard)??0)<terms.debitCents ||
          terms.debitCents>comboAllowedCents(fraction,Number(latest.balance)+Number(latest.portfolio_value)) ||
          !comboMeetsMinimum(fraction,Number(latest.balance)+Number(latest.portfolio_value),terms.debitCents)||
          !profitableCount(terms.count,terms.yesCost,fees,strategy,Number(latest.balance)+Number(latest.portfolio_value),legs[0].state.type,legs[0].state.remainingSeconds))continue;
        if(superseded())break;
        const entryVerifications=await verifiedPurchaseEntries(latestCombo,comboLegs(legs));
        const id=randomUUID(),reason=`${legs.length}-pick ${strategy} combo: ${legs.map(c=>c.state.title).join(' / ')}`;
        const inserted=await pool.query(`INSERT INTO trade_attempts(id,market_ticker,event_ticker,game_id,sport,strategy,reason,fraction,count,limit_price,available_cents,status,combo_legs,combo_rfq_id,combo_quote_id)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'combo_pending',$12,$13,$14)
          ON CONFLICT DO NOTHING RETURNING id`,
          [id,ticker,created.event_ticker,legs[0].milestone.id,legs[0].state.sport,strategy,reason,fraction,terms.count,terms.yesCost,Number(latest.balance),JSON.stringify(comboLegs(legs)),rfq,q.id]);
        if(!inserted.rowCount)continue;
        if(!await comboPlanner.transition(plan.queuePlan,'rfq_open','submitted',{outcome:'quote_acceptance_reserved'})){
          await pool.query(`UPDATE trade_attempts SET status='unfilled',error='Combo plan lease expired before acceptance',updated_at=now() WHERE id=$1 AND status='combo_pending'`,[id]);continue;
        }
        try{
          // Accepting the maker's NO bid buys YES (the complementary price).
          const accepted=await withEntryProfitFloor({ticker,reservationId:id,count:terms.count,price:terms.yesCost,fees,strategy,bankroll:Number(latest.balance)+Number(latest.portfolio_value)},
            ()=>kalshi('/communications/rfqs/'+encodeURIComponent(rfq)+'/quotes/'+encodeURIComponent(q.id)+'/accept',{auth:true,method:'PUT',entryVerifications,body:{accepted_side:'no'}}));
          if(!accepted){await pool.query(`UPDATE trade_attempts SET status='unfilled',error='Below filled-order net profit floor',updated_at=now() WHERE id=$1`,[id]);continue}
          await reconcileCombos();
          return {filled:true,pending:true,legs,ticker};
        }catch(e){console.error('Combo accept uncertain; reconciliation required:',ticker,e.message);return {filled:false,pending:true,legs,ticker}}
      }
      await new Promise(resolve=>setTimeout(resolve,Math.min(800,Math.max(0,deadline-Date.now()))));
    }
  }finally{await Promise.all(plans.map(p=>kalshi('/communications/rfqs/'+encodeURIComponent(p.rfq),{auth:true,method:'DELETE'}).catch(e=>console.warn('RFQ cancellation deferred:',e.message))))}
  if(superseded())return {filled:false,pending:false,superseded:true};
  console.info('Combo quote counts:',JSON.stringify([...quoteStats]));
  console.info('Combo maker quote unavailable:',newTicker,'RFQs',plans.map(p=>p.rfq));
  await pool.query(`CREATE TABLE IF NOT EXISTS combo_diagnostics (
    id bigserial PRIMARY KEY,checked_at timestamptz NOT NULL DEFAULT now(),
    leg_tickers jsonb NOT NULL,collection_ticker text,status text NOT NULL,detail text)`);
  for(const plan of plans){
    const stats=quoteStats.get(plan.ticker);
    const reason=stats?.received&&!stats.sellOffers?
      `Kalshi created this combo and returned ${stats.received} maker quote(s), but no maker offered to sell YES`:
      stats?.sample?.fee_inclusive_cents>plan.budget?
      `Kalshi quoted this combo, but the full price plus fees exceeded the ${plan.budget}-cent bankroll cap`:
      stats?.received?`Kalshi returned ${stats.received} maker quotes; none passed the executable cost and profit checks`:'Kalshi returned no maker quote';
    await pool.query(`INSERT INTO combo_diagnostics(leg_tickers,collection_ticker,status,detail)
      VALUES($1,$2,'no_executable_quote',$3)`,[JSON.stringify(plan.legs.map(c=>c.market.ticker)),plan.collection,reason]);
  }
  return {filled:false,pending:false};
  }finally{await Promise.all(groups.map(group=>comboPlanner.release(group,{superseded:superseded()}).catch(e=>console.warn('Combo plan release deferred:',e.message))))}
}
async function checkCurrentHeldCombinations(fill,{verifiedSince,superseded}){
  if(!live())return {filled:false,pending:false};
  await upgradeTables();
  const {rows}=await pool.query(`SELECT a.id,a.market_ticker,a.event_ticker,a.game_id,a.sport,a.strategy,a.reason,a.fraction,a.fill_count,a.limit_price,a.created_at,a.updated_at,a.combo_legs,g.sport_family AS game_family,
    EXISTS(SELECT 1 FROM fallback_verifications f WHERE f.market_ticker=a.market_ticker AND f.original_id=a.id AND f.verified_at >= $1) AS externally_verified
    FROM trade_attempts a LEFT JOIN game_snapshots g ON g.id=a.game_id
    WHERE a.status='filled' AND (g.sport_family IS NULL OR g.sport_family ~* '^(hockey|soccer|football)_')`,[verifiedSince]);
  const allowed=rows.filter(row=>!isScannerExcludedSport({type:row.game_family,sport:row.sport}));
  console.info('Combo check started:',fill?.market_ticker||'held-position retry','confirmed singles',allowed.filter(r=>!r.combo_legs).length);
  for(let attempt=0;attempt<3;attempt++){
    const result=await checkHeldCombinations(allowed,{requestedFill:fill,superseded});
    if(!fill||!result.deferred||superseded()||attempt===2)return result;
    // Account positions can trail the confirmed order response briefly.
    await new Promise(resolve=>setTimeout(resolve,attempt===0?100:250));
  }
}
async function checkHeldCombinations(fills,{requestedFill=null,superseded=()=>false}={}){
  // Establish a one-time baseline before this deployment can submit new buys.
  // Existing holdings are legs for future fills, not triggers on their own.
  await pool.query(`CREATE TABLE IF NOT EXISTS combo_fill_baseline (
    id integer PRIMARY KEY,started_at timestamptz NOT NULL)`);
  await pool.query(`INSERT INTO combo_fill_baseline(id,started_at) VALUES(1,clock_timestamp()) ON CONFLICT DO NOTHING`);
  const {rows:[baseline]}=await pool.query('SELECT started_at FROM combo_fill_baseline WHERE id=1');
  const positions=await allOpenPositions();
  const held=new Set((positions.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)>0).map(p=>p.ticker));
  if(requestedFill&&(!held.has(requestedFill.market_ticker)||!fills.some(row=>
    row.market_ticker===requestedFill.market_ticker&&!row.combo_legs&&Number(row.fill_count)>0)))
    return {filled:false,pending:false,deferred:'New single is not yet in confirmed held positions'};
  const available=availableComboFills(fills);
  const singles=filledComboWindow(available,held,null);
  const allowedHeld=[...held].filter(ticker=>fills.some(row=>
    row.market_ticker===ticker&&!row.combo_legs));
  await pool.query(`CREATE TABLE IF NOT EXISTS combo_fill_triggers (
    fill_id uuid PRIMARY KEY, attempted_at timestamptz, completed_at timestamptz, combo_ticker text)`);
  await pool.query('ALTER TABLE combo_fill_triggers ADD COLUMN IF NOT EXISTS combo_ticker text');
  await pool.query(`CREATE TABLE IF NOT EXISTS combo_retry_state (
    id integer PRIMARY KEY, attempted_at timestamptz NOT NULL)`);
  const ready=requestedFill?{rows:[]}:await pool.query(`SELECT a.id,a.market_ticker FROM trade_attempts a
    LEFT JOIN combo_fill_triggers t ON t.fill_id=a.id
    WHERE a.status='filled' AND a.combo_legs IS NULL AND a.market_ticker=ANY($1::text[])
      AND a.updated_at>=$2 AND t.fill_id IS NULL
    ORDER BY a.created_at ASC LIMIT 25`,[allowedHeld,baseline.started_at]);
  const trigger=requestedFill||ready.rows[0]||null;
  if(trigger){
    const claimed=await pool.query(`INSERT INTO combo_fill_triggers(fill_id,attempted_at)
      VALUES($1,now()) ON CONFLICT DO NOTHING RETURNING fill_id`,[trigger.id]);
    if(!claimed.rowCount)return {filled:false,pending:false};
    await pool.query(`INSERT INTO combo_retry_state(id,attempted_at) VALUES(1,now())
      ON CONFLICT(id) DO UPDATE SET attempted_at=now()`);
  }else{
    // A missing maker quote or an interrupted scan must not permanently
    // consume the only fill trigger for a still-held combination.
    if(singles.length<2)return {filled:false,pending:false};
    const retry=await pool.query(`INSERT INTO combo_retry_state(id,attempted_at) VALUES(1,now())
      ON CONFLICT(id) DO UPDATE SET attempted_at=now()
        WHERE combo_retry_state.attempted_at<now()-interval '2 minutes'
      RETURNING id`);
    if(!retry.rowCount)return {filled:false,pending:false};
    console.info('Retrying combinations from still-held singles:',singles.map(r=>r.market_ticker));
  }
  if(singles.length<2){
    await pool.query('UPDATE combo_fill_triggers SET completed_at=now() WHERE fill_id=$1',[trigger.id]);
    return {filled:false,pending:false};
  }
  await ensureScoreTime();
  const snapshots=await pool.query('SELECT id,title,sport,sport_family,home,away,status,signals,GREATEST(score_observed_at,scanned_at) AS scanned_at,clock_seconds FROM game_snapshots WHERE id=ANY($1::text[])',
    [[...new Set(singles.map(r=>r.game_id))]]);
  const byGame=new Map(snapshots.rows.map(s=>[s.id,s]));
  const candidates=(await Promise.all(singles.map(async row=>{
    try{const {market}=await kalshi('/markets/'+encodeURIComponent(row.market_ticker));
      return heldComboLeg(row,market,byGame.get(row.game_id));
    }catch(e){console.warn('Held combo market unavailable:',row.market_ticker,e.message);return null}
  }))).filter(Boolean);
  if(candidates.length<2){
    console.info('Combo fewer than two open held legs:',singles.map(r=>r.market_ticker));
    if(trigger)await pool.query('UPDATE combo_fill_triggers SET completed_at=now() WHERE fill_id=$1',[trigger.id]);
    return {filled:false,pending:false};
  }
  const account=await accountBalance({fresh:true});
  const result=await executeCombo(candidates,account,Number(account.balance)+Number(account.portfolio_value),comboAllocation(),trigger?.market_ticker,superseded);
  if(trigger)await pool.query('UPDATE combo_fill_triggers SET completed_at=now(),combo_ticker=$2 WHERE fill_id=$1',[trigger.id,result.ticker||null]);
  return result;
}
async function diagnoseUnfilledCombo(candidates,filled){
  const unfilled=candidates.filter(c=>hasAsk(c.market)&&!filled.has(signalKey(c)));
  if(unfilled.length<2)return;
  await ensureComboAudit();
  const recent=await pool.query(`SELECT 1 FROM combo_diagnostics
    WHERE status='unfilled_legs_not_eligible' AND checked_at>now()-interval '2 minutes' LIMIT 1`);
  if(recent.rowCount)return;
  await pool.query(`INSERT INTO combo_diagnostics(leg_tickers,status,detail)
    VALUES($1,'unfilled_legs_not_eligible','Only confirmed, currently held single fills enter the combo queue')`,
    [JSON.stringify(unfilled.map(c=>c.market.ticker))]);
}

async function reconcilePendingExit(ticker){
  const prior=(await pool.query('SELECT * FROM exit_attempts WHERE market_ticker=$1',[ticker])).rows[0];
  if(!prior||!['pending','uncertain'].includes(prior.status))return true;
  try{
    const match=await lookupSubmittedOrder(ticker,prior.id,prior.created_at);
    if(match){
      const resolved=resolvedManualOrder(match);if(!resolved)return false;
      const filled=resolved.filled;
      await recordExitFill((...args)=>pool.query(...args),ticker,match.order_id,filled);
      await pool.query(`UPDATE exit_attempts SET status=$2,order_id=$3,filled_count=$4,updated_at=now() WHERE id=$1`,
        [prior.id,filled>0?'filled':'unfilled',match.order_id||null,filled]);
      if(filled>0)await invalidateBalance();
      return true;
    }
    if(Date.now()-new Date(prior.updated_at).getTime()<15000)return false;
    await pool.query(`UPDATE exit_attempts SET status='unfilled',updated_at=now() WHERE id=$1`,[prior.id]);
    return true;
  }catch(e){console.warn('Exit reconciliation deferred:',ticker,e.message);return false}
}
// A held NO is negative YES exposure; reduction buys back YES, never opens YES.
async function exitAtRiskNos(games,events,positions){
  const negative=(positions?.market_positions||[]).filter(p=>Number(p.position_fp??p.position)<0);
  if(!negative.length)return 0;
  const byGame=new Map(games.map(g=>[g.milestone.id,g.state]));
  const {rows:filled}=await pool.query(`SELECT DISTINCT ON (market_ticker)
    market_ticker,game_id FROM trade_attempts
    WHERE status='filled' AND strategy='no' AND fill_count>0
    ORDER BY market_ticker,updated_at DESC`);
  const owned=new Map(filled.map(row=>[row.market_ticker,row]));
  let reduced=0;
  for(const position of negative){
    const prior=owned.get(position.ticker),game=byGame.get(prior?.game_id);
    if(!prior||!game)continue;
    try{
      const {market}=await kalshi('/markets/'+encodeURIComponent(position.ticker));
      if(!market||market.ticker!==position.ticker||noNearLossScore(game,market)===null)continue;
      if(!await reconcilePendingExit(position.ticker))continue;
      const [{orderbook_fp},positionsNow]=await Promise.all([
        kalshi('/markets/'+encodeURIComponent(position.ticker)+'/orderbook'),
        allOpenPositions({strict:true})
      ]);
      const fresh=positionsNow.market_positions?.find(p=>p.ticker===position.ticker);
      if(!(Number(fresh?.position_fp??fresh?.position)<0))continue;
      const event=events.get(market.event_ticker)||
        (await kalshi('/events/'+encodeURIComponent(market.event_ticker))).event;
      if(!event)continue;
      const quote=profitableNoReductionQuote(fresh,orderbook_fp,market,{
        feeMultiplier:feeReserve(event,market),minimumCount:minimumCount(market)});
      if(!quote)continue;
      const id=randomUUID();
      const claimed=await pool.query(`INSERT INTO exit_attempts(id,market_ticker,game_id,requested_count,limit_price,status)
        VALUES($1,$2,$3,$4,$5,'pending')
        ON CONFLICT(market_ticker) DO UPDATE SET id=EXCLUDED.id,requested_count=EXCLUDED.requested_count,
          limit_price=EXCLUDED.limit_price,status='pending',order_id=NULL,error=NULL,created_at=now(),updated_at=now()
        WHERE exit_attempts.status NOT IN ('pending','uncertain') AND exit_attempts.updated_at<now()-interval '2 seconds'
        RETURNING id`,[id,position.ticker,game.id,quote.count,quote.yesPrice]);
      if(!claimed.rowCount)continue;
      try{
        // Buy YES at the ask implied by resting NO bids. The limit prevents
        // a worse price; IOC is required for a reduce-only order on Kalshi.
        const result=await kalshi('/portfolio/events/orders',{method:'POST',auth:true,body:{
          ticker:position.ticker,client_order_id:id,side:'bid',
          count:quote.count.toFixed(2),price:quote.yesPrice.toFixed(4),
          time_in_force:'immediate_or_cancel',self_trade_prevention_type:'taker_at_cross',
          post_only:false,reduce_only:true}});
        const n=Number(result.fill_count_fp??result.fill_count??result.order?.fill_count_fp??0);
        if(n>0)await recordExitFill((...args)=>pool.query(...args),position.ticker,
          result.order_id||result.order?.order_id,n);
        await pool.query(`UPDATE exit_attempts
          SET status=$2,order_id=$3,filled_count=$4,updated_at=now()
          WHERE id=$1`,[id,n>0?'filled':'unfilled',
          result.order_id||result.order?.order_id||null,n]);
        if(n>0){reduced++;await invalidateBalance();
          console.info('Profitable protective NO exit:',position.ticker,n,'min profit cents',quote.netProfitCents)}
      }catch(error){
        const terminal=/^Kalshi (400|401|403|404|409|422) /.test(String(error.message));
        await pool.query(`UPDATE exit_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1`,
          [id,terminal?'unfilled':'uncertain',String(error.message).slice(0,250)]);
        console.warn('Protective NO exit deferred:',position.ticker,error.message);
      }
    }catch(error){console.warn('Protective NO quote unavailable:',position.ticker,error.message)}
  }
  return reduced;
}
let leadProfitExitWatchCreation=null;
function ensureLeadProfitExitWatch(){
  if(!leadProfitExitWatchCreation){
    leadProfitExitWatchCreation=pool.query(`CREATE TABLE IF NOT EXISTS lead_profit_exit_watch (
      market_ticker text PRIMARY KEY, game_id text NOT NULL, activated_at timestamptz NOT NULL DEFAULT now()
    )`).catch(error=>{leadProfitExitWatchCreation=null;throw error});
  }
  return leadProfitExitWatchCreation;
}
async function exitComebacks(games,events,positions){
  await ensureExitFills();
  await ensureLeadProfitExitWatch();
  await exitAtRiskNos(games,events,positions);
  const byGame=new Map(games.map(g=>[g.milestone.id,g.state]));
  const gameInfo=new Map(games.map(g=>[g.milestone.id,g]));
  const markets=new Map([...events.values()].flatMap(e=>(e.markets||[]).map(m=>[m.ticker,m])));
  const marketGames=new Map(games.flatMap(g=>linkedEventTickers(g.milestone).flatMap(t=>(events.get(t)?.markets||[]).map(m=>[m.ticker,g.milestone.id]))));
  const held=(positions.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)>0);
  const {rows:pendingExits}=await pool.query("SELECT market_ticker FROM exit_attempts WHERE status IN ('pending','uncertain')");
  const unresolved=new Set();
  for(const row of pendingExits)if(!await reconcilePendingExit(row.market_ticker))unresolved.add(row.market_ticker);
  if(!held.length)return;
  const {rows:leadWatchRows}=await pool.query('SELECT market_ticker FROM lead_profit_exit_watch');
  const watchedLeads=new Set(leadWatchRows.map(row=>row.market_ticker));
  const recorded=await pool.query(`SELECT DISTINCT ON (market_ticker) market_ticker,game_id,a.sport AS sport,strategy,reason,a.status AS status,combo_legs,g.sport_family AS game_family
    FROM trade_attempts a LEFT JOIN game_snapshots g ON g.id=a.game_id
    WHERE a.status='filled' ORDER BY market_ticker,a.updated_at DESC`);
  const ownership=new Map(recorded.rows.map(r=>[r.market_ticker,r]));
  const salesTable=await pool.query("SELECT to_regclass('manual_sales') AS name");
  const manualPending=new Set(salesTable.rows[0]?.name?(await pool.query("SELECT ticker FROM manual_sales WHERE status='pending'")).rows.map(r=>r.ticker):[]);
  for(const position of held){
    const original=ownership.get(position.ticker),gameId=original?.game_id||marketGames.get(position.ticker),state=byGame.get(gameId),nested=markets.get(position.ticker);
    if(!original)continue;
    if(unresolved.has(position.ticker))continue;
    if(manualPending.has(position.ticker))continue;
    const strategy='lead';
    const combo=Array.isArray(original.combo_legs)&&original.combo_legs.length>=2;
    const leadPosition=original.strategy==='lead'&&!/TOTAL/i.test(position.ticker);
    const leadExit=leadPosition&&!combo;
    // Disabled-entry sports may reduce a proven, already-held team winner
    // only. Never re-enable unattended exits for tennis/player markets,
    // unidentified legacy fixtures or combinations containing disabled legs.
    const legacyExcluded=isScannerExcludedSport({type:original.game_family,sport:original.sport});
    const identifiedHeldWinner=leadExit&&state?.verifiedLive&&nested&&
      teamScorePosition(state,nested)!==null;
    if(legacyExcluded&&!identifiedHeldWinner)continue;
    if(combo&&original.combo_legs.some(leg=>isScannerExcludedSport(leg)))continue;
    if(combo&&original.combo_legs.some(leg=>leg.strategy==='lead'&&byGame.get(leg.game_id)?.verifiedLive&&
      teamScorePosition(byGame.get(leg.game_id),markets.get(leg.market_ticker))===0))continue;
    const reversed=leadExit&&state?.verifiedLive&&nested&&comeback(state,nested,strategy);
    try{
      const correctionLegs=[];
      for(const leg of combo?original.combo_legs.map(leg=>({row:ownership.get(leg.market_ticker),game:gameInfo.get(leg.game_id)})):
        [{row:original,game:gameInfo.get(gameId)}]){
        if(leg.row?.strategy!=='over'||!leg.game?.state?.verifiedLive)continue;
        const legMarket=markets.get(leg.row.market_ticker)||
          (await kalshi('/markets/'+encodeURIComponent(leg.row.market_ticker))).market;
        if(overCorrectionAffects(leg.row,leg.game.state,legMarket))correctionLegs.push({...leg,market:legMarket});
      }
      // Re-read the live score immediately. Do not wait for the profit target
      // or the normal comeback dwell when a corrected statistic uncrosses an over.
      let corrected=false;
      for(const leg of correctionLegs){
        const raw=await liveMilestone(leg.game.milestone.id);
        if(!raw)continue;
        raw._observed_at=new Date().toISOString();
        if(overCorrectionAffects(leg.row,gameState(leg.game.milestone,raw),leg.market)){corrected=true;break}
      }
      const market=(await kalshi('/markets/'+encodeURIComponent(position.ticker))).market;
      if(!market||market.ticker!==position.ticker||!['active','open'].includes(market.status))continue;
      let threatened=leadExit&&watchedLeads.has(position.ticker);
      if(leadExit&&!threatened&&state?.verifiedLive&&gameInfo.get(gameId)?.milestone){
        // Do not react to a Kalshi-only score change. Independently verify the
        // exact fixture and selected winner before the permanent exit latch.
        const external=await externallyScoredGame(state,gameInfo.get(gameId).milestone,{fresh:true,market});
        if(threatenedLead(external,market)){
          await pool.query(`INSERT INTO lead_profit_exit_watch(market_ticker,game_id)
            VALUES($1,$2) ON CONFLICT(market_ticker) DO NOTHING`,[position.ticker,gameId]);
          watchedLeads.add(position.ticker);threatened=true;
          console.info('Held commanding lead within one scoring play of a tie: first profitable sale watch activated',position.ticker);
        }
      }
      // A tie on Kalshi's own score is not independent proof. A verified,
      // previously latched threat may exit; otherwise retain the tie veto.
      if(leadExit&&!threatened&&state?.verifiedLive&&teamScorePosition(state,market)===0)continue;
      // An already-held, independently threatened leader must sell at the
      // first *profitable* executable price, without the usual profit target.
      // Verify current exchange fee metadata before quoting; no basis or fee
      // estimate means no automated sale.
      const leadFees=leadExit?await currentFeeSpec(market,{fresh:true}):null;
      const book=(await kalshi('/markets/'+encodeURIComponent(position.ticker)+'/orderbook')).orderbook_fp;
      const heldCount=Number(position.position_fp??position.position);
      const whole=market.fractional_trading_enabled===false;
      const sale=leadExit?(leadFees?firstProfitableLeadQuote(position,book,{
        whole,feeReserveMultiplier:Math.max(2,2*leadFees.multiplier)}):null):
        sellQuote(book,heldCount,whole);
      if(!sale||sale.count<minimumCount(market))continue;
      // Soccer and tennis singles stay open for settlement or an independently
      // confirmed comeback; a corrected over can still exit immediately.
      const targetReached=profitTargetAllowed(original)&&sale.count>=heldCount-1e-7&&
        (leadPosition?halfPotentialProfitExitEligible(position,sale):oneAndHalfExitEligible(position,sale));
      if(!leadExit&&!targetReached&&!corrected)continue;
      if(!targetReached&&!reversed&&!corrected&&!threatened)continue;
      const reversing=[{game:gameInfo.get(gameId),market:nested,event:events.get(nested?.event_ticker)}];
      let confirmed=targetReached||corrected||threatened;
      for(const leg of confirmed?[]:reversing){
        if(!leg.game?.state?.verifiedLive||!leg.market)continue;
        const first=leg.game.state;
        const firstIndependent=first.golf?await verifyGolf(first,leg.game.milestone,leg.event):
          first.tableTennis?await verifyIndependentTableTennisMatch(first,leg.game.milestone):
          await auditedOver(first,leg.game.milestone,{market:leg.market,allowUnavailable:true});
        if(firstIndependent===false)continue;
        const remaining=firstIndependent===true?0:VERIFY_DWELL_MS-(Date.now()-first.observedAt);
        if(!Number.isFinite(remaining))continue;
        if(remaining>0)await new Promise(resolve=>setTimeout(resolve,remaining));
        const raw=await liveMilestone(leg.game.milestone.id);
        if(!raw)continue;
        raw._observed_at=new Date().toISOString();
        const second=gameState(leg.game.milestone,raw);
        if(second.feedId!==first.id||second.observedAt-first.observedAt<(firstIndependent===true?1:VERIFY_DWELL_MS)||
          Number.isFinite(first.updatedAt)&&Number.isFinite(second.updatedAt)&&second.updatedAt<first.updatedAt||
          !comeback(second,leg.market,strategy))continue;
        const independent=second.golf?await verifyGolf(second,leg.game.milestone,leg.event):
          second.tableTennis?await verifyIndependentTableTennisMatch(second,leg.game.milestone):
          await auditedOver(second,leg.game.milestone,{market:leg.market,firstObservation:first});
        if(independent===true){confirmed=true;break}
      }
      if(!confirmed)continue;
      const bid=sale.price,bidSize=sale.count;
      const count=market.fractional_trading_enabled===false?Math.floor(Math.min(heldCount,bidSize)):Math.floor(Math.min(heldCount,bidSize)*100+1e-7)/100;
      if(count<minimumCount(market))continue;
      if(leadExit){
        // Exchange-reported acquisition basis and paid fees are mandatory.
        // Reserve at least twice the market taker multiplier, not only the
        // generic 2x fee, and require a positive net profit for EXACTLY the
        // executable count. Kalshi only accepts reduce_only with IOC; the
        // limit price protects each fill from a worse execution price.
        if(!leadFees||!eligibleProfitExit('lead',position,{price:bid,count},[],
          Math.max(2,2*leadFees.multiplier)))continue;
      }
      const id=randomUUID();
      const claim=await pool.query(`INSERT INTO exit_attempts(id,market_ticker,game_id,requested_count,limit_price,status)
        VALUES($1,$2,$3,$4,$5,'pending')
        ON CONFLICT(market_ticker) DO UPDATE SET id=EXCLUDED.id,requested_count=EXCLUDED.requested_count,
          limit_price=EXCLUDED.limit_price,status='pending',order_id=NULL,error=NULL,created_at=now(),updated_at=now()
        WHERE exit_attempts.status NOT IN ('pending','uncertain') AND exit_attempts.updated_at<now()-interval '2 seconds' RETURNING id`,
        [id,position.ticker,gameId,count,bid]);
      if(!claim.rowCount)continue;
      try{
        const result=await kalshi('/portfolio/events/orders',{method:'POST',auth:true,body:{ticker:position.ticker,client_order_id:id,side:'ask',count:count.toFixed(2),price:bid.toFixed(4),time_in_force:'immediate_or_cancel',self_trade_prevention_type:'taker_at_cross',post_only:false,reduce_only:true}});
        const filledCount=Number(result.fill_count_fp??result.fill_count??0);
        await recordExitFill((...args)=>pool.query(...args),position.ticker,result.order_id||result.order?.order_id,filledCount);
        await pool.query(`UPDATE exit_attempts SET status=$2,order_id=$3,filled_count=$4,updated_at=now() WHERE id=$1`,[id,filledCount>0?'filled':'unfilled',result.order_id||result.order?.order_id||null,filledCount]);
        if(filledCount>0)await invalidateBalance();
      }catch(e){
        await pool.query(`UPDATE exit_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1`,[id,/^Kalshi (400|401|403|404|422) /.test(String(e.message))?'unfilled':'uncertain',String(e.message).slice(0,250)]);
        console.error('Exit order response:',position.ticker,e.message);
      }
    }catch(e){console.error('Position exit deferred:',position.ticker,e.message)}
  }
}
// A full discovery scan can take many seconds. Poll only the live games behind
// held overs throughout the cron invocation, so a statistic correction
// does not wait for discovery, candidate verification or combo RFQs.
async function watchCorrectedOvers(until){
  await ensureLeadProfitExitWatch();
  let rows=[],monitored=[],marketsByTicker=new Map(),nextRefresh=0;
  while(Date.now()<until){
    const started=Date.now();
    try{
      if(started>=nextRefresh){
        const result=await pool.query(`SELECT DISTINCT ON (a.market_ticker) a.market_ticker,a.game_id,a.sport,a.strategy,a.reason,a.combo_legs,a.created_at,
          g.title,COALESCE(g.sport_family,w.milestone->>'type') AS sport_family,
          COALESCE(g.sport,w.milestone->'details'->>'league',a.sport) AS game_sport,
          g.home_team_id,g.away_team_id,g.status AS game_status,g.scanned_at AS game_scanned_at,
          w.milestone AS held_milestone
          FROM trade_attempts a LEFT JOIN game_snapshots g ON g.id=a.game_id
          LEFT JOIN lead_watch_milestones w ON w.game_id=a.game_id
          WHERE a.status='filled' AND (a.strategy IN ('over','no','lead') OR a.combo_legs IS NOT NULL)
            AND (a.strategy='lead' OR g.sport_family IS NULL OR g.sport_family ~* '^(hockey|soccer|football)_')
          ORDER BY a.market_ticker,a.updated_at DESC`);
        // This is an EXIT-only reader. A prohibited new-entry sport remains
        // eligible for risk reduction when there is an actually held winner.
        // Do not flood Kalshi with settled fixtures from weeks ago.
        rows=result.rows.filter(row=>row.strategy==='lead'||
          allowsNewEntry({type:row.sport_family,sport:row.game_sport},
            {ticker:row.market_ticker}));
        let positiveHeld=new Set();
        try{
          const positions=await allOpenPositions();
          positiveHeld=new Set((positions.market_positions||[])
            .filter(p=>Number(p.position_fp??p.position)>0).map(p=>p.ticker));
        }catch(error){console.warn('Protective winner holdings unavailable:',error.message)}
        monitored=rows.filter(row=>row.strategy==='lead'?
          positiveHeld.has(row.market_ticker)&&leadExitMonitorable(row):
          row.game_status==='live'&&supportedScannerSport({
            type:row.sport_family,sport:row.game_sport}));
        const overRows=monitored.filter(row=>['over','no','lead'].includes(row.strategy));
        const quotes=await Promise.all(overRows.map(async row=>{
          try{return [row.market_ticker,(await kalshi('/markets/'+encodeURIComponent(row.market_ticker))).market]}
          catch{return [row.market_ticker,null]}
        }));
        marketsByTicker=new Map(quotes.filter(([,market])=>market));
        nextRefresh=Date.now()+5000;
      }
      const singles=monitored.filter(row=>marketsByTicker.has(row.market_ticker));
      // Previously held basketball and other disabled-entry winners are
      // checked only for risk. Never add them to the buy/discovery scanner.
      const milestones=await Promise.all([...new Map(singles.map(row=>
        [row.game_id,row])).values()].map(async row=>{
        if(row.held_milestone?.id===row.game_id)return row.held_milestone;
        try{
          const found=(await kalshi('/milestones/'+encodeURIComponent(row.game_id))).milestone;
          if(found?.id===row.game_id)return found;
        }catch(error){console.warn('Held winner fixture lookup deferred:',row.game_id,error.message)}
        return {id:row.game_id,title:row.title||'Held winner',
          type:row.sport_family,details:{league:row.game_sport,
            home_team_id:row.home_team_id,away_team_id:row.away_team_id}};
      }));
      if(milestones.length){
        const data=await liveBatch(milestones.filter(supportedScannerSport));
        await Promise.allSettled(milestones.filter(m=>!supportedScannerSport(m))
          .map(async milestone=>{
            const reading=await liveMilestone(milestone.id);
            if(reading)data.set(milestone.id,{...reading,_observed_at:new Date().toISOString()});
          }));
        const games=milestones.map(milestone=>({milestone,state:gameState(milestone,data.get(milestone.id))}));
        const states=new Map(games.map(game=>[game.milestone.id,game.state]));
        const target=correctionExitTargets(rows,states,marketsByTicker);
        // Poll live positions every two seconds. A threatened leader stays on
        // watch even after the score improves until its position is closed.
        // Kalshi's score may be behind the true scoreboard. Check every
        // currently held live winner against a fresh independent fixture in
        // exitComebacks, rather than requiring Kalshi to report danger first.
        // Any previously latched threat remains watched until the exit fills.
        for(const row of singles)if(row.strategy==='lead'&&
          states.get(row.game_id)?.verifiedLive)
          target.add(row.market_ticker);
        const atRiskNos=new Set(singles.filter(row=>row.strategy==='no'&&
          noNearLossScore(states.get(row.game_id),marketsByTicker.get(row.market_ticker))!==null)
          .map(row=>row.market_ticker));
        if(atRiskNos.size){
          const positions=await allOpenPositions();
          const negative=(positions.market_positions||[]).filter(p=>atRiskNos.has(p.ticker)&&
            Number(p.position_fp??p.position)<0);
          if(negative.length){
            const events=new Map([...marketsByTicker.values()].map(market=>[market.event_ticker,
              {event_ticker:market.event_ticker,markets:[...marketsByTicker.values()].filter(m=>m.event_ticker===market.event_ticker)}]));
            await exitAtRiskNos(games,events,{market_positions:negative});
          }
        }
        if(target.size){
          const positions=await allOpenPositions();
          const held=(positions.market_positions||[]).filter(position=>target.has(position.ticker)&&
            Number(position.position_fp??position.position)>0);
          if(held.length){
            const events=new Map([...marketsByTicker.values()].map(market=>[market.event_ticker,
              {event_ticker:market.event_ticker,markets:[...marketsByTicker.values()].filter(candidate=>candidate.event_ticker===market.event_ticker)}]));
            await exitComebacks(games,events,{market_positions:held});
          }
        }
      }
    }catch(e){console.error('Fast protective exit watcher deferred:',e)}
    const pause=Math.max(0,2000-(Date.now()-started));
    if(Date.now()+pause>=until)break;
    if(pause)await new Promise(resolve=>setTimeout(resolve,pause));
  }
}
// Poll near-qualifying leaders while broad discovery and combo RFQs run. The
// watch itself never authorizes an order: exact winner contract, fresh score
// Most winner entries require the score pair and verification. The NBA +16
// early route uses one fresh Kalshi score; ask, cash and profit gates still apply.
async function watchLeadWindows(until){
  if(!live())return;
  await ensureLeadWatch();
  const preflightAt=new Map();
  while(Date.now()<until){
    const started=Date.now();
    try{
      // A game can enter a commanding-lead window while a full scan is busy.
      // The earlier watchable flag is only a dashboard hint; apply the rule
      // to every fresh fast read from recently registered live games.
      const {rows}=await pool.query(`SELECT w.milestone,w.live_score FROM lead_watch_milestones w
        JOIN game_snapshots g ON g.id=w.game_id
        WHERE w.updated_at>now()-interval '15 minutes' AND g.status='live'
          AND GREATEST(g.score_observed_at,g.scanned_at)>now()-interval '15 minutes'
          AND g.sport_family ~* '^(hockey|soccer|football)_'
        ORDER BY w.updated_at DESC LIMIT 100`);
      const watching=rows.map(row=>row.milestone).filter(supportedScannerSport);
      if(watching.length){
        const cached=new Map(rows.filter(row=>
          Date.now()-Date.parse(row.live_score?._observed_at||'')>=0&&
          Date.now()-Date.parse(row.live_score?._observed_at||'')<=30000)
          .map(row=>[row.milestone.id,row.live_score]));
        const needed=watching.filter(m=>!cached.has(m.id));
        async function* scorePasses(){
          if(cached.size)yield cached;
          if(needed.length&&Date.now()<until)yield await liveBatch(needed);
        }
        for await(const latest of scorePasses()){
        const rawWatch=watching.map(milestone=>({milestone,state:gameState(milestone,latest.get(milestone.id))}))
          .filter(g=>eligibleForMarkets(g.state));
        // The live clock narrows the watch; externally sourced team scores,
        // never Kalshi-only leads, then decide candidate eligibility.
        const near=rawWatch.filter(g=>g.state.period>=1&&
          (Number.isFinite(g.state.remainingSeconds)&&g.state.remainingSeconds<=900||
           /soccer/.test(g.state.type)&&Number.isFinite(g.state.soccerMinute)&&g.state.soccerMinute>=73.5));
        const external=await mapBatches(near,6,async g=>{
          try{
            const result=await externallyScoredGame(g.state,g.milestone);
            return result?{...g,state:result}:null;
          }catch{return null}
        });
        const possible=external.filter(g=>g&&leadWatchReason(g.state))
          .sort((a,b)=>(a.state.remainingSeconds||Infinity)-(b.state.remainingSeconds||Infinity));
        const eventTickers=[...new Set(possible.flatMap(g=>winnerEventTickers(g.milestone)))];
        const events=eventTickers.length?await marketMap(eventTickers):new Map();
        const scoreboardCache=new Map();
        for(const {milestone,state:first} of possible){
          if(Date.now()>=until)break;
          for(const main of winnerEventTickers(milestone)){
          const event=events.get(main);
          if(!event||event.category!=='Sports')continue;
          for(const market of event.markets||[]){
            if(Date.now()>=until||market.event_ticker!==main)continue;
            // Never discard a qualifying external lead before the live
            // executable book can be evaluated at the final quote gate.
            const decision={source:'fast_lead',market,signal:{strategy:'lead'},game:first,
              stage:'entry_rule',outcome:'skipped',startedAt:Date.now()};
            try{
              const ruleMarket={...market,yes_ask_dollars:undefined};
              if(!leadSignal(first,ruleMarket)&&
                !earlyLeadSignal(first,ruleMarket)&&!additionalLeadSignal(first,ruleMarket)){
                if(approachingGoalLead(first,ruleMarket)){
                  decision.stage='approaching_goal_external';
                  await leadFirstCheck({...first},milestone,market);
                  continue;
                }
                const minimum=first.sport==='WNBA'?7:basketballCloseoutMinimum(first);
                const leader=first.homeUnits>first.awayUnits?first.homeTeamId:first.awayTeamId;
                if(minimum!==null&&minimum!==undefined&&first.period===(first.sport==='NCAAB'?2:4)&&
                  first.remainingSeconds>=105&&first.remainingSeconds<180&&
                  Math.abs(first.homeUnits-first.awayUnits)>=minimum&&leader&&
                  market.custom_strike?.basketball_team===leader&&['active','open'].includes(market.status)&&
                  Date.now()-(preflightAt.get(market.ticker)||0)>=20000){
                  preflightAt.set(market.ticker,Date.now());decision.stage='preentry_external';
                  await auditedOver(first,milestone,{market,allowUnavailable:true});
                }
                continue;
              }
              decision.stage='first_external_verification';
              await leadFirstCheck({...first},milestone,market);
              decision.stage='ask_liquidity';
              if(await noAskTimeout.isRetired({market,game:first},'yes')&&
                !await noAskTimeout.claimRecovery({market,game:first},'yes')){
                decision.detail=NO_ASK_RETIRED;continue;
              }
              const offered=await recoverSummaryAsk(market,{fresh:true});
              decision.market=offered||market;
              if(!hasAsk(offered)){
                const gap=await noAskTimeout.observeMissing({market,game:first},'yes');
                decision.detail=waitingOnAsk(gap);continue;
              }
              const firstSignal=leadSignal(first,offered)||
                earlyLeadSignal(first,offered)||additionalLeadSignal(first,offered);
              if(!firstSignal)continue;
              const directNba=nbaSingleReadLead(first,offered);
              const directKalshiLead=!directNba&&kalshiSingleReadLead(first,offered);
              decision.signal=firstSignal;
              let second=first;
              if(!directNba&&!directKalshiLead)continue;
              decision.game=second;decision.stage='live_contract_and_orderbook';
              const quote=await verifiedEntryQuote(second,milestone,offered,scoreboardCache);
              if(!sameSportsContract(quote,offered)||quote.event_ticker!==main)continue;
              if(directKalshiLead&&Date.now()-second.observedAt>30000){
                // Reuse the scan's score until it ages out; the live book is
                // the seller check at entry.
                const raw=await liveMilestone(milestone.id);
                if(!raw)continue;
                raw._observed_at=new Date().toISOString();
                second=gameState(milestone,raw);
                if(externalSportFeeds(second)){
                  const verified=await externallyScoredGame(second,milestone,{fresh:true});
                  if(!verified)continue;
                  second=verified;
                }
                decision.game=second;
              }
              decision.market=quote;decision.stage='entry_rule_recheck';
              const signal=leadSignal(second,quote)||
                earlyLeadSignal(second,quote)||additionalLeadSignal(second,quote);
              if(!signal||!second.verifiedLive||!second.scoreConsistent)continue;
              decision.stage=directNba||directKalshiLead?'single_score_audit':'score_pair_verification';
              const confirmed=directNba?await auditSingleReadNbaLead(second,quote,milestone):
                await auditSingleReadKalshiLead(second,quote,milestone);
              if(!confirmed)continue;
              const independentLead=await verifyCommandingLead(second,milestone,quote,scoreboardCache,event);
              if(independentLead===false)continue;
              const verified={...signal,fraction:leadEntryFraction(first,second,signal,quote,independentLead,directKalshiLead),externallyVerified:independentEntryValid(second,quote),
                reason:signal.reason+(independentLead===true?'; independent live scoreboard confirmed':directNba?'; mandatory independent external score confirmed':
                  '; mandatory independent external score and executable seller checked')};
              decision.signal=verified;decision.stage='cash_and_score_age';
              const account=await accountBalance({fresh:true}),balance=Number(account.balance),bankroll=balance+Number(account.portfolio_value);
              const local=shardCash(account,marketShard(event,quote));
              if(local===null||local<=0||Date.now()-second.observedAt>30000)continue;
              decision.stage='submission';
              if(await submit(verified,second,event,quote,Math.min(balance,local),bankroll,Infinity,bankroll,balance)){
                decision.outcome='filled';console.info('Fast lead watch filled:',quote.ticker);
              }
            }catch(e){decision.outcome='error';decision.detail=String(e.message);console.warn('Fast lead candidate deferred:',market.ticker,e.message)}
            finally{await recordDecision(decision)}
          }
          }
        }
        }
      }
    }catch(e){console.warn('Fast lead watch deferred:',e.message)}
    const pause=Math.max(0,3000-(Date.now()-started));
    if(Date.now()+pause>=until)break;
    if(pause)await new Promise(resolve=>setTimeout(resolve,pause));
  }
}
// Recheck ready over tickets directly. They already have an exact
// event link in the latest scan, so a full catalog pass is unnecessary before
// independently confirmed score, live orderbook, cash and the final buy gate.
async function watchReadyOverTickets(until,{onlyTickers=null,once=false}={}){
  if(!live())return new Map();
  await ensureLeadWatch();
  const retryReasons=new Map();
  while(Date.now()<until){
    const started=Date.now();
    try{
      const {rows}=await pool.query(`SELECT w.milestone,w.live_score,g.signals FROM game_snapshots g
        JOIN lead_watch_milestones w ON w.game_id=g.id
        LEFT JOIN (SELECT DISTINCT game_id FROM over_verification_windows
          WHERE last_seen>(extract(epoch from now())-600)*1000) active ON active.game_id=g.id
        WHERE g.status='live' AND g.score_observed_at>now()-interval '4 minutes' AND
          (active.game_id IS NOT NULL OR w.updated_at>now()-interval '4 minutes')
          AND g.signals @> '[{"strategy":"over"}]'::jsonb
          AND g.sport_family ~* '^(hockey|soccer|football)_'
          AND ($1::text[] IS NULL OR EXISTS (SELECT 1 FROM jsonb_array_elements(g.signals) s
            WHERE s->>'ticker'=ANY($1::text[]) AND s->>'strategy'='over'))
        ORDER BY (active.game_id IS NOT NULL) DESC,g.scanned_at DESC LIMIT 60`,
        [onlyTickers?.size?[...onlyTickers]:null]);
      const tickers=[...new Set(rows.flatMap(row=>(row.signals||[]).filter(s=>s.strategy==='over'&&s.ticker&&
        allowsNewEntry(row.milestone,{ticker:s.ticker})).map(s=>s.ticker)))];
      const {rows:windows}=tickers.length?await pool.query(`SELECT market_ticker,last_seen FROM over_verification_windows
        WHERE market_ticker=ANY($1::text[])`,[tickers]):{rows:[]};
      const allTickets=readyOverTickets(rows.filter(row=>supportedScannerSport(row.milestone)),Infinity,new Set(windows.map(w=>w.market_ticker)));
      const tickets=onlyTickers?.size?allTickets.filter(t=>onlyTickers.has(t.signal.ticker)):
        prioritizeReadyOverTickets(allTickets,windows);
      for(const {milestone,signal:ticket} of tickets){
        if(Date.now()>=until)break;
        let stage='fresh_score',outcome='skipped',detail=null;
        let state=null,market={ticker:ticket.ticker},verified=null;
        const checkedAt=Date.now();
        try{
          // A previously empty book cannot suppress this urgent live check.
          const cached=rows.find(row=>row.milestone.id===milestone.id)?.live_score;
          const useCached=/soccer/.test(milestone.type||'')&&Date.now()-Date.parse(cached?._observed_at||'')<=30000;
          const raw=useCached?cached:await liveMilestone(milestone.id);
          if(!raw)continue;
          if(!useCached)raw._observed_at=new Date().toISOString();state=gameState(milestone,raw);
          if(!eligibleForMarkets(state))continue;
          if(!entryEventTickers(milestone,state).some(t=>ticket.ticker.startsWith(t+'-')))continue;
          const current=(await kalshi('/markets/'+encodeURIComponent(ticket.ticker))).market;
          const eventTicker=current?.event_ticker;
          if(!eventTicker||!linkedEventTickers(milestone).includes(eventTicker))continue;
          const event=(await marketMap([eventTicker])).get(eventTicker);
          if(!event||event.category!=='Sports')continue;
          const listed=(event.markets||[]).find(m=>m.ticker===ticket.ticker&&m.event_ticker===eventTicker);
          if(!listed)continue;
          if(await noAskTimeout.isRetired({market:listed,game:state},'yes')&&
            !await noAskTimeout.claimRecovery({market:listed,game:state},'yes')){
            detail=NO_ASK_RETIRED;continue;
          }
          // Kalshi's own score cannot veto an independently crossed OVER.
          // The subsequent proof reads the source first and checks the cushion.
          stage='score_verification';
          const beforeExternal=state;
          state=await confirmedIndependentOver(state,milestone,listed);
          if(!state){detail=beforeExternal.verificationIssue||
            'Independent live score, contract, or executable seller could not be confirmed';continue;}
          stage='live_contract_and_orderbook';
          if(!sameSportsContract(current,listed)||!['active','open'].includes(current.status)||current.event_ticker!==eventTicker)continue;
          market=await recoverSummaryAsk(current,{fresh:true});
          market=hasAsk(market)?await executableQuote(market):null;
          if(!market){
            await noAskTimeout.observeMissing({market:current,game:state},'yes');continue;
          }
          await noAskTimeout.available([{market,game:state}],'yes');
          if(await noAskTimeout.isRetired({market,game:state},'yes'))continue;
          stage='score_and_cash_recheck';
          if(!overSignal(state,market))continue;
          const account=await accountBalance({fresh:true});
          const balance=Number(account.balance),bankroll=balance+Number(account.portfolio_value);
          const local=shardCash(account,marketShard(event,market));
          if(local===null||local<=0)continue;
          const fee=feeReserve(event,market),price=Number(market.yes_ask_dollars);
          const currentSignal=overSignal(state,market);
          if(!currentSignal)continue;
          currentSignal.fraction=verifiedOverFraction(currentSignal,state,market);
          const count=contractCount(Math.min(balance,local),market,currentSignal.fraction,bankroll,Infinity,fee,{strategy:'over',game:state});
          if(!profitableCount(count,price,fee,'over',bankroll,state.type,state.remainingSeconds,{game:state,market}))continue;
          verified=currentSignal;
          if(!state.verificationId||Date.now()-state.observedAt>10000)continue;
          stage='submission';
          const orderSignal=verified;
          if(await submit(orderSignal,state,event,market,Math.min(balance,local),bankroll,Infinity,bankroll,balance)){
            outcome='filled';console.info('Fast over ticket filled:',market.ticker);
          }
        }catch(e){outcome='error';detail=String(e.message);console.warn('Fast over ticket deferred:',ticket.ticker,e.message)}
        finally{
          if(onlyTickers?.has(ticket.ticker))
            retryReasons.set(ticket.ticker,overRetryExplanation({stage,outcome,detail}));
          await recordDecision({source:'fast_over',market:market||{ticker:ticket.ticker},
            signal:verified||{strategy:'over'},game:state||{id:milestone.id},stage,outcome,detail,startedAt:checkedAt});
        }
      }
    }catch(e){console.warn('Fast over tickets deferred:',e.message)}
    if(once)break;
    const pause=Math.max(0,3000-(Date.now()-started));
    if(Date.now()+pause>=until)break;
    if(pause)await new Promise(resolve=>setTimeout(resolve,pause));
  }
  return retryReasons;
}

// Retry ONLY the requested game and contract lines, allowing the existing
// final-verification scanner to share one fresh ESPN read for the fixture.
async function retryGroupedNoTickets(tickets){
  const first=tickets?.[0];
  if(!first)return 'no candidate';
  if(tickets.some(t=>!allowsNewEntry(null,{ticker:t.market_ticker})))return 'market no longer scanned';
  const {rows:[watch]}=await pool.query(
    'SELECT milestone FROM lead_watch_milestones WHERE game_id=$1',[first.game_id]);
  if(!watch?.milestone||!supportedScannerSport(watch.milestone))return 'game unavailable';
  const milestone=watch.milestone,raw=await liveMilestone(milestone.id);
  if(!raw)return 'fresh Kalshi score unavailable';
  raw._observed_at=new Date().toISOString();
  const state=gameState(milestone,raw);
  if(!state.verifiedLive||!state.scoreKnown)return 'game not verified live';
  const fetched=await Promise.allSettled(tickets.map(t=>
    kalshi('/markets/'+encodeURIComponent(t.market_ticker))));
  const markets=fetched.filter(r=>r.status==='fulfilled').map(r=>r.value?.market)
    .filter(m=>m&&['active','open'].includes(m.status)&&
      linkedEventTickers(milestone).includes(m.event_ticker));
  if(!markets.length)return 'contracts no longer open or linked';
  const originals=await marketMap([...new Set(markets.map(m=>m.event_ticker))]);
  const events=new Map();
  for(const [ticker,event] of originals){
    if(event?.category!=='Sports')continue;
    const selected=markets.filter(m=>m.event_ticker===ticker);
    if(selected.length)events.set(ticker,{...event,markets:selected});
  }
  if(!events.size)return 'Sports events unavailable';
  const games=[{milestone,state}],sink=new Map();
  let count=0;
  if(state.sport==='NHL'){
    // Full-game and first/second-period contracts can coexist in one game:
    // never drop a due full-game preflight because the live period is early.
    count+=await scanHockeyTotalNos(games,events,sink,'final');
    count+=await scanEarlyPeriodNos(games,events,sink,'NHL','final');
  }else if(state.sport==='Soccer'){
    count+=await scanSoccerTotalNos(games,events,sink,'final');
    count+=await scanEarlyPeriodNos(games,events,sink,'Soccer','final');
  }
  else if(['NBA','WNBA'].includes(state.sport)&&[1,2,3].includes(state.period))
    count=await scanEarlyPeriodNos(games,events,sink,'Basketball','final');
  else if(['CFB','NFL'].includes(state.sport))
    count=await scanCollegeTotalNos(games,events,'football',null,'final');
  else if(state.type==='basketball_game')
    count=await scanCollegeTotalNos(games,events,'basketball',sink,'final');
  else return 'unsupported sport or contract';
  return count>0?'order submitted':
    sink.get(state.id)?.find(row=>tickets.some(t=>t.market_ticker===row.ticker))?.execution||
    'fresh final proof and order gates checked; no entry';
}

async function watchEntryRechecks(until){
  if(!live())return;
  await entryRechecks.ensure();
  while(Date.now()<until){
    const started=Date.now();
    try{
      const due=await entryRechecks.claimDue(12);
      for(const group of groupEntryRechecks(due)){
        if(Date.now()>=until)break;
        let reason='recheck attempted',overRetryReasons=null;
        try{
          if(group[0].strategy==='over'){
            overRetryReasons=await watchReadyOverTickets(until,{
              onlyTickers:new Set(group.map(t=>t.market_ticker)),once:true});
            reason='No fresh qualifying OVER signal was available for this recheck';
          }else reason=await retryGroupedNoTickets(group);
        }catch(error){
          reason='recheck unavailable: '+String(error.message).slice(0,120);
          console.warn('Urgent entry group deferred:',group[0].game_id,error.message);
        }finally{
          for(const candidate of group){
            const candidateReason=group[0].strategy==='over'?
              overRetryReasons?.get(candidate.market_ticker)||reason:reason;
            await entryRechecks.finish(candidate.market_ticker,candidate.game_id,candidateReason)
              .catch(error=>console.warn('Retry state update deferred:',error.message));
            if(candidate.strategy==='over'&&candidate.attempts>=2){
              // A failed independent check must not be displayed indefinitely
              // as though it has not yet run. Do not overwrite later fills.
              await pool.query(
                "UPDATE game_snapshots g SET signals=(SELECT jsonb_agg(CASE "+
                "WHEN s->>'ticker'=$2 AND s->>'execution'='Awaiting score verification' "+
                "THEN jsonb_set(s,'{execution}',to_jsonb($3::text)) ELSE s END) "+
                "FROM jsonb_array_elements(g.signals) s) "+
                "WHERE g.id=$1 AND g.status='live' AND NOT EXISTS "+
                "(SELECT 1 FROM trade_attempts t WHERE t.market_ticker=$2 "+
                "AND t.status IN ('filled','reserved','retrying','check_order','combo_pending')) "+
                "AND g.signals @> jsonb_build_array(jsonb_build_object('ticker',$2::text))",
                [candidate.game_id,candidate.market_ticker,
                  'Two prioritized entry rechecks completed; '+
                  String(candidateReason).slice(0,170)])
                .catch(error=>console.warn('Over retry dashboard status deferred:',error.message));
            }
          }
        }
      }
      // Only genuine currently quoted OVER candidates enter the urgent lane.
      const {rows:overCandidates}=await pool.query(
        "SELECT g.id AS game_id,s->>'ticker' AS market_ticker FROM game_snapshots g "+
        "CROSS JOIN LATERAL jsonb_array_elements(g.signals) s "+
        "WHERE g.status='live' AND g.scanned_at>now()-interval '90 seconds' "+
        "AND s->>'strategy'='over' AND s->>'execution'='Awaiting score verification' "+
        "AND CASE WHEN s->>'ask' ~ '^0[.][0-9]+$' "+
        "AND s->>'ask_size' ~ '^[0-9]+([.][0-9]+)?$' "+
        "THEN (s->>'ask_size')::numeric>0 ELSE false END "+
        "ORDER BY g.scanned_at DESC LIMIT 12");
      const newly=await entryRechecks.registerMany(overCandidates,'over');
      // First check immediately; subsequent checks are +10s and +20s.
      for(const group of groupEntryRechecks(newly)){
        if(Date.now()>=until)break;
        await watchReadyOverTickets(until,{
          onlyTickers:new Set(group.map(t=>t.market_ticker)),once:true});
      }
    }catch(error){console.warn('Urgent entry rechecks deferred:',error.message)}
    const pause=Math.max(0,1000-(Date.now()-started));
    if(Date.now()+pause>=until)break;
    if(pause)await new Promise(resolve=>setTimeout(resolve,pause));
  }
}

async function nws(path){
  const response=await fetch('https://api.weather.gov'+path,{headers:{accept:'application/geo+json','user-agent':'K-Kalshi-weather-verification (station observations)'},signal:AbortSignal.timeout(9000)});
  if(!response.ok)throw Error(`NWS ${response.status}`);
  return response.json();
}
async function twc(path){
  if(!/^\/api\/(?:climate\/primary\?date=\d{4}-\d{2}-\d{2}|metar\?primary=true&weekStart=\d{4}-\d{2}-\d{2})$/.test(path))throw Error('Unsupported weather data request');
  const response=await fetch('https://weather.com/kalshi'+path,{headers:{accept:'application/json'},signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error(`Weather Company ${response.status}`);
  return response.json();
}
async function executeVerifiedWeather(verified){
  if(!live())return;
  const event=verified[0].event;
  const duplicate=await pool.query(`SELECT 1 FROM trade_attempts WHERE event_ticker=$1 AND strategy='weather' AND status IN ('filled','reserved','check_order','retrying') LIMIT 1`,[event.event_ticker]);
  if(duplicate.rowCount)return;
  const account=await accountBalance({fresh:true}),balance=Number(account.balance),bankroll=balance+Number(account.portfolio_value);
  const ranked=verified.map(item=>{
    const fee=feeReserve(event,item.market);
    const count=profitableCount(contractCount(balance,item.market,.15,bankroll,Infinity,fee),Number(item.market.yes_ask_dollars),fee,'weather',bankroll);
    return {...item,profit:netSettlementProfitCents(count,Number(item.market.yes_ask_dollars),fee)};
  }).sort((a,b)=>b.profit-a.profit);
  for(const item of ranked){
    if(item.profit<30)continue;
    const latestMarket=(await kalshi('/markets/'+encodeURIComponent(item.market.ticker))).market;
    if(!latestMarket||latestMarket.rules_primary!==item.market.rules_primary||latestMarket.close_time!==item.market.close_time||
      !weatherContract(event,latestMarket,{id:item.contract.station,timezone:item.contract.timezone}))continue;
    const recovered=await recoverSummaryAsk(latestMarket);
    const quote=hasAsk(recovered)?await executableQuote(recovered):null;
    if(!quote)continue;
    const fresh=await accountBalance({fresh:true}),cash=Number(fresh.balance),total=cash+Number(fresh.portfolio_value);
     const spendable=cash;
    const fee=feeReserve(event,quote),count=profitableCount(contractCount(spendable,quote,.15,total,Infinity,fee),Number(quote.yes_ask_dollars),fee,'weather',total);
    if(!count)continue;
    const shard=marketShard(event,quote),local=shardCash(fresh,shard),cost=estimatedCostCents(count,Number(quote.yes_ask_dollars),fee);
    if(local===null)continue;
     const signal={strategy:'weather',fraction:.15,reason:`${item.contract.type} ${item.observed.value.toFixed(2)} at ${item.contract.station} on ${item.contract.localDate}; ${item.contract.comparison} ${item.contract.threshold}`};
    if(local<cost&&transferPlan(fresh,shard,cost))await ensureShardFunding(signal,event,quote,fresh,cost);
    const affordable=profitableCount(contractCount(Math.min(spendable,local),quote,.15,total,Infinity,fee),Number(quote.yes_ask_dollars),fee,'weather',total);
    if(!affordable||netSettlementProfitCents(affordable,Number(quote.yes_ask_dollars),fee)<30)continue;
    await auditTable();const verificationId=randomUUID();
    await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',[verificationId,quote.ticker,JSON.stringify({contract:item.contract,kalshiFirst:{at:item.firstAt,market:item.first},kalshiSecond:{at:item.secondAt,market:item.second},external:item.observed,executable:{price:quote.yes_ask_dollars,size:quote.yes_ask_size_fp,count:affordable,feeReserve:fee,projectedNetCents:netSettlementProfitCents(affordable,Number(quote.yes_ask_dollars),fee)}})]);
    const game={id:'weather:'+event.event_ticker,sport:'Weather',type:'weather',verificationId};
    await pool.query(`INSERT INTO game_snapshots(id,title,sport,sport_family,status,scanned_at,signals) VALUES($1,$2,'Weather','weather','live',now(),'[]')
      ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,scanned_at=now()`,[game.id,event.title]);
    if(await submit(signal,game,event,quote,Math.min(spendable,local),total,Infinity,total,spendable))await pool.query('UPDATE weather_scan_status SET orders_submitted=orders_submitted+1 WHERE id=1');
    break;
  }
}
let mentionTablesReady;
function ensureMentionTables(){return mentionTablesReady??=(async()=>{
  await pool.query(`CREATE TABLE IF NOT EXISTS mention_verification_windows (
    market_ticker text NOT NULL, side text NOT NULL, observation jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(market_ticker,side))`);
  await pool.query(`CREATE TABLE IF NOT EXISTS mention_scan_status (
    id integer PRIMARY KEY, checked_at timestamptz NOT NULL, stats jsonb NOT NULL)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS mention_commitments (
    order_id uuid PRIMARY KEY, cost_cents integer NOT NULL CHECK(cost_cents>0),
    created_at timestamptz NOT NULL DEFAULT now())`);
})().catch(error=>{mentionTablesReady=null;throw error})}
async function mentionCommittedCents(positions,excludeId=null){
  const {rows}=await pool.query(`SELECT a.id,a.market_ticker,a.status,a.fill_count,a.updated_at,c.cost_cents
    FROM trade_attempts a LEFT JOIN mention_commitments c ON c.order_id=a.id
    WHERE a.strategy IN ('mention_yes','mention_no') AND
    (status='filled' OR status IN ('reserved','check_order','retrying'))`);
  const managed=new Set(rows.map(row=>row.market_ticker));
  const held=(positions.market_positions||[]).filter(position=>managed.has(position.ticker)&&
    Number(position.position_fp??position.position??0)!==0);
  if(held.some(position=>position.market_exposure_dollars==null||position.fees_paid_dollars==null||
    !Number.isFinite(Number(position.market_exposure_dollars))||!Number.isFinite(Number(position.fees_paid_dollars))))return null;
  const heldCents=held.reduce((sum,position)=>sum+Math.ceil(100*Number(position.market_exposure_dollars))+
    Math.ceil(100*Number(position.fees_paid_dollars)),0);
  const visible=new Set(held.map(position=>position.ticker));
  let pending=0;
  for(const row of rows){
    if(row.id===excludeId||visible.has(row.market_ticker))continue;
    if(row.status==='filled'&&Date.now()-Date.parse(row.updated_at)>5*60_000)continue;
    if(!Number.isInteger(row.cost_cents)||row.cost_cents<=0)return null;
    pending+=row.cost_cents;
  }
  return {heldCents,pendingCents:pending};
}
async function executeVerifiedMention(item){
  if(!live()||!pairedMentionProof(item.first,item.second)||
    item.second.eventDate!==mentionDay(Date.now(),item.transcript.timezone))return;
  const {event,market,series,side,contract}=item;
  const [current,latestEvent]=await Promise.all([
    kalshi('/markets/'+encodeURIComponent(market.ticker)).then(result=>result.market),
    kalshi('/events/'+encodeURIComponent(event.event_ticker)).then(result=>result.event)]);
  const currentContract=mentionContract(latestEvent,current,series);
  if(!currentContract||currentContract.key!==contract.key||
    !mentionEventTime(latestEvent,current,item.transcript)||!mentionEntryPrice(current[side+'_ask_dollars']))return;
  const active=await pool.query(`SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND
    status IN ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1`,[market.ticker]);
  if(active.rowCount)return;
  const positions=await allOpenPositions({strict:true});
  if(positions.market_positions?.some(position=>position.ticker===market.ticker&&
    Number(position.position_fp??position.position??0)!==0))return;
  const exposure=await mentionCommittedCents(positions);
  if(!exposure)return;
  const account=await accountBalance({fresh:true}),bankroll=Number(account.balance)+Number(account.portfolio_value);
  const budget=remainingMentionCents(bankroll,exposure.heldCents,exposure.pendingCents);
  const local=shardCash(account,marketShard(event,current));
  if(!budget||local===null||local<=0)return;
  const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(current.ticker)+'/orderbook');
  const ask=side==='yes'?bestYesAsk(orderbook_fp):bestNoAsk(orderbook_fp);
  if(!ask||!mentionEntryPrice(ask.price)||ask.size<minimumCount(current))return;
  const fee=feeReserve(event,current),spendable=Math.min(singleSpendableCash(account.balance),local);
  const raw=orderSize(spendable,ask.price,ask.size,.15,.40,bankroll,budget,fee);
  const count=current.fractional_trading_enabled===false?Math.floor(raw):raw;
  if(count<minimumCount(current)||estimatedCostCents(count,ask.price,fee)>budget||
    netSettlementProfitCents(count,ask.price,fee)<minimumProfitCents('mention',bankroll,'',NaN,0,
      {costCents:estimatedCostCents(count,ask.price,fee)}))return;
  await auditTable();
  const verificationId=randomUUID(),game={id:'mention:'+event.event_ticker,sport:'Mentions',type:'mentions',verificationId};
  await pool.query(`INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)`,
    [verificationId,current.ticker,JSON.stringify({mode:'official_mention_'+side,contract,
      first:item.first,second:item.second,sourceUrl:item.transcript.url,
      executable:{price:ask.price,size:ask.size,count,feeReserve:fee}})]);
  await pool.query(`INSERT INTO game_snapshots(id,title,sport,sport_family,status,scanned_at,signals)
    VALUES($1,$2,'Mentions','mentions','inactive',now(),'[]')
    ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title`,[game.id,event.title]);
  const signal={strategy:'mention_'+side,fraction:.15,reason:`${side.toUpperCase()} ${current.yes_sub_title}; ${item.second.count} distinct mentions in official same-day transcript`};
  const id=await reserve(signal,game,event,current,count,ask.price,Number(account.balance));
  if(!id)return;
  await pool.query('INSERT INTO mention_commitments(order_id,cost_cents) VALUES($1,$2)',
    [id,estimatedCostCents(count,ask.price,fee)]);
  rememberIndependentEntry(game,current,verificationId,Date.now(),undefined,undefined,side);
  try{
    const result=await withEntryProfitFloor({ticker:current.ticker,reservationId:id,count,price:ask.price,fees:fee,
      strategy:signal.strategy,fraction:.15,bankroll,game,market:current},async()=>{
      if(!pairedMentionProof(item.first,item.second)||item.second.eventDate!==mentionDay(Date.now(),item.transcript.timezone))return null;
      const fresh=await accountBalance({fresh:true}),total=Number(fresh.balance)+Number(fresh.portfolio_value);
      const latestExposure=await mentionCommittedCents(await allOpenPositions({strict:true}),id);
      if(!latestExposure||estimatedCostCents(count,ask.price,fee)>
        remainingMentionCents(total,latestExposure.heldCents,latestExposure.pendingCents))return null;
      const quote=(await kalshi('/markets/'+encodeURIComponent(current.ticker))).market;
      const finalEvent=(await kalshi('/events/'+encodeURIComponent(event.event_ticker))).event;
      if(mentionContract(finalEvent,quote,series)?.key!==contract.key||
        !mentionEventTime(finalEvent,quote,item.transcript)||!mentionEntryPrice(quote[side+'_ask_dollars']))return null;
      const {orderbook_fp:book}=await kalshi('/markets/'+encodeURIComponent(current.ticker)+'/orderbook');
      const finalAsk=side==='yes'?bestYesAsk(book):bestNoAsk(book);
      if(!finalAsk||finalAsk.price>ask.price||!mentionEntryPrice(finalAsk.price)||finalAsk.size<count)return null;
      return kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications:[{game,market:current}],
        beforeDispatch:()=>{if(!pairedMentionProof(item.first,item.second)||
          item.second.eventDate!==mentionDay(Date.now(),item.transcript.timezone))
          throw Object.assign(Error('Mention proof expired'),{code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'})},
        body:{ticker:current.ticker,client_order_id:id,side:side==='yes'?'bid':'ask',count:count.toFixed(2),
          price:(side==='yes'?ask.price:1-ask.price).toFixed(4),time_in_force:'fill_or_kill',
          self_trade_prevention_type:'taker_at_cross',post_only:false,reduce_only:false}});
    });
    const filled=Number(result?.fill_count_fp??result?.fill_count??result?.order?.fill_count_fp??0);
    await pool.query(`UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1`,
      [id,filled>0?'filled':'unfilled',result?.order_id||result?.order?.order_id||null,filled]);
    if(filled>0)await invalidateBalance();
  }catch(error){
    const terminal=error.code==='LOCAL_EXTERNAL_VERIFICATION_REQUIRED'||/^Kalshi (400|401|403|404|409|422) /.test(String(error.message));
    await pool.query('UPDATE trade_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1',
      [id,terminal?'unfilled':'check_order',String(error.message).slice(0,250)]);
    console.warn('Mention order deferred:',current.ticker,error.message);
  }
}
async function scanOfficialMentions(){
  const sources=officialMentionSources();
  await ensureMentionTables();
  const client=await pool.connect();
  try{
  await client.query('BEGIN');
  const {rows:[lock]}=await client.query('SELECT pg_try_advisory_xact_lock(83027548) AS acquired');
  if(!lock.acquired)return {skipped:'mention scan in progress'};
  const seriesCatalog=(await kalshi('/series?category=Mentions')).series||[];
  const options={kalshi,sources,seriesCatalog,
    readTranscript:source=>fetchOfficialMentionTranscript(source,{hosts:String(process.env.MENTION_OFFICIAL_HOSTS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean)}),
    getWindow:async(ticker,side)=>(await pool.query(`SELECT observation FROM mention_verification_windows
      WHERE market_ticker=$1 AND side=$2`,[ticker,side])).rows[0]?.observation,
    saveWindow:async observation=>pool.query(`INSERT INTO mention_verification_windows(market_ticker,side,observation)
      VALUES($1,$2,$3) ON CONFLICT(market_ticker,side) DO UPDATE SET observation=EXCLUDED.observation,updated_at=now()`,
      [observation.ticker,observation.side,JSON.stringify(observation)]),
    onVerified:executeVerifiedMention};
  const stats=await scanMentionMarkets({...options,maxSeries:48});
  const publish=()=>pool.query(`INSERT INTO mention_scan_status(id,checked_at,stats) VALUES(1,now(),$1)
    ON CONFLICT(id) DO UPDATE SET checked_at=now(),stats=EXCLUDED.stats`,[JSON.stringify(stats)]);
  await publish();
  const active=[...sources.values()].some(source=>source.eventDate===mentionDay(Date.now(),source.timezone||'America/New_York')&&
    Date.now()>=Date.parse(source.scheduledAt||''));
  const until=Math.min(Date.now()+50_000,(Math.floor(Date.now()/60_000)+1)*60_000-1500);
  stats.mappedPolls=0;
  while(active&&Date.now()+5000<until){
    await new Promise(resolve=>setTimeout(resolve,5000));
    const fast=await scanMentionMarkets({...options,maxSeries:0});
    stats.mappedPolls++;
    stats.firstChecks+=fast.firstChecks;stats.pairedChecks+=fast.pairedChecks;stats.errors+=fast.errors;
    stats.sourceUnavailable=fast.sourceUnavailable;
    await publish();
  }
  await pool.query(`DELETE FROM mention_verification_windows WHERE updated_at<now()-interval '2 days'`);
  return stats;
  }finally{await client.query('ROLLBACK').catch(()=>{});client.release()}
}
function snapshotRow({milestone,state},liveMap,scanStarted){
  const baseball=/baseball/.test(state.type),tennis=/tennis/.test(state.type),soccer=/soccer/.test(state.type);
  // Delayed fixtures can report a placeholder 0-0 before live confirmation.
  // Preserve separately confirmed terminal scores for held positions.
  const terminal=/^(?:final|finished|complete|completed|closed|ended)$/.test(state.status);
  const scoreConfirmed=(state.verifiedLive||terminal)&&state.scoreKnown;
  const timeLeft=state.verifiedLive||terminal?gameTimeLabel(state):'Awaiting verified live score';
  const preciseClockSeconds=state.verifiedLive?(soccer&&Number.isFinite(state.matchRemainingSeconds)?state.matchRemainingSeconds:soccer&&Number.isFinite(state.soccerMinute)&&state.soccerMinute<90?Math.max(0,(90-state.soccerMinute)*60):!baseball&&!tennis&&!soccer&&Number.isFinite(state.remainingSeconds)?state.remainingSeconds:null):null;
  const clockSeconds=storedClockSeconds(preciseClockSeconds,state.clockRunning);
  const clockLabel=state.golf?'Round progress':/esports/.test(state.type)?'Match phase':/cricket/.test(state.type)?'Innings progress':soccer?state.soccerMinute>=90?'Regulation expired':'Regulation left':baseball?'Inning progress':tennis?'Set progress':state.sport==='NCAAB'? `Half ${state.period||'?'} left`:/hockey/.test(state.type)?`Period ${state.period||'?'} left`:/football|basketball/.test(state.type)?`Quarter ${state.period||'?'} left`:'Game clock';
  const displayClockLabel=!state.verifiedLive&&!terminal?'Awaiting live confirmation':clockSeconds!=null&&state.clockRunning===false?`${clockLabel} · paused`:clockLabel;
  return [state.id,state.title||'Sports game',state.sport,state.type,scoreConfirmed?state.home:null,scoreConfirmed?state.away:null,state.verifiedLive?'live':terminal?'final':'inactive',(state.verifiedLive||terminal)&&Number.isFinite(state.progress)?state.progress:null,(state.verifiedLive||terminal)?String(state.period||''):'',timeLeft,clockSeconds,displayClockLabel,liveMap.get(milestone.id)?._observed_at||null,scanStarted,'[]',state.possessionSide,state.homeTeamId||null,state.awayTeamId||null];
}
async function publishLivePreview(active,liveMap,scanStarted){
  for(let i=0;i<active.length;i+=100){
    const batch=active.slice(i,i+100).map(game=>snapshotRow(game,liveMap,scanStarted));
    if(!batch.length)continue;
    const values=batch.map((_,row)=>'('+Array.from({length:18},(_,field)=>'$'+(row*18+field+1)).join(',')+')').join(',');
    await pool.query(`INSERT INTO game_snapshots(id,title,sport,sport_family,home,away,status,progress,period,time_left,clock_seconds,clock_label,clock_observed_at,scanned_at,signals,possession_side,home_team_id,away_team_id) VALUES ${values}
      ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,sport=EXCLUDED.sport,sport_family=EXCLUDED.sport_family,home=EXCLUDED.home,away=EXCLUDED.away,status=EXCLUDED.status,progress=EXCLUDED.progress,period=EXCLUDED.period,time_left=EXCLUDED.time_left,clock_seconds=EXCLUDED.clock_seconds,clock_label=EXCLUDED.clock_label,
      clock_observed_at=CASE WHEN game_snapshots.clock_seconds IS NOT DISTINCT FROM EXCLUDED.clock_seconds AND game_snapshots.period=EXCLUDED.period THEN game_snapshots.clock_observed_at ELSE EXCLUDED.clock_observed_at END,
      score_observed_at=EXCLUDED.scanned_at,possession_side=EXCLUDED.possession_side,home_team_id=EXCLUDED.home_team_id,away_team_id=EXCLUDED.away_team_id
      WHERE game_snapshots.scanned_at<=EXCLUDED.scanned_at`,batch.flat());
  }
}
async function scanThirdQuarterNos(games,events){
  if(!live())return 0;
  await pool.query(`CREATE TABLE IF NOT EXISTS no_verification_windows (
    market_ticker text PRIMARY KEY,contract jsonb NOT NULL,first_at timestamptz NOT NULL,
    game_id text NOT NULL)`);
  const pending=await pool.query("SELECT id,market_ticker,created_at FROM trade_attempts WHERE strategy='no' AND status='check_order'");
  for(const row of pending.rows){
    try{
      const match=await lookupSubmittedOrder(row.market_ticker,row.id,row.created_at);
      const resolved=resolvedManualOrder(match);
      if(resolved){
        await pool.query('UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1',
          [row.id,resolved.filled>0?'filled':'unfilled',match.order_id||null,resolved.filled]);
      }else if(!match&&Date.now()-new Date(row.created_at).getTime()>15000){
        await pool.query("UPDATE trade_attempts SET status='unfilled',updated_at=now() WHERE id=$1",[row.id]);
      }
    }catch(e){console.warn('NO order reconciliation deferred:',row.market_ticker,e.message)}
  }
  const unresolved=await pool.query("SELECT 1 FROM trade_attempts WHERE strategy='no' AND reason LIKE 'NO %' AND status IN ('reserved','check_order','retrying') LIMIT 1");
  if(unresolved.rowCount)return 0;
  const candidates=[];
  for(const {milestone,state:game} of games)for(const ticker of linkedEventTickers(milestone)){
    const event=events.get(ticker);
    if(event?.category!=='Sports')continue;
    for(const market of event.markets||[]){
      if(market.event_ticker!==event.event_ticker)continue;
      const player=thirdQuarterYardageNo(game,market);
      if(player)candidates.push({game,milestone,event,market,player});
    }
  }
  const highest=highestYardageNos(candidates);
  const retiredNo=await noAskTimeout.retired(highest,'no');
  for(const c of highest)if(retiredNo.has(noAskKey(c))&&
    await noAskTimeout.claimRecovery(c,'no'))retiredNo.delete(noAskKey(c));
  const eligible=highest.filter(c=>!retiredNo.has(noAskKey(c)));
  // The first independent NO score proof starts as soon as the eligible
  // contract is identified, even if its current orderbook has no NO seller.
  // A newly created window can never authorize an order in the same pass.
  const firstSeenThisScan=new Set();
  await mapBatches(eligible,6,async candidate=>{
    try{
      const {rows:[prior]}=await pool.query(
        'SELECT * FROM no_verification_windows WHERE market_ticker=$1',
        [candidate.market.ticker]);
      const age=Date.now()-new Date(prior?.first_at||'').getTime();
      if(prior&&prior.game_id===candidate.game.id&&
        sameSportsContract(prior.contract,candidate.market)&&
        Number.isFinite(age)&&age>=0&&age<=15*60000)return;
      if(!await verifyIndependentYardageZero(candidate.game,candidate.milestone,candidate.player))return;
      await pool.query(`INSERT INTO no_verification_windows
        (market_ticker,contract,first_at,game_id)
        VALUES($1,$2,clock_timestamp(),$3)
        ON CONFLICT(market_ticker) DO UPDATE SET
        contract=EXCLUDED.contract,first_at=EXCLUDED.first_at,game_id=EXCLUDED.game_id`,
        [candidate.market.ticker,JSON.stringify(candidate.market),candidate.game.id]);
      firstSeenThisScan.add(candidate.market.ticker);
    }catch(error){console.warn('NO initial proof deferred:',candidate.market.ticker,error.message)}
  });
  const quoted=(await mapBatches(eligible,12,async candidate=>{
    try{
      const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(candidate.market.ticker)+'/orderbook');
      const ask=bestNoAsk(orderbook_fp);
      if(!ask||ask.size<minimumCount(candidate.market)){
        await noAskTimeout.observeMissing(candidate,'no');return null;
      }
      await noAskTimeout.available([candidate],'no');
      if(await noAskTimeout.isRetired(candidate,'no'))return null;
      return {...candidate,ask};
    }catch(e){console.warn('NO quote deferred:',candidate.market.ticker,e.message)}
    return null;
  })).filter(Boolean);
  quoted.sort((a,b)=>a.ask.price-b.ask.price);
  let filled=0,spent=0,baselineHeld=null;
  for(const c of quoted){
    try{
      const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
      if(!sameSportsContract(current,c.market)||!thirdQuarterYardageNo(c.game,current))continue;
      const position=(await allOpenPositions()).market_positions?.find(p=>p.ticker===current.ticker);
      if(Number(position?.position_fp??position?.position??0)!==0)continue;
      const prior=await pool.query(`SELECT status FROM trade_attempts WHERE market_ticker=$1 AND status IN
        ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1`,[current.ticker]);
      if(prior.rowCount)continue;
      const first=await pool.query('SELECT * FROM no_verification_windows WHERE market_ticker=$1',[current.ticker]);
      const window=first.rows[0],now=Date.now();
      if(!window||window.game_id!==c.game.id||!sameSportsContract(window.contract,current)||
        now-new Date(window.first_at).getTime()>15*60000){
        if(!await verifyIndependentYardageZero(c.game,c.milestone,c.player))continue;
        await pool.query(`INSERT INTO no_verification_windows(market_ticker,contract,first_at,game_id)
          VALUES($1,$2,clock_timestamp(),$3) ON CONFLICT(market_ticker) DO UPDATE SET
          contract=EXCLUDED.contract,first_at=EXCLUDED.first_at,game_id=EXCLUDED.game_id`,
        [current.ticker,JSON.stringify(current),c.game.id]);
        continue;
      }
      if(firstSeenThisScan.has(c.market.ticker)||now-new Date(window.first_at).getTime()<30000)continue;
      const raw=await liveMilestone(c.milestone.id);
      if(!raw)continue;
      raw._observed_at=new Date().toISOString();
      const game=gameState(c.milestone,raw),player=thirdQuarterYardageNo(game,current);
      if(!player||!await verifyIndependentYardageZero(game,c.milestone,player))continue;
      const refreshed=(await kalshi('/markets/'+encodeURIComponent(current.ticker))).market;
      if(!sameSportsContract(refreshed,current)||!thirdQuarterYardageNo(game,refreshed))continue;
      const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(current.ticker)+'/orderbook');
      const ask=bestNoAsk(orderbook_fp);
      if(!ask||ask.size<minimumCount(refreshed)||
        noDepthAtAsk(orderbook_fp,ask.price,ask.size)<minimumCount(refreshed)){
        await noAskTimeout.observeMissing(c,'no');continue;
      }
      await noAskTimeout.available([c],'no');
      if(await noAskTimeout.isRetired(c,'no'))continue;
      const account=await accountBalance({fresh:true}),bankroll=Number(account.balance)+Number(account.portfolio_value);
      if(!Number.isFinite(bankroll)||bankroll<=0)continue;
      const local=shardCash(account,marketShard(c.event,refreshed));
      if(local===null||local<=0)continue;
      const {rows:managed}=await pool.query("SELECT market_ticker,fill_count,limit_price,updated_at FROM trade_attempts WHERE strategy='no' AND reason LIKE 'NO %' AND status='filled'");
      const tickers=new Set(managed.map(row=>row.market_ticker));
      const positions=await allOpenPositions({strict:true});
      const negative=(positions.market_positions||[]).filter(p=>tickers.has(p.ticker)&&Number(p.position_fp??p.position)<0);
      if(negative.some(p=>![p.market_exposure_dollars,p.fees_paid_dollars].every(v=>v!=null&&Number.isFinite(Number(v)))))continue;
      const held=negative.reduce((sum,p)=>sum+Math.ceil(100*Number(p.market_exposure_dollars))+
        Math.ceil(100*Number(p.fees_paid_dollars)),0);
      const visible=new Set(negative.map(p=>p.ticker));
      const awaiting=managed.filter(row=>!visible.has(row.market_ticker)&&
        Date.now()-new Date(row.updated_at).getTime()<5*60000);
      if(awaiting.some(row=>!Number.isFinite(Number(row.fill_count))||!Number.isFinite(Number(row.limit_price))))continue;
      const unreported=awaiting.reduce((sum,row)=>sum+estimatedCostCents(Number(row.fill_count),Number(row.limit_price)),0);
      const accounted=held+unreported;
      if(baselineHeld===null)baselineHeld=accounted;
      const budget=Math.max(0,Math.floor(bankroll)-Math.max(accounted,baselineHeld+spent)),fees=feeReserve(c.event,refreshed);
      const price=ask.price,count=orderSize(Math.min(singleSpendableCash(account.balance),local),price,ask.size,.15,1,bankroll,budget,fees);
      const quantity=refreshed.fractional_trading_enabled===false?Math.floor(count):count;
      if(quantity<minimumCount(refreshed)||!profitableCount(quantity,price,fees,'no',bankroll,game.type,game.remainingSeconds,{game,market:refreshed}))continue;
      await auditTable();const verificationId=randomUUID(),verifiedAt=Date.now();
      await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
        [verificationId,refreshed.ticker,JSON.stringify({mode:'independent_yardage_zero_no',game,milestone:c.milestone,
          firstAt:window.first_at,secondAt:new Date(verifiedAt),player,ask:price,depth:ask.size})]);
      game.verificationId=verificationId;rememberIndependentEntry(game,refreshed,verificationId,verifiedAt,undefined,undefined,'no');
      const signal={strategy:'no',fraction:.15,reason:`NO ${player.name} ${player.metric} ${player.line+.5}+; verified zero in period ${game.period}`};
      const id=await reserve(signal,game,c.event,refreshed,quantity,price,account.balance);
      if(!id)continue;
      try{
        const result=await withEntryProfitFloor({ticker:refreshed.ticker,reservationId:id,count:quantity,price,fees,strategy:'no',fraction:.15,bankroll,game,market:refreshed},
          ()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications:[{game,market:refreshed}],
            beforeDispatch:()=>{if(!thirdQuarterYardageNo(game,refreshed)||Date.now()-game.observedAt>10000)
              throw Object.assign(Error('NO zero or quarter proof expired'),{code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'})},
            body:{ticker:refreshed.ticker,client_order_id:id,side:'ask',count:quantity.toFixed(2),
              price:(1-price).toFixed(4),time_in_force:'fill_or_kill',self_trade_prevention_type:'taker_at_cross',
              post_only:false,reduce_only:false}}));
        const amount=Number(result?.fill_count_fp??result?.fill_count??result?.order?.fill_count_fp??0);
        await pool.query(`UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1`,
          [id,amount>0?'filled':'unfilled',result?.order_id||result?.order?.order_id||null,amount]);
        if(amount>0){filled++;spent+=estimatedCostCents(amount,price,fees);await invalidateBalance()}
      }catch(e){
        const terminal=localNoPurchaseFailure(e)||/^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
        await pool.query('UPDATE trade_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1',
          [id,terminal?'unfilled':'check_order',String(e.message).slice(0,250)]);
        console.warn('NO order deferred:',refreshed.ticker,e.message);
        if(!terminal)break;
      }
    }catch(e){console.warn('NO candidate deferred:',c.market.ticker,e.message)}
  }
  await pool.query("DELETE FROM no_verification_windows WHERE first_at<now()-interval '2 days'");
  return filled;
}
// A missing executable NO seller is a reason to recheck the book, not to
// spend an independent final ESPN verification. Retry at +10 and +20 seconds
// through the existing durable, deduplicated exact-contract entry worker.
function scheduleNoLiquidityRecheck(market,game){
  if(!market?.ticker||!game?.id)return;
  void entryRechecks.register(market.ticker,game.id,'no')
    .catch(error=>console.warn('NO liquidity recheck scheduling deferred:',
      market.ticker,error.message));
}

async function scanCollegeTotalNos(games,events,sport,signalSink=null,phase='all'){
  const basketball=sport==='basketball',qualifies=basketball?collegeBasketballTotalNo:collegeFootballTotalNo;
  const prewindow=360,entry=300;
  const label=basketball?'College basketball':'Football';
  const allocation=1;
  const reasonPatterns=basketball?['College basketball %','Basketball total NO %',
    'Basketball early-quarter NO %']:['CFB %','NFL %'];
  // NO diagnostics are separate from YES over/winner entry signals.
  const noDiagnostics=new Map();
  const auditNoCandidate=(candidate,execution,quote=null)=>{
    if(!candidate?.market?.ticker||!candidate?.state||!execution)return;
    const status=/filled/i.test(execution)?'filled':/passed|recorded/i.test(execution)?'verified':'skipped';
    const stage=/cushion/i.test(execution)?'cushion':
      /external|ESPN|FOX|score.*mismatch/i.test(execution)?'independent_score':
      /liquid|seller|ask|depth/i.test(execution)?'liquidity':
      /wait|threshold|separation/i.test(execution)?'verification_wait':
      /cash|bankroll|profit|fee|exposure/i.test(execution)?'risk':
      /contract|market/i.test(execution)?'market_identity':'entry_check';
    noDiagnostics.set(candidate.market.ticker,{source:basketball?'college_basketball_no':'football_total_no',market:quote?{...candidate.market,yes_ask_dollars:String(quote.price),yes_ask_size_fp:String(quote.size)}:candidate.market,
      signal:{strategy:'no',fraction:allocation},game:candidate.state,
      stage,outcome:status,detail:execution});
  };
  const report=(candidate,execution,quote=null)=>{
    auditNoCandidate(candidate,execution,quote);
    if(!basketball||!signalSink)return;
    const {state,market,signal}=candidate,list=signalSink.get(state.id)||[];
    const item={strategy:'no',ticker:market.ticker,title:market.title||market.yes_sub_title||market.ticker,
      reason:signal.reason,execution,
      ...(candidate.finalCheck?{final_verification_attempted:true,
        final_verification_passed:candidate.finalCheck.ok===true,
        final_verification_checked_at:new Date(candidate.finalCheck.at||candidate.finalCheck.attemptedAt).toISOString()}:{}),
      ...(quote?{ask:quote.price.toFixed(4),ask_size:quote.size.toFixed(2)}:{})};
    const prior=list.findIndex(row=>row.ticker===market.ticker&&row.strategy==='no');
    if(prior>=0)list[prior]=item;else list.push(item);
    signalSink.set(state.id,list);
  };
  const firstProofs=new Map(),finalProofs=new Map();
  let watching=games.filter(({state})=>(basketball?state.type==='basketball_game':['CFB','NFL'].includes(state.sport))&&
    (basketball?(state.sport==='NCAAB'?[1,2].includes(state.period):state.sport==='NCAAW'?[2,4].includes(state.period):state.period===4):state.period===4)&&
    Number.isFinite(state.remainingSeconds)&&state.remainingSeconds>0&&
    state.remainingSeconds<(basketball&&['NBA','WNBA','NCAAB','NCAAW'].includes(state.sport)&&
      state.period===(state.sport==='NCAAB'?2:4)?481:prewindow));
  if(!live()||!watching.length)return 0;
  let dueWindows=null;
  if(phase==='final'){
    // Do not refresh unrelated games or run first proofs ahead of an already
    // eligible final ESPN check; fetch all due tickets in ONE indexed query.
    await pool.query(`CREATE TABLE IF NOT EXISTS college_total_no_windows (
      market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,
      period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,
      first_at timestamptz NOT NULL)`);
    dueWindows=await dueNoFinalWindows((...args)=>pool.query(...args),
      'college_total_no_windows',watching.map(({state})=>state.id));
    if(!dueWindows.size)return 0;
    const ids=new Set([...dueWindows.values()].map(window=>window.game_id));
    watching=watching.filter(({state})=>ids.has(state.id));
  }
  const latest=await liveBatch(watching.map(({milestone})=>milestone));
  for(const game of watching){const raw=latest.get(game.milestone.id);
    if(raw)game.state=gameState(game.milestone,raw)}
  const unresolved=await pool.query("SELECT 1 FROM trade_attempts WHERE strategy='no' AND reason LIKE ANY($1) AND status IN ('reserved','check_order','retrying') LIMIT 1",[reasonPatterns]);
  // Keep independent first-check scheduling active despite unresolved other orders.
  await pool.query(`CREATE TABLE IF NOT EXISTS college_total_no_windows (
    market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,
    period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,
    first_at timestamptz NOT NULL)`);
  const choices=[];
  for(const {milestone,state} of watching){
    const eligible=[];
    for(const ticker of linkedEventTickers(milestone)){
      const event=events.get(ticker);
      if(event?.category!=='Sports')continue;
      for(const market of event.markets||[]){
        const signal=qualifies(state,market,{beforeWindow:true,externalPending:true});
        if(signal&&market.event_ticker===ticker&&
          (phase!=='final'||dueWindows.has(market.ticker)))eligible.push({milestone,state,event,market,signal});
      }
    }
    eligible.sort((a,b)=>a.signal.line-b.signal.line);
    if(eligible.length){
      choices.push(...(basketball?eligible:[eligible[0]]));
      if(basketball)for(const candidate of eligible){
        const expandedFullGame=candidate.signal.period==='full_game'&&
          ['NBA','WNBA','NCAAB','NCAAW'].includes(state.sport);
        const initialClock=expandedFullGame?480:candidate.signal.period==='full_game'?120:150;
        const entryClock=expandedFullGame?420:90;
        const initialLabel=expandedFullGame?'8:00':candidate.signal.period==='full_game'?'2:00':'2:30–2:00';
        report(candidate,
          state.remainingSeconds<entryClock?'Initial ESPN check may begin late; final check waits 30 real seconds':
            state.remainingSeconds>initialClock?'Initial independent external verification scheduled near '+initialLabel:
              'Initial independent external verification pending');
      }
    }else if(basketball&&signalSink){
      const fullGameCushion=state.sport==='NBA'?45:
        ['WNBA','NCAAB','NCAAW'].includes(state.sport)?40:20;
      signalSink.set(state.id,[{strategy:'watch',title:'Basketball total NO',
        reason:'No open matched total with the applicable 12-point first-half or '+
          fullGameCushion+'-point full-game cushion',
        execution:'No qualifying NO contract in the current market scan'}]);
    }
  }
  console.info(`${label} total NO scan:`,JSON.stringify({watching:watching.map(({state})=>({game:state.title,
    period:state.period,seconds:state.remainingSeconds})),eligible:choices.length}));
  // Final independent proof requests start only after executable depth,
  // available cash, reserved fees and net-profit checks pass.
  let filled=0;
  for(const c of choices){
    try{
      const game=c.state;
      const expandedFullGame=basketball&&c.signal.period==='full_game'&&
        ['NBA','WNBA','NCAAB','NCAAW'].includes(game.sport);
      const entryClock=basketball?(expandedFullGame?420:90):entry;
      const firstClock=basketball?(expandedFullGame?480:c.signal.period==='full_game'?120:150):prewindow;
      // The initial checkpoint is a START, not a deadline. If a scanner
      // misses that nominal time, verify at the next live eligible clock.
      let window=null;
      {
        const priorWindow=phase==='final'?dueWindows.get(c.market.ticker):
          (await pool.query('SELECT * FROM college_total_no_windows WHERE market_ticker=$1',
            [c.market.ticker])).rows[0];
        const key=overContractKey(game,c.market);
        window=priorWindow;
        const due=eligibleNoFinal(window,game,{contractKey:key,
          firstSeconds:firstClock,entrySeconds:entryClock,
          remainingSeconds:game.remainingSeconds});
        if(phase==='final'&&!due)continue;
        if(!validNoPreflight(window,{gameId:game.id,contractKey:key,period:game.period,
          maxFirstSeconds:firstClock})){
          if(game.remainingSeconds>firstClock){
            report(c,'First independent check starts at or below '+
              (expandedFullGame?'8:00':c.signal.period==='full_game'?'2:00':'2:30'));
            continue;
          }
          let firstProof;
          if(firstProofs.has(game.id))firstProof=firstProofs.get(game.id);
          else{
            firstProof=await verifyIndependentCollegeTotalNo(game,c.milestone,c.market);
            firstProofs.set(game.id,firstProof);
          }
          const marked=tagNoPreflight(firstProof);
          if(!marked){
            report(c,firstProof===false?'External fixture identity or score evidence is contradictory':
              'No matching fixture and score verified by ESPN (including retry) or FOX');
            continue;
          }
          if(!qualifies(game,c.market,{beforeWindow:true,external:marked})){
            report(c,'Independent ESPN fixture verified; scoring cushion or exact contract not eligible');
            continue;
          }
          await pool.query(
            'INSERT INTO college_total_no_windows(market_ticker,game_id,contract_key,period,first_clock,first_evidence,first_at) '+
            'VALUES($1,$2,$3,$4,$5,$6,clock_timestamp()) ON CONFLICT(market_ticker) DO UPDATE SET '+
            'game_id=EXCLUDED.game_id,contract_key=EXCLUDED.contract_key,period=EXCLUDED.period,'+
            'first_clock=EXCLUDED.first_clock,first_evidence=EXCLUDED.first_evidence,first_at=EXCLUDED.first_at',
            [c.market.ticker,game.id,key,game.period,game.remainingSeconds,JSON.stringify(marked)]);
          report(c,'First external score check recorded; awaiting 30 seconds of elapsed time');
          continue;
        }
        if(game.remainingSeconds>=entryClock){
          report(c,'First external proof saved; waiting for entry threshold');
          continue;
        }
        const spacing=lateNoPreflightProgress(window);
        if(!spacing.ready){
          report(c,spacing.waitSeconds===null?'Entry blocked: invalid preflight timestamp':
            'Awaiting '+Math.ceil(spacing.waitSeconds)+' seconds of elapsed time between independent verifications');
          continue;
        }
      }
      const raw=await liveMilestone(c.milestone.id);
      if(!raw){report(c,'Entry blocked: fresh Kalshi score unavailable');continue;}
      raw._observed_at=new Date().toISOString();
      const fresh=gameState(c.milestone,raw);
      if(!lateNoPreflightProgress(window).ready){
        report(c,'Entry blocked: 30 seconds of elapsed time has not passed');continue;
      }
      const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
      if((current?.close_time&&Date.parse(current.close_time)<=Date.now())||!sameSportsContract(current,c.market)||!qualifies(fresh,current,{externalPending:true})){
        report(c,'Entry blocked: market or score no longer qualifies');continue;
      }
      if(unresolved.rowCount){report(c,'Unresolved basketball/football NO order; new entry deferred');continue;}
      if(await noAskTimeout.isRetired({market:current,game:fresh},'no')&&
        !await noAskTimeout.claimRecovery({market:current,game:fresh},'no')){
        report(c,NO_ASK_RETIRED);continue;
      }
      // A stored valid first ESPN proof is not invalidated by a previously
      // empty orderbook. Check current executable NO depth immediately.
      const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(current.ticker)+'/orderbook');
      const ask=bestNoAsk(orderbook_fp);
      if(!ask||ask.size<minimumCount(current)||noDepthAtAsk(orderbook_fp,ask.price,ask.size)<minimumCount(current)){
        const gap=await noAskTimeout.observeMissing(c,'no');
        scheduleNoLiquidityRecheck(current,fresh);
        report(c,gap?.retired?
          'Verified ESPN preflight retained; no executable NO seller in current orderbook':
          waitingOnAsk(gap));continue;
      }
      report(c,'NO seller available; checking cash, fees and profitability',ask);
      await noAskTimeout.available([c],'no');
      const prior=await pool.query(`SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND status IN
        ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1`,[current.ticker]);
      if(prior.rowCount){report(c,'Entry blocked: existing order or filled position',ask);continue;}
      const position=(await allOpenPositions()).market_positions?.find(p=>p.ticker===current.ticker);
      if(Number(position?.position_fp??position?.position??0)!==0){
        report(c,'Entry blocked: existing held position',ask);continue;
      }
      const account=await accountBalance({fresh:true}),bankroll=Number(account.balance)+Number(account.portfolio_value);
      const local=shardCash(account,marketShard(c.event,current));
      if(!Number.isFinite(bankroll)||bankroll<=0||local===null||local<=0)continue;
      const {rows:managed}=await pool.query("SELECT market_ticker,fill_count,limit_price,updated_at FROM trade_attempts WHERE strategy='no' AND reason LIKE ANY($1) AND status='filled'",[reasonPatterns]);
      const tickers=new Set(managed.map(row=>row.market_ticker));
      const positions=await allOpenPositions({strict:true});
      const negative=(positions.market_positions||[]).filter(p=>tickers.has(p.ticker)&&Number(p.position_fp??p.position)<0);
      if(negative.some(p=>![p.market_exposure_dollars,p.fees_paid_dollars].every(v=>v!=null&&Number.isFinite(Number(v)))))continue;
      const held=negative.reduce((sum,p)=>sum+Math.ceil(100*Number(p.market_exposure_dollars))+
        Math.ceil(100*Number(p.fees_paid_dollars)),0);
      const visible=new Set(negative.map(p=>p.ticker));
      const awaiting=managed.filter(row=>!visible.has(row.market_ticker)&&Date.now()-new Date(row.updated_at).getTime()<5*60000);
      if(awaiting.some(row=>!Number.isFinite(Number(row.fill_count))||!Number.isFinite(Number(row.limit_price))))continue;
      const unreported=awaiting.reduce((sum,row)=>sum+estimatedCostCents(Number(row.fill_count),Number(row.limit_price)),0);
      const budget=Math.max(0,Math.floor(bankroll*allocation)-held-unreported),fees=feeReserve(c.event,current);
      const count=orderSize(Math.min(singleSpendableCash(account.balance),local),ask.price,ask.size,allocation,1,bankroll,budget,fees);
      let quantity=current.fractional_trading_enabled===false?Math.floor(count):count;
      if(quantity<minimumCount(current)||!profitableCount(quantity,ask.price,fees,'no',bankroll,fresh.type,fresh.remainingSeconds,{game:fresh,market:current})){
        report(c,'Entry blocked: 100% bankroll ceiling, fees or required net profit',ask);continue;
      }
      // All executable-liquidity, bankroll, fee and profit gates passed.
      // Obtain the required independent final score proof immediately before entry.
      await auditTable();
      const finalCheck=await noFinalCheckpoint({market:current,game:fresh,
        first:window,verify:()=>{
          const scoreKey=JSON.stringify([fresh.id,fresh.home,fresh.away,fresh.period,fresh.periodScores,
            c.spec?.period,c.spec?.quarter,c.signal?.period]);
          if(!finalProofs.has(scoreKey))finalProofs.set(scoreKey,
            verifyIndependentCollegeTotalNo(fresh,c.milestone,current));
          return finalProofs.get(scoreKey);
        },
        approve:pairedExternalMatch,validate:proof=>Boolean(qualifies(fresh,current,{external:proof}))});
      {
        c.finalCheck={...finalCheck,attemptedAt:Date.now()};
        if(!finalCheck.ok){report(c,'Final independent verification attempted: '+finalCheck.reason);continue;}
        report(c,'Final independent score verified; checking last dispatch freshness');
      }
      // Keep independent scoreboard verification immediately before order
      // reservation and dispatch, after quote, position, cash and fee checks.
      const proof=finalCheck?.newCheck&&Date.now()-finalCheck.at<8000?
        finalCheck.proof:await verifyIndependentCollegeTotalNo(fresh,c.milestone,current);
      const externalCheckedAt=Date.now();
      if(!proof||!pairedExternalMatch(window.first_evidence,proof,fresh)||
        !qualifies(fresh,current,{external:proof})||externalCheckedAt-fresh.observedAt>10000){
        report(c,'Entry blocked: final independent fixture and score not verified',ask);
        continue;
      }
      report(c,'Independent external score/clock check passed immediately before entry',ask);
      const verificationId=randomUUID(),verifiedAt=externalCheckedAt;
      await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
        [verificationId,current.ticker,JSON.stringify({mode:basketball?'independent_college_basketball_total_no':fresh.sport==='NFL'?'independent_nfl_total_no':'independent_cfb_total_no',game:fresh,milestone:c.milestone,
          firstAt:window?.first_at??null,firstClock:window?.first_clock??null,
          firstExternal:window?.first_evidence??null,
          secondAt:new Date(verifiedAt),external:proof,ask:ask.price})]);
      fresh.verificationId=verificationId;rememberIndependentEntry(fresh,current,verificationId,verifiedAt,undefined,proof,'no');
      const resized=orderSize(Math.min(singleSpendableCash(account.balance),local),ask.price,ask.size,
        allocation,1,bankroll,budget,fees,{strategy:'no',game:fresh,market:current});
      quantity=Math.min(quantity,current.fractional_trading_enabled===false?Math.floor(resized):resized);
      if(quantity<minimumCount(current)||!profitableCount(quantity,ask.price,fees,'no',bankroll,
        fresh.type,fresh.remainingSeconds,{game:fresh,market:current}))continue;
      const signal={strategy:'no',fraction:allocation,reason:qualifies(fresh,current,{external:proof}).reason};
      const id=await reserve(signal,fresh,c.event,current,quantity,ask.price,account.balance);
      if(!id){report(c,'Entry blocked: existing or in-flight order',ask);continue;}
      try{
        const result=await withEntryProfitFloor({ticker:current.ticker,reservationId:id,count:quantity,price:ask.price,fees,strategy:'no',fraction:allocation,bankroll,game:fresh,market:current},
          ()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,entryVerifications:[{game:fresh,market:current}],
            beforeDispatch:()=>{if(!qualifies(fresh,current,{external:proof})||Date.now()-fresh.observedAt>10000||
              Date.now()-externalCheckedAt>10000)
              throw Object.assign(Error(`${label} total NO proof expired`),{code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'})},
            body:{ticker:current.ticker,client_order_id:id,side:'ask',count:quantity.toFixed(2),
              price:(1-ask.price).toFixed(4),time_in_force:'fill_or_kill',self_trade_prevention_type:'taker_at_cross',
              post_only:false,reduce_only:false}}));
        const amount=Number(result?.fill_count_fp??result?.fill_count??result?.order?.fill_count_fp??0);
        await pool.query('UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1',
          [id,amount>0?'filled':'unfilled',result?.order_id||result?.order?.order_id||null,amount]);
        if(amount>0){filled++;await invalidateBalance()}
        report(c,amount>0?'NO order filled':'NO order returned unfilled',ask);
      }catch(e){
        const terminal=localNoPurchaseFailure(e)||/^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
        await pool.query('UPDATE trade_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1',
          [id,terminal?'unfilled':'check_order',String(e.message).slice(0,250)]);
        console.warn(`${label} total NO order deferred:`,current.ticker,e.message);
        if(!terminal)break;
      }
    }catch(e){console.warn(`${label} total NO deferred:`,c.market.ticker,e.message);
      report(c,'Entry blocked: '+String(e.message).slice(0,160));}
  }
  await pool.query("DELETE FROM college_total_no_windows WHERE first_at<now()-interval '1 day'");
  if(noDiagnostics.size)await Promise.all([...noDiagnostics.values()].map(recordDecision));
  return filled;
}
async function scanHockeyTotalNos(games,events,signalSink=null,phase='all'){
  const allocation=1,start=540,reasonPattern='NHL hockey total NO %';
  const noDiagnostics=new Map();
  const auditNoCandidate=(c,execution,quote=null)=>{
    const candidate=c;
    if(!candidate?.market?.ticker||!candidate?.state||!execution)return;
    const status=/filled/i.test(execution)?'filled':/passed|recorded/i.test(execution)?'verified':'skipped';
    const stage=/cushion/i.test(execution)?'cushion':
      /external|ESPN|FOX|score.*mismatch/i.test(execution)?'independent_score':
      /liquid|seller|ask|depth/i.test(execution)?'liquidity':
      /wait|threshold|separation/i.test(execution)?'verification_wait':
      /cash|bankroll|profit|fee|exposure/i.test(execution)?'risk':
      /contract|market/i.test(execution)?'market_identity':'entry_check';
    noDiagnostics.set(candidate.market.ticker,{source:'nhl_total_no',market:quote?{...candidate.market,yes_ask_dollars:String(quote.price),yes_ask_size_fp:String(quote.size)}:candidate.market,
      signal:{strategy:'no',fraction:allocation},game:candidate.state,
      stage,outcome:status,detail:execution});
  };
  const report=(c,execution,signal=null,ask=null)=>{
    auditNoCandidate(c,execution,ask);
    if(!signalSink)return;
    const list=signalSink.get(c.state.id)||[];
    const item={strategy:'no',ticker:c.market.ticker,
      title:c.market.title||c.market.yes_sub_title||c.market.ticker,
      reason:signal?.reason||'Rule: NHL full-game NO uses contract-specific 8m, 5m or 1m windows with a late five-goal cap',
      execution,...(c.finalCheck?{final_verification_attempted:true,
        final_verification_passed:c.finalCheck.ok===true,
        final_verification_checked_at:new Date(c.finalCheck.at||c.finalCheck.attemptedAt).toISOString()}:{}),
        ...(ask?{ask:ask.price.toFixed(4),ask_size:ask.size.toFixed(2)}:{})};
    const i=list.findIndex(row=>row.ticker===item.ticker&&row.strategy==='no');
    if(i<0)list.push(item);else list[i]=item;
    signalSink.set(c.state.id,list);
  };
  let watching=games.filter(({state})=>state.sport==='NHL'&&
    ['hockey_match','hockey_game'].includes(state.type)&&[3,4].includes(state.period)&&
    Number.isFinite(state.remainingSeconds)&&state.remainingSeconds>0&&state.remainingSeconds<=start);
  if(phase==='final')watching=watching.filter(g=>g.state.remainingSeconds<=480);
  if(!live()||!watching.length)return 0;
  let dueWindows=null;
  if(phase==='final'){
    await pool.query('CREATE TABLE IF NOT EXISTS hockey_total_no_windows_v2 ('+
      'market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,'+
      'period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,'+
      'first_at timestamptz NOT NULL)');
    dueWindows=await dueNoFinalWindows((...args)=>pool.query(...args),
      'hockey_total_no_windows_v2',watching.map(({state})=>state.id));
    if(!dueWindows.size)return 0;
    const ids=new Set([...dueWindows.values()].map(window=>window.game_id));
    watching=watching.filter(({state})=>ids.has(state.id));
  }
  const latest=await liveBatch(watching.map(g=>g.milestone));
  for(const game of watching){
    const fresh=latest.get(game.milestone.id);
    if(fresh)game.state=gameState(game.milestone,fresh);
  }
  const pending=await pool.query(
    "SELECT 1 FROM trade_attempts WHERE strategy='no' AND reason LIKE $1 AND status IN ('reserved','check_order','retrying') LIMIT 1",
    [reasonPattern]);
  // Keep independent first-check scheduling active despite unresolved other orders.
  await pool.query('CREATE TABLE IF NOT EXISTS hockey_total_no_windows_v2 ('+
    'market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,'+
    'period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,'+
    'first_at timestamptz NOT NULL)');
  const candidates=[];
  for(const {milestone,state} of watching){
    let found=0;
    for(const ticker of linkedEventTickers(milestone)){
      const event=events.get(ticker);
      if(event?.category!=='Sports')continue;
      for(const market of event.markets||[]){
        const spec=hockeyNoMarketSpec(state,market,{beforeWindow:true,externalPending:String(market.event_ticker).split('-')[0]==='KXNHLTOTAL'});
        if(!spec||market.event_ticker!==ticker||
          phase==='final'&&!dueWindows.has(market.ticker))continue;
        const c={milestone,state,event,market,spec};
        candidates.push(c);found++;
        report(c,'Independent NHL score and period-clock preflight pending');
      }
    }
    if(!found&&signalSink)signalSink.set(state.id,[{
      strategy:'watch',title:'Hockey total NO',
      reason:'No matching active NHL full-game or third-period total contract',
      execution:'No NHL total-NO contract to verify in this scan'
    }]);
  }
  candidates.sort((a,b)=>a.spec.line-b.spec.line);
  // Final independent proof requests start only after executable depth,
  // available cash, reserved fees and net-profit checks pass.
  console.info('NHL hockey total NO scan:',JSON.stringify({
    watching:watching.map(({state})=>({game:state.title,seconds:state.remainingSeconds})),
    candidates:candidates.length
  }));
  let filled=0;
  for(const c of candidates){
    try{
      const game=c.state,key=overContractKey(game,c.market);
      const window=phase==='final'?dueWindows.get(c.market.ticker):
        (await pool.query('SELECT * FROM hockey_total_no_windows_v2 WHERE market_ticker=$1',
          [c.market.ticker])).rows[0];
      const firstProof=window?.first_evidence;
      const timing=goalNoWindow(game,c.market,firstProof?.home+firstProof?.away,{period:c.spec.period});
      const entry=timing?.entrySeconds??300,first=timing?.firstSeconds??420;
      const elapsed=firstProof?.clockSource!=='Kalshi'&&Number.isFinite(firstProof?.seconds)&&
        Number.isFinite(firstProof?.checkedAt)?Math.max(0,(Date.now()-firstProof.checkedAt)/1000):NaN;
      // The projection only schedules a new check. A fresh external reading
      // decides the actual entry clock and score.
      const dueSeconds=Number.isFinite(elapsed)?
        Math.min(game.remainingSeconds,Math.max(0,firstProof.seconds-elapsed)):game.remainingSeconds;
      const due=eligibleNoFinal(window,game,{contractKey:key,
        firstSeconds:first,entrySeconds:entry,remainingSeconds:dueSeconds,
        minWaitSeconds:timing?.waitSeconds??30,
        validFirst:proof=>validFreshEspnHockeyNo(proof,game,Date.now(),{allowHistorical:true})});
      if(phase==='final'&&!due)continue;
      const invalidWindow=!validNoPreflight(window,{gameId:game.id,
        contractKey:key,period:game.period,maxFirstSeconds:first})||
        !validFreshEspnHockeyNo(window?.first_evidence,game,Date.now(),{allowHistorical:true});
      if(invalidWindow){
        // Each contract receives a fresh, independently identified ESPN
        // HTTP response; no other market's first proof may be reused.
        const proof=await verifyIndependentHockeyTotalNo(game,c.milestone,c.market);
        const marked=tagNoPreflight(proof);
        const signal=marked&&validFreshEspnHockeyNo(marked,game)&&
          hockeyTotalNo(game,c.market,{beforeWindow:true,external:marked});
        if(!signal){
          report(c,proof===false?'Independent NHL fixture identity or score evidence conflicts':
            proof==null?'No current live ESPN fixture, score and period clock verified':
            'Independent NHL matchup/score validation failed');continue;
        }
        await pool.query('INSERT INTO hockey_total_no_windows_v2 '+
          '(market_ticker,game_id,contract_key,period,first_clock,first_evidence,first_at) '+
          'VALUES($1,$2,$3,$4,$5,$6,clock_timestamp()) '+
          'ON CONFLICT(market_ticker) DO UPDATE SET game_id=EXCLUDED.game_id,'+
          'contract_key=EXCLUDED.contract_key,period=EXCLUDED.period,'+
          'first_clock=EXCLUDED.first_clock,first_evidence=EXCLUDED.first_evidence,first_at=EXCLUDED.first_at',
          [c.market.ticker,game.id,key,game.period,marked.seconds,JSON.stringify(marked)]);
        report(c,'First '+marked.source+' score check recorded; awaiting '+(c.spec.period==='full_game'?60:30)+' seconds of elapsed time',signal);
        continue;
      }
      if(dueSeconds>=entry){
        report(c,'First '+window.first_evidence.source+' proof saved; awaiting less than '+Math.floor(entry/60)+':'+String(entry%60).padStart(2,'0'));continue;
      }
      const spacing=lateNoPreflightProgress(window,Date.now(),timing?.waitSeconds??30);
      if(!spacing.ready){
        report(c,spacing.waitSeconds===null?'Entry blocked: invalid first-verification timestamp':
          'Awaiting '+Math.ceil(spacing.waitSeconds)+' seconds of elapsed time before final independent check');
        continue;
      }
      const raw=await liveMilestone(c.milestone.id);
      if(!raw){report(c,'Entry blocked: fresh Kalshi score unavailable');continue;}
      raw._observed_at=new Date().toISOString();
      const fresh=gameState(c.milestone,raw);
      if(!lateNoPreflightProgress(window,Date.now(),timing?.waitSeconds??30).ready){
        report(c,'Entry blocked: external-check elapsed-time separation not yet met');continue;
      }
      const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
      if((current?.close_time&&Date.parse(current.close_time)<=Date.now())||!sameSportsContract(current,c.market)||
        !hockeyNoMarketSpec(fresh,current,{beforeWindow:true,externalPending:c.spec.period==='full_game'})){
        report(c,'Entry blocked: contract identity, NHL period or clock no longer matches');continue;
      }
      if(pending.rowCount){report(c,'Unresolved NHL NO order; new entry deferred');continue;}
      if(await noAskTimeout.isRetired({market:current,game:fresh},'no')&&
        !await noAskTimeout.claimRecovery({market:current,game:fresh},'no')){
        report(c,NO_ASK_RETIRED);continue;
      }
      // A stored valid first ESPN proof is not invalidated by a previously
      // empty orderbook. Check current executable NO depth immediately.
      const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(current.ticker)+'/orderbook');
      const ask=bestNoAsk(orderbook_fp);
      if(!ask||ask.size<minimumCount(current)||noDepthAtAsk(orderbook_fp,ask.price,ask.size)<minimumCount(current)){
        const gap=await noAskTimeout.observeMissing(c,'no');
        scheduleNoLiquidityRecheck(current,fresh);
        report(c,gap?.retired?
          'Verified ESPN preflight retained; no executable NO seller in current orderbook':
          waitingOnAsk(gap));continue;
      }
      await noAskTimeout.available([c],'no');
      const prior=await pool.query(
        "SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND status IN ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1",
        [current.ticker]);
      if(prior.rowCount){report(c,'Entry blocked: existing order',null,ask);continue;}
      const position=(await allOpenPositions()).market_positions?.find(p=>p.ticker===current.ticker);
      if(Number(position?.position_fp??position?.position??0)!==0){
        report(c,'Entry blocked: existing held position',null,ask);continue;
      }
      const account=await accountBalance({fresh:true});
      const bankroll=Number(account.balance)+Number(account.portfolio_value);
      const local=shardCash(account,marketShard(c.event,current));
      if(!Number.isFinite(bankroll)||bankroll<=0||local===null||local<=0){
        report(c,'Entry blocked: bankroll or exchange cash unavailable',null,ask);continue;
      }
      const {rows:managed}=await pool.query(
        "SELECT market_ticker,fill_count,limit_price,updated_at FROM trade_attempts WHERE strategy='no' AND reason LIKE $1 AND status='filled'",
        [reasonPattern]);
      const tickers=new Set(managed.map(row=>row.market_ticker));
      const positions=await allOpenPositions({strict:true});
      const negative=(positions.market_positions||[]).filter(p=>
        tickers.has(p.ticker)&&Number(p.position_fp??p.position)<0);
      if(negative.some(p=>![p.market_exposure_dollars,p.fees_paid_dollars].every(v=>v!=null&&Number.isFinite(Number(v))))){
        report(c,'Entry blocked: held NHL NO exposure unknown',null,ask);continue;
      }
      const held=negative.reduce((sum,p)=>sum+
        Math.ceil(100*Number(p.market_exposure_dollars))+
        Math.ceil(100*Number(p.fees_paid_dollars)),0);
      const visible=new Set(negative.map(p=>p.ticker));
      const awaiting=managed.filter(row=>!visible.has(row.market_ticker)&&
        Date.now()-new Date(row.updated_at).getTime()<5*60000);
      if(awaiting.some(row=>!Number.isFinite(Number(row.fill_count))||
        !Number.isFinite(Number(row.limit_price)))){
        report(c,'Entry blocked: unreported fill exposure unknown',null,ask);continue;
      }
      const unreported=awaiting.reduce((sum,row)=>sum+
        estimatedCostCents(Number(row.fill_count),Number(row.limit_price)),0);
      const budget=Math.max(0,Math.floor(bankroll*allocation)-held-unreported);
      const fees=feeReserve(c.event,current);
      const count=orderSize(Math.min(singleSpendableCash(account.balance),local),
        ask.price,ask.size,allocation,1,bankroll,budget,fees);
      let quantity=current.fractional_trading_enabled===false?Math.floor(count):count;
      if(quantity<minimumCount(current)||!profitableCount(quantity,ask.price,fees,
        'no',bankroll,fresh.type,fresh.remainingSeconds,{game:fresh,market:current})){
        report(c,'Entry blocked: 100% shared NHL total-NO cap, fees or net profit',null,ask);continue;
      }
      // Executable orderbook depth and all risk/profit checks passed.
      // Only now run independent final NHL ESPN verification.
      await auditTable();
      const finalCheck=await noFinalCheckpoint({market:current,game:fresh,
        first:window,forceFresh:true,
        verify:()=>verifyIndependentHockeyTotalNo(fresh,c.milestone,current),
        approve:pairedFreshEspnHockeyNo,
        validate:proof=>Boolean(validFreshEspnHockeyNo(proof,fresh)&&
          hockeyTotalNo(fresh,current,{external:proof}))});
      c.finalCheck={...finalCheck,attemptedAt:Date.now()};
      if(!finalCheck.ok){report(c,'Final independent verification attempted: '+finalCheck.reason);continue;}
      report(c,'Final independent score verified; checking last dispatch freshness');
      // Only a fresh exact ESPN game score plus third-period goals can authorize entry.
      const proof=finalCheck.newCheck&&Date.now()-finalCheck.at<8000?
        finalCheck.proof:await verifyIndependentHockeyTotalNo(fresh,c.milestone,current);
      const externalCheckedAt=Date.now();
      const signal=proof&&validFreshEspnHockeyNo(proof,fresh)&&
        pairedFreshEspnHockeyNo(window.first_evidence,proof,fresh)&&
        hockeyTotalNo(fresh,current,{external:proof});
      if(!signal||externalCheckedAt-fresh.observedAt>10000){
        report(c,proof===false?'Entry blocked: final NHL score disagrees with independent source':
          'Entry blocked: fresh live ESPN fixture, score and clock not verified',null,ask);
        continue;
      }
      const verificationId=randomUUID();
      await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
        [verificationId,current.ticker,JSON.stringify({
          mode:'independent_nhl_total_no',game:fresh,milestone:c.milestone,
          firstAt:window.first_at,firstClock:window.first_clock,firstExternal:window.first_evidence,
          finalAt:new Date(externalCheckedAt),finalExternal:proof,period:signal.period,ask:ask.price
        })]);
      fresh.verificationId=verificationId;
      rememberIndependentEntry(fresh,current,verificationId,externalCheckedAt,undefined,proof,'no');
      const resized=orderSize(Math.min(singleSpendableCash(account.balance),local),ask.price,ask.size,
        allocation,1,bankroll,budget,fees,{strategy:'no',game:fresh,market:current});
      quantity=Math.min(quantity,current.fractional_trading_enabled===false?Math.floor(resized):resized);
      if(quantity<minimumCount(current)||!profitableCount(quantity,ask.price,fees,'no',bankroll,
        fresh.type,fresh.remainingSeconds,{game:fresh,market:current}))continue;
      const id=await reserve({strategy:'no',fraction:allocation,reason:signal.reason},
        fresh,c.event,current,quantity,ask.price,account.balance);
      if(!id){report(c,'Entry blocked: duplicate or pending order',signal,ask);continue;}
      try{
        const result=await withEntryProfitFloor({
          ticker:current.ticker,reservationId:id,count:quantity,price:ask.price,fees,
          strategy:'no',fraction:allocation,bankroll,game:fresh,market:current
        },()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,
          entryVerifications:[{game:fresh,market:current}],
          beforeDispatch:()=>{
            if(!validFreshEspnHockeyNo(proof,fresh)||
              !pairedFreshEspnHockeyNo(window.first_evidence,proof,fresh)||
              !hockeyTotalNo(fresh,current,{external:proof})||
              Date.now()-fresh.observedAt>10000||Date.now()-externalCheckedAt>10000)
              throw Object.assign(Error('NHL hockey NO external proof expired'),
                {code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'});
          },
          body:{ticker:current.ticker,client_order_id:id,side:'ask',count:quantity.toFixed(2),
            price:(1-ask.price).toFixed(4),time_in_force:'fill_or_kill',
            self_trade_prevention_type:'taker_at_cross',post_only:false,reduce_only:false}
        }));
        const amount=Number(result?.fill_count_fp??result?.fill_count??result?.order?.fill_count_fp??0);
        await pool.query('UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1',
          [id,amount>0?'filled':'unfilled',result?.order_id||result?.order?.order_id||null,amount]);
        if(amount>0){filled++;await invalidateBalance()}
        report(c,amount>0?'NHL total NO order filled':'NHL total NO returned unfilled',signal,ask);
      }catch(e){
        const terminal=localNoPurchaseFailure(e)||
          /^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
        await pool.query('UPDATE trade_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1',
          [id,terminal?'unfilled':'check_order',String(e.message).slice(0,250)]);
        console.warn('NHL hockey total NO order deferred:',current.ticker,e.message);
        report(c,'Entry blocked: '+String(e.message).slice(0,90),signal,ask);
        if(!terminal)break;
      }
    }catch(e){
      console.warn('NHL hockey total NO deferred:',c.market.ticker,e.message);
      report(c,'Entry blocked: '+String(e.message).slice(0,100));
    }
  }
  await pool.query("DELETE FROM hockey_total_no_windows_v2 WHERE first_at<now()-interval '1 day'");
  if(noDiagnostics.size)await Promise.all([...noDiagnostics.values()].map(recordDecision));
  return filled;
}

// Early-period NO entries are deliberately independent of the existing NHL
// period-three and soccer full-game scanners. All NO variants share the sport's
// fee-inclusive bankroll cap and the normal exchange order safeguards.
async function scanEarlyPeriodNos(games,events,signalSink=null,sport='NHL',phase='all'){
  const hockey=sport==='NHL',basketball=sport==='Basketball',allocation=1,
    entry=basketball?90:300,start=basketball?150:360,minFirst=basketball?120:210;
  const policy=hockey?{
    spec:hockeyEarlyNoMarketSpec,signal:hockeyEarlyPeriodNo,
    verify:verifyIndependentEarlyHockeyNo,
    seconds:game=>game.remainingSeconds,
    table:'nhl_early_period_no_windows',
    patterns:['NHL hockey total NO %'],
    title:'NHL first-/second-period NO'
  }:basketball?{
    spec:basketballEarlyQuarterNoSpec,signal:basketballEarlyQuarterNo,
    verify:verifyIndependentBasketballEarlyQuarterNo,
    seconds:game=>game.remainingSeconds,
    table:'basketball_early_quarter_no_windows',
    patterns:['College basketball %','Basketball total NO %','Basketball early-quarter NO %'],
    title:'NBA/WNBA early-quarter NO'
  }:{
    spec:soccerFirstHalfNoSpec,signal:soccerFirstHalfNo,
    verify:verifyIndependentSoccerFirstHalfNo,
    seconds:soccerFirstHalfSeconds,
    table:'soccer_first_half_no_windows',
    patterns:['Soccer full-game total NO %','Soccer first-half total NO %'],
    title:'Soccer first-half NO'
  };
  // First-half and P1/P2 contracts cannot satisfy a *game-ending* last
  // five-minute purchase limit. Initial proof may still be collected for
  // monitoring; never send an early-segment final order.
  if(phase==='final'&&(hockey||sport==='Soccer'))return 0;
  const noDiagnostics=new Map();
  const auditNoCandidate=(c,execution,quote=null)=>{
    const candidate=c;
    if(!candidate?.market?.ticker||!candidate?.state||!execution)return;
    const status=/filled/i.test(execution)?'filled':/passed|recorded/i.test(execution)?'verified':'skipped';
    const stage=/cushion/i.test(execution)?'cushion':
      /external|ESPN|FOX|score.*mismatch/i.test(execution)?'independent_score':
      /liquid|seller|ask|depth/i.test(execution)?'liquidity':
      /wait|threshold|separation/i.test(execution)?'verification_wait':
      /cash|bankroll|profit|fee|exposure/i.test(execution)?'risk':
      /contract|market/i.test(execution)?'market_identity':'entry_check';
    noDiagnostics.set(candidate.market.ticker,{source:basketball?'pro_basketball_quarter_no':hockey?'nhl_early_period_no':'soccer_first_half_no',market:quote?{...candidate.market,yes_ask_dollars:String(quote.price),yes_ask_size_fp:String(quote.size)}:candidate.market,
      signal:{strategy:'no',fraction:allocation},game:candidate.state,
      stage,outcome:status,detail:execution});
  };
  const report=(c,execution,signal=null,ask=null)=>{
    auditNoCandidate(c,execution,ask);
    if(!signalSink)return;
    const list=signalSink.get(c.state.id)||[];
    const item={strategy:'no',ticker:c.market.ticker,
      title:c.market.title||c.market.yes_sub_title||c.market.ticker,
      reason:signal?.reason||policy.title+(basketball?': rule requires 12 points above selected quarter':
        hockey?': rule requires 2.5/3.5 goals above selected segment':
          ': rule requires 1.5 goals above selected segment'),
      execution,...(c.finalCheck?{final_verification_attempted:true,
        final_verification_passed:c.finalCheck.ok===true,
        final_verification_checked_at:new Date(c.finalCheck.at||c.finalCheck.attemptedAt).toISOString()}:{}),
        ...(ask?{ask:ask.price.toFixed(4),ask_size:ask.size.toFixed(2)}:{})};
    const at=list.findIndex(row=>row.ticker===item.ticker&&row.strategy==='no');
    if(at<0)list.push(item);else list[at]=item;
    signalSink.set(c.state.id,list);
  };
  let watching=games.filter(({state})=>
    (basketball?['NBA','WNBA'].includes(state.sport):state.sport===sport)&&
    state.verifiedLive&&
    (hockey?[1,2].includes(state.period):basketball?[1,2,3].includes(state.period):
      state.period===1&&!state.soccerExtraTime)&&
    Number.isFinite(policy.seconds(state))&&
    policy.seconds(state)>0&&policy.seconds(state)<=start);
  if(!live()||!watching.length)return 0;
  let dueWindows=null;
  if(phase==='final'){
    await pool.query('CREATE TABLE IF NOT EXISTS '+policy.table+' ('+
      'market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,'+
      'period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,'+
      'first_at timestamptz NOT NULL)');
    dueWindows=await dueNoFinalWindows((...args)=>pool.query(...args),
      policy.table,watching.map(({state})=>state.id));
    if(!dueWindows.size)return 0;
    const ids=new Set([...dueWindows.values()].map(window=>window.game_id));
    watching=watching.filter(({state})=>ids.has(state.id));
  }
  const latest=await liveBatch(watching.map(g=>g.milestone));
  for(const game of watching){
    const updated=latest.get(game.milestone.id);
    if(updated)game.state=gameState(game.milestone,updated);
  }
  const pending=await pool.query(
    "SELECT 1 FROM trade_attempts WHERE strategy='no' AND reason LIKE ANY($1) AND status IN ('reserved','check_order','retrying') LIMIT 1",
    [policy.patterns]);
  // Keep independent first-check scheduling active despite unresolved other orders.
  await pool.query('CREATE TABLE IF NOT EXISTS '+policy.table+' ('+
    'market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,'+
    'period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,'+
    'first_at timestamptz NOT NULL)');
  const candidates=[];
  for(const {milestone,state} of watching){
    let found=0;
    for(const ticker of linkedEventTickers(milestone)){
      const event=events.get(ticker);
      if(event?.category!=='Sports')continue;
      for(const market of event.markets||[]){
        const spec=policy.spec(state,market,{beforeWindow:true});
        if(!spec||market.event_ticker!==ticker||
          phase==='final'&&!dueWindows.has(market.ticker))continue;
        const c={milestone,state,event,market,spec};
        candidates.push(c);found++;
        report(c,policy.seconds(state)>=entry?
          'Initial independent ESPN score and segment-clock check pending':
          'First independent ESPN check can begin inside entry window; second follows after 30 real seconds');
      }
    }
    if(!found&&signalSink)signalSink.set(state.id,[{
      strategy:'watch',title:policy.title,
      reason:'No active exact segment total contract with the required goal/point cushion',
      execution:'No matching early-segment NO contract to verify in this scan'
    }]);
  }
  candidates.sort((a,b)=>a.spec.line-b.spec.line);
  // Final independent proof requests start only after executable depth,
  // available cash, reserved fees and net-profit checks pass.
  const firstProofs=new Map(),finalProofs=new Map();
  let filled=0;
  for(const c of candidates){
    try{
      const game=c.state,seconds=policy.seconds(game);
      const key=overContractKey(game,c.market);
      const window=phase==='final'?dueWindows.get(c.market.ticker):
        (await pool.query('SELECT * FROM '+policy.table+' WHERE market_ticker=$1',
          [c.market.ticker])).rows[0];
      const due=eligibleNoFinal(window,game,{contractKey:key,
        firstSeconds:start,entrySeconds:entry,remainingSeconds:seconds,
        validFirst:proof=>!(sport==='Soccer'||hockey)||(hockey?
          validFreshEspnHockeyNo(proof,game,Date.now(),{allowHistorical:true}):
          validFreshEspnSoccerNo(proof,game,Date.now(),{allowHistorical:true}))});
      if(phase==='final'&&!due||phase==='initial'&&due)continue;
      const invalid=!validNoPreflight(window,{gameId:game.id,
        contractKey:key,period:game.period,maxFirstSeconds:start})||
        (sport==='Soccer'||hockey)&&!(hockey?
          validFreshEspnHockeyNo(window?.first_evidence,game,Date.now(),{allowHistorical:true}):
          validFreshEspnSoccerNo(window?.first_evidence,game,Date.now(),{allowHistorical:true}));
      if(invalid){
        // Independently sourced period goals/points, never Kalshi splits,
        // determine whether this selected segment meets its cushion.
        // Late first checks are recoverable; the second is 30 real seconds later.
        const proofKey=game.id+':'+game.period;
        let proof;
        if(sport==='Soccer'||hockey)proof=await policy.verify(game,c.milestone,c.market);
        else if(firstProofs.has(proofKey))proof=firstProofs.get(proofKey);
        else{
          proof=await policy.verify(game,c.milestone,c.market);
          firstProofs.set(proofKey,proof);
        }
        const marked=tagNoPreflight(proof);
        const sourceValid=Boolean(marked&&(!(sport==='Soccer'||hockey)||
          (hockey?validFreshEspnHockeyNo(marked,game):validFreshEspnSoccerNo(marked,game))));
        const signal=sourceValid&&
          policy.signal(game,c.market,{beforeWindow:true,external:marked});
        if(!signal){
          report(c,sourceValid?'Independent score verified; segment contract lacks required cushion or clock':
            proof===false?(sport==='Soccer'&&game.verificationIssue||
              'Independent fixture identity or period score is contradictory'):
            proof==null?(sport==='Soccer'?(game.verificationIssue||
                'No current live ESPN fixture, score and minute verified'):
              hockey?'No current live ESPN fixture, score and period clock verified':
              'No matching fixture and score verified by ESPN (including retry) or FOX'):
            'Independent matchup/score could not be validated');continue;
        }
        await pool.query('INSERT INTO '+policy.table+' '+
          '(market_ticker,game_id,contract_key,period,first_clock,first_evidence,first_at) '+
          'VALUES($1,$2,$3,$4,$5,$6,clock_timestamp()) '+
          'ON CONFLICT(market_ticker) DO UPDATE SET game_id=EXCLUDED.game_id,'+
          'contract_key=EXCLUDED.contract_key,period=EXCLUDED.period,'+
          'first_clock=EXCLUDED.first_clock,first_evidence=EXCLUDED.first_evidence,'+
          'first_at=EXCLUDED.first_at',
          [c.market.ticker,game.id,key,game.period,seconds,JSON.stringify(marked)]);
        report(c,'First '+marked.source+' score check recorded; awaiting 30 seconds of elapsed time',signal);
        continue;
      }
      if(seconds>=entry){
        report(c,'First '+window.first_evidence.source+' verification saved; awaiting entry cutoff');continue;
      }
      const spacing=lateNoPreflightProgress(window);
      if(!spacing.ready){
        report(c,spacing.waitSeconds===null?'Entry blocked: invalid first-verification timestamp':
          'Awaiting '+Math.ceil(spacing.waitSeconds)+' seconds of elapsed time before final check');
        continue;
      }
      const raw=await liveMilestone(c.milestone.id);
      if(!raw){report(c,'Entry blocked: new Kalshi game/period score unavailable');continue;}
      raw._observed_at=new Date().toISOString();
      const fresh=gameState(c.milestone,raw);
      if(!lateNoPreflightProgress(window).ready){
        report(c,'Entry blocked: 30-second elapsed-time separation not yet met');continue;
      }
      const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
      if((current?.close_time&&Date.parse(current.close_time)<=Date.now())||!sameSportsContract(current,c.market)||!policy.spec(fresh,current)){
        report(c,'Entry blocked: live contract identity, period or regulation clock changed');
        continue;
      }
      if(pending.rowCount){report(c,'Unresolved shared NO order; new entry deferred');continue;}
      if(await noAskTimeout.isRetired({market:current,game:fresh},'no')&&
        !await noAskTimeout.claimRecovery({market:current,game:fresh},'no')){
        report(c,NO_ASK_RETIRED);continue;
      }
      // A stored valid first ESPN proof is not invalidated by a previously
      // empty orderbook. Check current executable NO depth immediately.
      const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(current.ticker)+'/orderbook');
      const ask=bestNoAsk(orderbook_fp);
      if(!ask||ask.size<minimumCount(current)||
        noDepthAtAsk(orderbook_fp,ask.price,ask.size)<minimumCount(current)){
        const gap=await noAskTimeout.observeMissing(c,'no');
        scheduleNoLiquidityRecheck(current,fresh);
        report(c,gap?.retired?
          'Verified ESPN preflight retained; no executable NO seller in current orderbook':
          waitingOnAsk(gap));continue;
      }
      await noAskTimeout.available([c],'no');
      const prior=await pool.query(
        "SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND status IN ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1",
        [current.ticker]);
      if(prior.rowCount){report(c,'Entry blocked: existing order',null,ask);continue;}
      const existing=(await allOpenPositions()).market_positions?.find(p=>p.ticker===current.ticker);
      if(Number(existing?.position_fp??existing?.position??0)!==0){
        report(c,'Entry blocked: held position on same NO contract',null,ask);continue;
      }
      const account=await accountBalance({fresh:true});
      const bankroll=Number(account.balance)+Number(account.portfolio_value);
      const local=shardCash(account,marketShard(c.event,current));
      if(!Number.isFinite(bankroll)||bankroll<=0||local===null||local<=0){
        report(c,'Entry blocked: unavailable bankroll or shard cash',null,ask);continue;
      }
      // Scope includes all full-game and period-specific NO fills in this sport.
      const {rows:managed}=await pool.query(
        "SELECT market_ticker,fill_count,limit_price,updated_at FROM trade_attempts WHERE strategy='no' AND reason LIKE $1 AND status='filled'",
        [policy.patterns]);
      const tickers=new Set(managed.map(row=>row.market_ticker));
      const positions=await allOpenPositions({strict:true});
      const negative=(positions.market_positions||[]).filter(p=>
        tickers.has(p.ticker)&&Number(p.position_fp??p.position)<0);
      if(negative.some(p=>![p.market_exposure_dollars,p.fees_paid_dollars].every(v=>
        v!=null&&Number.isFinite(Number(v))))){
        report(c,'Entry blocked: existing NO exposure cannot be measured',null,ask);continue;
      }
      const held=negative.reduce((sum,p)=>sum+
        Math.ceil(100*Number(p.market_exposure_dollars))+
        Math.ceil(100*Number(p.fees_paid_dollars)),0);
      const visible=new Set(negative.map(p=>p.ticker));
      const awaiting=managed.filter(row=>!visible.has(row.market_ticker)&&
        Date.now()-new Date(row.updated_at).getTime()<5*60000);
      if(awaiting.some(row=>row.fill_count==null||row.limit_price==null||
        !Number.isFinite(Number(row.fill_count))||
        !Number.isFinite(Number(row.limit_price)))){
        report(c,'Entry blocked: recent fill exposure is unknown',null,ask);continue;
      }
      const unreported=awaiting.reduce((sum,row)=>sum+
        estimatedCostCents(Number(row.fill_count),Number(row.limit_price)),0);
      const budget=Math.max(0,Math.floor(bankroll*allocation)-held-unreported);
      const fees=feeReserve(c.event,current);
      const count=orderSize(Math.min(singleSpendableCash(account.balance),local),
        ask.price,ask.size,allocation,1,bankroll,budget,fees);
      const quantity=current.fractional_trading_enabled===false?Math.floor(count):count;
      if(quantity<minimumCount(current)||!profitableCount(quantity,ask.price,fees,
        'no',bankroll,fresh.type,policy.seconds(fresh),{game:fresh,market:current})){
        report(c,'Entry blocked: shared 100% bankroll/fees ceiling or net-profit check',null,ask);
        continue;
      }
      // Complete final ESPN verification only with an executable seller,
      // sufficient bankroll, fees covered and positive net profitability.
      await auditTable();
      const finalCheck=await noFinalCheckpoint({market:current,game:fresh,
        first:window,forceFresh:sport==='Soccer'||hockey,verify:()=>{
          // Soccer and NHL both require a new ESPN HTTP request for each proof.
          if(sport==='Soccer'||hockey)return policy.verify(fresh,c.milestone,current);
          const scoreKey=JSON.stringify([fresh.id,fresh.home,fresh.away,fresh.period,fresh.periodScores,
            c.spec?.period,c.spec?.quarter,c.signal?.period]);
          if(!finalProofs.has(scoreKey))finalProofs.set(scoreKey,
            policy.verify(fresh,c.milestone,current));
          return finalProofs.get(scoreKey);
        },
        approve:(first,second,game)=>sport==='Soccer'?
          pairedFreshEspnSoccerNo(first,second,game):hockey?
          pairedFreshEspnHockeyNo(first,second,game):
          pairedExternalMatch(first,second,game),
        validate:proof=>Boolean((!(sport==='Soccer'||hockey)||
          (hockey?validFreshEspnHockeyNo(proof,fresh):validFreshEspnSoccerNo(proof,fresh)))&&
          policy.signal(fresh,current,{external:proof}))});
      c.finalCheck={...finalCheck,attemptedAt:Date.now()};
      if(!finalCheck.ok){report(c,'Final independent verification attempted: '+finalCheck.reason);continue;}
      report(c,'Final independent score verified; checking last dispatch freshness');
      // The independent check is after the final live NO quote and sizing.
      const proof=finalCheck.newCheck&&Date.now()-finalCheck.at<8000?
        finalCheck.proof:await policy.verify(fresh,c.milestone,current);
      const externalCheckedAt=Date.now(),first=window.first_evidence;
      const signal=proof&&(!(sport==='Soccer'||hockey)||
        (hockey?validFreshEspnHockeyNo(proof,fresh):validFreshEspnSoccerNo(proof,fresh)))&&
        (sport==='Soccer'?pairedFreshEspnSoccerNo(first,proof,fresh):hockey?
          pairedFreshEspnHockeyNo(first,proof,fresh):pairedExternalMatch(first,proof,fresh))&&
        policy.signal(fresh,current,{external:proof});
      if(!signal||externalCheckedAt-fresh.observedAt>10000){
        report(c,proof===false?'Entry blocked: final independent game score disagreement':
          sport==='Soccer'?'Entry blocked: live ESPN fixture, score and minute not verified':
            hockey?'Entry blocked: live ESPN fixture, score and period clock not verified':
            'Entry blocked: final ESPN/FOX fixture and score not verified',null,ask);
        continue;
      }
      const verificationId=randomUUID();
      await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) '+
        'VALUES($1,$2,true,$3)',
        [verificationId,current.ticker,JSON.stringify({
          mode:hockey?'independent_nhl_early_period_no':
            basketball?'independent_nba_wnba_early_quarter_no':
            'independent_soccer_first_half_no',
          game:fresh,milestone:c.milestone,firstAt:window.first_at,
          firstClock:window.first_clock,firstExternal:first,
          finalAt:new Date(externalCheckedAt),finalExternal:proof,
          period:signal.period,ask:ask.price
        })]);
      fresh.verificationId=verificationId;
      rememberIndependentEntry(fresh,current,verificationId,externalCheckedAt,undefined,
        (hockey||sport==='Soccer')?proof:undefined,'no');
      const id=await reserve({strategy:'no',fraction:allocation,reason:signal.reason},
        fresh,c.event,current,quantity,ask.price,account.balance);
      if(!id){report(c,'Entry blocked: duplicate or pending order',signal,ask);continue;}
      try{
        const result=await withEntryProfitFloor({
          ticker:current.ticker,reservationId:id,count:quantity,price:ask.price,fees,
          strategy:'no',fraction:allocation,bankroll,game:fresh,market:current
        },()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,
          entryVerifications:[{game:fresh,market:current}],
          beforeDispatch:()=>{
            if((sport==='Soccer'||hockey)&&!(hockey?
                validFreshEspnHockeyNo(proof,fresh):validFreshEspnSoccerNo(proof,fresh))||
              !policy.signal(fresh,current,{external:proof})||
              Date.now()-fresh.observedAt>10000||
              Date.now()-externalCheckedAt>10000)
              throw Object.assign(Error('Early-period NO external proof expired'),
                {code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'});
          },
          body:{ticker:current.ticker,client_order_id:id,side:'ask',
            count:quantity.toFixed(2),price:(1-ask.price).toFixed(4),
            time_in_force:'fill_or_kill',
            self_trade_prevention_type:'taker_at_cross',
            post_only:false,reduce_only:false}
        }));
        const amount=Number(result?.fill_count_fp??result?.fill_count??
          result?.order?.fill_count_fp??0);
        await pool.query('UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,'+
          'updated_at=now() WHERE id=$1',
          [id,amount>0?'filled':'unfilled',result?.order_id||
            result?.order?.order_id||null,amount]);
        if(amount>0){filled++;await invalidateBalance();}
        report(c,amount>0?policy.title+' order filled':
          policy.title+' order unfilled',signal,ask);
      }catch(e){
        const terminal=localNoPurchaseFailure(e)||
          /^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
        await pool.query('UPDATE trade_attempts SET status=$2,error=$3,'+
          'updated_at=now() WHERE id=$1',
          [id,terminal?'unfilled':'check_order',String(e.message).slice(0,250)]);
        console.warn('Early-period total NO order deferred:',current.ticker,e.message);
        report(c,'Entry blocked: '+String(e.message).slice(0,90),signal,ask);
        if(!terminal)break;
      }
    }catch(e){
      console.warn('Early-period total NO deferred:',c.market.ticker,e.message);
      report(c,'Entry blocked: '+String(e.message).slice(0,100));
    }
  }
  await pool.query("DELETE FROM "+policy.table+" WHERE first_at<now()-interval '1 day'");
  if(noDiagnostics.size)await Promise.all([...noDiagnostics.values()].map(recordDecision));
  return filled;
}

async function scanSoccerTotalNos(games,events,signalSink=null,phase='all'){
  const allocation=1,start=540,reasonPattern='Soccer %total NO %';
  const noDiagnostics=new Map();
  const auditNoCandidate=(candidate,execution,quote=null)=>{
    if(!candidate?.market?.ticker||!candidate?.state||!execution)return;
    const status=/filled/i.test(execution)?'filled':/passed|recorded/i.test(execution)?'verified':'skipped';
    const stage=/cushion/i.test(execution)?'cushion':
      /external|ESPN|FOX|score.*mismatch/i.test(execution)?'independent_score':
      /liquid|seller|ask|depth/i.test(execution)?'liquidity':
      /wait|threshold|separation/i.test(execution)?'verification_wait':
      /cash|bankroll|profit|fee|exposure/i.test(execution)?'risk':
      /contract|market/i.test(execution)?'market_identity':'entry_check';
    noDiagnostics.set(candidate.market.ticker,{source:'soccer_total_no',market:quote?{...candidate.market,yes_ask_dollars:String(quote.price),yes_ask_size_fp:String(quote.size)}:candidate.market,
      signal:{strategy:'no',fraction:allocation},game:candidate.state,
      stage,outcome:status,detail:execution});
  };
  const report=(candidate,execution,signal=null,ask=null)=>{
    auditNoCandidate(candidate,execution,ask);
    if(!signalSink)return;
    const list=signalSink.get(candidate.state.id)||[];
    const item={strategy:'no',ticker:candidate.market.ticker,
      title:candidate.market.title||candidate.market.yes_sub_title||candidate.market.ticker,
      reason:signal?.reason||'Rule: soccer full-game NO uses contract-specific 8m or live stoppage windows with a late five-goal cap',
      execution,...(candidate.finalCheck?{final_verification_attempted:true,
        final_verification_passed:candidate.finalCheck.ok===true,
        final_verification_checked_at:new Date(candidate.finalCheck.at||candidate.finalCheck.attemptedAt).toISOString()}:{}),
        ...(ask?{ask:ask.price.toFixed(4),ask_size:ask.size.toFixed(2)}:{})};
    const i=list.findIndex(row=>row.ticker===item.ticker&&row.strategy==='no');
    if(i<0)list.push(item);else list[i]=item;
    signalSink.set(candidate.state.id,list);
  };
  let watching=games.filter(({state})=>state.sport==='Soccer'&&
    /^soccer_/.test(state.type)&&state.period===2&&!state.soccerExtraTime&&
    Number.isFinite(state.matchRemainingSeconds)&&
    (state.matchRemainingSeconds>0&&state.matchRemainingSeconds<=start||
     soccerStoppageNoWindow(state)));
  if(phase==='final')watching=watching.filter(g=>g.state.matchRemainingSeconds<=480||
    soccerStoppageNoWindow(g.state));
  if(!live()||!watching.length)return 0;
  let dueWindows=null;
  if(phase==='final'){
    await pool.query('CREATE TABLE IF NOT EXISTS soccer_total_no_windows ('+
      'market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,'+
      'period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,'+
      'first_at timestamptz NOT NULL)');
    dueWindows=await dueNoFinalWindows((...args)=>pool.query(...args),
      'soccer_total_no_windows',watching.map(({state})=>state.id));
    if(!dueWindows.size)return 0;
    const ids=new Set([...dueWindows.values()].map(window=>window.game_id));
    watching=watching.filter(({state})=>ids.has(state.id));
  }
  const latest=await liveBatch(watching.map(g=>g.milestone));
  for(const game of watching){
    const fresh=latest.get(game.milestone.id);
    if(fresh)game.state=gameState(game.milestone,fresh);
  }
  const pending=await pool.query(
    "SELECT 1 FROM trade_attempts WHERE strategy='no' AND reason LIKE $1 AND status IN ('reserved','check_order','retrying') LIMIT 1",
    [reasonPattern]);
  // Keep independent first-check scheduling active despite unresolved other orders.
  await pool.query('CREATE TABLE IF NOT EXISTS soccer_total_no_windows ('+
    'market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,'+
    'period integer NOT NULL,first_clock numeric NOT NULL,first_evidence jsonb NOT NULL,'+
    'first_at timestamptz NOT NULL)');
  const candidates=[];
  for(const {milestone,state} of watching){
    let found=0;
    for(const ticker of linkedEventTickers(milestone)){
      const event=events.get(ticker);
      if(event?.category!=='Sports')continue;
      for(const market of event.markets||[]){
        const spec=soccerNoMarketSpec(state,market,{beforeWindow:true,externalPending:true});
        if(!spec||market.event_ticker!==ticker||
          phase==='final'&&!dueWindows.has(market.ticker))continue;
        const c={milestone,state,event,market,spec};
        candidates.push(c);found++;
      }
    }
    if(!found&&signalSink)signalSink.set(state.id,[{
      strategy:'watch',title:'Soccer total NO',
      reason:'No matching open full-game soccer total contract was discovered',
      execution:'No soccer total-NO contract to verify in this scan'
    }]);
  }
  candidates.sort((a,b)=>a.spec.line-b.spec.line);
  // Final independent proof requests start only after executable depth,
  // available cash, reserved fees and net-profit checks pass.
  let filled=0;
  for(const c of candidates){
    try{
      const game=c.state,key=overContractKey(game,c.market);
      const window=phase==='final'?dueWindows.get(c.market.ticker):
        (await pool.query('SELECT * FROM soccer_total_no_windows WHERE market_ticker=$1',
          [c.market.ticker])).rows[0];
      const firstProof=window?.first_evidence;
      const timing=goalNoWindow(game,c.market,firstProof?.home+firstProof?.away);
      const entry=timing?.entrySeconds??300,first=timing?.firstSeconds??660;
      const elapsed=firstProof?.clockSource!=='Kalshi'&&Number.isFinite(firstProof?.elapsedMinute)&&
        Number.isFinite(firstProof?.checkedAt)?Math.max(0,(Date.now()-firstProof.checkedAt)/1000):NaN;
      const dueSeconds=Number.isFinite(elapsed)?
        Math.min(game.matchRemainingSeconds,
          Math.max(0,(90-firstProof.elapsedMinute)*60-elapsed)):game.matchRemainingSeconds;
      const due=eligibleNoFinal(window,game,{contractKey:key,
        firstSeconds:first,entrySeconds:entry,remainingSeconds:dueSeconds,
        allowZeroClock:soccerStoppageNoWindow(game)||Number.isFinite(elapsed)&&dueSeconds===0,
        minWaitSeconds:timing?.waitSeconds??30,stoppageOnly:timing?.stoppageOnly??false,
        validFirst:proof=>validFreshEspnSoccerNo(proof,game,Date.now(),{allowHistorical:true})});
      if(phase==='final'&&!due){
        report(c,'First independent score check saved; final entry clock or verification condition not met');
        continue;
      }
      // If this ticket became due after the earlier final lane, complete its
      // independent final check here instead of waiting for another scan.
      const invalidWindow=!validNoPreflight(window,{gameId:game.id,
        contractKey:key,period:game.period,maxFirstSeconds:first,
        allowZeroClock:soccerStoppageNoWindow(game)&&!timing?.stoppageOnly})||
        !validFreshEspnSoccerNo(window?.first_evidence,game,Date.now(),{allowHistorical:true});
      if(invalidWindow){
        // Check the Kalshi cushion before requesting independent evidence.
        // A correctly cushioned market is never labelled as missing cushion.
        // The external verified goals, not Kalshi's displayed score,
        // establish the preflight cushion after independently matching teams.
        // A missed nominal preflight can begin later in the entry window.
        // Independently fetch ESPN for every soccer total-NO first check.
        const proof=await verifyIndependentSoccerTotalNo(game,c.milestone,c.market);
        const marked=tagNoPreflight(proof);
        const sourceValid=Boolean(marked&&validFreshEspnSoccerNo(marked,game));
        const signal=sourceValid&&
          soccerTotalNo(game,c.market,{beforeWindow:true,external:marked});
        if(!signal){
          const total=Number(marked?.home)+Number(marked?.away);
          const line=Number(c.market.floor_strike);
          report(c,sourceValid&&total>line?
            'NO cannot win: '+total+' goals already scored, exceeding the over '+line+' line':
            sourceValid?'Independent score verified; NO goal cushion or entry clock requirement not met':
            proof===false?(game.verificationIssue||
              'Independent matched fixture or source score is contradictory'):
            proof==null?(game.verificationIssue||
              'No current live ESPN fixture, score and minute verified'):
            'Independent matchup/score could not be validated');continue;
        }
        await pool.query('INSERT INTO soccer_total_no_windows '+
          '(market_ticker,game_id,contract_key,period,first_clock,first_evidence,first_at) '+
          'VALUES($1,$2,$3,$4,$5,$6,clock_timestamp()) '+
          'ON CONFLICT(market_ticker) DO UPDATE SET game_id=EXCLUDED.game_id,'+
          'contract_key=EXCLUDED.contract_key,period=EXCLUDED.period,'+
          'first_clock=EXCLUDED.first_clock,first_evidence=EXCLUDED.first_evidence,'+
          'first_at=EXCLUDED.first_at',
          [c.market.ticker,game.id,key,game.period,Math.max(0,Math.round((90-marked.elapsedMinute)*60)),JSON.stringify(marked)]);
        report(c,'First '+marked.source+' score check recorded; awaiting 60 seconds of elapsed time',signal);
        continue;
      }
      if(!timing?.stoppageOnly&&dueSeconds>=entry){
        report(c,'First '+window.first_evidence.source+' check saved; awaiting strictly under '+Math.floor(entry/60)+':'+String(entry%60).padStart(2,'0'));continue;
      }
      if(timing?.stoppageOnly&&dueSeconds!==0){
        report(c,'First '+window.first_evidence.source+' check saved; awaiting live stoppage time');continue;
      }
      const spacing=lateNoPreflightProgress(window,Date.now(),timing?.waitSeconds??30);
      if(!spacing.ready){
        report(c,spacing.waitSeconds===null?'Entry blocked: invalid first-verification timestamp':
          'Awaiting '+Math.ceil(spacing.waitSeconds)+' seconds of elapsed time before final independent check');
        continue;
      }
      const raw=await liveMilestone(c.milestone.id);
      if(!raw){report(c,'Entry blocked: fresh Kalshi soccer score unavailable');continue;}
      raw._observed_at=new Date().toISOString();
      const fresh=gameState(c.milestone,raw);
      if(!lateNoPreflightProgress(window,Date.now(),timing?.waitSeconds??30).ready){
        report(c,'Entry blocked: external-check elapsed-time separation not yet met');continue;
      }
      const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
      if((current?.close_time&&Date.parse(current.close_time)<=Date.now())||!sameSportsContract(current,c.market)||
        !soccerNoMarketSpec(fresh,current,{beforeWindow:true,externalPending:true})){
        report(c,'Entry blocked: soccer total contract or final match clock changed');continue;
      }
      if(pending.rowCount){report(c,'Unresolved soccer NO order; new entry deferred');continue;}
      if(await noAskTimeout.isRetired({market:current,game:fresh},'no')&&
        !await noAskTimeout.claimRecovery({market:current,game:fresh},'no')){
        report(c,NO_ASK_RETIRED);continue;
      }
      // A stored valid first ESPN proof is not invalidated by a previously
      // empty orderbook. Check current executable NO depth immediately.
      const {orderbook_fp}=await kalshi('/markets/'+encodeURIComponent(current.ticker)+'/orderbook');
      const ask=bestNoAsk(orderbook_fp);
      if(!ask||ask.size<minimumCount(current)||
        noDepthAtAsk(orderbook_fp,ask.price,ask.size)<minimumCount(current)){
        const gap=await noAskTimeout.observeMissing(c,'no');
        scheduleNoLiquidityRecheck(current,fresh);
        report(c,gap?.retired?
          'Verified ESPN preflight retained; no executable NO seller in current orderbook':
          waitingOnAsk(gap));continue;
      }
      await noAskTimeout.available([c],'no');
      const prior=await pool.query(
        "SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND status IN ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1",
        [current.ticker]);
      if(prior.rowCount){report(c,'Entry blocked: existing order',null,ask);continue;}
      const position=(await allOpenPositions()).market_positions?.find(p=>p.ticker===current.ticker);
      if(Number(position?.position_fp??position?.position??0)!==0){
        report(c,'Entry blocked: existing held position',null,ask);continue;
      }
      const account=await accountBalance({fresh:true});
      const bankroll=Number(account.balance)+Number(account.portfolio_value);
      const local=shardCash(account,marketShard(c.event,current));
      if(!Number.isFinite(bankroll)||bankroll<=0||local===null||local<=0){
        report(c,'Entry blocked: bankroll or exchange cash unavailable',null,ask);continue;
      }
      const {rows:managed}=await pool.query(
        "SELECT market_ticker,fill_count,limit_price,updated_at FROM trade_attempts WHERE strategy='no' AND reason LIKE $1 AND status='filled'",
        [reasonPattern]);
      const tickers=new Set(managed.map(row=>row.market_ticker));
      const positions=await allOpenPositions({strict:true});
      const negative=(positions.market_positions||[]).filter(p=>
        tickers.has(p.ticker)&&Number(p.position_fp??p.position)<0);
      if(negative.some(p=>![p.market_exposure_dollars,p.fees_paid_dollars]
        .every(v=>v!=null&&Number.isFinite(Number(v))))){
        report(c,'Entry blocked: existing soccer NO exposure unknown',null,ask);continue;
      }
      const held=negative.reduce((sum,p)=>sum+
        Math.ceil(100*Number(p.market_exposure_dollars))+
        Math.ceil(100*Number(p.fees_paid_dollars)),0);
      const visible=new Set(negative.map(p=>p.ticker));
      const awaiting=managed.filter(row=>!visible.has(row.market_ticker)&&
        Date.now()-new Date(row.updated_at).getTime()<5*60000);
      if(awaiting.some(row=>!Number.isFinite(Number(row.fill_count))||
        !Number.isFinite(Number(row.limit_price)))){
        report(c,'Entry blocked: unreported soccer NO exposure unknown',null,ask);continue;
      }
      const unreported=awaiting.reduce((sum,row)=>sum+
        estimatedCostCents(Number(row.fill_count),Number(row.limit_price)),0);
      const budget=Math.max(0,Math.floor(bankroll*allocation)-held-unreported);
      const fees=feeReserve(c.event,current);
      const count=orderSize(Math.min(singleSpendableCash(account.balance),local),
        ask.price,ask.size,allocation,1,bankroll,budget,fees);
      let quantity=current.fractional_trading_enabled===false?Math.floor(count):count;
      if(quantity<minimumCount(current)||!profitableCount(quantity,ask.price,fees,
        'no',bankroll,fresh.type,fresh.matchRemainingSeconds,{game:fresh,market:current})){
        report(c,'Entry blocked: shared 100% soccer total-NO cap, fees or net profit',null,ask);continue;
      }
      // With executable liquidity and positive net profit confirmed,
      // perform the separate required final live ESPN verification.
      await auditTable();
      const finalCheck=await noFinalCheckpoint({market:current,game:fresh,
        first:window,forceFresh:true,
        verify:()=>verifyIndependentSoccerTotalNo(fresh,c.milestone,current),
        approve:pairedFreshEspnSoccerNo,
        validate:proof=>Boolean(validFreshEspnSoccerNo(proof,fresh)&&
          soccerTotalNo(fresh,current,{external:proof}))});
      c.finalCheck={...finalCheck,attemptedAt:Date.now()};
      if(!finalCheck.ok){report(c,'Final independent verification attempted: '+finalCheck.reason+
        (fresh.verificationIssue?'; '+fresh.verificationIssue:''));continue;}
      report(c,'Final independent score verified; checking last dispatch freshness');
      const proof=finalCheck.newCheck&&Date.now()-finalCheck.at<8000?
        finalCheck.proof:await verifyIndependentSoccerTotalNo(fresh,c.milestone,current);
      const externalCheckedAt=Date.now();
      const signal=proof&&validFreshEspnSoccerNo(proof,fresh)&&
        pairedFreshEspnSoccerNo(window.first_evidence,proof,fresh)&&
        soccerTotalNo(fresh,current,{external:proof});
      if(!signal||externalCheckedAt-fresh.observedAt>10000){
        report(c,proof===false?(fresh.verificationIssue||
          'Entry blocked: final independent source/fixture evidence is contradictory'):
          (fresh.verificationIssue||
            'Entry blocked: live ESPN fixture, score and minute not verified'),null,ask);
        continue;
      }
      const verificationId=randomUUID();
      await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) VALUES($1,$2,true,$3)',
        [verificationId,current.ticker,JSON.stringify({
          mode:'independent_soccer_full_game_total_no',game:fresh,milestone:c.milestone,
          firstAt:window.first_at,firstClock:window.first_clock,firstExternal:window.first_evidence,
          finalAt:new Date(externalCheckedAt),finalExternal:proof,period:signal.period,ask:ask.price
        })]);
      fresh.verificationId=verificationId;
      rememberIndependentEntry(fresh,current,verificationId,externalCheckedAt,undefined,proof,'no');
      const resized=orderSize(Math.min(singleSpendableCash(account.balance),local),ask.price,ask.size,
        allocation,1,bankroll,budget,fees,{strategy:'no',game:fresh,market:current});
      quantity=Math.min(quantity,current.fractional_trading_enabled===false?Math.floor(resized):resized);
      if(quantity<minimumCount(current)||!profitableCount(quantity,ask.price,fees,'no',bankroll,
        fresh.type,fresh.remainingSeconds,{game:fresh,market:current}))continue;
      const id=await reserve({strategy:'no',fraction:allocation,reason:signal.reason},
        fresh,c.event,current,quantity,ask.price,account.balance);
      if(!id){report(c,'Entry blocked: duplicate or pending order',signal,ask);continue;}
      try{
        const result=await withEntryProfitFloor({
          ticker:current.ticker,reservationId:id,count:quantity,price:ask.price,fees,
          strategy:'no',fraction:allocation,bankroll,game:fresh,market:current
        },()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,
          entryVerifications:[{game:fresh,market:current}],
          beforeDispatch:()=>{
            if(!validFreshEspnSoccerNo(proof,fresh)||
              !soccerTotalNo(fresh,current,{external:proof})||
              Date.now()-fresh.observedAt>10000||Date.now()-externalCheckedAt>10000)
              throw Object.assign(Error('Soccer total NO external proof expired'),
                {code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'});
          },
          body:{ticker:current.ticker,client_order_id:id,side:'ask',count:quantity.toFixed(2),
            price:(1-ask.price).toFixed(4),time_in_force:'fill_or_kill',
            self_trade_prevention_type:'taker_at_cross',post_only:false,reduce_only:false}
        }));
        const amount=Number(result?.fill_count_fp??result?.fill_count??result?.order?.fill_count_fp??0);
        await pool.query('UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1',
          [id,amount>0?'filled':'unfilled',result?.order_id||result?.order?.order_id||null,amount]);
        if(amount>0){filled++;await invalidateBalance()}
        report(c,amount>0?'Soccer total NO order filled':'Soccer total NO returned unfilled',signal,ask);
      }catch(e){
        const terminal=localNoPurchaseFailure(e)||
          /^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
        await pool.query('UPDATE trade_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1',
          [id,terminal?'unfilled':'check_order',String(e.message).slice(0,250)]);
        console.warn('Soccer total NO order deferred:',current.ticker,e.message);
        report(c,'Entry blocked: '+String(e.message).slice(0,90),signal,ask);
        if(!terminal)break;
      }
    }catch(e){
      console.warn('Soccer total NO deferred:',c.market.ticker,e.message);
      report(c,'Entry blocked: '+String(e.message).slice(0,100));
    }
  }
  await pool.query("DELETE FROM soccer_total_no_windows WHERE first_at<now()-interval '1 day'");
  if(noDiagnostics.size)await Promise.all([...noDiagnostics.values()].map(recordDecision));
  return filled;
}

// Non-variable countable player props have a separate uncushioned path:
// record the first external proof as soon as the qualifying contract is seen,
// then wait 3:30 before a fresh second independent proof right before entry.
// The existing immediate verified-cushion and variable-player paths are intact.
async function scanNoncushionedPlayerOvers(games,events,signalSink=null){
 if(!live())return 0;
 await pool.query(`CREATE TABLE IF NOT EXISTS noncushioned_prop_preflights(
   market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,
   first_seen timestamptz NOT NULL DEFAULT now(),first_proof jsonb,
   updated_at timestamptz NOT NULL DEFAULT now())`);
 const candidates=[];
 for(const {milestone,state} of games){
  if(!state?.verifiedLive||!playerPropEarlyWindow(state))continue;
  for(const ticker of linkedEventTickers(milestone)){
   const event=events.get(ticker);if(event?.category!=='Sports')continue;
   for(const market of event.markets||[]){
    if(market.event_ticker!==ticker)continue;
    const spec=uncushionedPlayerSpec(state,market);
    if(!spec||overCushion(state,market)!==null)continue;
    candidates.push({milestone,state,event,market,spec});
   }
  }
 }
 if(!candidates.length)return 0;
 const windows=new Map();
 for(let start=0;start<candidates.length;start+=150){
  const batch=candidates.slice(start,start+150).map(c=>({
   market_ticker:c.market.ticker,game_id:c.state.id,contract_key:c.spec.key}));
  const {rows}=await pool.query(`INSERT INTO noncushioned_prop_preflights(market_ticker,game_id,contract_key)
   SELECT market_ticker,game_id,contract_key
   FROM jsonb_to_recordset($1::jsonb) x(market_ticker text,game_id text,contract_key text)
   ON CONFLICT(market_ticker) DO UPDATE SET
    first_seen=CASE WHEN noncushioned_prop_preflights.game_id=EXCLUDED.game_id
      AND noncushioned_prop_preflights.contract_key=EXCLUDED.contract_key
      THEN noncushioned_prop_preflights.first_seen ELSE now() END,
    first_proof=CASE WHEN noncushioned_prop_preflights.game_id=EXCLUDED.game_id
      AND noncushioned_prop_preflights.contract_key=EXCLUDED.contract_key
      THEN noncushioned_prop_preflights.first_proof ELSE NULL END,
    game_id=EXCLUDED.game_id,contract_key=EXCLUDED.contract_key,updated_at=now()
   RETURNING market_ticker,first_seen,first_proof`,[JSON.stringify(batch)]);
  rows.forEach(row=>windows.set(row.market_ticker,row));
 }
 const eligible=candidates.filter(c=>windows.has(c.market.ticker));
 let filled=0;
 // All matured markets are compared using actual executable asks, liquidity,
 // the fee reserve and the universal 100% bankroll ceiling. Neither discovery
 // order nor apparent ROI is allowed to choose the next five-slot entry.
 const firstChecks=eligible.filter(c=>!windows.get(c.market.ticker).first_proof);
 const ready=eligible.filter(c=>{
  const first=windows.get(c.market.ticker).first_proof;
  return first&&Number.isFinite(Number(first.requestedAt))&&
    Date.now()-Number(first.requestedAt)>=FIRST_NONCUSHIONED_CHECK_MS;
 });
 let ranked=[];
 if(ready.length){
  const account=await accountBalance({fresh:true});
  const bankroll=Number(account.balance)+Number(account.portfolio_value);
  if(Number.isFinite(bankroll)&&bankroll>0){
   const previews=await mapBatches(ready,5,async c=>{
    try{
     const latest=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
     if(!sameSportsContract(latest,c.market))return null;
     const refreshed=await recoverSummaryAsk(latest,{fresh:true});
     const quote=refreshed&&hasAsk(refreshed)?await executableQuote(refreshed):null;
     if(!quote||!hasAsk(quote))return null;
     const local=shardCash(account,marketShard(c.event,quote));
     if(local===null||local<=0)return null;
     const price=Number(quote.yes_ask_dollars),fees=feeReserve(c.event,quote);
     const count=contractCount(Math.min(singleSpendableCash(account.balance),local),
       quote,.15,bankroll,Infinity,fees,{strategy:'over',game:c.state});
     if(!Number.isFinite(count)||count<=0)return null;
     return {c,ticker:c.market.ticker,netProfitCents:netSettlementProfitCents(count,price,fees),
       costCents:estimatedCostCents(count,price,fees)};
    }catch(error){console.warn('Player prop net ranking deferred:',c.market.ticker,error.message);return null}
   });
   ranked=rankNoncushionedReplacements(previews);
  }
 }
 const process=async c=>{
  const window=windows.get(c.market.ticker);
  const show=(reason)=>{if(!signalSink)return;const list=signalSink.get(c.state.id)||[];
   list.push({strategy:'watch',ticker:c.market.ticker,title:c.market.title||c.market.ticker,
    player_prop:true,reason:NONCUSHIONED_PLAYER_TAG,execution:reason});
   signalSink.set(c.state.id,list);
  };
  try{
   const first=window.first_proof;
   if(!first){
    const reading=await verifyNoncushionedPlayerStat(c.state,c.milestone,c.market);
    if(!reading||!noncushionedPlayerState(c.state,c.market,reading)){
     show('First independent player statistic unavailable or not above line');return;
    }
    await pool.query(`UPDATE noncushioned_prop_preflights SET first_proof=$2::jsonb,
      updated_at=now() WHERE market_ticker=$1 AND game_id=$3 AND contract_key=$4`,
      [c.market.ticker,JSON.stringify(reading),c.state.id,c.spec.key]);
    show('First external player-stat check passed; final check due immediately before a qualifying order');
    return;
   }
   if(first.contractKey!==c.spec.key||first.gameId!==c.state.id)return;
   const raw=await liveMilestone(c.milestone.id);
   if(!raw)return;
   raw._observed_at=new Date().toISOString();
   const kalshiState=gameState(c.milestone,raw);
   const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
   if(!current||!sameSportsContract(current,c.market))return;
   const spec=uncushionedPlayerSpec(kalshiState,current);
   if(!spec||spec.key!==c.spec.key)return;
   const quote=await recoverSummaryAsk(current,{fresh:true});
   const seller=quote&&hasAsk(quote)?await executableQuote(quote):null;
   if(!seller||!hasAsk(seller)){show('Awaiting executable YES seller');return}
   const {rows:pending}=await pool.query(`SELECT 1 FROM trade_attempts
     WHERE market_ticker=$1 AND status IN ('filled','reserved','check_order','retrying','combo_pending') LIMIT 1`,
     [seller.ticker]);
   if(pending.length)return;
   const account=await accountBalance({fresh:true});
   const bankroll=Number(account.balance)+Number(account.portfolio_value);
   const local=shardCash(account,marketShard(c.event,seller));
   if(!Number.isFinite(bankroll)||bankroll<=0||local===null||local<=0)return;
   const price=Number(seller.yes_ask_dollars),fees=feeReserve(c.event,seller);
   const authoritative=await externallyScoredGame(kalshiState,c.milestone,{fresh:true});
   if(!authoritative||!verifiedSourceReady(authoritative))return;
   const second=await verifyNoncushionedPlayerStat(authoritative,c.milestone,seller);
   const checkedAt=Date.now();
   if(!noncushionedTwoProofs(first,second,authoritative,seller,checkedAt,Date.parse(window.first_seen))||
      checkedAt-authoritative.observedAt>10000){
    show('Final independent player-stat check or same-fixture check failed');return;
   }
   const checked=noncushionedPlayerState(authoritative,seller,second);
   if(!checked)return;
   await auditTable();
   const verificationId=randomUUID();
   await pool.query(`INSERT INTO verification_records(id,market_ticker,passed,evidence)
     VALUES($1,$2,true,$3::jsonb)`,[verificationId,seller.ticker,JSON.stringify({
      mode:'noncushioned_player_external_two_checks',first,second,
      firstSeen:window.first_seen,game:checked,milestone:c.milestone,market:seller})]);
   checked.verificationId=verificationId;
   rememberIndependentEntry(checked,seller,verificationId,second.requestedAt,second.playerValue);
   checked.overVerification={route:'noncushioned_player_two_proof',
    verificationId,contractKey:spec.key,playerId:spec.player.id,metric:spec.player.metric,
    externalValue:second.playerValue,firstSource:first.source,secondSource:second.source,
    firstEventId:first.eventId,secondEventId:second.eventId,
    firstAt:first.requestedAt,secondAt:second.requestedAt};
   if(!timedOverEntryValid(checked,seller))return;
   const signal={strategy:'over',fraction:.15,
    reason:NONCUSHIONED_PLAYER_TAG+'; '+spec.player.name+' '+spec.player.metric+
    ' externally '+second.playerValue+' above '+spec.player.line+
    ', first external check at eligibility and second at least 3:30 later immediately before entry'};
   if(await submit(signal,checked,c.event,seller,Math.min(Number(account.balance),local),
     bankroll,Infinity,bankroll,Number(account.balance))){filled++;show('Filled')}
  }catch(error){console.warn('Non-cushioned player prop deferred:',c.market.ticker,error.message);
   show('Independent player-prop verification unavailable')}
 };
 await mapBatches(firstChecks,4,process);
 // Replacements are offered highest expected NET PROFIT first. After one fills,
 // a new account/settlement slot check occurs under the serialized order lock.
 for(const candidate of ranked)await process(candidate.c);
 return filled;
}

async function scanVariablePlayerOvers(games,events,signalSink=null,{maxMarkets=Infinity}={}){
  const fraction=.15,reasonPrefix='Variable player over: ';
  const report=(c,execution,proof=null)=>{
    if(!signalSink)return;
    const list=signalSink.get(c.state.id)||[];
    const item={strategy:'watch',ticker:c.market.ticker,
      title:c.market.title||c.market.yes_sub_title||c.market.ticker,
      player_prop:true,reason:proof?
        c.spec.player.name+' '+c.spec.metric+' independently confirmed by '+proof.source:
        'Variable-value player prop: first external check at observed crossing; second after 3:30 and a subsequent play',
      execution};
    const at=list.findIndex(s=>s.ticker===item.ticker);
    if(at<0)list.push(item);else list[at]=item;
    signalSink.set(c.state.id,list);
  };
  if(!live())return 0;
  const candidates=[];
  for(const {milestone,state} of games){
    if(!state?.verifiedLive||!playerPropEarlyWindow(state))continue;
    for(const ticker of linkedEventTickers(milestone)){
      const event=events.get(ticker);
      if(event?.category!=='Sports')continue;
      for(const market of event.markets||[]){
        if(market.event_ticker!==ticker)continue;
        const spec=variablePlayerOverSpec(state,market);
        if(!spec)continue;
        const c={milestone,state,event,market,spec};
        candidates.push(c);report(c,'First independent player-stat check pending');
      }
    }
  }
  if(!candidates.length)return 0;
  // The urgent 10-second worker handles a bounded, rotating subset; the
  // discovery worker retains its original unlimited market coverage.
  const offset=Number.isFinite(maxMarkets)&&maxMarkets<candidates.length?
    Math.floor(Date.now()/10000)*maxMarkets%candidates.length:0;
  const selected=Number.isFinite(maxMarkets)?
    [...candidates.slice(offset),...candidates.slice(0,offset)].slice(0,maxMarkets):candidates;
  await pool.query('CREATE TABLE IF NOT EXISTS variable_player_over_windows ('+
    'market_ticker text PRIMARY KEY,game_id text NOT NULL,contract_key text NOT NULL,'+
    'player_id text NOT NULL,metric text NOT NULL,first_requested_at bigint NOT NULL,'+
    'first_proof jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now())');
  let filled=0;
  for(const c of selected){
    try{
      if(await noAskTimeout.isRetired(c,'yes')&&
        !await noAskTimeout.claimRecovery(c,'yes')){
        report(c,NO_ASK_RETIRED);continue;
      }
      const key=c.spec.contractKey;
      const {rows:[window]}=await pool.query(
        'SELECT * FROM variable_player_over_windows WHERE market_ticker=$1',[c.market.ticker]);
      const firstAt=Number(window?.first_requested_at);
      const valid=Boolean(window&&window.game_id===c.state.id&&
        window.contract_key===key&&window.player_id===c.spec.player.id&&
        window.metric===c.spec.metric&&window.first_proof&&
        Number.isFinite(firstAt)&&firstAt>0&&firstAt<=Date.now()&&
        Date.now()-firstAt<6*3600000);
      if(!valid){
        // Check executable ask depth immediately, before starting a fresh
        // independent player proof. No 10- or 20-second liquidity dwell.
        const liveMarket=await recoverSummaryAsk(c.market,{fresh:true});
        const liveAsk=liveMarket&&hasAsk(liveMarket)?await executableQuote(liveMarket):null;
        if(!liveAsk||!hasAsk(liveAsk)){
          const gap=await noAskTimeout.observeMissing(c,'yes');
          report(c,waitingOnAsk(gap));continue;
        }
        await noAskTimeout.available([c],'yes');
        // Share each live provider scoreboard for at most two seconds within
        // candidate discovery; final trading proof remains an uncached read.
        const proof=await verifyIndependentVariableOver(c.state,c.milestone,c.market,
          typeof sharedCandidateScoreboardFetch==='function'?{fetcher:sharedCandidateScoreboardFetch}:{});
        if(!proof){report(c,'First ESPN verification and retry (or conditional FOX fallback) unavailable or contradictory');continue;}
        await pool.query('INSERT INTO variable_player_over_windows '+
          '(market_ticker,game_id,contract_key,player_id,metric,first_requested_at,first_proof) '+
          'VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(market_ticker) DO UPDATE SET '+
          'game_id=EXCLUDED.game_id,contract_key=EXCLUDED.contract_key,'+
          'player_id=EXCLUDED.player_id,metric=EXCLUDED.metric,'+
          'first_requested_at=EXCLUDED.first_requested_at,'+
          'first_proof=EXCLUDED.first_proof,updated_at=now()',
          [c.market.ticker,c.state.id,key,c.spec.player.id,c.spec.metric,proof.requestedAt,
            JSON.stringify(proof)]);
        report(c,'First '+proof.source+' check passed; awaiting 3:30 and a subsequent play',proof);
        continue;
      }
      const since=Date.now()-firstAt;
      if(since<VARIABLE_CONFIRM_DELAY_MS){
        report(c,'Second independent verification due in '+
          Math.ceil((VARIABLE_CONFIRM_DELAY_MS-since)/1000)+' seconds');
        continue;
      }
      const first=window.first_proof;
      const raw=await liveMilestone(c.milestone.id);
      if(!raw){report(c,'Entry blocked: current Kalshi player statistic unavailable');continue;}
      raw._observed_at=new Date().toISOString();
      const fresh=gameState(c.milestone,raw);
      const current=(await kalshi('/markets/'+encodeURIComponent(c.market.ticker))).market;
      const spec=variablePlayerOverSpec(fresh,current);
      if(!spec||!sameSportsContract(current,c.market)||spec.contractKey!==key){
        report(c,'Entry blocked: exact player/market or current live statistic changed');continue;
      }
      const quoted=await recoverSummaryAsk(current,{fresh:true});
      const seller=quoted&&hasAsk(quoted)?await executableQuote(quoted):null;
      if(!seller||!hasAsk(seller)){
        const gap=await noAskTimeout.observeMissing(c,'yes');
        report(c,waitingOnAsk(gap));continue;
      }
      await noAskTimeout.available([c],'yes');
      if(await noAskTimeout.isRetired(c,'yes')){
        report(c,NO_ASK_RETIRED);continue;
      }
      if(Number(seller.yes_ask_dollars)>Number(process.env.MAX_YES_PRICE||1)){
        report(c,'Entry blocked: YES ask exceeds configured maximum');continue;
      }
      const prior=await pool.query(
        "SELECT 1 FROM trade_attempts WHERE market_ticker=$1 AND status IN ('filled','reserved','retrying','check_order','combo_pending') LIMIT 1",
        [seller.ticker]);
      if(prior.rowCount){report(c,'Entry blocked: existing or pending order');continue;}
      const positions=await allOpenPositions({strict:true});
      if((positions.market_positions||[]).some(p=>p.ticker===seller.ticker&&
        Number(p.position_fp??p.position)!==0)){
        report(c,'Entry blocked: already held player position');continue;
      }
      const account=await accountBalance({fresh:true});
      const bankroll=Number(account.balance)+Number(account.portfolio_value);
      const local=shardCash(account,marketShard(c.event,seller));
      if(!Number.isFinite(bankroll)||bankroll<=0||local===null||local<=0){
        report(c,'Entry blocked: bankroll or exchange shard unavailable');continue;
      }
      const price=Number(seller.yes_ask_dollars),fees=feeReserve(c.event,seller);
      const count=profitableCount(contractCount(
        Math.min(singleSpendableCash(account.balance),local),seller,fraction,bankroll,
        Math.floor(bankroll),fees),price,fees,'over',bankroll,
        fresh.type,fresh.remainingSeconds,{game:fresh,market:seller});
      if(!count){report(c,'Entry blocked: YES seller, fees, profit or 100% bankroll ceiling');continue;}
      const proof=await verifyIndependentVariableOver(fresh,c.milestone,seller);
      const verifiedAt=Date.now();
      if(!proof||!variableProofValid(first,proof,fresh,seller,verifiedAt)||
        verifiedAt-fresh.observedAt>15000){
        report(c,'Entry blocked: second independent check, 3:30 interval or later play failed');
        continue;
      }
      // A qualified external proof does not make an old orderbook executable.
      // Recheck the live ask now, before reserving or dispatching an order.
      const finalAsk=await executableQuote(seller);
      if(!finalAsk||!hasAsk(finalAsk)||Number(finalAsk.yes_ask_size_fp)<count){
        report(c,'Entry blocked: immediate final live ask unavailable');continue;
      }
      await auditTable();
      const verificationId=randomUUID();
      await pool.query('INSERT INTO verification_records(id,market_ticker,passed,evidence) '+
        'VALUES($1,$2,true,$3)',[verificationId,seller.ticker,JSON.stringify({
          mode:'independent_variable_player_over_two_checks',
          first,second:proof,game:fresh,milestone:c.milestone,market:seller,
          minimumDelayMs:VARIABLE_CONFIRM_DELAY_MS
        })]);
      fresh.verificationId=verificationId;
      rememberIndependentEntry(fresh,seller,verificationId,proof.requestedAt,proof.playerValue);
      const signal={strategy:'over',fraction,reason:reasonPrefix+spec.reason};
      const id=await reserve(signal,fresh,c.event,seller,count,price,account.balance);
      if(!id){report(c,'Entry blocked: duplicate or pending order');continue;}
      try{
        const result=await withEntryProfitFloor({
          ticker:seller.ticker,reservationId:id,count,price,fees,strategy:'over',
          fraction,bankroll,game:fresh,market:seller
        },()=>kalshi('/portfolio/events/orders',{method:'POST',auth:true,
          entryVerifications:[{game:fresh,market:seller}],
          beforeDispatch:()=>{
            if(!variableProofValid(first,proof,fresh,seller,Date.now())||
              !independentEntryValid(fresh,seller,Date.now())||
              Date.now()-fresh.observedAt>10000)
              throw Object.assign(Error('Variable player external proof expired'),
                {code:'LOCAL_EXTERNAL_VERIFICATION_REQUIRED'});
          },
          body:{ticker:seller.ticker,client_order_id:id,side:'bid',
            count:count.toFixed(2),price:price.toFixed(4),
            time_in_force:'fill_or_kill',
            self_trade_prevention_type:'taker_at_cross',post_only:false}
        }));
        const amount=Number(result?.fill_count_fp??result?.fill_count??result?.order?.fill_count_fp??0);
        await pool.query('UPDATE trade_attempts SET status=$2,order_id=$3,fill_count=$4,updated_at=now() WHERE id=$1',
          [id,amount>0?'filled':'unfilled',result?.order_id||result?.order?.order_id||null,amount]);
        if(amount>0){filled++;await invalidateBalance();}
        report(c,amount>0?'Verified variable player YES order filled':'Variable player YES order unfilled',proof);
      }catch(e){
        const terminal=e.code==='LOCAL_EXTERNAL_VERIFICATION_REQUIRED'||
          /^Kalshi (400|401|403|404|409|422) /.test(String(e.message));
        await pool.query('UPDATE trade_attempts SET status=$2,error=$3,updated_at=now() WHERE id=$1',
          [id,terminal?'unfilled':'check_order',String(e.message).slice(0,250)]);
        report(c,'Entry blocked: '+String(e.message).slice(0,90));
        if(!terminal)break;
      }
    }catch(e){
      console.warn('Variable player over deferred:',c.market.ticker,e.message);
      report(c,'Entry blocked: '+String(e.message).slice(0,100));
    }
  }
  return filled;
}

// Independent near-tier scoreboard observations are diagnostic, not trade
// evidence. Keep each provider's score and clock in a separate table so a
// stale Kalshi live state cannot overwrite a freshly checked external view.
let externalSportsReady;
function ensureExternalSportsObservations(){
  return externalSportsReady??=pool.query('CREATE TABLE IF NOT EXISTS sports_external_observations ('+
    'game_id text PRIMARY KEY,sport_family text NOT NULL,checked_at timestamptz NOT NULL,'+
    'status text NOT NULL,source text,event_id text,home integer,away integer,'+
    'period integer,clock_seconds numeric,elapsed_minute numeric,time_left text,reason text)')
    .catch(error=>{externalSportsReady=null;throw error});
}
async function publishNearExternalObservations(observations){
  if(!observations?.length)return 0;
  await ensureExternalSportsObservations();
  await pool.query(`INSERT INTO sports_external_observations AS old
    (game_id,sport_family,checked_at,status,source,event_id,home,away,period,
     clock_seconds,elapsed_minute,time_left,reason)
    SELECT game_id,sport_family,checked_at,status,source,event_id,home,away,period,
      clock_seconds,elapsed_minute,time_left,reason
    FROM jsonb_to_recordset($1::jsonb) AS r(
      game_id text,sport_family text,checked_at timestamptz,status text,
      source text,event_id text,home integer,away integer,period integer,
      clock_seconds numeric,elapsed_minute numeric,time_left text,reason text)
    ON CONFLICT (game_id) DO UPDATE SET
      sport_family=EXCLUDED.sport_family,checked_at=EXCLUDED.checked_at,
      status=EXCLUDED.status,source=EXCLUDED.source,event_id=EXCLUDED.event_id,
      home=EXCLUDED.home,away=EXCLUDED.away,period=EXCLUDED.period,
      clock_seconds=EXCLUDED.clock_seconds,elapsed_minute=EXCLUDED.elapsed_minute,
      time_left=EXCLUDED.time_left,reason=EXCLUDED.reason
    WHERE old.checked_at<=EXCLUDED.checked_at`,[JSON.stringify(observations)]);
  return observations.length;
}
// Independent scanner workers share only a small promotion queue in Postgres.
// Its clock and exchange metadata select games; neither supplies trade proof.
let scanTierReady;
function ensureScanTiers(){return scanTierReady??=pool.query(`CREATE TABLE IF NOT EXISTS sports_scan_tiers (
  game_id text PRIMARY KEY,milestone jsonb NOT NULL,tier integer NOT NULL
    CHECK (tier IN (10,30,120)),
  seen_at timestamptz NOT NULL DEFAULT now(),
  fast_checked_at timestamptz)`)
  .catch(e=>{scanTierReady=null;throw e})}
async function promoteScanGames(games){
  const relevant=games.filter(g=>supportedScannerSport(g.milestone)&&
    supportedScannerSport(g.state)&&!internationalBasketball(g.state));
  if(!relevant.length)return 0;
  await ensureScanTiers();
  const ids=relevant.map(g=>g.milestone.id);
  const {rows:heldRows}=await pool.query(`SELECT DISTINCT game_id FROM trade_attempts
    WHERE game_id=ANY($1::text[]) AND status='filled'`,[ids]);
  const heldIds=new Set(heldRows.map(r=>r.game_id));
  const rows=relevant.map(({milestone,state})=>({game_id:milestone.id,milestone,
    tier:scanTier({...state,start_date:milestone.start_date},{
      held:heldIds.has(milestone.id)})})).filter(r=>r.tier!==null);
  const terminal=relevant.filter(g=>scanTier({...g.state,start_date:g.milestone.start_date})===null)
    .filter(g=>/^(?:final|finished|completed|complete|closed|ended|cancelled|canceled)$/i.test(String(g.state.status||'')))
    .map(g=>g.milestone.id);
  if(terminal.length)await pool.query('DELETE FROM sports_scan_tiers WHERE game_id=ANY($1::text[])',[terminal]);
  if(!rows.length)return 0;
  // LEAST ensures discovery can never demote a game that the 30-second
  // worker already promoted. Old and finished games age out of this queue.
  await pool.query(`INSERT INTO sports_scan_tiers(game_id,milestone,tier,seen_at)
    SELECT game_id,milestone,tier,clock_timestamp()
    FROM jsonb_to_recordset($1::jsonb) AS r(game_id text,milestone jsonb,tier integer)
    ON CONFLICT(game_id) DO UPDATE SET
      milestone=EXCLUDED.milestone,tier=LEAST(sports_scan_tiers.tier,EXCLUDED.tier),
      seen_at=clock_timestamp()`,[JSON.stringify(rows)]);
  return rows.length;
}
async function scanNearPriorityGames(options={}){
  const {onlyIds=null,handoff=true}=options;
  await ensureScanTiers();
  // 30-second scans run independently of urgent entry and slow discovery.
  // First promote every Kalshi-ready fixture: ESPN must never delay this.
  const {rows}=await pool.query(`SELECT milestone FROM sports_scan_tiers
    WHERE tier<=30 AND seen_at>now()-interval '5 minutes'
      AND ($1::text[] IS NULL OR game_id=ANY($1::text[]))
    ORDER BY tier ASC,seen_at DESC LIMIT 90`,[onlyIds]);
  const ms=rows.map(row=>row.milestone).filter(supportedScannerSport);
  if(!ms.length)return 0;
  const latest=await withApiPriority('live',()=>liveBatch(ms));
  const games=ms.map(milestone=>({milestone,state:gameState(milestone,latest.get(milestone.id))}));
  const promoted=await promoteScanGames(games);
  // Newly eligible games enter the urgent worker in this invocation, rather
  // than waiting for its next scheduled ten-second callback.
  if(handoff&&live())await scanFastPriorityGames(scanMinuteEnd());
  // All enabled sports receive independent fixture, live score AND live clock
  // checks. This is observational: the 10-second worker independently
  // reloads Kalshi plus fresh contract-specific first/final proof before buy.
  const observations=await nearScanExternalObservations(games,{
    verify:async({milestone,state})=>{
      const feeds=externalSportFeeds(state,milestone);
      if(!feeds)return null;
      return fetchIndependentMatchScore(state,milestone,{
        espnFeed:feeds[0],foxFeed:feeds[1],
        requireKalshiLive:false,fetcher:sharedCandidateScoreboardFetch
      });
    }
  });
  await publishNearExternalObservations(observations);
  // An independently sourced clock may promote the game even while Kalshi
  // reports a delayed/scheduled status. Promotion never grants trade entry.
  await promoteScanGames(games.map((game,i)=>
    promotedFromExternalObservation(game,observations[i])));
  if(handoff&&live())await scanFastPriorityGames(scanMinuteEnd());
  const statusCounts={};
  for(const item of observations)statusCounts[item.status]=(statusCounts[item.status]||0)+1;
  console.info('Near-entry external score coverage:',JSON.stringify({
    revision:'score-profit-alias-20261123',
    checked:observations.length,statuses:statusCounts,
    nfl:observations.filter(o=>o.sport_family.startsWith('football_')).length,
    hockey:observations.filter(o=>o.sport_family.startsWith('hockey_')).length,
    soccer:observations.filter(o=>o.sport_family.startsWith('soccer_')).length
  }));
  return promoted;
}
async function scanFastPriorityGames(until){
  if(!live()||Date.now()>=until)return 0;
  await reconcileNoAttemptBlocks();
  await ensureScanTiers();
  // Claim eligible rows atomically in the shared DB. Newly promoted entries
  // with no fast_checked_at go ahead of previously checked fixtures; the
  // check is due again after ten real seconds, regardless of other workers.
  const {rows}=await pool.query(`WITH chosen AS (
    SELECT game_id FROM sports_scan_tiers WHERE tier=10
      AND seen_at>now()-interval '5 minutes'
      AND (fast_checked_at IS NULL OR fast_checked_at<clock_timestamp()-interval '10 seconds')
    ORDER BY fast_checked_at NULLS FIRST,seen_at DESC LIMIT 12
    FOR UPDATE SKIP LOCKED)
    UPDATE sports_scan_tiers t SET fast_checked_at=clock_timestamp()
      FROM chosen WHERE t.game_id=chosen.game_id RETURNING t.milestone`);
  const ms=rows.map(row=>row.milestone).filter(supportedScannerSport);
  if(!ms.length||Date.now()>=until)return 0;
  const first=await withApiPriority('preflight_final',()=>liveBatch(ms));
  let games=fastEntryCandidates(ms.map(milestone=>({
    milestone,state:gameState(milestone,first.get(milestone.id))
  })),state=>allowsNewEntry(state,null));
  if(!games.length||Date.now()>=until)return 0;
  const events=await withApiPriority('preflight_final',()=>marketMap(
    games.flatMap(g=>entryEventTickers(g.milestone,g.state))));
  // Market catalog requests can take seconds: never use an earlier live
  // observation to authorize an independent preflight or an order.
  const fresh=await withApiPriority('preflight_final',()=>liveBatch(games.map(g=>g.milestone)));
  games=fastEntryCandidates(games.map(g=>({
    ...g,state:gameState(g.milestone,fresh.get(g.milestone.id))
  })),state=>allowsNewEntry(state,null));
  if(!games.length||Date.now()>=until)return 0;
  console.info('Urgent game candidate scan:',JSON.stringify({
    checked:ms.length,eligibleGames:games.length
  }));
  // Existing independent, 30-second-separated ESPN checks, live book,
  // bankroll, profit, duplicate-order, contract and FOK gates are unchanged.
  // Due final proofs outrank first checks. Each sport runs concurrently;
  // multiple variants sharing that sport's bankroll run serially.
  const hockeyNoSignals=new Map(),soccerNoSignals=new Map();
  let submitted=await withApiPriority('preflight_final',()=>runImmediateNoFinalPass([
    {sport:'football',run:()=>scanCollegeTotalNos(games,events,'football',null,'final')},
    {sport:'NHL',run:async()=>{
      const full=await scanHockeyTotalNos(games,events,hockeyNoSignals,'final');
      return full+await scanEarlyPeriodNos(games,events,hockeyNoSignals,'NHL','final');
    }},
    {sport:'soccer',run:async()=>{
      const full=await scanSoccerTotalNos(games,events,soccerNoSignals,'final');
      return full+await scanEarlyPeriodNos(games,events,soccerNoSignals,'Soccer','final');
    }}
  ],{onError:(sport,error)=>console.warn('Urgent final verification deferred:',sport,
    String(error?.message||error).slice(0,180))}));
  if(Date.now()<until)submitted+=await withApiPriority('preflight',()=>runImmediateNoFinalPass([
    {sport:'football',run:()=>scanCollegeTotalNos(games,events,'football',null,'initial')},
    {sport:'NHL',run:async()=>{
      const full=await scanHockeyTotalNos(games,events,hockeyNoSignals,'initial');
      return full+await scanEarlyPeriodNos(games,events,hockeyNoSignals,'NHL','initial');
    }},
    {sport:'soccer',run:async()=>{
      const full=await scanSoccerTotalNos(games,events,soccerNoSignals,'initial');
      return full+await scanEarlyPeriodNos(games,events,soccerNoSignals,'Soccer','initial');
    }}
  ],{onError:(sport,error)=>console.warn('Urgent first verification deferred:',sport,
    String(error?.message||error).slice(0,180))}));
  // A current ten-second check replaces the old result for its exact market.
  for(const [id,signals] of [...hockeyNoSignals,...soccerNoSignals]){
    const tickers=[...new Set(signals.map(signal=>signal.ticker).filter(Boolean))];
    if(!tickers.length)continue;
    await pool.query(`UPDATE game_snapshots g SET signals=(
      SELECT COALESCE(jsonb_agg(s),'[]'::jsonb) FROM
        jsonb_array_elements(COALESCE(g.signals,'[]'::jsonb)) s
      WHERE NOT (COALESCE(s->>'ticker','')=ANY($2::text[]) AND COALESCE(s->>'strategy','')='no')
    ) || $3::jsonb,scanned_at=clock_timestamp() WHERE g.id=$1`,
      [id,tickers,JSON.stringify(signals)]);
  }
  return submitted;
}
const scanMinuteEnd=()=>Math.min(Date.now()+55000,
  (Math.floor(Date.now()/60000)+1)*60000-1500);
async function runFastSportsTick(){
  const until=scanMinuteEnd();
  // Run the fast game-contract worker in parallel with protective exits,
  // already-due independent checks and confirmed over/lead watchers. Never
  // wait for discovery or near-entry work before starting urgent evaluation.
  const candidateCycles=runScanTierWindow('fast',async()=>{
    try{await withApiPriority('preflight_final',()=>scanFastPriorityGames(until))}
    catch(e){console.warn('Urgent game contract scan deferred:',e.message)}
  },{until});
  const watchers=[
    withApiPriority('preflight_final',()=>watchEntryRechecks(until)),
    withApiPriority('risk_exit',()=>watchCorrectedOvers(until)),
    withApiPriority('preflight',()=>watchReadyOverTickets(until)),
    withApiPriority('preflight',()=>watchLeadWindows(until))
  ].map(p=>p.catch(e=>console.warn('Urgent independent scan deferred:',e.message)));
  const [cycles]=await Promise.all([candidateCycles,...watchers]);
  return {tier:'fast',cycles};
}
async function runNearSportsTick(){
  const until=scanMinuteEnd();
  const cycles=await runScanTierWindow('near',async()=>{
    try{await scanNearPriorityGames()}
    catch(e){console.warn('Near-entry scan deferred:',e.message)}
  },{until});
  return {tier:'near',cycles};
}

async function scan(cachedMilestones,discoveryCount){
  // A transaction-scoped lock is released by Postgres even if an invocation is terminated.
  // Snapshot writes use other pool connections so the dashboard sees each completed cycle.
  const client=await pool.connect();await client.query('BEGIN');
  const lock=await client.query('SELECT pg_try_advisory_xact_lock(83027543) AS acquired');
  if(!lock.rows[0].acquired){await client.query('ROLLBACK');client.release();return {skipped:'scan in progress'}};
  let scanned=0,signals=0,submitted=0,ms,scanLockHeld=true;const executionErrors=[],scanStarted=new Date();let openPositions=null;
  try{
    if(live())await reconcileNoAttemptBlocks();
    // Filter cached milestones before stale review or any live API request.
    ms=(cachedMilestones||await milestones()).filter(supportedScannerSport);discoveryCount??=ms.length;
    const {rows:recentLive}=await pool.query(`SELECT id,signals FROM game_snapshots
      WHERE status='live' AND scanned_at>now()-interval '30 minutes'
        AND sport_family ~* '^(hockey|soccer|football)_'`);
    const refreshed=await refreshStaleMilestones(ms);
    ms=scanMilestones(refreshed.milestones,new Set([
      ...recentLive.map(row=>row.id),...refreshed.recoveredIds]));
    await upgradeTables();
    await noAskTimeout.pruneExpired();
    await ensureScanStatus();const liveMap=await liveBatch(ms);
    const games=ms.map(m=>({milestone:m,state:gameState(m,liveMap.get(m.id))})).filter(g=>
      g.state.verifiedLive||Date.parse(g.milestone.start_date||'')>Date.now()-3600000);
    const active=games.filter(g=>g.state.verifiedLive && g.state.scoreKnown);
    scanned=active.length;
    // Preserve the latest score-poll observation even if a game is still
    // scheduled upstream. Only an actual live feed can publish a score or
    // enable candidate verification and trade entry.
    const pendingCount=await publishPendingSportsPreview(games,
      (...args)=>pool.query(...args),scanStarted).catch(error=>{
        console.warn('Pending game observation deferred:',error.message);
        return 0;
      });
    console.info('Sports scanner coverage:',JSON.stringify({
      catalog:ms.length,monitored:games.length,verifiedLive:active.length,pending:pendingCount
    }));
    // Promote candidates before slow market catalog or account operations.
    await promoteScanGames(games);
    // Discovery hands its newly seen fixtures directly to near evaluation.
    // The independent near/fast triggers continue on their own cadence.
    if(live())await scanNearPriorityGames({onlyIds:games.map(g=>g.milestone.id)});
    // Publish fresh live scores before quote discovery or cash/combination
    // work. A slow exchange response must not empty the dashboard's live list.
    await ensureScoreTime();
    await publishLivePreview(active,liveMap,scanStarted);
    if(live()||exitOnly())await Promise.all([reconcileCombos(),reconcileComboUpgrades()]);
    if(live()&&!cachedMilestones)try{await reconcileFundingTransfers()}catch(e){console.warn('Transfer history unavailable:',e.message)}
    await ensureLeadWatch();
    const watched=active;
    for(let i=0;i<watched.length;i+=50){
      const batch=watched.slice(i,i+50),values=batch.map((_,n)=>`($${n*4+1},$${n*4+2}::jsonb,$${n*4+3}::boolean,$${n*4+4}::jsonb)`).join(',');
      await pool.query(`INSERT INTO lead_watch_milestones(game_id,milestone,watchable,live_score) VALUES ${values}
        ON CONFLICT(game_id) DO UPDATE SET milestone=EXCLUDED.milestone,watchable=EXCLUDED.watchable,
        live_score=CASE WHEN lead_watch_milestones.live_score->>'_observed_at'>EXCLUDED.live_score->>'_observed_at'
          THEN lead_watch_milestones.live_score ELSE EXCLUDED.live_score END,updated_at=clock_timestamp()`,
      batch.flatMap(g=>[g.milestone.id,JSON.stringify(g.milestone),Boolean(leadWatchReason(g.state)),JSON.stringify(liveMap.get(g.milestone.id)||null)]));
    }
    const marketCandidates=active.filter(g=>eligibleForMarkets(g.state)).map(g=>({...g,watchable:Boolean(leadWatchReason(g.state))}));
    const {rows:heldGames}=await pool.query(`SELECT DISTINCT game_id FROM trade_attempts
      WHERE status='filled' AND game_id=ANY($1::text[])`,[marketCandidates.map(g=>g.milestone.id)]);
    const heldIds=new Set(heldGames.map(row=>row.game_id));
    // Live team/game scores identify entry windows; costly market catalogs
    // rotate among the three enabled sports. Player-stat markets are omitted.
    const {rows:earlySweep}=await pool.query(`UPDATE scan_status SET early_market_at=clock_timestamp()
      WHERE id=1 AND (early_market_at IS NULL OR early_market_at<clock_timestamp()-interval '60 seconds')
      RETURNING id`);
    const marketGames=prioritizeMarketGames(marketCandidates,{
      signaledIds:new Set(recentLive.filter(row=>(row.signals||[]).some(signal=>
        signal.strategy!=='watch'&&allowsNewEntry(null,{ticker:signal.ticker})&&
        Number(signal.ask)>0&&Number(signal.ask)<1&&Number(signal.ask_size)>0)).map(row=>row.id)),
      heldIds,
      // For the ordinary live population, cover up to 48 games per minute
      // rather than only twelve; imminent entry windows always bypass this
      // rotation and receive every fast scan independently.
      lowBudget:earlySweep.length?Math.min(48,marketCandidates.length):0
    });
    console.info('Live market priority:',JSON.stringify({live:marketCandidates.length,marketChecked:marketGames.length,earlySweep:Boolean(earlySweep.length),earlyDeferred:marketCandidates.length-marketGames.length}));
    const events=await marketMap(marketGames.flatMap(g=>entryEventTickers(g.milestone,g.state)));
    // Refresh live team scores after market discovery; no player-stat lookups.
    const currentLive=await liveBatch(marketGames.map(g=>g.milestone));
    for(const game of active){const latest=currentLive.get(game.milestone.id);if(latest){liveMap.set(game.milestone.id,latest);game.state=gameState(game.milestone,latest)}}
    for(const game of marketGames){const latest=currentLive.get(game.milestone.id);
      if(latest)game.state=gameState(game.milestone,latest)}
    const nearOvers=[];
    for(const {milestone,state} of marketGames){
      if(!state.verifiedLive||!state.scoreConsistent)continue;
      const nearby=[];
      for(const ticker of entryEventTickers(milestone,state))for(const market of events.get(ticker)?.markets||[]){
        if(market.event_ticker!==ticker||!market.ticker||!['active','open'].includes(market.status)||
          !allowsNewEntry(state,market))continue;
        const series=String(market.event_ticker||'').split('-')[0],units=fallbackScoringUnits(state);
        if(/TOTAL$/.test(series)&&!/TEAMTOTAL$|[1-9](?:Q|P|H|INNING)(?:TEAM)?TOTAL$/.test(series)&&
          !playerOverSpec(state,market)&&Number.isInteger(units)&&hasAsk(market)){
          const signal=overSignal(state,market,{allowUncrossed:true});
          if(signal&&signal.scored<=signal.strike&&signal.strike-signal.scored<units)
            nearby.push({state,milestone,market});
        }
      }
      nearby.sort((a,b)=>Number(a.market.yes_ask_dollars)-Number(b.market.yes_ask_dollars));
      if(nearby.length)nearOvers.push(nearby[0]);
    }
    // Pre-cross timers no longer authorize cushioned overs or need scheduling.
    const nearOverJob=Promise.resolve();
    // Non-player entries need no player crossing timers; existing rows stay untouched.
    const withPropWindow=state=>state;
    await pruneOverWindows(games);
    let balance=0,bankroll=0,account=null;
    const existingFills=await pool.query(`SELECT id,market_ticker,event_ticker,game_id,sport,strategy,reason,fill_count,limit_price,created_at,updated_at,combo_legs,status FROM trade_attempts WHERE status='filled'`);
    let filled=new Set(existingFills.rows.map(r=>`${r.market_ticker}:${r.strategy}`));
    const pendingLegs=await pool.query(`SELECT combo_legs FROM trade_attempts WHERE status='combo_pending' AND combo_legs IS NOT NULL`);
    for(const row of pendingLegs.rows)for(const leg of row.combo_legs||[])filled.add(`${leg.market_ticker}:${leg.strategy}`);
    if(live()||exitOnly()){
      const [currentAccount,positions]=await Promise.all([
        accountBalance(),
        allOpenPositions()
      ]);
      openPositions=positions;
      account=currentAccount;balance=Number(account.balance);
      bankroll=balance+Number(account.portfolio_value);
    }
    // Exits are assessed before any new risk is added.
    if(live()||exitOnly())await exitComebacks(games,events,openPositions);
    const hockeyNoSignals=new Map(),soccerNoSignals=new Map();
    // Final independent NO checks are urgent across the three enabled sports.
    // Each sport starts independently; full/segment variants sharing a 100%
    // bankroll are serialized for safe order accounting. A routine initial
    // preflight must NEVER keep an eligible final ticket in a queue.
    submitted+=await withApiPriority('preflight_final',()=>runImmediateNoFinalPass([
      {sport:'football',run:()=>scanCollegeTotalNos(marketGames,events,
        'football',null,'final')},
      {sport:'NHL',run:async()=>{
        const full=await scanHockeyTotalNos(marketGames,events,hockeyNoSignals,'final');
        const early=await scanEarlyPeriodNos(marketGames,events,hockeyNoSignals,'NHL','final');
        return full+early;
      }},
      {sport:'soccer',run:async()=>{
        const full=await scanSoccerTotalNos(marketGames,events,soccerNoSignals,'final');
        const half=await scanEarlyPeriodNos(marketGames,events,soccerNoSignals,'Soccer','final');
        return full+half;
      }}
    ],{onError:(sport,error)=>console.warn('NO final fast lane deferred:',sport,
      String(error?.message||error).slice(0,180))}));
    // Only after every independent sport has completed the due-final fast lane
    // do we start unrelated first checks for new potential positions.
    submitted+=await withApiPriority('preflight',()=>scanCollegeTotalNos(marketGames,events,'football',null,'initial'));
    submitted+=await withApiPriority('preflight',()=>scanHockeyTotalNos(marketGames,events,hockeyNoSignals,'initial'));
    submitted+=await withApiPriority('preflight',()=>scanEarlyPeriodNos(marketGames,events,hockeyNoSignals,'NHL','initial'));
    submitted+=await withApiPriority('preflight',()=>scanSoccerTotalNos(marketGames,events,soccerNoSignals,'initial'));
    submitted+=await withApiPriority('preflight',()=>scanEarlyPeriodNos(marketGames,events,soccerNoSignals,'Soccer','initial'));
    // Nonessential cash staging and combo discovery must never precede
    // verification of an eligible first or final preflight. Their original
    // account, transfer and risk checks still apply to every trade.
    if(live())try{await stageCashAcrossShards(account,bankroll)}
      catch(e){console.warn('Early shard staging deferred:',e.message)}
    const comboJob=live()?fillComboQueue.enqueue(null,scanStarted):Promise.resolve(null);
    await candidateTable();
    // Fresh external scores, never Kalshi's score, determine normal OVER
    // and commanding-lead candidate qualification.
    await mapBatches(games.filter(g=>externalSportFeeds(g.state)&&eligibleForMarkets(g.state)),6,async g=>{
      try{
        const score=await externallyScoredGame(g.state,g.milestone);
        if(score)Object.assign(g.state,score);
      }catch(error){console.warn('External candidate score deferred:',g.milestone.id,error.message)}
    });
    const opportunities=[],snapshotRows=new Map(),scoreboardCache=new Map();
    const allCandidates=[],upgradeCandidates=[],snapshotCandidates=new Map();
    const upgradeFills=new Map(existingFills.rows.filter(r=>r.strategy==='over'||r.strategy==='lead'&&/Kalshi-only/i.test(r.reason||'')).map(r=>[r.market_ticker,r]));
    const heldPositions=new Map((openPositions?.market_positions||[]).map(p=>[p.ticker,p]));
    for(const {milestone,state} of games){
      const candidates=[];
      if(eligibleForMarkets(state))for(const ticker of entryEventTickers(milestone,state)){const event=events.get(ticker);if(!event || !['Sports','Esports'].includes(event.category))continue;
        for(const market of event.markets||[]){if(marketExpired(market)||market.event_ticker!==event.event_ticker)continue;
          const signal=overSignal(state,market)||golfSignal(state,market)||leadSignal(state,market)||additionalLeadSignal(state,market)||cricketLeadSignal(state,market)||earlyLeadSignal(state,market)||tennisSignal(state,market)||tableTennisSignal(state,market);if(signal)candidates.push({signal:signal.strategy==='lead'?{...signal,fraction:finalLeadFraction(state,state,signal,false)}:signal,event,market,state,milestone})}}
      // Only eligible team/game contracts enter scanner preflight or upgrades.
      allCandidates.push(...candidates.filter(c=>!filled.has(signalKey(c))&&allowsNewEntry(c.state,c.market)));
      for(const c of candidates){
        const original=upgradeFills.get(c.market.ticker);
        const position=heldPositions.get(c.market.ticker);
        if(allowsNewEntry(c.state,c.market)&&(upgradeEligible(original,position,c)||original?.status==='filled'&&original.strategy==='lead'&&
          c.signal.strategy==='lead'&&c.market.ticker===original.market_ticker&&c.event.event_ticker===original.event_ticker&&
          c.milestone.id===original.game_id&&Number(position?.position_fp)>0))
          upgradeCandidates.push({...c,upgradeFill:original});
      }
      snapshotCandidates.set(state.id,candidates);
      snapshotRows.set(state.id,snapshotRow({milestone,state},liveMap,scanStarted));
      snapshotRows.get(state.id).leadWatch=eligibleForMarkets(state)?leadWatchReason(state):null;
    }
    // Only a trade with a qualified score/contract starts the no-ask timer.
    // A live contract gets minute-spaced liquidity checks after two minutes, while a different contract
    // on the same game and a NO ask on the same ticker remain independent.
    // Start the first independent winner proof when its entry signal appears,
    // not after locating a seller. The sixty-second window must already exist
    // before the final verification immediately prior to any new lead order.
    if(live())await mapBatches(allCandidates.filter(c=>c.signal.strategy==='lead'),6,
      async c=>{try{await leadFirstCheck({...c.state},c.milestone,c.market)}
        catch(e){console.warn('Lead first proof deferred:',c.market.ticker,e.message)}});
    const yesCandidates=[...allCandidates,...upgradeCandidates].filter(c=>!marketExpired(c));
    const executableSummaryAsk=m=>hasAsk(m)&&Number.isFinite(Number(m.yes_ask_dollars))&&
      Number(m.yes_ask_dollars)>0&&Number(m.yes_ask_dollars)<1;
    const retiredYes=live()?await noAskTimeout.retired(yesCandidates,'yes'):new Set();
    const stillEligible=c=>!retiredYes.has(noAskKey(c));
    const observedEmpty=live()?yesCandidates.filter(c=>stillEligible(c)&&!executableSummaryAsk(c.market)):[];
    const emptyAge=observedEmpty.length?await noAskTimeout.missing(observedEmpty,'yes'):new Map();
    for(const [key,gap] of emptyAge)if(gap.retired)retiredYes.add(key);
    // Check the live book even for a retired or newly expired candidate.
    // A stale summary ask or old timer cannot leave an eligible seller hidden.
    const bookCandidates=[];
    if(live())for(const c of yesCandidates){
      if(retiredYes.has(noAskKey(c))){
        if(await noAskTimeout.claimRecovery(c,'yes'))bookCandidates.push(c);
      }else if(!executableSummaryAsk(c.market))bookCandidates.push(c);
    }
    if(bookCandidates.length){
      const quotes=await probeMissingAsks(bookCandidates.map(c=>c.market.ticker),tickers=>bestAsksForTickers(tickers,async tickers=>{
        const q=new URLSearchParams();tickers.forEach(ticker=>q.append('tickers',ticker));
        return (await kalshi('/markets/orderbooks?'+q)).orderbooks;
      },async ticker=>({ticker,orderbook_fp:(await kalshi('/markets/'+encodeURIComponent(ticker)+'/orderbook')).orderbook_fp}),
      (ticker,error)=>console.warn('Ask depth probe unavailable:',ticker,error.message)));
      const recovered=[];
      for(const c of bookCandidates){const quote=quotes.get(c.market.ticker);
        if(quote){
          c.market={...c.market,yes_ask_dollars:quote.price.toFixed(4),yes_ask_size_fp:quote.size.toFixed(2)};
          recovered.push(c);
          retiredYes.delete(noAskKey(c));
        }
      }
      if(recovered.length)await noAskTimeout.available(recovered,'yes');
    }
    // If a lead is shown as ELIGIBLE for final verification, actually make
    // that fresh independent score request now. An eligible dashboard label
    // is not merely an estimate based on cash and market summary quotes.
    // A trade still undergoes a separate fresh pre-dispatch verification.
    const leadFinalResults=live()?await runEligibleFinalLeadChecks(allCandidates,{
      eligible:c=>stillEligible(c)&&c.signal.strategy==='lead'&&
        /^Eligible for (?:final verification|one fresh Kalshi score)/.test(
          signalExecution(c,filled,account,balance,bankroll)),
      verify:c=>auditedOver({...c.state},c.milestone,{
        market:c.market,event:c.event,allowUnavailable:true}),
      record:(c,result)=>recordDecision({source:'eligible_lead_final',market:c.market,
        signal:c.signal,game:c.state,stage:'independent_score',
        outcome:result.ok?'verified':'skipped',detail:result.reason,startedAt:result.at})
    }):new Map();
    // Advertised summary asks alone cannot reset a timer: only actual
    // executable orderbook depth can clear a previous missing-liquidity age.
    const activeYesCandidates=allCandidates.filter(stillEligible);
    for(let i=0;i<activeYesCandidates.length;i+=100){const batch=activeYesCandidates.slice(i,i+100);if(!batch.length)continue;
      const values=batch.map((_,n)=>`($${2*n+1},$${2*n+2})`).join(',');
      await pool.query(`INSERT INTO candidate_windows(market_ticker,strategy) VALUES ${values} ON CONFLICT DO NOTHING`,batch.flatMap(c=>[c.market.ticker,c.signal.strategy]));
    }
    for(const [id,candidates] of snapshotCandidates){
      snapshotRows.get(id)[14]=JSON.stringify([
        ...(soccerNoSignals.get(id)||[]),
        ...(hockeyNoSignals.get(id)||[]),
        ...candidates.map(c=>({strategy:c.signal.strategy,reason:c.signal.reason,ticker:c.market.ticker,title:c.market.title||c.market.yes_sub_title||'',
          player_prop:Boolean(playerOverSpec(c.state,c.market)),ask:c.market.yes_ask_dollars,ask_size:c.market.yes_ask_size_fp,
          execution:!allowsNewEntry(c.state,c.market)?entryExclusionReason(c.state,c.market):
            retiredYes.has(noAskKey(c))?NO_ASK_RETIRED:
            !executableSummaryAsk(c.market)&&emptyAge.has(noAskKey(c))?
              waitingOnAsk(emptyAge.get(noAskKey(c))):
              leadFinalResults.get(finalLeadKey(c))?.reason||
                signalExecution(c,filled,account,balance,bankroll),
          ...(leadFinalResults.get(finalLeadKey(c))?
            {verification_checked_at:new Date(leadFinalResults.get(finalLeadKey(c)).at).toISOString(),
             final_verification_attempted:true,
             final_verification_passed:leadFinalResults.get(finalLeadKey(c)).ok}:{})})),
        ...(snapshotRows.get(id).leadWatch&&!candidates.some(c=>c.signal.strategy==='lead')?
          [{strategy:'watch',title:'Commanding lead watch',execution:snapshotRows.get(id).leadWatch}]:[])
      ]);
    }
    // Expire only the current ten-minute attempt. Removing the row allows a
    // still-live market to enter a new window on a later scan, including when
    // ask liquidity appears after an earlier unfilled window.
    const aged=await pool.query(`DELETE FROM candidate_windows WHERE first_seen<now()-interval '10 minutes' RETURNING market_ticker,strategy`);
    opportunities.push(...allCandidates.filter(c=>!marketExpired(c)&&stillEligible(c)));
    signals=allCandidates.length; // score/contract matches, even when the current book has no seller
    const checkedIds=new Set(marketGames.map(game=>game.milestone.id));
    const snapshots=[...snapshotRows.values()];
    for(let i=0;i<snapshots.length;i+=100){
      const batch=snapshots.slice(i,i+100);
      const values=batch.map((_,row)=>'('+Array.from({length:18},(_,field)=>'$'+(row*18+field+1)).join(',')+')').join(',');
      await pool.query(`INSERT INTO game_snapshots(id,title,sport,sport_family,home,away,status,progress,period,time_left,clock_seconds,clock_label,clock_observed_at,scanned_at,signals,possession_side,home_team_id,away_team_id) VALUES ${values} ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,sport=EXCLUDED.sport,sport_family=EXCLUDED.sport_family,home=EXCLUDED.home,away=EXCLUDED.away,status=EXCLUDED.status,progress=EXCLUDED.progress,period=EXCLUDED.period,time_left=EXCLUDED.time_left,clock_seconds=EXCLUDED.clock_seconds,clock_label=EXCLUDED.clock_label,clock_observed_at=CASE WHEN game_snapshots.clock_seconds IS NOT DISTINCT FROM EXCLUDED.clock_seconds AND game_snapshots.period=EXCLUDED.period AND game_snapshots.status=EXCLUDED.status AND game_snapshots.clock_label=EXCLUDED.clock_label THEN game_snapshots.clock_observed_at ELSE EXCLUDED.clock_observed_at END,scanned_at=game_snapshots.scanned_at,signals=game_snapshots.signals,possession_side=EXCLUDED.possession_side,home_team_id=EXCLUDED.home_team_id,away_team_id=EXCLUDED.away_team_id WHERE game_snapshots.status IS DISTINCT FROM 'live' OR EXCLUDED.status IS DISTINCT FROM 'live' OR game_snapshots.period IS DISTINCT FROM EXCLUDED.period OR game_snapshots.clock_seconds IS NULL OR EXCLUDED.clock_seconds IS NULL OR EXCLUDED.clock_seconds<=game_snapshots.clock_seconds`,batch.flat());
      // A concurrent clock refresh may be newer than the scan's clock. Keep
      // that clock; publish a fresh signal set only for checked markets.
      const checked=batch.filter(row=>checkedIds.has(row[0]));
      if(checked.length){
        const signalValues=checked.map((_,row)=>`($${row*2+1},$${row*2+2})`).join(',');
        await pool.query(`UPDATE game_snapshots AS g SET signals=v.signals::jsonb,scanned_at=clock_timestamp()
          FROM (VALUES ${signalValues}) AS v(id,signals) WHERE g.id=v.id`,checked.flatMap(row=>[row[0],row[14]]));
      }
    }
    // Make the live score and clock visible before slower order preflights.
    await pool.query(`UPDATE scan_status SET last_scan=$1,scanned=$2,signals=$3,
      discovered=COALESCE((SELECT jsonb_array_length(milestones) FROM sports_discovery_cache WHERE id=1),$4) WHERE id=1`,[scanStarted,scanned,signals,discoveryCount]);
    // Verify held fallbacks and process singles before waiting for maker RFQs.
    const estimate=c=>{const price=Number(c.market.yes_ask_dollars),fees=feeReserve(c.event,c.market),count=hasAsk(c.market)&&!filled.has(signalKey(c))?executableCount(c,singleSpendableCash(balance),bankroll):0;
      return {count,profit:netSettlementProfitCents(count,price,fees),cost:count?estimatedCostCents(count,price,fees):0};};
    const estimates=new Map(opportunities.map(c=>[c,estimate(c)]));
    opportunities.sort((a,b)=>{
      const executable=c=>estimates.get(c).count>0;
      if(executable(a)!==executable(b))return executable(a)?-1:1;
      if(executable(a)&&executable(b)){
        const cheaper=Number(a.market.yes_ask_dollars)-Number(b.market.yes_ask_dollars);
        if(cheaper)return cheaper;
      }
      if(a.signal.strategy!==b.signal.strategy)return a.signal.strategy==='over'?-1:1;
      const earlyProp=c=>playerOverSpec(c.state,c.market)&&playerPropEarlyWindow(c.state)?1-(Number.isFinite(c.state.progress)?c.state.progress:.5):0;
      if(earlyProp(a)!==earlyProp(b))return earlyProp(b)-earlyProp(a);
      const profit=c=>estimates.get(c).profit;
      return profit(b)-profit(a) || (a.signal.strategy==='lead'?Number(tieRefundPreference(b.market))-Number(tieRefundPreference(a.market)):0);
    });
    // Each order has its own fraction of the full bankroll. Cash availability
    // and the current quote remain separate execution gates.
    // Verify crossed overs in parallel. Cushions use the current seller;
    // other entries wait for the independent checks on the same contract.
    const overPreflights=new Map(),overReady=new Map(),overs=live()?
      [...opportunities.filter(c=>hasAsk(c.market)),...upgradeCandidates.filter(stillEligible)].filter(c=>c.signal.strategy==='over'):[];
    for(const c of overs)overReady.set(signalKey(c),new Promise(resolve=>{c.preflightDone=resolve}));
    let cursor=0;
    const workersDone=Promise.all(Array.from({length:Math.min(20,overs.length)},async()=>{
      while(cursor<overs.length){const c=overs[cursor++];
        try{
          const state=await confirmedIndependentOver(c.state,c.milestone,c.market,
            {cache:scoreboardCache,decorate:withPropWindow});
          if(state)overPreflights.set(signalKey(c),{state,kalshiOnly:false});
        }catch(e){console.warn('Over preflight deferred:',c.market.ticker,e.message)}
        finally{c.preflightDone()}
      }
    }));
    await nearOverJob;
    const heldLeads=upgradeCandidates.filter(c=>stillEligible(c)&&c.signal.strategy==='lead');
    const leadReady=new Map(heldLeads.map(c=>[signalKey(c),new Promise(resolve=>{c.leadDone=resolve})]));
    let leadCursor=0;
    const leadWorkers=Promise.all(Array.from({length:Math.min(12,heldLeads.length)},async()=>{
      while(leadCursor<heldLeads.length){const c=heldLeads[leadCursor++];
        try{c.leadVerified=await verifyHeldLead(c,c.upgradeFill,scoreboardCache)}
        catch(e){c.leadVerified=false;console.warn('Held lead verification deferred:',c.market.ticker,e.message)}
        finally{c.leadDone()}
      }
    }));
    const immediateUpgradeJobs=[];
    for(const c of [...opportunities,...upgradeCandidates.filter(stillEligible)]){let state=c.state;
      let stage='trading_enabled',outcome='skipped',detail=null;const startedAt=Date.now();
      try{
        if(!live())continue;
        stage='held_position_upgrade';
        if(c.upgradeFill){
          if(overReady.has(signalKey(c)))await overReady.get(signalKey(c));
          if(leadReady.has(signalKey(c)))await leadReady.get(signalKey(c));
          const result=c.signal.strategy==='over'?await upgradeHeldOver(c,overPreflights.get(signalKey(c)),c.upgradeFill,scoreboardCache):
            {verified:c.leadVerified===true,filled:false};
          if(result.filled){submitted++;const current=await accountBalance({fresh:true});balance=Number(current.balance);bankroll=balance+Number(current.portfolio_value)}
          continue;
        }
        stage='available_cash';
        if(singleSpendableCash(balance)<=0)break;
        stage='existing_position';
        if(filled.has(signalKey(c)))continue;
        // A confirmed fill is final for this market and strategy. Check before moving
        // cash between shards, not only inside the order reservation.
        const prior=await pool.query(`SELECT status FROM trade_attempts WHERE market_ticker=$1 AND strategy=$2`,[c.market.ticker,c.signal.strategy]);
        if(prior.rows[0]?.status==='filled')continue;
        stage='ask_liquidity';
        if(!hasAsk(c.market)){
          if(['check_order','reserved'].includes(prior.rows[0]?.status))await recoverPending(c.signal,state,c.event,c.market,0,0,0);
          continue;
        }
        // Refresh available cash before every order. If the account cannot afford one contract plus
        // the fee reserve, orderSize returns zero and no order is sent to Kalshi.
        const latest=await accountBalance({fresh:true});balance=Number(latest.balance);bankroll=balance+Number(latest.portfolio_value);
        const spendable=singleSpendableCash(balance);
        // A confirmed over preflight expires quickly; never submit on a stale
        // score. Lead games still require a fresh check before the quote.
        if(c.signal.strategy==='over'&&overReady.has(signalKey(c)))await overReady.get(signalKey(c));
        stage='score_preflight';
        const preflight=c.signal.strategy==='over'?overPreflights.get(signalKey(c)):null;
        let kalshiOnly=preflight?.kalshiOnly===true;
        let freshState=c.signal.strategy==='over'?preflight?.state:
          kalshiSingleReadLead(c.state,c.market)?c.state:
          gameState(c.milestone,(await liveBatch([c.milestone])).get(c.milestone.id));
        freshState=withPropWindow(freshState);
        if(!freshState)continue;
        if(c.signal.strategy==='lead'&&externalSportFeeds(freshState)){
          const confirmed=await externallyScoredGame(freshState,c.milestone,{fresh:true});
          if(!confirmed)continue;
          freshState=withPropWindow(confirmed);
        }
        if(c.signal.strategy==='over'&&Date.now()-freshState.observedAt>10000){
          freshState=await confirmedIndependentOver(freshState,c.milestone,c.market,{decorate:withPropWindow});
          if(!freshState)continue;
        }
        if(c.signal.strategy==='lead' && /basketball/.test(state.type) &&
          (freshState.period!==state.period || !freshState.periodConsistent ||
            freshState.remainingSeconds>state.remainingSeconds))continue;
        const directNba=c.signal.strategy==='lead'&&nbaSingleReadLead(freshState,c.market);
        const directKalshiLead=c.signal.strategy==='lead'&&!directNba&&kalshiSingleReadLead(freshState,c.market);
        if(c.signal.strategy==='lead'&&!directNba&&!directKalshiLead)continue;
        if(directNba||directKalshiLead)kalshiOnly=true;
        stage='live_orderbook';
        let rawQuote;
        const quote=await verifiedEntryQuote(freshState,c.milestone,c.market,scoreboardCache,c.signal.strategy,current=>{rawQuote=current});
        if(!quote){
          if(rawQuote&&!hasAsk(rawQuote))await noAskTimeout.observeMissing(c,'yes');
          if(c.signal.strategy==='over'&&freshState.verificationId)
            await reportVerifiedGate(freshState,c.market.ticker,rawQuote&&hasAsk(rawQuote)?
              'Score verified; quoted YES shares disappeared from the live orderbook':
              'Score verified; no live YES ask remains',true);
          continue;
        }
        stage='contract_unchanged';
        if(quote.ticker!==c.market.ticker||quote.event_ticker!==c.event.event_ticker||!hasAsk(quote))continue;
        await noAskTimeout.available([c],'yes');
        if(await noAskTimeout.isRetired(c,'yes'))continue;
        if(!sameSportsContract(quote,c.market))continue;
        if(directKalshiLead&&Date.now()-freshState.observedAt>30000){
          const raw=await liveMilestone(c.milestone.id);
          if(!raw)continue;
          raw._observed_at=new Date().toISOString();
          freshState=gameState(c.milestone,raw);
          if(externalSportFeeds(freshState)){
            const verified=await externallyScoredGame(freshState,c.milestone,{fresh:true});
            if(!verified)continue;
            freshState=withPropWindow(verified);
          }
        }
        if(kalshiOnly&&Date.now()-freshState.observedAt>(directKalshiLead||directNba?30000:10000))continue;
        stage='entry_rule_recheck';
        const stillQualifies=c.signal.strategy==='over'?overSignal(freshState,quote):golfSignal(freshState,quote)||leadSignal(freshState,quote)||additionalLeadSignal(freshState,quote)||cricketLeadSignal(freshState,quote)||earlyLeadSignal(freshState,quote)||tennisSignal(freshState,quote)||tableTennisSignal(freshState,quote);
        if(!stillQualifies)continue;
        if(directNba&&!await auditSingleReadNbaLead(freshState,quote,c.milestone))continue;
        if(directKalshiLead&&!await auditSingleReadKalshiLead(freshState,quote,c.milestone))continue;
        let independentLead=c.signal.strategy==='lead'?await verifyCommandingLead(freshState,c.milestone,quote,scoreboardCache,c.event):null;
        if(independentLead===false)continue;
        if(c.signal.strategy==='lead'&&!soccerWinnerWindowOpen(freshState))continue;
        const verifiedSignal=stillQualifies;
        const verifiedFraction=c.signal.strategy==='lead'?leadEntryFraction(c.state,freshState,verifiedSignal,quote,independentLead,directKalshiLead):
          c.signal.strategy==='over'?verifiedOverFraction(verifiedSignal,freshState,quote):verifiedSignal.fraction;
        if(verifiedFraction===null)continue;
        c.signal={...verifiedSignal,fraction:verifiedFraction,externallyVerified:independentEntryValid(freshState,quote),
          reason:verifiedSignal.reason+(independentLead===true?'; independent live scoreboard confirmed':directNba?'; mandatory independent external score confirmed':
            directKalshiLead?'; mandatory independent external score and executable seller checked':
            kalshiOnly?`; Kalshi-only reads, one ${fallbackScoringUnits(freshState)}-unit score removed`:'')};
        c.market=quote;
        c.state=state=freshState;
        const budget=Infinity;
        stage='allocation_cash_fees_profit';
        const wanted=executableCount(c,spendable,bankroll);
        if(!wanted){
          if(c.signal.strategy==='over'&&freshState.verificationId)
            await reportVerifiedGate(freshState,c.market.ticker,'Score verified; current ask, fees or available cash do not allow a profitable order');
          continue;
        }
        stage='shard_cash';
        const shard=marketShard(c.event,c.market);let localCash=shardCash(latest,shard);
        if(localCash===null){executionErrors.push(`${c.market.ticker}: Kalshi shard balance unavailable`);continue}
        if(c.signal.strategy==='lead'&&!soccerWinnerWindowOpen(state))continue;
        stage='pending_order_reconciliation';
        if(['check_order','reserved','retrying'].includes(prior.rows[0]?.status)){
          await recoverPending(c.signal,state,c.event,c.market,Math.min(spendable,localCash),bankroll,budget,bankroll,balance);
          continue;
        }
        stage='needs_review';
        if(prior.rows[0]?.status==='needs_review')continue;
        stage='funding_and_reverification';
        const desiredCost=estimatedCostCents(wanted,Number(c.market.yes_ask_dollars),feeReserve(c.event,c.market));
        if(localCash<desiredCost&&transferPlan(latest,shard,desiredCost)){
          let fundingAccount=latest,fundedAny=false;
          const fundingDeadline=Date.now()+5000;
          for(let source=0;source<3&&localCash<desiredCost&&Date.now()<fundingDeadline;source++){
            const plan=transferPlan(fundingAccount,shard,desiredCost);
            if(!plan)break;
            const transferId=await ensureShardFunding(c.signal,c.event,c.market,fundingAccount,desiredCost);
            if(!transferId)break;
            let funded=null;
            try{funded=await awaitShardCash({destination:shard,
              desiredCents:Math.min(desiredCost,localCash+plan.amountCenticents/100),transferId,
              lookup:async id=>(await kalshi('/portfolio/intra_exchange_instance_transfers/'+encodeURIComponent(id),{auth:true})).transfer,
              readBalance:()=>accountBalance({fresh:true}),timeoutMs:Math.max(0,fundingDeadline-Date.now())})}
            catch(e){console.warn('Funding confirmation deferred:',c.market.ticker,e.message)}
            if(!funded)break;
            await pool.query(`UPDATE funding_transfers SET status='complete',updated_at=now()
              WHERE transfer_id=$1 AND status IN ('pending','uncertain')`,[transferId]);
            fundedAny=true;fundingAccount=funded;
            localCash=shardCash(funded,shard);
            balance=Number(funded.balance);bankroll=balance+Number(funded.portfolio_value);
          }
          if(fundedAny){
              // Scores and offers can change while capital moves. A transfer
              // never carries forward the previous eligibility decision.
              const updated=await liveMilestone(c.milestone.id);
              if(!updated)continue;
              updated._observed_at=new Date().toISOString();
              let checked=withPropWindow(gameState(c.milestone,updated));
              if(!checked.verifiedLive||checked.feedId!==c.milestone.id)continue;
              if(externalSportFeeds(checked)){
                const verified=await externallyScoredGame(checked,c.milestone,{fresh:true});
                if(!verified)continue;
                checked=withPropWindow(verified);
              }
              const executable=await verifiedEntryQuote(checked,c.milestone,c.market,scoreboardCache,c.signal.strategy);
              if(!sameSportsContract(executable,c.market)||executable.event_ticker!==c.event.event_ticker)continue;
              const still=c.signal.strategy==='over'?overSignal(checked,executable):
                golfSignal(checked,executable)||leadSignal(checked,executable)||additionalLeadSignal(checked,executable)||
                cricketLeadSignal(checked,executable)||earlyLeadSignal(checked,executable)||
                tennisSignal(checked,executable)||tableTennisSignal(checked,executable);
              if(!still||c.signal.strategy==='lead'&&!soccerWinnerWindowOpen(checked))continue;
              if(directNba&&!await auditSingleReadNbaLead(checked,executable,c.milestone))continue;
              if(directKalshiLead&&!await auditSingleReadKalshiLead(checked,executable,c.milestone))continue;
              if(c.signal.strategy==='lead'){
                independentLead=await verifyCommandingLead(checked,c.milestone,executable,scoreboardCache,c.event);
                if(independentLead===false)continue;
              }
              if(c.signal.strategy==='over'){
                checked=await confirmedIndependentOver(checked,c.milestone,executable,{decorate:withPropWindow});
                if(!checked)continue;
              }
              if(c.signal.strategy==='lead')c.signal={...still,externallyVerified:independentEntryValid(checked,executable),
                fraction:leadEntryFraction(state,checked,still,executable,independentLead,directKalshiLead),
                reason:still.reason+(independentLead===true?'; independent live scoreboard confirmed':directNba?'; mandatory independent external score confirmed':'; mandatory independent external score and executable seller checked')};
              if(c.signal.strategy==='over'){
                const checkedSignal=overSignal(checked,executable);
                c.signal=checkedSignal&&{...checkedSignal,fraction:verifiedOverFraction(checkedSignal,checked,executable)};
                if(!c.signal)continue;
              }
              c.market=executable;c.state=state=checked;
          }
        }
        // The allocation is a ceiling. Buy the profitable quantity already
        // affordable in this shard while any top-up settles asynchronously.
        if(c.signal.strategy==='lead'&&!soccerWinnerWindowOpen(state))continue;
        stage='submission';
        // Early external preflight may have aged during cash or shard checks.
        // Validate the player's removable cushion with a new external request.
        if(c.signal.strategy==='over'&&playerOverSpec(state,c.market)){
          const fresh=await freshPlayerPropForEntry(state,c.milestone,c.market,withPropWindow);
          if(!fresh)continue;
          const finalSignal=overSignal(fresh,c.market);
          const finalFraction=finalSignal?verifiedOverFraction(finalSignal,fresh,c.market):null;
          if(finalFraction===null)continue;
          c.signal={...finalSignal,fraction:finalFraction,externallyVerified:independentEntryValid(fresh,c.market)};
          c.state=state=fresh;
        }
        if(await submit(c.signal,state,c.event,c.market,Math.min(spendable,localCash),bankroll,budget,bankroll,balance)||await recoverPending(c.signal,state,c.event,c.market,Math.min(spendable,localCash),bankroll,budget,bankroll,balance)){
          outcome='filled';
          submitted++;filled.add(signalKey(c));
          if(c.signal.strategy==='over'&&kalshiOnly)immediateUpgradeJobs.push(immediatelyUpgradeFilledOver(c,scoreboardCache)
            .then(upgraded=>{if(upgraded)submitted++})
            .catch(e=>console.warn('Immediate over verification deferred:',c.market.ticker,e.message)));
          const account=await accountBalance({fresh:true});balance=Number(account.balance);bankroll=balance+Number(account.portfolio_value);
        }
      }catch(e){outcome='error';detail=String(e.message);const message=`${c.market.ticker}: ${detail.slice(0,170)}`;executionErrors.push(message);console.error('Candidate execution failed:',message)}
      finally{await recordDecision({source:'scan',market:c.market,signal:c.signal,game:state,stage,outcome,detail,startedAt})}
    }
    await Promise.all([workersDone,leadWorkers,...immediateUpgradeJobs]);
    // Single-trade checks are complete. Combo RFQs and diagnostics have their
    // own claims and may outlive this minute's scan; let the next live scan run.
    await client.query('ROLLBACK');client.release();scanLockHeld=false;
    if(live()){
      try{
        const combo=await comboJob;
        if(combo.error)executionErrors.push('Combo: '+String(combo.error).slice(0,180));
        if(combo.filled)submitted++;
        if(await upgradeVerifiedCombos(scanStarted))submitted++;
      }catch(e){executionErrors.push('Combo: '+String(e.message).slice(0,180));console.error('Post-fill combo execution deferred:',e)}
    }
    if(live()){
      try{await diagnoseUnfilledCombo(opportunities,filled)}catch(e){console.warn('Unfilled combo diagnostic deferred:',e.message)}
    }
    // The next scan may already have published newer counts. Preserve its
    // snapshot while accounting for fills completed by this invocation.
    await pool.query('UPDATE scan_status SET last_error=CASE WHEN last_scan<=$3 THEN $1 ELSE last_error END,orders_submitted=orders_submitted+$2 WHERE id=1',
      [executionErrors.length?executionErrors.slice(0,2).join('; ').slice(0,250):null,submitted,scanStarted]);
    try{await syncSettlementAlerts()}catch(e){console.error('Settlement alert scan failed:',e)}
    return {scanned,signals,submitted,active:active.length,discovered:discoveryCount,next:games.filter(g=>g.state.verifiedLive || (new Date(g.milestone.start_date).getTime()>Date.now()-3600000 && new Date(g.milestone.start_date).getTime()<Date.now()+3600000)).map(g=>g.milestone)};
  }catch(e){console.error('Scan failed:',e);
    if(scanLockHeld)await pool.query('UPDATE scan_status SET last_scan=now(),last_error=$1,scanned=$2,signals=$3 WHERE id=1',[String(e.message).slice(0,250),scanned,signals]);
    else await pool.query('UPDATE scan_status SET last_error=$1 WHERE id=1 AND last_scan<=$2',[String(e.message).slice(0,250),scanStarted]);
    return {error:e.message,scanned,signals,next:ms}}
  finally{if(scanLockHeld){await client.query('ROLLBACK');client.release()}}
}
async function refreshOpenClocks(){
  // Only the dashboard visitor requests this five-second refresh; the scanner
  // can spend longer evaluating orders without freezing the visible game clock.
  await ensureScoreTime();
  const claim=await pool.query(`UPDATE scan_status SET clock_refresh_at=clock_timestamp() WHERE id=1
    AND (clock_refresh_at IS NULL OR clock_refresh_at<now()-interval '20 seconds') RETURNING id`);
  if(!claim.rowCount)return;
  try{
    // Refresh the visible live scoreboard independently of the slower market
    // scan. This is bounded to four live-feed batches per dashboard refresh.
    const {rows}=await pool.query(`SELECT g.id,g.title,g.sport,g.sport_family,g.home_team_id,g.away_team_id FROM game_snapshots g
      WHERE g.status='live' AND g.sport_family<>'weather' AND g.sport_family ~* '^(hockey|soccer|football)_' AND g.scanned_at>now()-interval '15 minutes'
      ORDER BY g.scanned_at DESC LIMIT 80`);
    if(!rows.length)return;
    const milestones=rows.map(g=>({id:g.id,title:g.title,type:g.sport_family,details:{league:g.sport,home_team_id:g.home_team_id,away_team_id:g.away_team_id}}));
    const data=await liveBatch(milestones);
    await Promise.all(milestones.map(async m=>{
      const item=data.get(m.id);if(!item)return;
      const s=gameState(m,item);
      const final=/^(final|finished|complete|completed|closed|ended)$/.test(s.status);
      if(!s.verifiedLive&&!final)return;
      const soccer=/soccer/.test(s.type),baseball=/baseball/.test(s.type),tennis=/tennis/.test(s.type);
      const seconds=s.verifiedLive?(soccer&&Number.isFinite(s.matchRemainingSeconds)?s.matchRemainingSeconds:
        soccer&&Number.isFinite(s.soccerMinute)&&s.soccerMinute<90?(90-s.soccerMinute)*60:
        !baseball&&!tennis&&!soccer&&Number.isFinite(s.remainingSeconds)?s.remainingSeconds:null):null;
      const label=s.golf?'Round progress':/esports/.test(s.type)?'Match phase':/cricket/.test(s.type)?'Innings progress':soccer?'Regulation left':baseball?'Inning progress':tennis?'Set progress':s.sport==='NCAAB'?`Half ${s.period||'?'} left`:/hockey/.test(s.type)?`Period ${s.period||'?'} left`:/football|basketball/.test(s.type)?`Quarter ${s.period||'?'} left`:'Game clock';
      await pool.query(`UPDATE game_snapshots SET home=$2,away=$3,status=$4,time_left=$5,possession_side=$9,score_observed_at=clock_timestamp(),
        clock_observed_at=CASE WHEN clock_seconds IS DISTINCT FROM $6::integer OR period IS DISTINCT FROM $8::text OR status IS DISTINCT FROM $4::text
          THEN clock_timestamp() ELSE clock_observed_at END,
        clock_seconds=$6,clock_label=$7,period=$8
        WHERE id=$1 AND (scanned_at<clock_timestamp() OR status='live')
          AND (status IS DISTINCT FROM 'live' OR $4::text IS DISTINCT FROM 'live' OR period IS DISTINCT FROM $8::text OR clock_seconds IS NULL OR $6::integer IS NULL OR $6::integer<=clock_seconds)`,
        [m.id,s.scoreKnown?s.home:null,s.scoreKnown?s.away:null,s.verifiedLive?'live':'final',
          gameTimeLabel(s),storedClockSeconds(seconds,s.clockRunning),s.clockRunning===false?`${label} · paused`:label,String(s.period||''),s.possessionSide]);
    }));
  }catch(e){console.warn('Dashboard clock refresh deferred:',e.message)}
}
// When account/position APIs delay the full dashboard, the sports panel still
// has a fast, read-only DB-backed feed. Neither this path nor the catalog
// projection performs an orderbook lookup or grants trading eligibility.
// External scores/periods/clocks become visible as soon as the 30-second
// worker independently verifies a fixture, including when Kalshi's game
// status is behind. These are informational values, not purchase proof.
const DASHBOARD_GAMES_SQL=`SELECT g.id,g.title,g.sport,
    CASE WHEN e.game_id IS NOT NULL THEN e.home ELSE g.home END AS home,
    CASE WHEN e.game_id IS NOT NULL THEN e.away ELSE g.away END AS away,
    g.possession_side,
    CASE WHEN e.game_id IS NOT NULL THEN 'live' ELSE g.status END AS status,
    COALESCE(NULLIF(e.time_left,''),g.time_left) AS time_left,
    GREATEST(g.scanned_at,COALESCE(e.checked_at,g.scanned_at)) AS scanned_at,
    CASE WHEN e.game_id IS NOT NULL THEN e.checked_at ELSE g.score_observed_at END AS score_observed_at,
    g.signals
  FROM game_snapshots g
  LEFT JOIN sports_external_observations e ON e.game_id=g.id
    AND e.status='live' AND e.checked_at>now()-interval '75 seconds'
    AND g.status<>'final'
  WHERE ((g.status IN ('live','inprogress','started')
    AND GREATEST(g.score_observed_at,g.scanned_at)>now()-interval '15 minutes')
    OR e.game_id IS NOT NULL)
    AND g.sport_family ~* '^(hockey|soccer|football)_'
  ORDER BY jsonb_array_length(g.signals) DESC,g.title`;
async function dashboardDiscovery(){
  return pool.query("SELECT milestones FROM sports_discovery_cache WHERE id=1 AND discovered_at>now()-interval '15 minutes'")
    .catch(error=>{console.warn('Dashboard game catalog unavailable:',error.message);
      return {rows:[],error:'Schedule catalog temporarily unavailable'};});
}
function dashboardFreshness(game,now=Date.now()){
  game.stale=now-Date.parse(game.scanned_at)>30000;
  game.scoreStale=game.home==null||game.away==null||
    now-Date.parse(game.score_observed_at||game.scanned_at)>60000;
  if(game.stale)for(const signal of game.signals||[])
    signal.execution=signal.strategy==='watch'&&signal.title==='Commanding lead watch'?
      signal.execution+'; last catalog result is older':
      signal.execution==='Eligible for final verification'?
        'Market snapshot is over 30 seconds old; live price and verification status need refresh':
        'Last market result: '+signal.execution;
  return game;
}
async function dashboardGamesFeed(){
  await ensureExternalSportsObservations();
  const [snap,stats,discovery,terminal]=await Promise.all([
    pool.query(DASHBOARD_GAMES_SQL),pool.query('SELECT * FROM scan_status WHERE id=1'),
    dashboardDiscovery(),pool.query(`SELECT id FROM game_snapshots
      WHERE status='final' AND scanned_at>now()-interval '24 hours'
        AND sport_family ~* '^(hockey|soccer|football)_'`)
  ]);
  // Final games must not reappear under "awaiting live score" merely because
  // Kalshi's discovery catalog still labels their milestone in progress.
  const excludeIds=new Set([...snap.rows,...terminal.rows].map(game=>game.id));
  const upcoming=upcomingScannedGames(discovery.rows[0]?.milestones,{excludeIds});
  return {games:snap.rows.map(game=>dashboardFreshness(game)),
    upcoming,discoveryError:discovery.error||null,scan:stats.rows[0]||null};
}
let recentDashboardPositions=null;
const dashboardDeadline=ms=>new Promise(resolve=>setTimeout(()=>resolve(null),ms));
async function state(){
  await ensureExternalSportsObservations();
  await ensureScoreTime();
  await ensureMentionTables();
  await pool.query(`CREATE TABLE IF NOT EXISTS combo_diagnostics (id bigserial PRIMARY KEY,
    checked_at timestamptz NOT NULL DEFAULT now(),leg_tickers jsonb NOT NULL,
    collection_ticker text,status text NOT NULL,detail text)`);
  const [snap,stats,attempts,mentionStatus,discovery,terminal]=await Promise.all([
  pool.query(DASHBOARD_GAMES_SQL),
  pool.query('SELECT * FROM scan_status WHERE id=1'),
  pool.query(`SELECT a.market_ticker,a.game_id,a.sport,a.strategy,a.reason,a.combo_legs,a.fill_count,a.limit_price,g.status AS game_status,g.title AS game_title,g.signals AS game_signals,g.sport_family,g.possession_side,g.home AS home_score,g.away AS away_score,GREATEST(g.score_observed_at,g.scanned_at) AS score_scanned_at,g.clock_seconds,g.clock_label,g.clock_observed_at,g.time_left,
    verified.game->>'home' AS purchase_home,verified.game->>'away' AS purchase_away
    FROM trade_attempts a LEFT JOIN game_snapshots g ON g.id=a.game_id
    LEFT JOIN LATERAL (SELECT v.evidence->'game' AS game FROM verification_records v
      WHERE a.sport ILIKE '%tennis%' AND v.market_ticker=a.market_ticker AND v.passed=true AND v.created_at<=a.created_at
      ORDER BY v.created_at DESC LIMIT 1) verified ON true
    WHERE a.status='filled' ORDER BY a.created_at DESC`),
  pool.query('SELECT checked_at,stats FROM mention_scan_status WHERE id=1'),
  dashboardDiscovery(),
  pool.query(`SELECT id FROM game_snapshots WHERE status='final'
    AND scanned_at>now()-interval '24 hours'
    AND sport_family ~* '^(hockey|soccer|football)_'`),
]);
  const upcoming=upcomingScannedGames(discovery.rows[0]?.milestones,{
    excludeIds:new Set([...snap.rows,...terminal.rows].map(game=>game.id))});
  const comboGameIds=[...new Set(attempts.rows.flatMap(o=>Array.isArray(o.combo_legs)?o.combo_legs.map(l=>l.game_id).filter(Boolean):[]))];
  const comboScores=new Map(comboGameIds.length?(await pool.query(`SELECT id,home,away,status,
    COALESCE(score_observed_at,scanned_at) AS observed_at FROM game_snapshots WHERE id=ANY($1::text[])`,[comboGameIds])).rows.map(g=>[g.id,g]):[]);
  const checked=new Map();
  const awaiting=[...new Set(snap.rows.flatMap(g=>(g.signals||[]).filter(s=>s.execution==='Awaiting score verification'||s.verification_wait||
    s.strategy==='over'&&Number(s.ask)>0&&Number(s.ask)<1&&Number(s.ask_size)>0).map(s=>s.ticker)))];
  if(awaiting.length){
    const {rows}=await pool.query(`SELECT DISTINCT ON (market_ticker) market_ticker,passed,created_at,evidence->>'mode' AS mode,
      evidence->>'independentUnavailable' AS independent_unavailable,evidence->>'externalVerified' AS external_verified,
      evidence->'game'->>'verificationIssue' AS verification_issue
      FROM verification_records WHERE market_ticker=ANY($1) AND created_at>now()-interval '5 minutes'
      ORDER BY market_ticker,created_at DESC`,[awaiting]);
    for(const row of rows)checked.set(row.market_ticker,row);
    for(const game of snap.rows)for(const signal of game.signals||[]){
      const result=checked.get(signal.ticker);
      if(completedOverWait(signal,result)){
        signal.execution='Both external checks passed; ask, cash and profit still required';
        signal.verification_checked_at=result.created_at;
        delete signal.verification_wait;
      }
      if(signal.execution==='Awaiting score verification'&&result&&new Date(result.created_at).getTime()>=new Date(game.scanned_at).getTime()){
        signal.execution=verificationStatus(result);
        signal.verification_checked_at=result.created_at;
      }
    }
  }
  if(snap.rows.length){
    const {rows}=await pool.query(`SELECT market_ticker,game_id,initial_at,last_seen,first_external_at,first_external_id,contract,initial_state
      FROM over_verification_windows WHERE game_id=ANY($1::text[])`,[snap.rows.map(game=>game.id)]);
    const windows=new Map(rows.map(row=>[row.market_ticker,row]));
    const now=Date.now();
    for(const game of snap.rows)for(const signal of game.signals||[]){
      const row=windows.get(signal.ticker),window=row?.game_id===game.id?row:null;
      if(!signal.verification_wait&&(!window||signal.strategy!=='over'||signal.execution==='Already filled'))continue;
      if(signal.execution==='Both external checks passed; ask, cash and profit still required')continue;
      let timing=null;
      if(window)try{timing=overTiming(window,window.initial_state,window.contract,now)}catch{}
      const progress=verificationWindowStatus(signal.verification_wait?signal:{...signal,verification_wait:{}},window,timing,now,checked.get(signal.ticker));
      if(!progress)continue;
      signal.execution=progress.execution;
      if(progress.checkedAt)signal.verification_checked_at=progress.checkedAt;
      if(progress.wait)signal.verification_wait=progress.wait;
      else delete signal.verification_wait;
    }
  }
  for(const game of snap.rows){
    // Early games can be intentionally deferred while the live score keeps
    // updating. A newer global scan is not evidence this game's market failed.
    dashboardFreshness(game);
  }
  let balance=null,positions=null,accountError=null,positionsError=null,balanceStale=false,balanceAsOf=null;
  if(configured()){
    await pool.query(`CREATE TABLE IF NOT EXISTS dashboard_positions_cache (
      id integer PRIMARY KEY,positions jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now())`);
    const [balanceResult,positionsResult,cachedBalanceResult]=await Promise.allSettled([
      Promise.race([accountBalance(),dashboardDeadline(8000)]),
      Promise.race([allOpenPositions().then(value=>{
        recentDashboardPositions={value,at:Date.now()};
        void pool.query(`INSERT INTO dashboard_positions_cache(id,positions,updated_at) VALUES(1,$1,now())
          ON CONFLICT(id) DO UPDATE SET positions=EXCLUDED.positions,updated_at=now()`,[JSON.stringify(value)]).catch(e=>console.warn('Dashboard position cache deferred:',e.message));
        return value;
      }),dashboardDeadline(4000)]),
      pool.query(`SELECT balance_json,updated_at FROM account_cache
        WHERE id=1 AND updated_at>now()-interval '5 minutes'`)
    ]);
    const liveBalance=balanceResult.status==='fulfilled'?balanceResult.value:null;
    if(liveBalance&&liveBalance.balance!=null&&liveBalance.portfolio_value!=null&&Number.isFinite(Number(liveBalance.balance))&&Number.isFinite(Number(liveBalance.portfolio_value))){balance=liveBalance;balanceAsOf=liveBalance.as_of||new Date().toISOString();}
    else{
      accountError=balanceResult.status==='rejected'?String(balanceResult.reason?.message||balanceResult.reason):
        liveBalance?'Kalshi returned an incomplete balance response':'Live balance is taking longer than usual; retrying';
      const cached=cachedBalanceResult.status==='fulfilled'?cachedBalanceResult.value.rows[0]:null;
      const value=cached?.balance_json;
      if(value&&value.balance!=null&&value.portfolio_value!=null&&Number.isFinite(Number(value.balance))&&Number.isFinite(Number(value.portfolio_value))){
        balance=value;balanceStale=true;balanceAsOf=cached.updated_at;
        accountError='Live balance delayed; showing the last verified balance';
      }
    }
    if(positionsResult.status==='fulfilled')positions=positionsResult.value||
      (recentDashboardPositions&&Date.now()-recentDashboardPositions.at<60000?recentDashboardPositions.value:null);
    else positionsError=String(positionsResult.reason?.message||positionsResult.reason);
    if(positions&&!positionsResult.value)positionsError='Live positions delayed; showing recent holdings';
    if(!positions){
      const {rows}=await pool.query(`SELECT positions FROM dashboard_positions_cache
        WHERE id=1 AND updated_at>now()-interval '90 seconds'`);
      if(rows.length){positions=rows[0].positions;positionsError='Live positions delayed; showing recent holdings';}
      else if(!positionsError)positionsError='Live positions are taking longer than usual; retrying';
    }
  }else accountError='Kalshi credentials are missing from the Neon function environment';
  const open=new Set((positions?.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)!==0).map(p=>p.ticker));
  const positive=new Set((positions?.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)>0).map(p=>p.ticker));
  const negative=new Set((positions?.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)<0).map(p=>p.ticker));
  const {rows:comboIssues}=await pool.query(`SELECT checked_at,leg_tickers,status,detail FROM combo_diagnostics
    WHERE status IN ('no_compatible_collection','no_executable_quote','insufficient_cash') AND checked_at>now()-interval '10 minutes'
    ORDER BY checked_at DESC LIMIT 20`);
  const managed=positions?attempts.rows.filter(o=>['no','mention_no'].includes(o.strategy)?negative.has(o.market_ticker):positive.has(o.market_ticker)).map(o=>{
    const position=(positions.market_positions||[]).find(p=>p.ticker===o.market_ticker);
    const count=Math.abs(Number(position?.position_fp||0));
    const exposure=Number(position?.market_exposure_dollars),fees=Number(position?.fees_paid_dollars);
    const actual=position?.market_exposure_dollars!=null&&position?.fees_paid_dollars!=null&&
      Number.isFinite(exposure)&&Number.isFinite(fees);
    const allocated=actual?Math.ceil(exposure*100)+Math.ceil(fees*100):Math.ceil(count*Number(o.limit_price)*100);
    return {...o,...(['no','mention_no'].includes(o.strategy)?{external_position:true,managed_no:true,side:'NO',market_title:String(o.reason||o.market_ticker).replace(/^NO /,'')}:{}),
      combo_legs:Array.isArray(o.combo_legs)?o.combo_legs.map(l=>({...l,score:comboScores.get(l.game_id)||null})):o.combo_legs,position,fill_count:count,allocated_cents:allocated,
      potential_profit_cents:actual?Math.floor(count*100-allocated):netSettlementProfitCents(count,Number(o.limit_price),2)};
  }):[];
  const orders=positions?[...managed,...untrackedOpenPositions(positions.market_positions,
    new Set(managed.map(o=>o.market_ticker)),snap.rows,attempts.rows)].sort((a,b)=>
      (b.potential_profit_cents??-Infinity)-(a.potential_profit_cents??-Infinity)):[];
  for(const o of orders){
    o.new_entry_allowed=allowsNewEntry({sport:o.sport,sport_family:o.sport_family},
      {ticker:o.market_ticker},o.combo_legs);
    if(o.external_position)continue;
    o.selected_name=o.strategy==='lead'?selectedTeamName(o):
      String(o.reason||'').match(/\bby ([^;]+);/)?.[1]||null;
    o.selected_side=selectedTeamSide(o);
    delete o.game_signals;
    delete o.purchase_home;
    delete o.purchase_away;
    delete o.position;
  }
  const comboIssue=comboIssues.find(issue=>!(issue.status==='insufficient_cash'&&Number(balance?.balance)>=100)&&issue.leg_tickers.length>=2&&
    issue.leg_tickers.every(ticker=>open.has(ticker)))||null;
  if(comboIssue)comboIssue.leg_names=comboIssue.leg_tickers.map(ticker=>orders.find(o=>o.market_ticker===ticker)?.game_title||ticker);
  return {live:live(),exitOnly:exitOnly(),credentials:configured(),balance,balanceStale,balanceAsOf,accountError,positionsError,positionsStale:Boolean(positions&&positionsError),games:snap.rows,upcoming,discoveryError:discovery.error||null,scan:stats.rows[0],weather:{disabled:true,series:0,eligible:0},mentions:{configured:Boolean(process.env.MENTION_OFFICIAL_SOURCES),...(mentionStatus.rows[0]||{})},comboIssue,orders};
}
async function settlementAlerts(since){
  const {rows}=await pool.query(`SELECT id,ticker,profit_cents,settled_time,created_at FROM settlement_alerts WHERE id>$1 AND created_at>now()-interval '2 days' ORDER BY id LIMIT 50`,[since]);
  return rows;
}
async function handleRequest(req){const url=new URL(req.url);
  if(req.method==='GET'&&url.pathname==='/health')return json({ok:true,live:live(),exitOnly:exitOnly(),credentials:configured(),mentionsConfigured:Boolean(process.env.MENTION_OFFICIAL_SOURCES),tradingSwitch:process.env.LIVE_TRADING==='true'?'on':'off',revision:'score-profit-alias-20261123',verification:{primary:'ESPN',fallback:'NHL, BBC Sport, or NFL after ESPN absence and retry',espnRetries:1}});
  if(req.method==='GET'&&url.pathname==='/manifest.webmanifest')return response(manifest,'application/manifest+json');
  if(req.method==='GET'&&url.pathname==='/sw.js')return new Response(worker,{headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'no-store','service-worker-allowed':'/','x-content-type-options':'nosniff'}});
  if(req.method==='GET'&&/^\/icon-(192|512)\.png$/.test(url.pathname))return response(Buffer.from(icons[Number(url.pathname.match(/\d+/)[0])],'base64'),'image/png');
  if(req.method==='POST'&&url.pathname==='/mentions/tick'){
    if(!req.headers.get('x-neon-trigger-invocation-id'))return json({error:'Forbidden'},403);
    return json(await withApiPriority('background',()=>scanOfficialMentions()));
  }
  if(req.method==='POST'&&url.pathname==='/tick/fast'){
    if(!req.headers.get('x-neon-trigger-invocation-id'))return json({error:'Forbidden'},403);
    return json(await runFastSportsTick());
  }
  if(req.method==='POST'&&url.pathname==='/tick/near'){
    if(!req.headers.get('x-neon-trigger-invocation-id'))return json({error:'Forbidden'},403);
    return json(await runNearSportsTick());
  }
  if(req.method==='POST'&&(url.pathname==='/tick'||url.pathname==='/tick/discovery')){
    if(!req.headers.get('x-neon-trigger-invocation-id'))return json({error:'Forbidden'},403);
    // Neon cron has minute resolution. Short invocations keep the three-second loop alive
    // without relying on one function instance surviving for a full quarter hour.
    const now=Date.now();const until=Math.min(now+55000,(Math.floor(now/60000)+1)*60000-2000);let cached=null,discoveryCount,cycles=0,last={};
    // The discovery worker does not run or await urgent scans.
    await ensureLeadWatch();
    const {rows:knownLive}=await pool.query(`SELECT w.milestone FROM lead_watch_milestones w
      JOIN game_snapshots g ON g.id=w.game_id
      WHERE w.updated_at>now()-interval '30 minutes' AND g.status='live'
        AND g.scanned_at>now()-interval '30 minutes'
        AND g.sport_family ~* '^(hockey|soccer|football)_'
        ORDER BY w.updated_at DESC`);
    let discovered=null,discoveryError=null,discoveryApplied=false;
    const discoveryJob=withApiPriority('background',()=>milestones())
      .then(found=>{discovered=found}).catch(error=>{discoveryError=error});
    // Newly listed football, soccer and hockey games must not be eclipsed by
    // the old live-watch set. Read the already refreshed catalog without waiting
    // for another multi-page Kalshi discovery before scanning current games.
    const {rows:previousCatalog}=await pool.query(
      "SELECT milestones FROM sports_discovery_cache WHERE id=1 AND discovered_at>now()-interval '10 minutes'");
    cached=mergeScannerMilestones(knownLive.map(row=>row.milestone),
      previousCatalog[0]?.milestones);
    if(!cached.length){await discoveryJob;if(discovered){cached=discovered;discoveryCount=discovered.length;discoveryApplied=true}}
    try{
      // Discovery is scheduled every two minutes: never repeat its costly
      // comprehensive scan inside the same one-minute cron invocation.
      while(Date.now()<until&&cycles<1){
        if(discovered&&!discoveryApplied){
          cached=mergeScannerMilestones(cached,discovered);discoveryCount=discovered.length;discoveryApplied=true;
        }
        if(discoveryError&&!cached.length)throw discoveryError;
        const begun=Date.now();last=await scan(cached,discoveryCount);cycles++;
        if(last.next)cached=last.next;if(last.discovered!=null)discoveryCount=last.discovered;
        if(last.error && !/Kalshi 429 /.test(last.error) || !last.error && !last.active)break;
        const pause=Math.max(0,3000-(Date.now()-begun));if(Date.now()+pause>=until)break;
        await new Promise(resolve=>setTimeout(resolve,pause));
      }
    }finally{
      await discoveryJob;
      if(discoveryError)console.warn('Sports discovery deferred:',discoveryError.message);
    }
    const {next,...summary}=last;return json({...summary,cycles});
  }
  if(req.method==='GET'&&url.pathname==='/login')return dashboardAuth(req)?Response.redirect(new URL('/',url),303):response(loginPage(),'text/html; charset=utf-8');
  if(req.method==='POST'&&url.pathname==='/login'){
    const origin=req.headers.get('origin');
    if((origin&&origin!==url.origin)||!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return json({error:'Forbidden'},403);
    const raw=await req.text();if(raw.length>512)return json({error:'Invalid sign-in'},400);
    const form=new URLSearchParams(raw);
    if(!checkCredentials(form.get('username'),form.get('password'),process.env.DASHBOARD_PASSWORD))return new Response(loginPage(true),{status:401,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
    return new Response(null,{status:303,headers:{location:'/', 'set-cookie':sessionCookie(process.env.DASHBOARD_PASSWORD,Date.now(),url.protocol==='https:'),'cache-control':'no-store'}});
  }
  if(!dashboardAuth(req))return ['/', '/history'].includes(url.pathname)?new Response(null,{status:303,headers:{location:'/login','cache-control':'no-store'}}):json({error:'Sign in required'},401);
  try{
    if(req.method==='POST'&&url.pathname==='/api/sell'){
      if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403);
      const raw=await req.text();if(raw.length>512)return json({error:'Invalid sale'},400);
      return await manualSell(JSON.parse(raw));
    }
    if(req.method==='GET'&&url.pathname==='/api/buy-quote'){
      if(!live())return json({error:'New buying is paused'},403);
      const ticker=url.searchParams.get('ticker'),amount=Number(url.searchParams.get('amount_cents'));
      if(!/^[A-Z0-9-]{1,180}$/.test(ticker||'')||!Number.isSafeInteger(amount)||amount<1)return json({error:'Invalid purchase quote'},400);
      if(!allowsNewEntry(null,{ticker}))return json({error:entryExclusionReason(null,{ticker})},409);
      const current=await currentManualBuy(ticker,amount);
      if(current.botNoRestricted)return json({error:current.quote.reason},409);
      const quote=manualPositionQuote(current.market,current.book,current.position,current.account,amount,Number(current.account.balance),current.fees);
      if(Date.now()-current.checkedAt>30000)return json({error:'Purchase quote expired; refresh before confirming'},409);
      return quote.count?json({quote,checked_at:new Date(current.checkedAt).toISOString()}):json({error:quote.reason},409);
    }
    if(req.method==='POST'&&url.pathname==='/api/buy'){
      if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403);
      const raw=await req.text();if(raw.length>1024)return json({error:'Invalid purchase'},400);
      return await manualBuyPosition(JSON.parse(raw));
    }
    if(req.method==='POST'&&url.pathname==='/api/combo-buy'){
      if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403);
      const raw=await req.text();if(raw.length>512)return json({error:'Invalid combo purchase'},400);
      return await manualBuyCombo(JSON.parse(raw));
    }
    if(req.method==='GET'&&url.pathname==='/api/push-key')return json({key:pushIdentity().publicBase64});
    if(req.method==='GET'&&url.pathname==='/api/alerts'){
      const since=Number(url.searchParams.get('since'))||0;
      if(!Number.isFinite(since)||since<0)return json({error:'Invalid cursor'},400);
      return json({alerts:await settlementAlerts(since)});
    }
    if(req.method==='POST'&&url.pathname==='/api/push-subscription'){
      if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403);
      const raw=await req.text();if(raw.length>4096)return json({error:'Subscription too large'},413);
      let subscription;try{subscription=validateSubscription(JSON.parse(raw))}catch{return json({error:'Invalid subscription'},400)}
      await pool.query('INSERT INTO push_subscriptions(endpoint,subscription) VALUES($1,$2) ON CONFLICT(endpoint) DO UPDATE SET subscription=EXCLUDED.subscription',[subscription.endpoint,JSON.stringify(subscription)]);
      return json({ok:true});
    }
    if(req.method==='DELETE'&&url.pathname==='/api/push-subscription'){
      if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403);
      const raw=await req.text();if(raw.length>4096)return json({error:'Subscription too large'},413);
      let subscription;try{subscription=validateSubscription(JSON.parse(raw))}catch{return json({error:'Invalid subscription'},400)}
      await pool.query('DELETE FROM push_subscriptions WHERE endpoint=$1',[subscription.endpoint]);return json({ok:true});
    }
    if(req.method==='POST'&&url.pathname==='/api/push-test'){
      if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Forbidden'},403);
      const raw=await req.text();if(raw.length>4096)return json({error:'Subscription too large'},413);
      let subscription;try{subscription=validateSubscription(JSON.parse(raw))}catch{return json({error:'Invalid subscription'},400)}
      const registered=await pool.query('SELECT subscription FROM push_subscriptions WHERE endpoint=$1',[subscription.endpoint]);
      if(!registered.rowCount)return json({error:'This device is not subscribed'},404);
      const code=await deliverPush(registered.rows[0].subscription,{type:'test-notification',id:'test',body:'Your K notifications are ready.'},pushIdentity());
      if(code===404||code===410){await pool.query('DELETE FROM push_subscriptions WHERE endpoint=$1',[subscription.endpoint]);return json({error:'Push subscription expired; tap the bell to subscribe again'},410)}
      return code===201||code===202?json({ok:true}):json({error:`Push provider rejected delivery (${code})`},502);
    }
    if(req.method==='GET'&&url.pathname==='/api/games')return json(await dashboardGamesFeed());
    if(req.method==='GET'&&url.pathname==='/api/state'){
      const since=Number(url.searchParams.get('since'))||0;
      if(!Number.isFinite(since)||since<0)return json({error:'Invalid cursor'},400);
      // A live-feed refresh can outlast the browser's 12-second state timeout.
      // Allow a short update, then return the cached snapshot while it finishes.
      await Promise.race([refreshOpenClocks().catch(e=>console.warn('Dashboard clock refresh deferred:',e.message)),
        new Promise(resolve=>setTimeout(resolve,1500))]);
      const [snapshot,alerts]=await Promise.all([state(),settlementAlerts(since).catch(e=>{console.error('Dashboard alerts unavailable:',e);return null})]);
      return json({...snapshot,alerts});
    }
    if(req.method==='GET'&&url.pathname==='/api/sell-quotes'){
      const tickers=[...new Set(url.searchParams.getAll('ticker'))];
      if(!tickers.length||tickers.length>20||tickers.some(t=>!/^[A-Z0-9-]{1,180}$/.test(t)))return json({error:'Invalid tickers'},400);
      const positions=await allOpenPositions();
      const held=new Map((positions.market_positions||[]).filter(p=>Number(p.position_fp??p.position??0)>0).map(p=>[p.ticker,p]));
      const {rows}=await pool.query('SELECT DISTINCT ON (market_ticker) market_ticker,strategy,reason,limit_price,combo_legs FROM trade_attempts WHERE status=$1 AND market_ticker=ANY($2::text[]) ORDER BY market_ticker,created_at DESC',['filled',tickers]);
      const attempts=new Map(rows.map(o=>[o.market_ticker,o]));
      const account=tickers.some(t=>attempts.get(t)?.combo_legs)?await accountBalance():null;
      const results=await Promise.allSettled(tickers.filter(t=>held.has(t)&&attempts.has(t)).map(async ticker=>{
        const {quote,market,book,checkedAt}=await currentSell(ticker,positions,true),attempt=attempts.get(ticker);
        const legsHeld=!attempt.combo_legs||attempt.combo_legs.every(l=>held.has(l.market_ticker));
        const buy=attempt.combo_legs&&!allowsNewEntry(null,market,attempt.combo_legs)?
          {reason:entryExclusionReason(null,market,attempt.combo_legs)}:
          attempt.combo_legs&&!legsHeld?{reason:'A combo leg is no longer held'}:attempt.combo_legs?manualComboQuote(market,book,held.get(ticker),account,
          comboHeldFraction(attempt.combo_legs),shardCash(account,marketShard({},market))??0):null;
        const fees=await currentFeeSpec(market),estimate=cashoutEstimate(held.get(ticker),quote,fees);
        return {ticker,sell_status:quote?(quote.partial?'Bid depth covers only part of this position':'Live bid depth covers the position'):'No executable YES bid available',
          checked_at:new Date(checkedAt).toISOString(),sell_quote:quote,sell_profit_cents:estimate?.profit_cents??null,
          sell_value_cents:estimate?.net_cents??null,sell_gross_cents:estimate?.gross_cents??null,sell_fee_cents:estimate?.estimated_fee_cents??null,
          sell_held_count:Number(held.get(ticker).position_fp??held.get(ticker).position),
          combo_buy_quote:buy?.count?buy:null,combo_buy_status:attempt.combo_legs?(buy?.count?'YES seller available':buy?.reason||'No YES seller available'):null};
      }));
      const requested=tickers.filter(t=>held.has(t)&&attempts.has(t));
      return json({quotes:results.map((r,i)=>r.status==='fulfilled'?r.value:{ticker:requested[i],sell_quote:null,sell_profit_cents:null,sell_status:'Quote request failed; retrying',quote_error:true,checked_at:new Date().toISOString()})});
    }
    if(req.method==='GET'&&url.pathname==='/api/history'){
      const beforeTime=url.searchParams.get('before_time'),beforeId=url.searchParams.get('before_id');
      const filter=url.searchParams.get('filter')||'all',view=url.searchParams.get('view')||'today';
      if(!['all','profit','loss'].includes(filter))return json({error:'Invalid history filter'},400);
      if(!['today','full'].includes(view))return json({error:'Invalid history view'},400);
      if(Boolean(beforeTime)!==Boolean(beforeId)||beforeTime&&(!Number.isFinite(new Date(beforeTime).getTime())||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(beforeId)))return json({error:'Invalid history cursor'},400);
      const cutoff=`SELECT GREATEST(((CASE WHEN (now() AT TIME ZONE 'America/Chicago')::time < time '12:15'
        THEN (now() AT TIME ZONE 'America/Chicago')::date-1 ELSE (now() AT TIME ZONE 'America/Chicago')::date
        END)+time '12:15') AT TIME ZONE 'America/Chicago',
        COALESCE((SELECT reset_at FROM history_view_config WHERE id=1),'-infinity'::timestamptz)) AS starts_at`;
      await ensureAccountHistoryTables((...args)=>pool.query(...args));
      await ensureVerifiedPositionTables((...args)=>pool.query(...args));
      const [{rows},{rows:[summary]},{rows:[coverage]}]=await Promise.all([
        pool.query(accountHistoryListSQL(cutoff),[beforeTime||null,beforeId||null,filter,view]),
        pool.query(accountHistorySummarySQL(cutoff),[view]),
        pool.query(`SELECT phase,last_completed,last_error,
          (SELECT count(*) FROM account_history_fills) AS imported_fills,
          (SELECT count(*) FROM account_realized_history) AS account_markets,
          (SELECT count(*) FROM account_position_realized_history p
             JOIN account_position_history_publish v
               ON v.id=1 AND v.published_at=p.source_completed_at) AS verified_positions,
          (SELECT count(*) FROM (SELECT DISTINCT ticker FROM account_history_fills f
             WHERE NOT EXISTS(SELECT 1 FROM account_realized_history a WHERE a.ticker=f.ticker)
               AND NOT EXISTS(SELECT 1 FROM account_position_realized_history p
                 JOIN account_position_history_publish v ON v.id=1 AND v.published_at=p.source_completed_at
                 WHERE p.ticker=f.ticker)) unresolved) AS unresolved_markets
          FROM account_history_sync WHERE id=1`)
      ]);
      const history=rows.slice(0,50),last=history.at(-1);
      return json({history:history.map(({sport,teams,occurred_at,profit_cents})=>({sport,teams,occurred_at,profit_cents})),
        summary,coverage:coverage||{phase:'pending'},
        next:rows.length>50?{before_time:last.occurred_at,before_id:last.id}:null});
    }
    if(req.method==='GET'&&url.pathname==='/history')return new Response(historyPage,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':"default-src 'self'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'",'x-content-type-options':'nosniff'}});
    if(req.method==='GET'&&url.pathname==='/')return new Response(page,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':"default-src 'self'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; manifest-src 'self'; base-uri 'none'; frame-ancestors 'none'",'x-content-type-options':'nosniff'}})
  }catch(e){if(e.code==='LOCAL_EXTERNAL_VERIFICATION_REQUIRED')return json({error:e.message},409);console.error(e);return json({error:'Service unavailable'},503)}
  return json({error:'Not found'},404);
}
export default {fetch:req=>withApiPriority(/^\/api\/(?:state|sell-quotes|sell|combo-buy|buy|buy-quote)(?:$|\?)/.test(new URL(req.url).pathname)?'interactive':'normal',()=>fillComboQueue.run(()=>handleRequest(req)))};
