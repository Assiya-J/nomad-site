// Direct read-only Graph API access. Never reads .env or follows API-provided URLs.
import {shiftUtcDay} from './activity-export.mjs';
import {CloudError,fetchJSON} from './cloud-http.mjs';
const ORIGIN='https://graph.facebook.com',VERSION='v26.0',ACCOUNT='act_1837215140643072';
const INSTALL=['mobile_app_install','app_install','omni_app_install'];
const STATUSES=['ACTIVE','PAUSED','DELETED','ARCHIVED','CAMPAIGN_PAUSED','ADSET_PAUSED','IN_PROCESS','WITH_ISSUES','PENDING_REVIEW','DISAPPROVED'];
const PLATFORMS=new Set(['facebook','instagram','audience_network','messenger','threads','whatsapp']);
export function classifyProduct(...names){
 const text=names.join(' ').toLowerCase();
 for(const [needles,name]of [[['hemily'],'Hemily'],[['algo'],'Algopelago'],[['hum'],'Hum'],[['stock','tradr'],'Stock Pulse'],[['fit'],'Fit Journal']])if(needles.some(n=>text.includes(n)))return name;
 return 'Other';
}
export function dayInZone(now,zone){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
function number(value){
 const n=Number(value??0);if(!Number.isSafeInteger(n)||n<0)throw new CloudError('META_INVALID_COUNT');return n;
}
function cents(value){
 const match=/^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value??'0'));if(!match)throw new CloudError('META_INVALID_SPEND');
 const n=Number(match[1])*100+Number((match[2]||'').padEnd(2,'0'));if(!Number.isSafeInteger(n))throw new CloudError('META_INVALID_SPEND');return n;
}
function actions(rows,keys){
 if(rows===undefined)return 0;if(!Array.isArray(rows))throw new CloudError('META_INVALID_ACTIONS');
 return rows.filter(a=>keys.includes(a.action_type)).reduce((n,a)=>{const value=Number(a.value);if(!Number.isFinite(value)||value<0)throw new CloudError('META_INVALID_ACTIONS');return n+Math.trunc(value);},0);
}
export function metaCursor(payload){
 if(!payload.paging?.next)return null;
 let next;try{next=new URL(payload.paging.next);}catch{throw new CloudError('META_INVALID_CURSOR');}
 if(next.protocol!=='https:'||next.origin!==ORIGIN||next.pathname.replace(/\/$/,'')!=='/'+VERSION+'/'+ACCOUNT+'/insights')throw new CloudError('META_INVALID_CURSOR');
 const after=payload.paging.cursors?.after||next.searchParams.get('after');
 if(typeof after!=='string'||!after||after.length>4096)throw new CloudError('META_INVALID_CURSOR');
 return after;
}
export async function collectMeta({token,authorized=false,previous,now=new Date(),fetcher=fetch}={}){
 if(!authorized)return {status:'not_configured'};
 if(typeof token!=='string'||!token.trim()||/[\r\n]/.test(token.trim()))throw new CloudError('META_READ_TOKEN_REQUIRED');
 if(previous?.schema_version!==1||previous.currency!=='USD'||previous.timezone!=='America/Los_Angeles'||!Array.isArray(previous.rows)||!Array.isArray(previous.products))throw new CloudError('META_PREVIOUS_SNAPSHOT_INVALID');
 const today=dayInZone(now,'America/Los_Angeles'),until=shiftUtcDay(today,-1),since=previous.since;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(since||'')||since>until||previous.complete_through>until||previous.rows.some(r=>r.date>until))throw new CloudError('META_PREVIOUS_SNAPSHOT_NEWER');
 const age=+now-Date.parse(previous.fetched_at);
 if(Number.isFinite(age)&&age>=0&&age<900)return {status:'deferred_recent',date:previous.complete_through};
 const headers={authorization:'Bearer '+token.trim(),accept:'application/json'};
 async function api(path,params){
  if(path!==ACCOUNT&&path!==ACCOUNT+'/insights')throw new CloudError('META_INVALID_PATH');
  try{return await fetchJSON(ORIGIN+'/'+VERSION+'/'+path+'?'+new URLSearchParams(params),{fetcher,headers,origin:ORIGIN,attempts:1});}
  catch(error){throw new CloudError(error.upstreamCode===190?'META_TOKEN_EXPIRED':[4,17,613].includes(error.upstreamCode)||error.code==='API_HTTP_429'?'META_RATE_LIMITED':'META_READ_FAILED');}
 }
 const account=await api(ACCOUNT,{fields:'id,account_id,currency,timezone_name'});
 if(![ACCOUNT,ACCOUNT.replace('act_','')].includes(account.id)||account.currency!=='USD'||account.timezone_name!=='America/Los_Angeles')throw new CloudError('META_ACCOUNT_CHANGED');
 const grouped=new Map(),seenRows=new Set();let sourceRows=0,ranges=0;
 for(let start=since;start<=until;start=shiftUtcDay(start,7)){
  if(++ranges>520)throw new CloudError('META_WINDOW_TOO_LARGE');
  const end=[shiftUtcDay(start,6),until].sort()[0],params={level:'ad',time_increment:'1',breakdowns:'publisher_platform',limit:'500',
   fields:'date_start,campaign_name,ad_name,ad_id,spend,impressions,inline_link_clicks,actions',
   time_range:JSON.stringify({since:start,until:end}),filtering:JSON.stringify([{field:'ad.effective_status',operator:'IN',value:STATUSES}])},seenCursors=new Set();
  for(let page=0;page<10000;page++){
   const payload=await api(ACCOUNT+'/insights',params);
   if(!Array.isArray(payload.data))throw new CloudError('META_ROWS_MISSING');
   for(const row of payload.data){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(row.date_start||'')||row.date_start<start||row.date_start>end||!/^\d+$/.test(row.ad_id||''))throw new CloudError('META_ROW_INVALID');
    const platform=PLATFORMS.has(row.publisher_platform)?row.publisher_platform:'other',unique=[row.date_start,row.ad_id,platform].join('|');
    if(seenRows.has(unique))throw new CloudError('META_DUPLICATE_ROW');seenRows.add(unique);sourceRows++;
    const product=classifyProduct(row.campaign_name||'',row.ad_name||''),key=[row.date_start,product,platform].join('|');
    if(!grouped.has(key))grouped.set(key,{date:row.date_start,product,platform,spend_cents:0,impressions:0,link_clicks:0,app_installs:0,leads:0});
    const out=grouped.get(key);out.spend_cents+=cents(row.spend);out.impressions+=number(row.impressions);out.link_clicks+=number(row.inline_link_clicks);
    out.app_installs+=actions(row.actions,INSTALL);out.leads+=actions(row.actions,['lead']);
   }
   const cursor=metaCursor(payload);
   if(!cursor)break;
   if(!payload.data.length||seenCursors.has(cursor)||page===9999)throw new CloudError('META_PAGINATION_INCOMPLETE');
   seenCursors.add(cursor);params.after=cursor;
  }
 }
 const rows=[...grouped.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.product.localeCompare(b.product)||a.platform.localeCompare(b.platform));
 if(!rows.length&&previous.rows.some(r=>r.spend_cents>0))throw new CloudError('META_EMPTY_REPLACEMENT');
 const snapshot={schema_version:1,source:'Meta Marketing API',currency:'USD',timezone:'America/Los_Angeles',account_id:ACCOUNT,account_name:previous.account_name,
  fetched_at:now.toISOString(),since,until,account_today:today,complete_through:until,products:previous.products,rows,source_rows:sourceRows,install_actions:INSTALL,lead_actions:['lead']};
 const apps={};
 for(const [id,name]of [['hemily','Hemily'],['fit_journal','Fit Journal'],['stock_pulse','Stock Pulse']]){
  const daily=rows.filter(r=>r.date===until&&r.product===name);
  apps[id]={spend_cents:daily.reduce((n,r)=>n+r.spend_cents,0),impressions:daily.reduce((n,r)=>n+r.impressions,0),link_clicks:daily.reduce((n,r)=>n+r.link_clicks,0),install_actions:daily.reduce((n,r)=>n+r.app_installs,0)};
 }
 return {status:'success',date:until,snapshot,home:{date:until,timezone:snapshot.timezone,fetched_at:snapshot.fetched_at,currency:'USD',apps}};
}
