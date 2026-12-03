import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {createPosthogClient,CloudError} from '../../product-pulse/automation/cloud-http.mjs';
import {validatePublicModels} from '../../product-pulse/automation/public-models.mjs';
import {collectCloud,failedReport} from '../../product-pulse/automation/cloud-collector.mjs';
const reportPath=process.env.PULSE_REPORT_PATH||resolve(tmpdir(),'product-pulse-report.json');
const publish=process.argv.includes('--publish');
const read=async path=>JSON.parse(await readFile(path,'utf8'));
async function saveReport(report){await mkdir(dirname(reportPath),{recursive:true});await writeFile(reportPath,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));}

try{
 const [previousSummary,previousMeta,summaryConfig,activityConfig,homeSource,activitySource]=await Promise.all([
  read('product-pulse/data/home-summary.json'),read('product-pulse/data/meta.json'),
  read('product-pulse/automation/posthog-summary-endpoints.json'),read('product-pulse/automation/posthog-endpoints.json'),
  readFile('product-pulse/pulse-home.js','utf8'),readFile('product-pulse/day-activity.js','utf8')]);
 const bundle=await collectCloud({posthog:createPosthogClient({key:process.env.POSTHOG_READ_KEY}),summaryConfig,activityConfig,previousSummary,previousMeta,
  metaAuthorized:process.env.META_CLOUD_AUTHORIZED==='true',metaToken:process.env.META_READ_TOKEN});
 validatePublicModels(homeSource,activitySource,bundle.summary,bundle.activity);
 if(publish){
  if(JSON.stringify(await read('product-pulse/data/home-summary.json'))!==JSON.stringify(previousSummary))throw new CloudError('LOCAL_SUMMARY_CHANGED');
  for(const [path,content]of Object.entries(bundle.files)){
   if(!/^product-pulse\/data\/(home-summary\.json|hemily-day-activity\.json|meta\.json|activity-history\/\d{4}-\d{2}-\d{2}\.json)$/.test(path))throw new CloudError('PUBLICATION_PATH_REJECTED');
   await mkdir(dirname(path),{recursive:true});await writeFile(path+'.cloud.tmp',content);
  }
  for(const path of Object.keys(bundle.files))await rename(path+'.cloud.tmp',path);
  bundle.report.mode='publish';bundle.report.publication.status='prepared';
  bundle.report.hashes=Object.fromEntries(Object.entries(bundle.files).map(([path,text])=>[path,createHash('sha256').update(text).digest('hex')]));
 }
 await saveReport(bundle.report);
}catch(error){await saveReport(failedReport(error));process.exitCode=1;}
