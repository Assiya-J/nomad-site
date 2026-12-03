import {createHash} from 'node:crypto';
import {CloudError} from './cloud-http.mjs';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function publishPrepared({report,readBytes,git,api,fetcher=fetch,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms)),now=Date.now,saveReport=async()=>{}}){
 const paths=report.files,required=['product-pulse/data/home-summary.json','product-pulse/data/hemily-day-activity.json','product-pulse/data/activity-history/'+report.as_of+'.json'];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(report.as_of||'')||report.mode!=='publish'||report.posthog?.status!=='success'||report.publication?.status!=='prepared'||!Array.isArray(paths)||![3,4].includes(paths.length)||new Set(paths).size!==paths.length||required.some(p=>!paths.includes(p))||paths.some(p=>!required.includes(p)&&p!=='product-pulse/data/meta.json'))throw new CloudError('PUBLISH_REPORT_INVALID');
 for(const path of paths)if(!/^[a-f0-9]{64}$/.test(report.hashes?.[path]||'')||hash(await readBytes(path))!==report.hashes[path])throw new CloudError('PREPARED_FILE_CHANGED');
 git(['add','--',...paths]);
 const staged=git(['diff','--cached','--name-only']).split('\n').filter(Boolean);
 if(staged.some(p=>!paths.includes(p)))throw new CloudError('UNRELATED_STAGED_FILES');
 let changed=false;
 try{git(['diff','--cached','--quiet']);}catch(error){if(error.status!==1)throw new CloudError('GIT_DIFF_FAILED');changed=true;}
 if(changed){
  git(['-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com','commit','-m','Refresh Product Pulse summary and day activity']);
  try{git(['-c','credential.helper=','-c','credential.helper=!gh auth git-credential','push','origin','HEAD:main']);}catch{throw new CloudError('GIT_PUSH_FAILED');}
 }
 const commit=git(['rev-parse','HEAD']);if(!/^[a-f0-9]{40}$/.test(commit))throw new CloudError('INVALID_PUBLISHED_COMMIT');
 report.publication={status:'pushed',commit};await saveReport(report);
 api(['--method','POST','repos/Assiya-J/nomad-site/pages/builds']);
 let verified=false;const deadline=now()+300000;
 while(now()<deadline){
  const build=api(['repos/Assiya-J/nomad-site/pages/builds/latest']);
  if(build.status==='errored'&&build.commit===commit)throw new CloudError('PAGES_BUILD_FAILED');
  if(build.status==='built'){
   let matches=true;
   for(const path of paths){
    try{
     const response=await fetcher('https://assiya-j.github.io/nomad-site/'+path+'?verify='+commit,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(25000)});
     if(!response.ok||hash(Buffer.from(await response.arrayBuffer()))!==report.hashes[path]){matches=false;break;}
    }catch{matches=false;break;}
   }
   if(matches){verified=true;report.publication.pages_commit=build.commit;break;}
  }
  await wait(10000);
 }
 if(!verified)throw new CloudError('PUBLICATION_NOT_VERIFIED');
 report.publication.status='verified';report.publication.verified_at=new Date().toISOString();await saveReport(report);
 return report.publication;
}
