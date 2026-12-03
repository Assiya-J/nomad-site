import {previousUtcDay,collectDayActivity,validateEndpointContracts,publishDailyPair} from './activity-export.mjs';
import {CloudError,validateSummaryContracts,assertFreshResult} from './cloud-http.mjs';
import {buildSummary} from './summary-builder.mjs';
import {collectMeta} from './meta-cloud.mjs';
export async function collectCloud({posthog,summaryConfig,activityConfig,previousSummary,previousMeta,now=new Date(),metaAuthorized=false,metaToken,fetcher=fetch}){
 const asOf=previousUtcDay(now),generatedAt=now.toISOString();let stage='definitions';
 try{
  const definitions=await posthog.definitions();
  validateSummaryContracts(summaryConfig,definitions);validateEndpointContracts(activityConfig,definitions);
  const results={};
  for(const [key,source]of Object.entries(summaryConfig.sources)){
   stage='summary:'+key;
   const result=await posthog.run(source);
   assertFreshResult(result,source,asOf);results[key]=result;
  }
  stage='activity';
  let pages=0;
  const activity=await collectDayActivity({asOf,generatedAt,daysBack:30,pageSize:250,onPage:()=>{pages++;},
   readPage:(kind,page)=>posthog.run({...activityConfig.endpoints[kind],version:activityConfig.versions[kind]},page)});
  stage='reconciliation';
  const built=buildSummary({previous:previousSummary,activity,results,asOf,generatedAt});
  let meta={status:'not_configured',date:previousSummary.meta.date},metaFile=null;
  try{
   const fresh=await collectMeta({token:metaToken,authorized:metaAuthorized,previous:previousMeta,now,fetcher});
   meta={status:fresh.status,date:fresh.date||previousSummary.meta.date};
   if(fresh.status==='success'){
    if(fresh.home.date<previousSummary.meta.date)throw new CloudError('META_HOME_SNAPSHOT_NEWER');
    built.summary.meta=fresh.home;metaFile=JSON.stringify(fresh.snapshot,null,2)+'\n';
   }
  }catch(error){meta={status:'failed',date:previousSummary.meta.date,code:safeCode(error)};}
  stage='validation';
  const files=await publishDailyPair({activity,summary:built.summary,headlineDays:built.headlineDays,
   readCurrent:async()=>({head:'validated-input',summary:previousSummary}),writeFiles:async({files})=>files});
  if(metaFile)files['product-pulse/data/meta.json']=metaFile;
  if(/hemily-account-v1-|@|app_instance_id|distinct_id|result_id|request_id|transcript/.test(JSON.stringify(activity)))throw new CloudError('PUBLIC_ACTIVITY_PRIVACY_CHECK_FAILED');
  const report={version:1,status:meta.status==='failed'?'partial':'success',mode:'collect',as_of:asOf,generated_at:generatedAt,
   posthog:{status:'success',activity_accounts:activity.accounts.length,pages,apps:built.summary.apps.map(a=>({id:a.id,active:a.active,opened:a.opened,retention:{d1:a.retention.d1,d7:a.retention.d7,d30:a.retention.d30}}))},
   meta,subscriptions:{status:'preserved',as_of:built.summary.subscriptions.as_of,verified_ledger:false},
   files:Object.keys(files),publication:{status:'not_requested'}};
  return {files,summary:built.summary,activity,report};
 }catch(error){if(!error.stage)error.stage=stage;throw error;}
}
export function safeCode(error){return typeof error?.code==='string'&&/^[A-Z0-9_]{1,80}$/.test(error.code)?error.code:'COLLECTION_VALIDATION_FAILED';}
export function failedReport(error,now=new Date()){
 return {version:1,status:'failed',generated_at:now.toISOString(),as_of:previousUtcDay(now),
  stage:typeof error?.stage==='string'&&/^[a-z0-9_:]{1,80}$/.test(error.stage)?error.stage:'startup',code:safeCode(error),publication:{status:'not_started'}};
}
