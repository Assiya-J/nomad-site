import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {CloudError} from '../../product-pulse/automation/cloud-http.mjs';
import {publishPrepared} from '../../product-pulse/automation/cloud-publish.mjs';
const reportPath=process.env.PULSE_REPORT_PATH;
const api=args=>{try{return JSON.parse(execFileSync('gh',['api',...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));}catch{throw new CloudError('GITHUB_API_FAILED');}};
const git=args=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const saveReport=report=>writeFile(reportPath,JSON.stringify(report,null,2)+'\n');
let report;
try{
 report=JSON.parse(await readFile(reportPath,'utf8'));
 const result=await publishPrepared({report,readBytes:readFile,git,api,saveReport});
 console.log(JSON.stringify({publication:result.status,commit:result.commit,as_of:report.as_of}));
}catch(error){
 if(report){report.publication={...report.publication,status:'failed',code:error instanceof CloudError?error.code:'PUBLICATION_FAILED'};await saveReport(report);}
 console.error(error instanceof CloudError?error.code:'PUBLICATION_FAILED');process.exitCode=1;
}
