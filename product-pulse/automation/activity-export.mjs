// Public, credential-free export helpers. Callbacks use the owner's connected PostHog/GitHub tools.
export function shiftUtcDay(day,n){if(!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('Invalid UTC day');const d=new Date(day+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==day)throw Error('Invalid UTC day');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function previousUtcDay(now){return shiftUtcDay(new Date(now).toISOString().slice(0,10),-1)}
export function utcDays(asOf,daysBack){if(!Number.isSafeInteger(daysBack)||daysBack<1||daysBack>90)throw Error('Invalid window');return Array.from({length:daysBack},(_,i)=>shiftUtcDay(asOf,i-daysBack+1))}
// Input identifiers stay in memory; only this allowlisted snapshot may be published.
export function buildDayActivity(rawAccounts,rawInstallations,bridges,generatedAt,{asOf=previousUtcDay(generatedAt),daysBack=30}={}){
 const iso=s=>{const t=String(s).replace(' ','T');const d=new Date(/[Zz]$|[+-]\d\d:\d\d$/.test(t)?t:t+'Z');if(!Number.isFinite(+d))throw Error('Invalid event time');return d.toISOString()};
 const days=utcDays(asOf,daysBack),start=days[0],cutoff=shiftUtcDay(asOf,1);
 const active=new Set(['text_request','voice_request','widget_request']);
 const accountKinds=new Set(['open','text_request','voice_request','widget_request','text_result','voice_result','widget_created','service_connected','widget_result']);
 const installKinds=new Set(['screen_viewed','voice_call_requested','voice_call_connected','voice_first_response_played','voice_call_ended','conversation_failed']);
 const screens=new Set(['main_chat','widgets_library','family','notifications','welcome_sign_in','welcome_wake','welcome_bell','welcome_arrive','welcome_deal','welcome_look','welcome_mail','welcome_goal','welcome_talk','welcome_mode','welcome_hold','welcome_consent','other']);
 const endReasons=new Set(['hung_up','remote','audio_failed','audio_route_changed','mic_silent','mic_denied','mic_unavailable','connection_lost','other']);
 const actors=[...rawAccounts].sort((a,b)=>iso(a[1][0][0]).localeCompare(iso(b[1][0][0]))||a[0].localeCompare(b[0]));
 if(new Set(actors.map(a=>a[0])).size!==actors.length)throw Error('Duplicate actor');
 const internal=new Map(),publicAccounts=actors.map(([raw,records],i)=>{
  const a={id:'h'+String(i+1).padStart(3,'0'),label:'Аккаунт '+String(i+1).padStart(2,'0'),context:{linked:0,unique:0,shared:0},visits:[]};const visits=new Map();internal.set(raw,{a,visits});
  for(const [first,last,kind,count,method]of records){if(!accountKinds.has(kind)||!Number.isSafeInteger(count)||count<1)throw Error('Unsafe account record');const at=iso(first),until=iso(last),date=at.slice(0,10);if(date<start||date>=cutoff)continue;if(!visits.has(date))visits.set(date,{date,active:false,opened:false,events:[]});const v=visits.get(date);v.active||=active.has(kind);v.opened||=kind==='open';v.events.push({at,until,kind,count,source:'account',...(kind==='service_connected'&&method?{method:method==='google_oauth'?'google_oauth':'other'}:{})});}
  return a;
 });
 const installations=new Map(rawInstallations);let shared=0,skippedBeforeLink=0;
 for(const [installation,links]of bridges){
  const ids=[...new Set(links.map(l=>l[1]))];if(ids.length>1)shared++;
  for(const id of ids){const target=internal.get(id);if(!target)continue;target.a.context.linked++;if(ids.length>1){target.a.context.shared++;continue;}
   const device='Установка '+(++target.a.context.unique),linkedAt=links.filter(l=>l[1]===id).map(l=>iso(l[0])).sort()[0];
   for(const [first,last,kind,detail,count]of installations.get(installation)||[]){if(!installKinds.has(kind)||!Number.isSafeInteger(count)||count<1)throw Error('Unsafe installation record');const safeDetail=kind==='screen_viewed'?(screens.has(detail)?detail:'other'):kind==='voice_call_ended'?(endReasons.has(detail)?detail:'other'):'';const at=iso(first),until=iso(last),date=at.slice(0,10);if(at<linkedAt){skippedBeforeLink++;continue;}if(date<start||date>=cutoff)continue;
    if(!target.visits.has(date))target.visits.set(date,{date,active:false,opened:false,events:[]});target.visits.get(date).events.push({at,until,kind,count,source:'installation',device,...(safeDetail?{detail:safeDetail}:{})});
   }
  }
 }
 for(const {a,visits}of internal.values()){a.visits=[...visits.values()].sort((a,b)=>a.date.localeCompare(b.date));for(const v of a.visits)v.events.sort((a,b)=>a.at.localeCompare(b.at)||a.source.localeCompare(b.source)||a.kind.localeCompare(b.kind));}
 const result={version:1,product:'hemily',timezone:'UTC',as_of:asOf,generated_at:generatedAt,days:days.map(date=>({date,dau:publicAccounts.filter(a=>a.visits.some(v=>v.date===date&&v.active)).length,opened:publicAccounts.filter(a=>a.visits.some(v=>v.date===date&&v.opened)).length})),accounts:publicAccounts.filter(a=>a.visits.length),coverage:{shared_installations_excluded:shared,prelink_minute_groups_excluded:skippedBeforeLink,identity:'Explicit installation-account bridge; only single-account installations, after first bridge. Context is not proof of current account identity.',metric_status:'proposed',refresh:'daily_cloud_task'}};
 const json=JSON.stringify(result);for(const id of [...rawAccounts.map(r=>r[0]),...rawInstallations.map(r=>r[0])])if(json.includes(id))throw Error('Raw identity leak');
 return result;
}

export const QUERY_TEMPLATES={
  "account_signals": "WITH\nsignals AS (\n SELECT distinct_id AS owner, timestamp AS at,\n multiIf(properties.activity_kind='opened','open',properties.activity_kind='text_request_submitted','text_request',properties.activity_kind='voice_request_submitted','voice_request','widget_request') AS kind,'' AS method\n FROM events WHERE timestamp>=toDateTime('__START__ 00:00:00','UTC') AND timestamp<toDateTime('__CUTOFF__ 00:00:00','UTC') AND properties.analytics_environment='production' AND properties.$app_namespace='com.hemily.hub' AND properties.qa_run_id IS NULL AND person_id NOT IN COHORT 686435\n AND event='account_active' AND startsWith(distinct_id,'hemily-account-v1-')\n AND properties.activity_kind IN ('opened','text_request_submitted','voice_request_submitted','widget_action_submitted')\n),\nminutes AS (SELECT owner,toStartOfMinute(at) AS minute,kind,method,min(at) AS first_at,max(at) AS last_at,count() AS occurrences FROM signals WHERE at>=toDateTime('__START__ 00:00:00','UTC') GROUP BY owner,minute,kind,method)\nSELECT toJSONString(tuple(owner,first_at,last_at,kind,occurrences,method)) AS payload FROM minutes __AFTER__ ORDER BY owner,minute,kind,method LIMIT __LIMIT__",
  "account_results": "WITH\ndedup_results AS (\n SELECT distinct_id AS owner,min(timestamp) AS at,\n multiIf(event='conversation_result_reached',if(properties.channel='voice','voice_result','text_result'),event='widget_creation_confirmed','widget_created',event='service_connection_completed','service_connected','widget_result') AS kind,\n argMin(if(event='service_connection_completed',if(properties.connection_method='google_oauth','google_oauth','other'),''),timestamp) AS method\n FROM events WHERE timestamp>=toDateTime('2020-01-01 00:00:00','UTC') AND timestamp<toDateTime('__CUTOFF__ 00:00:00','UTC') AND properties.analytics_environment='production' AND properties.$app_namespace='com.hemily.hub' AND properties.qa_run_id IS NULL AND person_id NOT IN COHORT 686435 AND startsWith(distinct_id,'hemily-account-v1-') AND coalesce(properties.result_id,'')!=''\n AND ((event='conversation_result_reached' AND properties.definition_version='conversation_v1' AND properties.result_kind='completed_exchange' AND properties.channel IN ('text','voice') AND properties.evidence IN ('visible_final_response','finished_audio_drained'))\n OR (event='widget_creation_confirmed' AND properties.definition_version='activation_v2' AND properties.evidence='hub_persisted_creation_time')\n OR (event='service_connection_completed' AND properties.definition_version='activation_v2' AND properties.evidence='server_authorization_ack')\n OR (event='product_result_reached' AND properties.result_kind='widget_state_committed' AND properties.evidence='hub_state_ack'))\n GROUP BY owner,event,properties.result_id,properties.channel\n),\nminutes AS (SELECT owner,toStartOfMinute(at) AS minute,kind,method,min(at) AS first_at,max(at) AS last_at,count() AS occurrences FROM dedup_results WHERE at>=toDateTime('__START__ 00:00:00','UTC') GROUP BY owner,minute,kind,method)\nSELECT toJSONString(tuple(owner,first_at,last_at,kind,occurrences,method)) AS payload FROM minutes __AFTER__ ORDER BY owner,minute,kind,method LIMIT __LIMIT__",
  "installation": "WITH dedup_events AS (\n SELECT properties.app_instance_id AS owner,min(timestamp) AS at,event,\n if(event='screen_viewed',if(properties.screen_name IN ('main_chat','widgets_library','welcome_sign_in','welcome_wake','welcome_bell','notifications','welcome_arrive','welcome_deal','welcome_look','welcome_mail','welcome_goal','welcome_talk','welcome_mode','welcome_hold','welcome_consent','family'),properties.screen_name,'other'),\n if(event='voice_call_ended',if(properties.end_reason IN ('hung_up','remote','audio_failed','audio_route_changed','mic_silent','mic_denied','mic_unavailable','connection_lost'),properties.end_reason,'other'),'') ) AS detail\n FROM events WHERE timestamp>=toDateTime('2020-01-01 00:00:00','UTC') AND timestamp<toDateTime('__CUTOFF__ 00:00:00','UTC') AND properties.analytics_environment='production' AND properties.$app_namespace='com.hemily.hub' AND properties.qa_run_id IS NULL AND person_id NOT IN COHORT 686435 AND coalesce(properties.app_instance_id,'')!=''\n AND event IN ('screen_viewed','voice_call_requested','voice_call_connected','voice_first_response_played','voice_call_ended','conversation_failed')\n GROUP BY owner,event,detail,if(coalesce(properties.event_id,'')!='',properties.event_id,toString(uuid))\n), minutes AS (\n SELECT owner,toStartOfMinute(at) AS minute,event AS kind,detail,min(at) AS first_at,max(at) AS last_at,count() AS occurrences FROM dedup_events WHERE at>=toDateTime('__START__ 00:00:00','UTC') GROUP BY owner,minute,kind,detail\n)\nSELECT toJSONString(tuple(owner,first_at,last_at,kind,detail,occurrences)) AS payload FROM minutes __AFTER__ ORDER BY owner,minute,kind,detail LIMIT __LIMIT__",
  "bridges": "SELECT toJSONString(tuple(properties.app_instance_id, arraySort(groupUniqArray(tuple(timestamp, properties.account_ref))))) AS payload\nFROM events WHERE timestamp >= toDateTime('2020-01-01 00:00:00','UTC') AND timestamp < toDateTime('__CUTOFF__ 00:00:00','UTC') AND properties.analytics_environment = 'production' AND properties.$app_namespace = 'com.hemily.hub' AND properties.qa_run_id IS NULL AND person_id NOT IN COHORT 686435\nAND event = 'account_identity_linked' AND properties.definition_version = 'identity_bridge_v1'\nAND coalesce(properties.app_instance_id,'') != '' AND startsWith(properties.account_ref,'hemily-account-v1-')\n__AFTER__\nGROUP BY properties.app_instance_id ORDER BY properties.app_instance_id LIMIT __LIMIT__"
};

const CURSOR_COLUMNS={account_signals:['owner','minute','kind','method'],account_results:['owner','minute','kind','method'],installation:['owner','minute','kind','detail'],bridges:['properties.app_instance_id']};
function sqlString(value){if(typeof value!=='string'||value.includes('\0'))throw Error('Invalid cursor value');return "'"+value.replaceAll('\\','\\\\').replaceAll("'","\\'")+"'";}
export function recordCursor(kind,row){
 if(!CURSOR_COLUMNS[kind]||!Array.isArray(row)||row.length!==(kind==='bridges'?2:6))throw Error('Unexpected export shape');
 if(kind==='bridges')return [row[0]];
 const date=new Date(String(row[1]).replace(' ','T')+(/Z$|[+-]\d\d:\d\d$/.test(row[1])?'':'Z'));if(!Number.isFinite(+date))throw Error('Invalid cursor time');
 return [row[0],date.toISOString().slice(0,16).replace('T',' ')+':00',row[3],row[kind==='installation'?4:5]];
}
export function queryPage(kind,asOf,cursor=null,{daysBack=30,limit=100}={}){
 const start=utcDays(asOf,daysBack)[0],cutoff=shiftUtcDay(asOf,1),columns=CURSOR_COLUMNS[kind];
 if(!columns||!Number.isSafeInteger(limit)||limit<1||limit>500||cursor!==null&&(!Array.isArray(cursor)||cursor.length!==columns.length))throw Error('Invalid query page');
 let after='';if(cursor){const values=cursor.map((v,i)=>i===1?'toDateTime('+sqlString(v)+",'UTC')":sqlString(v));after=kind==='bridges'?'AND '+columns[0]+'>'+values[0]:'WHERE ('+columns.join(',')+')>('+values.join(',')+')';}
 return QUERY_TEMPLATES[kind].replaceAll('__START__',start).replaceAll('__CUTOFF__',cutoff).replaceAll('__LIMIT__',String(limit)).replaceAll('__AFTER__',after);
}
export const ENDPOINT_NAMES={account_signals:'pulse_hemily_activity_signals',account_results:'pulse_hemily_activity_results',installation:'pulse_hemily_installation_context',bridges:'pulse_hemily_identity_bridges'};
export function endpointRequest(kind,asOf,{offset=0,limit=100,now=new Date(),refresh='cache'}={}){
 if(!ENDPOINT_NAMES[kind]||asOf!==previousUtcDay(now)||!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1||limit>500||!['cache','direct','force'].includes(refresh))throw Error('Invalid endpoint request or non-current UTC day');
 return {name:ENDPOINT_NAMES[kind],offset,limit,refresh};
}
export function validateEndpointContracts(config,remote){
 if(!Array.isArray(remote))throw Error('Missing endpoint definitions');
 for(const [kind,name]of Object.entries(ENDPOINT_NAMES)){const expected=config.endpoints?.[kind],actual=remote.find(e=>e.name===name);if(!expected||expected.name!==name||!actual||!actual.is_active||actual.current_version!==config.versions?.[kind]||actual.query?.kind!=='HogQLQuery'||actual.query.query!==expected.query.query)throw Error('Endpoint definition changed: '+kind);}
 return true;
}
export function parseSqlPayload(value){
 let o=value;
 for(let depth=0;depth<8;depth++){
  if(o?.isError){const timeout=/MCP request timed out/i.test(JSON.stringify(o.content||''));throw Object.assign(Error(timeout?'PostHog MCP request timed out; previous files retained':'PostHog query failed; previous files retained'),{code:timeout?'POSTHOG_TIMEOUT':'POSTHOG_QUERY_FAILED'});}
  if(o?._responseBudget)throw Object.assign(Error('PostHog response shortened; previous files retained'),{code:'POSTHOG_RESPONSE_SHORTENED'});
  if(typeof o==='string'){try{o=JSON.parse(o);continue}catch{throw Error('Invalid PostHog JSON')}}
  if(o?.results_truncated===true)throw Object.assign(Error('PostHog response shortened; previous files retained'),{code:'POSTHOG_RESPONSE_SHORTENED'});
  if(Array.isArray(o?.results)){
   if(JSON.stringify(o.columns)!==JSON.stringify(['payload']))throw Error('Unexpected PostHog columns');
   return o.results.map(row=>{if(!Array.isArray(row)||row.length!==1||typeof row[0]!=='string')throw Error('Invalid endpoint row');const record=JSON.parse(row[0]);if(!Array.isArray(record))throw Error('Invalid endpoint payload');return record});
  }
  if(typeof o?.results==='string'){
   const lines=o.results.split('\n').filter(l=>l.trim());if(lines.shift()!=='payload')throw Error('Unexpected PostHog columns');
   return lines.map(l=>{const row=JSON.parse(l);if(!Array.isArray(row))throw Error('Invalid record');return row});
  }
  if(o?.structuredContent){o=o.structuredContent;continue}
  if(Array.isArray(o?.content)){o=o.content.filter(c=>c.type==='text').map(c=>c.text).join('\n');continue}
  if(typeof o?.content==='string'){o=o.content;continue}
  break;
 }
 throw Error('Missing complete PostHog results');
}
export function parseEndpointPayload(value,{kind,asOf,offset,limit,version=1}){
 const rows=parseSqlPayload(value);let o=value;
 for(let i=0;i<8&&!Array.isArray(o?.results);i++){if(typeof o==='string')o=JSON.parse(o);else if(o?.structuredContent)o=o.structuredContent;else if(Array.isArray(o?.content))o=o.content.filter(c=>c.type==='text').map(c=>c.text).join('\n');else if(typeof o?.content==='string')o=o.content;else break;}
 const refreshed=o?.endpoint_materialized?o.endpoint_materialized_at:o?.last_refresh;
 if(!o||o.error||o.name!==ENDPOINT_NAMES[kind]||o.endpoint_version!==version||o.timezone!=='UTC'||o.offset!==offset||o.limit!==limit||typeof o.hasMore!=='boolean'||!Number.isFinite(Date.parse(refreshed))||Date.parse(refreshed)<Date.parse(shiftUtcDay(asOf,1)+'T00:00:00Z'))throw Error('Incomplete, stale or changed endpoint evidence: '+kind);
 if(o.hasMore&&rows.length<limit)throw Error('Endpoint page shorter than its declared remaining results');
 return rows;
}
export async function collectDayActivity({executeSql,readPage,asOf,generatedAt,daysBack=30,pageSize=100,onPage=()=>{},onRetry=()=>{},wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}){
 if(typeof readPage!=='function'&&typeof executeSql!=='function')throw Error('Missing authenticated page reader');
 if(readPage&&daysBack!==30)throw Error('Native endpoints require the complete 30-day window');
 async function all(kind){
  if(!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>500)throw Error('Invalid page size');
  const rows=[],seen=new Set();let cursor=null,offset=0,limit=pageSize,retries=0;
  for(let pages=0;pages<20000;pages++){
   let page;
   try{page=readPage?parseEndpointPayload(await readPage(kind,{offset,limit}),{kind,asOf,offset,limit}):parseSqlPayload(await executeSql(queryPage(kind,asOf,cursor,{daysBack,limit}),{kind,offset,limit}));}
   catch(error){if(error.code==='POSTHOG_TIMEOUT'&&retries<2){retries++;onRetry({kind,offset,attempt:retries,code:error.code});await wait(1000*retries);continue;}if(error.code==='POSTHOG_RESPONSE_SHORTENED'&&limit>1){limit=Math.max(1,Math.floor(limit/2));continue;}throw Object.assign(Error('Hemily '+kind+' page at '+offset+': '+error.message),{code:error.code,stream:kind,offset});}
   retries=0;if(page.length>limit)throw Error('Invalid page length');rows.push(...page);onPage({kind,offset,limit,rows:page.length});
   if(page.length<limit)return rows;const next=recordCursor(kind,page.at(-1)),key=JSON.stringify(next);if(seen.has(key))throw Error('Repeated pagination cursor');seen.add(key);cursor=next;offset+=page.length;
  }
  throw Error('Export page limit reached');
 }
 // Avoid overlapping expensive record scans on the MCP connection.
 const signals=await all('account_signals'),results=await all('account_results'),installations=await all('installation'),bridges=await all('bridges'),accounts=[...signals,...results];
 function group(rows,width,countIndex=width-1){const out=new Map(),seen=new Set();for(const [id,...row]of rows){const key=JSON.stringify([id,...row.filter((_,i)=>i!==countIndex)]);if(seen.has(key))throw Error('Repeated pagination record');seen.add(key);if(typeof id!=='string'||row.length!==width)throw Error('Unexpected export shape');if(!out.has(id))out.set(id,[]);out.get(id).push(row)}return [...out].map(([id,records])=>[id,records.sort((a,b)=>String(a[0]).localeCompare(String(b[0]))||String(a[2]).localeCompare(String(b[2])))])}
 return buildDayActivity(group(accounts,5,3),group(installations,5),bridges,generatedAt,{asOf,daysBack});
}
export function validateDailyPair(activity,summary,headlineDays,{previousAsOf=null}={}){
 if(activity?.as_of!==summary?.as_of||activity.timezone!=='UTC'||summary.timezone!=='UTC'||previousAsOf&&activity.as_of<previousAsOf)throw Error('Daily dates do not match or move backwards');
 if(!Array.isArray(summary.apps)||summary.apps.length!==3||new Set(summary.apps.map(a=>a.id)).size!==3||summary.apps.some(a=>!['hemily','fit_journal','stock_pulse'].includes(a.id)||a.measured_as_of!==summary.as_of))throw Error('All three apps need fresh summary evidence');
 if(!Array.isArray(headlineDays)||headlineDays.length!==activity.days.length||new Set(headlineDays.map(d=>d.date)).size!==headlineDays.length)throw Error('Missing independent daily baselines');
 for(const d of activity.days){const baseline=headlineDays.find(b=>b.date===d.date);const visits=activity.accounts.flatMap(a=>a.visits.filter(v=>v.date===d.date));if(!baseline||d.dau!==baseline.dau||d.opened!==baseline.opened||d.dau!==visits.filter(v=>v.active).length||d.opened!==visits.filter(v=>v.opened).length)throw Error('DAU list does not reconcile');}
 if(!summary.meta?.apps||!summary.meta.date||!summary.subscriptions?.apps||!summary.windows)throw Error('Incomplete summary');
 for(const a of summary.apps){for(const group of ['active','opened']){const c=a[group];if(['dau','wau','mau'].some(k=>!Number.isSafeInteger(c?.[k])||c[k]<0)||c.dau>c.wau||c.wau>c.mau)throw Error('Invalid summary audience');}for(const horizon of ['d1','d7','d30']){const r=a.retention?.[horizon];if(!r||!Number.isSafeInteger(r.eligible)||!Number.isSafeInteger(r.returned)||r.returned<0||r.eligible<r.returned||(r.eligible===0?r.value!==null:!Number.isFinite(r.value)))throw Error('Invalid retention evidence');}}
 const h=summary.apps.find(a=>a.id==='hemily'),d=activity.days.find(d=>d.date===activity.as_of);
 for(const group of ['active','opened'])for(const period of ['dau','wau','mau']){const start=shiftUtcDay(activity.as_of,period==='dau'?0:period==='wau'?-6:-29);const count=activity.accounts.filter(a=>a.visits.some(v=>v.date>=start&&v.date<=activity.as_of&&v[group==='active'?'active':'opened'])).length;if(h[group]?.[period]!==count)throw Error('Hemily rolling audience does not reconcile');}
 if(!d||h.active.dau!==d.dau||h.opened.dau!==d.opened)throw Error('Summary DAU does not match detail');
 return true;
}
export async function publishDailyPair({activity,summary,headlineDays,readCurrent,writeFiles}){
 const previous=await readCurrent();validateDailyPair(activity,summary,headlineDays,{previousAsOf:previous.summary.as_of});
 // Re-read head, preserve every unrelated path, use a single commit and a branch lease.
 return writeFiles({expectedHead:previous.head,files:{
  'product-pulse/data/home-summary.json':JSON.stringify(summary,null,2)+'\n',
  'product-pulse/data/hemily-day-activity.json':JSON.stringify(activity)+'\n',
  ['product-pulse/data/activity-history/'+activity.as_of+'.json']:JSON.stringify(activity)+'\n'
 }});
}



export function githubObject(result){
 if(result?.isError)throw Error('GitHub operation failed');
 let o=result?.structuredContent??result;
 if(typeof o==='string')return JSON.parse(o);
 if(o&&typeof o.content==='string'&&!o.sha&&!o.encoding){try{return JSON.parse(o.content)}catch{throw Error('Invalid GitHub API response')}}
 if(Array.isArray(o?.content))throw Error('GitHub structured response unavailable');
 return o;
}
export function githubPublisher(call){
 const repository_full_name='Assiya-J/nomad-site';let branch=null;
 return {
  async readCurrent(){
   branch=githubObject(await call('fetch',{url:'https://api.github.com/repos/Assiya-J/nomad-site/branches/main'}));
   const head=branch?.commit?.sha;if(!/^[a-f0-9]{40}$/.test(head||'')||!branch.commit.commit?.tree?.sha)throw Error('Invalid branch head');
   const file=githubObject(await call('fetch_file',{repository_full_name,path:'product-pulse/data/home-summary.json',ref:head}));
   if(file.encoding!=='utf-8'||typeof file.content!=='string')throw Error('Invalid summary source');
   return {head,summary:JSON.parse(file.content)};
  },
  async writeFiles({expectedHead,files}){
   if(expectedHead!==branch?.commit?.sha)throw Error('Stale publication lease');
   const entries=await Promise.all(Object.entries(files).map(async([path,content])=>{
    if(!/^product-pulse\/data\/(home-summary\.json|hemily-day-activity\.json|activity-history\/\d{4}-\d{2}-\d{2}\.json)$/.test(path))throw Error('Unexpected publication path');
    const b=githubObject(await call('create_blob',{repository_full_name,content,encoding:'utf-8'}));if(!/^[a-f0-9]{40}$/.test(b.sha||''))throw Error('Invalid blob SHA');return {path,mode:'100644',type:'blob',sha:b.sha};
   }));
   const tree=githubObject(await call('create_tree',{repository_full_name,base_tree_sha:branch.commit.commit.tree.sha,tree_elements:entries}));
   const commit=githubObject(await call('create_commit',{repository_full_name,parent_sha:expectedHead,tree_sha:tree.sha,message:'Refresh Product Pulse summary and Hemily day activity'}));
   await call('update_ref',{repository_full_name,branch_name:'main',sha:commit.sha,expected_sha:expectedHead,force:false}).then(githubObject);
   // Read immutable commit content, not a potentially newer branch response.
   for(const [path,content]of Object.entries(files)){const persisted=githubObject(await call('fetch_file',{repository_full_name,path,ref:commit.sha}));if(persisted.content!==content)throw Error('Published file readback differs');}
   return {commit:commit.sha,paths:Object.keys(files)};
  }
 };
}
