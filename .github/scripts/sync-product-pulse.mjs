// Read-only synchronization from the existing public Product Pulse. No API keys.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export const SOURCE='https://nomad-product-pulse.xp6xvdgrvd.chatgpt.site';
export function preserveState(current,previous){
 if(!current?.snapshot?.date||!Array.isArray(current.history)||!current.schedule||!current.goals)throw Error('Incomplete Product Pulse response; retained existing files.');
 const history=new Map((previous?.history||[]).map(s=>[s.date,s]));
 for(const s of current.history){if(!/^\d{4}-\d{2}-\d{2}$/.test(s.date))throw Error('Invalid history date');history.set(s.date,s)}
 // A temporarily older source response cannot move the mirrored latest backwards.
 const snapshot=previous?.snapshot?.date>current.snapshot.date?previous.snapshot:current.snapshot;
 return {...current,snapshot,history:[...history.values()].sort((a,b)=>b.date.localeCompare(a.date)),permissions:{can_edit_goals:false,signed_in:false},source_site_url:SOURCE};
}
export async function synchronize({fetcher=fetch,directory=resolve('product-pulse/data')}={}){
 const responses=await Promise.all(['catalog','state'].map(async path=>{
  const r=await fetcher(SOURCE+'/api/'+path,{headers:{accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(25000),cache:'no-store'});
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error('Product Pulse unavailable; retained existing files.');
  return r.json();
 }));
 const [catalog,current]=responses;
 if(!Array.isArray(catalog.apps)||catalog.apps.map(a=>a.id).sort().join(',')!=='fit_journal,hemily,stock_pulse')throw Error('Invalid catalog; retained existing files.');
 let previous;try{previous=JSON.parse(await readFile(resolve(directory,'state.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 const state=preserveState(current,previous);
 await mkdir(directory,{recursive:true});
 // Validate both responses before replacing either file. A failing request never clears history.
 for(const [name,data] of [['catalog',catalog],['state',state]]){
  const target=resolve(directory,name+'.json'),text=JSON.stringify(data,null,2)+'\n';
  let old;try{old=await readFile(target,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
  if(old!==text){await writeFile(target+'.tmp',text);await rename(target+'.tmp',target)}
 }
 console.log(JSON.stringify({date:state.snapshot.date,history:state.history.length,schedule:state.schedule}));
 return state;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{await synchronize()}catch(e){console.error(e.message);process.exitCode=1}
}
