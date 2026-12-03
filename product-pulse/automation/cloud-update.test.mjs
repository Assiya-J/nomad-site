import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPosthogClient,fetchJSON,validateSummaryContracts} from './cloud-http.mjs';
import {collectCloud,failedReport} from './cloud-collector.mjs';
import {calendarRetention,trendSeries} from './summary-builder.mjs';
import {collectMeta,classifyProduct,dayInZone} from './meta-cloud.mjs';
import {publishPrepared} from './cloud-publish.mjs';
import {createHash} from 'node:crypto';
import {validatePublicModels} from './public-models.mjs';
const root=new URL('../../',import.meta.url),json=async path=>JSON.parse(await readFile(new URL(path,root),'utf8')),clone=x=>JSON.parse(JSON.stringify(x));
const config=await json('product-pulse/automation/posthog-summary-endpoints.json'),activityConfig=await json('product-pulse/automation/posthog-endpoints.json');
const previous=await json('.github/fixtures/product-pulse/home-summary-2026-12-02.json'),native=await json('.github/fixtures/product-pulse/summary-responses.json');
const publicActivity=await json('product-pulse/data/activity-history/2026-12-02.json');
const homeSource=await readFile(new URL('product-pulse/pulse-home.js',root),'utf8'),activitySource=await readFile(new URL('product-pulse/day-activity.js',root),'utf8');
const now=new Date('2026-12-03T12:00:00Z'),reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}});
function syntheticPages(){
 const pages={account_signals:[],account_results:[],installation:[],bridges:[]},bridges=new Map();
 for(const account of publicActivity.accounts){
  const owner='synthetic-account-'+account.id;
  for(const visit of account.visits)for(const event of visit.events){
   if(event.source==='account'){
    const kind=['open','text_request','voice_request','widget_request'].includes(event.kind)?'account_signals':'account_results';
    pages[kind].push([owner,event.at,event.until,event.kind,event.count,event.method||'']);
   }else{
    const installation='synthetic-install-'+account.id+'-'+event.device;
    pages.installation.push([installation,event.at,event.until,event.kind,event.detail||'',event.count]);
    bridges.set(installation,[installation,[['2026-11-03T00:00:00Z',owner]]]);
   }
  }
 }
 pages.bridges=[...bridges.values()];
 for(const [kind,rows]of Object.entries(pages))rows.sort((a,b)=>JSON.stringify([a[0],a[1],a[3],a[kind==='installation'?4:5]]).localeCompare(JSON.stringify([b[0],b[1],b[3],b[kind==='installation'?4:5]])));
 return pages;
}
function fixtureClient({mutate=()=>{},pageLimit=250}={}){
 const sourceByName=new Map(Object.entries(config.sources).map(([key,s])=>[s.name,{key,...s}]));
 const activityByName=new Map(Object.entries(activityConfig.endpoints).map(([kind,s])=>[s.name,{kind,...s,version:1}]));
 const definitions=[...sourceByName.values(),...activityByName.values()].map(s=>({name:s.name,is_active:true,current_version:1,query:s.query}));
 const pages=syntheticPages(),requests=[];
 const client=createPosthogClient({key:'test-read-only',wait:async()=>{},fetcher:async(url,init)=>{
  const address=new URL(url);requests.push({url:String(url),init});
  assert.equal(address.origin,'https://us.posthog.com');assert.equal(init.redirect,'error');assert.equal(init.headers.authorization,'Bearer test-read-only');
  if(init.method==='GET')return reply({count:definitions.length,next:null,results:definitions});
  const name=address.pathname.split('/').at(-2),source=sourceByName.get(name),body=JSON.parse(init.body);
  assert.equal(address.searchParams.get('version'),'1');
  if(source){assert.equal(body.limit,undefined);const value=clone(native[source.key]);mutate(source.key,value);return reply(value);}
  const activity=activityByName.get(name);assert.ok(activity);assert.equal(body.limit<=pageLimit,true);
  const rows=pages[activity.kind].slice(body.offset,body.offset+body.limit);
  return reply({name,endpoint_version:1,timezone:'UTC',last_refresh:'2026-12-03T08:00:00Z',columns:['payload'],results:rows.map(r=>[JSON.stringify(r)]),
   limit:body.limit,offset:body.offset,hasMore:body.offset+rows.length<pages[activity.kind].length});
 }});
 return {client,definitions,requests};
}
function priorMeta(){return {schema_version:1,currency:'USD',timezone:'America/Los_Angeles',since:'2026-11-29',until:'2026-11-29',complete_through:'2026-11-29',
 fetched_at:'2026-11-30T04:00:00Z',account_name:'test-account',products:[{name:'Hemily',result:'app_installs',label:'Установки Meta',cost:'CPI'}],rows:[{date:'2026-11-29',product:'Hemily',platform:'facebook',spend_cents:100}]};}
