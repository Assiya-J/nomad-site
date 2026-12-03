import {readFile,appendFile} from 'node:fs/promises';
try{
 const r=JSON.parse(await readFile(process.env.PULSE_REPORT_PATH,'utf8'));
 const lines=['## Product Pulse · '+r.as_of,'','Сбор: **'+r.status+'** · публикация: **'+r.publication.status+'**',''];
 if(r.posthog?.status==='success'){
  lines.push('| Приложение | DAU | WAU | MAU |','|---|---:|---:|---:|');
  for(const app of r.posthog.apps)lines.push('| '+app.id+' | '+app.active.dau+' | '+app.active.wau+' | '+app.active.mau+' |');
  lines.push('','Активность Hemily: '+r.posthog.activity_accounts+' обезличенных аккаунтов, '+r.posthog.pages+' страниц.');
 }
 if(r.meta)lines.push('','Meta: **'+r.meta.status+'**, фактический срез '+r.meta.date+'.');
 if(r.subscriptions)lines.push('','Подписки: сохранён последний проверенный срез '+r.subscriptions.as_of+'; полный реестр не подтверждён.');
 if(r.code)lines.push('','Ошибка: '+r.code+' · этап '+r.stage+'.');
 if(r.meta?.code)lines.push('','Ошибка Meta: '+r.meta.code+'. Последний проверенный снимок сохранён.');
 if(r.publication.code)lines.push('','Ошибка публикации: '+r.publication.code+'.');
 lines.push('','[Открыть Pulse](https://assiya-j.github.io/nomad-site/product-pulse/)');
 if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,lines.join('\n')+'\n');
 console.log(JSON.stringify({status:r.status,publication:r.publication.status,as_of:r.as_of,meta:r.meta?.status}));
 if(r.status==='partial')process.exitCode=1;
}catch{console.error('PULSE_REPORT_UNAVAILABLE');process.exitCode=1;}
