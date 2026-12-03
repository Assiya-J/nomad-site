// Server-only readers. Credentials are supplied through process environment by the runner.
export class CloudError extends Error {
 constructor(code){super(code);this.name='CloudError';this.code=code;}
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function fetchJSON(url,{fetcher=fetch,headers={},method='GET',body,origin,wait=pause,attempts=3}={}){
 const address=new URL(url);
 if(address.protocol!=='https:'||address.origin!==origin||address.username||address.password)throw new CloudError('UNEXPECTED_API_ORIGIN');
 for(let attempt=0;attempt<attempts;attempt++){
  let response;
  try{response=await fetcher(address,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(45000)});}
  catch{if(attempt+1<attempts){await wait(1000*2**attempt);continue;}throw new CloudError('API_NETWORK_FAILURE');}
  if(response.redirected)throw new CloudError('API_REDIRECT_DENIED');
  if([429,500,502,503,504].includes(response.status)&&attempt+1<attempts){await wait(Math.min(5000,1000*2**attempt));continue;}
  let payload;
  try{payload=await response.json();}catch{throw new CloudError(response.ok?'API_INVALID_JSON':'API_HTTP_'+response.status);}
  if(!response.ok||payload?.error){
   const error=new CloudError('API_HTTP_'+response.status);
   if(Number.isSafeInteger(payload?.error?.code))error.upstreamCode=payload.error.code;
   throw error;
  }
  if(!payload||typeof payload!=='object')throw new CloudError('API_INVALID_JSON');
  return payload;
 }
 throw new CloudError('API_RETRY_LIMIT');
}
export function createPosthogClient({key,fetcher=fetch,wait=pause}={}){
 if(typeof key!=='string'||!key.trim()||/[\r\n]/.test(key.trim())||key.trim().startsWith('phc_'))throw new CloudError('POSTHOG_READ_KEY_REQUIRED');
 const origin='https://us.posthog.com',base=origin+'/api/projects/706459/';
 const headers={authorization:'Bearer '+key.trim(),accept:'application/json','content-type':'application/json'};
 const read=(path,options={})=>fetchJSON(base+path,{fetcher,wait,headers,origin,...options});
 const nameOK=name=>{if(!/^[a-z][a-z0-9_]{0,127}$/.test(name))throw new CloudError('INVALID_ENDPOINT_NAME');return name;};
 return {
  async definitions(){
   const rows=[];let expected;
   for(let page=0;page<20;page++){
    const value=await read('endpoints/?limit=100&offset='+rows.length);
    if(!Array.isArray(value.results)||!Number.isSafeInteger(value.count)||value.count<0||expected!==undefined&&value.count!==expected)throw new CloudError('ENDPOINT_LIST_INCOMPLETE');
    expected=value.count;rows.push(...value.results);
    if(!value.next){if(rows.length!==expected||new Set(rows.map(r=>r.name)).size!==rows.length)throw new CloudError('ENDPOINT_LIST_INCOMPLETE');return rows;}
    if(!value.results.length)throw new CloudError('ENDPOINT_LIST_INCOMPLETE');
   }
   throw new CloudError('ENDPOINT_LIST_LIMIT');
  },
  async run(source,{limit,offset,refresh='cache'}={}){
   nameOK(source.name);
   if(!Number.isSafeInteger(source.version)||source.version<1||!['cache','force','direct'].includes(refresh))throw new CloudError('INVALID_ENDPOINT_REQUEST');
   const body={refresh};
   if(limit!==undefined||offset!==undefined){
    if(source.query.kind!=='HogQLQuery'||!Number.isSafeInteger(limit)||limit<1||limit>500||!Number.isSafeInteger(offset)||offset<0)throw new CloudError('INVALID_ENDPOINT_PAGE');
    body.limit=limit;body.offset=offset;
   }
   return read('endpoints/'+source.name+'/run?version='+source.version,{method:'POST',body});
  }
 };
}
function contains(actual,expected){
 if(Array.isArray(expected))return Array.isArray(actual)&&actual.length===expected.length&&expected.every((v,i)=>contains(actual[i],v));
 if(expected&&typeof expected==='object')return actual&&typeof actual==='object'&&Object.entries(expected).every(([k,v])=>contains(actual[k],v));
 return actual===expected;
}
export function validateSummaryContracts(config,remote){
 if(config.project_id!==706459||config.host!=='https://us.posthog.com'||!Array.isArray(remote)||Object.keys(config.sources||{}).length!==11)throw new CloudError('INVALID_SUMMARY_CONFIG');
 for(const source of Object.values(config.sources)){
  const actual=remote.find(r=>r.name===source.name);
  if(!actual?.is_active||actual.current_version!==source.version||!contains(actual.query,source.query))throw new CloudError('SUMMARY_ENDPOINT_CHANGED');
 }
 return true;
}
export function assertFreshResult(result,source,asOf){
 const refreshed=result?.endpoint_materialized?result.endpoint_materialized_at:result?.last_refresh;
 const cutoff=Date.parse(asOf+'T00:00:00Z')+86400000;
 if(!Array.isArray(result?.results)||result.error||result.name!==source.name||result.endpoint_version!==source.version||result.timezone!=='UTC'||!Number.isFinite(Date.parse(refreshed))||Date.parse(refreshed)<cutoff||result.hasMore!==false)throw new CloudError('SUMMARY_RESULT_INCOMPLETE_OR_STALE');
 return result.results;
}