test('full server HTTP path reconciles live aggregate fixtures and publishes only sanitized paths',async()=>{
 const {client,requests}=fixtureClient();const before=clone(previous);
 const bundle=await collectCloud({posthog:client,summaryConfig:config,activityConfig,previousSummary:before,previousMeta:priorMeta(),now});
 assert.equal(bundle.report.status,'success');assert.equal(bundle.report.meta.status,'not_configured');assert.equal(bundle.activity.accounts.length,48);
 assert.deepEqual(bundle.activity.days,publicActivity.days);assert.equal(bundle.report.as_of,'2026-12-02');
 for(const app of bundle.summary.apps){const expected=previous.apps.find(a=>a.id===app.id);assert.deepEqual(app.active,expected.active);assert.deepEqual(app.opened,app.id==='fit_journal'?{dau:75,wau:314,mau:569}:expected.opened);for(const n of [1,7,30])assert.deepEqual(app.retention['d'+n],expected.retention['d'+n]);}
 // Later native results include late receipts; retain the old published input unchanged.
 assert.equal(previous.apps[1].opened.dau,74);assert.match(bundle.summary.apps[2].outcome,/192/);
 assert.deepEqual(bundle.summary.meta,previous.meta);assert.deepEqual(bundle.summary.subscriptions,previous.subscriptions);assert.deepEqual(before,previous);
 assert.deepEqual(Object.keys(bundle.files).sort(),['product-pulse/data/activity-history/2026-12-02.json','product-pulse/data/hemily-day-activity.json','product-pulse/data/home-summary.json']);
 assert.doesNotMatch(bundle.files['product-pulse/data/hemily-day-activity.json'],/synthetic-account-|synthetic-install-|hemily-account-v1-|result_id|request_id|@/);
 assert.ok(requests.some(r=>JSON.parse(r.init.body||'{}').offset>0));assert.equal(requests.filter(r=>r.init.method==='GET').length,1);
 assert.equal(validatePublicModels(homeSource,activitySource,bundle.summary,bundle.activity),true);
 const invalid=clone(bundle.summary);invalid.apps[0].active.dau=-1;assert.throws(()=>validatePublicModels(homeSource,activitySource,invalid,bundle.activity),/PUBLIC_UI_MODEL_REJECTED/);
});
test('a missing daily bucket or stale prepared result never produces a publishable bundle',async()=>{
 for(const mutate of [(key,v)=>{if(key==='hemily_requests')v.results[0].days.pop();},(key,v)=>{if(key==='stock_pulse_usage'){v.endpoint_materialized=true;v.endpoint_materialized_at='2026-12-02T23:59:59Z';}}]){
  const {client}=fixtureClient({mutate});
  await assert.rejects(collectCloud({posthog:client,summaryConfig:config,activityConfig,previousSummary:previous,previousMeta:priorMeta(),now}));
 }
 const {client}=fixtureClient();await assert.rejects(collectCloud({posthog:client,summaryConfig:config,activityConfig,previousSummary:{...previous,as_of:'2026-12-03'},previousMeta:priorMeta(),now}));
});
test('native calendar retention keeps mature denominators and rejects missing or impossible cohorts',()=>{
 const rows=clone(native.fit_journal_d7.results);assert.deepEqual(calendarRetention(rows,'2026-12-02',7),previous.apps[1].retention.d7);
 assert.throws(()=>calendarRetention(rows.slice(1),'2026-12-02',7));rows[0].values[7].count=1;assert.throws(()=>calendarRetention(rows,'2026-12-02',7));
 const empty=calendarRetention(native.fit_journal_d30.results,'2026-12-02',30);assert.equal(empty.value,null);
 assert.throws(()=>trendSeries(native.hemily_requests.results,'2026-12-01',3));
});
test('saved endpoint drift, authentication failures, redirects and foreign origins fail safely',async()=>{
 const {definitions}=fixtureClient();assert.equal(validateSummaryContracts(config,definitions),true);
 for(const mutate of [r=>r[0].current_version++,r=>r[0].query.dateRange.date_to='-2dEnd',r=>r[0].is_active=false]){
  const changed=clone(definitions);mutate(changed);assert.throws(()=>validateSummaryContracts(config,changed));
 }
 let calls=0;const client=createPosthogClient({key:'test-read-only',fetcher:async()=>{calls++;return reply({error:{message:'private response should never appear'}},403);}});
 await assert.rejects(client.definitions(),e=>e.message==='API_HTTP_403'&&!JSON.stringify(e).includes('private response'));assert.equal(calls,1);
 assert.throws(()=>createPosthogClient({key:'phc_ingestion_is_not_a_read_key'}));
 await assert.rejects(fetchJSON('https://foreign.example/',{origin:'https://us.posthog.com',fetcher:()=>{throw Error('must not call')}}),/UNEXPECTED_API_ORIGIN/);
 await assert.rejects(fetchJSON('https://us.posthog.com/test',{origin:'https://us.posthog.com',fetcher:async()=>({redirected:true})}),/API_REDIRECT_DENIED/);
});
test('transport retry is bounded and reports exclude exception text and credentials',async()=>{
 let calls=0;const waits=[];const client=createPosthogClient({key:'test-read-only',wait:async ms=>waits.push(ms),fetcher:async()=>{calls++;return reply({},503);}});
 await assert.rejects(client.definitions(),/API_HTTP_503/);assert.equal(calls,3);assert.deepEqual(waits,[1000,2000]);
 const report=failedReport(new Error('never print this private response or key'),now);assert.equal(report.code,'COLLECTION_VALIDATION_FAILED');assert.doesNotMatch(JSON.stringify(report),/private response|key/);
});
test('Meta is opt-in, uses full LA days and body-free safe cursor pagination',async()=>{
 let calls=0;
 const disabled=await collectMeta({authorized:false,token:'test-meta',fetcher:()=>{throw Error('must not fetch')}});assert.equal(disabled.status,'not_configured');
 assert.equal(dayInZone(new Date('2026-12-03T04:00:00Z'),'America/Los_Angeles'),'2026-12-02');
 assert.equal(classifyProduct('Hemily - Meet Hum'),'Hemily');
 const fetched=[];
 const fetcher=async(url,init)=>{
  calls++;const u=new URL(url);fetched.push(u);assert.equal(u.origin,'https://graph.facebook.com');assert.equal(u.searchParams.has('access_token'),false);assert.equal(init.headers.authorization,'Bearer test-meta');
  if(!u.pathname.endsWith('/insights'))return reply({id:'act_1837215140643072',account_id:'1837215140643072',currency:'USD',timezone_name:'America/Los_Angeles'});
  assert.equal(JSON.parse(u.searchParams.get('time_range')).until,'2026-12-01');
  assert.ok(JSON.parse(u.searchParams.get('filtering'))[0].value.includes('ARCHIVED'));
  if(!u.searchParams.has('after'))return reply({data:[{date_start:'2026-11-30',ad_id:'101',campaign_name:'Hemily - Hum',publisher_platform:'facebook',spend:'10.25',impressions:'200',inline_link_clicks:'3',actions:[{action_type:'mobile_app_install',value:'2'},{action_type:'omni_app_install',value:'1'}]}],
   paging:{next:'https://graph.facebook.com/v26.0/act_1837215140643072/insights?access_token=never-forward&after=cursor-A'}});
  assert.equal(u.searchParams.get('after'),'cursor-A');
  return reply({data:[{date_start:'2026-12-01',ad_id:'102',campaign_name:'Fit Journal',publisher_platform:'instagram',spend:'3.50',impressions:'20',inline_link_clicks:'2',actions:[]}]});
 };
 const value=await collectMeta({authorized:true,token:'test-meta',previous:priorMeta(),now:new Date('2026-12-03T04:00:00Z'),fetcher});
 assert.equal(calls,3);assert.equal(value.date,'2026-12-01');assert.equal(value.snapshot.rows[0].spend_cents,1025);assert.equal(value.snapshot.rows[0].app_installs,3);assert.equal(value.home.apps.fit_journal.spend_cents,350);
 assert.doesNotMatch(JSON.stringify(value),/never-forward|campaign_name|ad_id|test-meta/);assert.equal(value.snapshot.complete_through,'2026-12-01');
});
test('Meta errors preserve the prior snapshot; bad currency and foreign cursors stop collection',async()=>{
 const previousMeta=priorMeta(),before=clone(previousMeta);
 const account={id:'act_1837215140643072',currency:'USD',timezone_name:'America/Los_Angeles'};
 for(const failure of [{data:[],paging:{next:'https://foreign.example/?access_token=private'}},{error:{code:190,message:'secret error text'}}]){
  const fetcher=async url=>new URL(url).pathname.endsWith('/insights')?reply(failure,failure.error?400:200):reply(account);
  await assert.rejects(collectMeta({authorized:true,token:'test-meta',previous:previousMeta,now,fetcher}),e=>!e.message.includes('secret error text')&&!e.message.includes('private'));
 }
 assert.deepEqual(previousMeta,before);
 await assert.rejects(collectMeta({authorized:true,token:'test-meta',previous:previousMeta,now,fetcher:async()=>reply({...account,currency:'EUR'})}),/META_ACCOUNT_CHANGED/);
});
test('Meta failure is reported separately while the complete product pair and old source dates survive',async()=>{
 const {client}=fixtureClient();
 const value=await collectCloud({posthog:client,summaryConfig:config,activityConfig,previousSummary:previous,previousMeta:priorMeta(),now,metaAuthorized:true,metaToken:'test-meta',fetcher:async()=>reply({error:{code:190}},400)});
 assert.equal(value.report.status,'partial');assert.equal(value.report.meta.code,'META_TOKEN_EXPIRED');assert.equal(value.files['product-pulse/data/meta.json'],undefined);assert.deepEqual(value.summary.meta,previous.meta);
 assert.equal(value.summary.as_of,'2026-12-02');assert.equal(value.report.publication.status,'not_requested');
});
function publicationFixture({extraStaged=false,publicMatches=true,pushFails=false}={}){
 const paths=['product-pulse/data/home-summary.json','product-pulse/data/hemily-day-activity.json','product-pulse/data/activity-history/2026-12-02.json'],bytes=Object.fromEntries(paths.map(p=>[p,Buffer.from('{"fixture":"'+p+'"}\n')])),commands=[],events=[];
 const report={mode:'publish',as_of:'2026-12-02',posthog:{status:'success'},files:paths,hashes:Object.fromEntries(paths.map(p=>[p,createHash('sha256').update(bytes[p]).digest('hex')])),publication:{status:'prepared'}};
 let clock=0;
 const options={report,readBytes:async p=>bytes[p],git:args=>{commands.push(args);if(args.includes('--name-only'))return paths.join('\n')+(extraStaged?'\nunrelated.html':'');if(args.includes('--quiet'))throw {status:1};if(args.includes('push')){events.push('push');if(pushFails)throw Error('private credential error');}return args[0]==='rev-parse'?'a'.repeat(40):'';},
  api:args=>{events.push(args[0]==='--method'?'build':'poll');return {status:'built',commit:'a'.repeat(40)};},saveReport:async r=>events.push(r.publication.status),
  now:()=>clock,wait:async ms=>{clock+=ms;},fetcher:async url=>{events.push('readback');const u=new URL(url);assert.equal(u.origin,'https://assiya-j.github.io');const path=u.pathname.slice('/nomad-site/'.length);return new Response(publicMatches?bytes[path]:'old published bytes');}};
 return {options,commands,events};
}
test('publisher stages only the complete pair/archive, uses normal push and verifies public bytes',async()=>{
 const {options,commands,events}=publicationFixture();const result=await publishPrepared(options);assert.equal(result.status,'verified');
 assert.deepEqual(commands[0],['add','--',...options.report.files]);assert.ok(events.indexOf('push')<events.indexOf('build'));assert.ok(events.indexOf('readback')<events.indexOf('verified'));assert.equal(commands.some(c=>c.includes('--force')),false);
});
test('publisher refuses unrelated staged files, changed bytes and rejected pushes',async()=>{
 const unrelated=publicationFixture({extraStaged:true});await assert.rejects(publishPrepared(unrelated.options),/UNRELATED_STAGED_FILES/);assert.equal(unrelated.events.includes('push'),false);
 const changed=publicationFixture();changed.options.report.hashes[changed.options.report.files[0]]='0'.repeat(64);await assert.rejects(publishPrepared(changed.options),/PREPARED_FILE_CHANGED/);assert.equal(changed.commands.length,0);
 const rejected=publicationFixture({pushFails:true});await assert.rejects(publishPrepared(rejected.options),/GIT_PUSH_FAILED/);assert.equal(rejected.events.includes('build'),false);
});
test('a successful commit without matching public files is never reported verified',async()=>{
 const {options,events}=publicationFixture({publicMatches:false});await assert.rejects(publishPrepared(options),/PUBLICATION_NOT_VERIFIED/);assert.equal(options.report.publication.status,'pushed');assert.equal(events.includes('verified'),false);
});
