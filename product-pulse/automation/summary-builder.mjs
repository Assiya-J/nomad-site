import {shiftUtcDay,utcDays,validateDailyPair} from './activity-export.mjs';
import {CloudError} from './cloud-http.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const dayLabel=day=>new Date(day+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
export function trendSeries(rows,asOf,expected){
 const days=utcDays(asOf,30);
 if(!Array.isArray(rows)||rows.length!==expected)throw new CloudError('TRENDS_SERIES_MISSING');
 for(const row of rows)if(!Array.isArray(row.days)||JSON.stringify(row.days)!==JSON.stringify(days)||!Array.isArray(row.data)||row.data.length!==days.length||!row.data.every(integer))throw new CloudError('TRENDS_DAYS_INCOMPLETE');
 return rows;
}
function retentionValue(eligible,returned){
 if(!integer(eligible)||!integer(returned)||returned>eligible)throw new CloudError('RETENTION_BASE_INVALID');
 return {eligible,returned,value:eligible?100*returned/eligible:null};
}
export function calendarRetention(rows,asOf,horizon){
 const last=shiftUtcDay(asOf,-horizon),first='2026-10-23',expected=Math.floor((Date.parse(last)-Date.parse(first))/86400000)+1;
 if(expected<1||expected>5000||!Array.isArray(rows))throw new CloudError('RETENTION_WINDOW_INVALID');
 // A complete native result may omit the entire zero-cohort grid. Freshness/version
 // evidence is checked before this function; an empty mature base stays unknown.
 if(rows.length===0)return retentionValue(0,0);
 const dated=rows.filter(r=>typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(r.date));
 if(dated.length!==expected)throw new CloudError('RETENTION_COHORTS_INCOMPLETE');
 let eligible=0,returned=0;
 for(let i=0;i<dated.length;i++){
  const row=dated[i];
  if(row.date.slice(0,10)!==shiftUtcDay(first,i)||!Array.isArray(row.values)||row.values.length!==horizon+1)throw new CloudError('RETENTION_COHORTS_INCOMPLETE');
  const value=retentionValue(row.values[0]?.count,row.values[horizon]?.count);eligible+=value.eligible;returned+=value.returned;
 }
 return retentionValue(eligible,returned);
}
export function hemilyRetention(result){
 const columns=result.columns,rows=result.results;
 if(!Array.isArray(columns)||!Array.isArray(rows))throw new CloudError('HEMILY_RETENTION_MISSING');
 const matches=rows.filter(r=>Array.isArray(r)&&r[0]==='Разговор → разговор');
 if(matches.length!==1)throw new CloudError('HEMILY_RETENTION_MISSING');
 return Object.fromEntries([1,7,30].map(n=>{
  const e=columns.indexOf('d'+n+'_eligible'),r=columns.indexOf('d'+n+'_returned');
  if(e<0||r<0)throw new CloudError('HEMILY_RETENTION_COLUMNS_CHANGED');
  return ['d'+n,retentionValue(matches[0][e],matches[0][r])];
 }));
}
export function buildSummary({previous,activity,results,asOf,generatedAt}){
 if(previous?.version!==1||previous.as_of>asOf||previous.apps?.length!==3||new Set(previous.apps.map(a=>a.id)).size!==3)throw new CloudError('PREVIOUS_SUMMARY_INVALID');
 const summary=clone(previous),requests=trendSeries(results.hemily_requests.results,asOf,3),opened=trendSeries(results.hemily_opened.results,asOf,3);
 const headlines=requests[0].days.map((date,i)=>({date,dau:requests[0].data[i],opened:opened[0].data[i]}));
 summary.as_of=asOf;summary.generated_at=generatedAt;
 summary.windows={dau:dayLabel(asOf),wau:dayLabel(shiftUtcDay(asOf,-6))+' — '+dayLabel(asOf),mau:dayLabel(shiftUtcDay(asOf,-29))+' — '+dayLabel(asOf)};
 for(const app of summary.apps){
  if(!['hemily','fit_journal','stock_pulse'].includes(app.id))throw new CloudError('APP_CHANGED');
  app.measured_as_of=asOf;
  if(app.id==='hemily'){
   for(const [key,series]of [['active',requests],['opened',opened]])app[key]=Object.fromEntries(['dau','wau','mau'].map((k,i)=>[k,series[i].data.at(-1)]));
   app.daily=headlines.map(d=>({date:d.date,value:d.dau}));
   const visits=activity.accounts.flatMap(a=>a.visits.filter(v=>v.date===asOf)),kind=e=>['text_result','voice_result'].includes(e.kind);
   const accounts=visits.filter(v=>v.events.some(kind)).length,total=visits.reduce((n,v)=>n+v.events.filter(kind).reduce((m,e)=>m+e.count,0),0);
   app.outcome='Завершённые ответы: '+total+' · аккаунтов с ответом: '+accounts+'.';
   Object.assign(app.retention,hemilyRetention(results.hemily_retention));
  }else{
   const series=trendSeries(results[app.id+'_usage'].results,asOf,8);
   app.active=Object.fromEntries(['dau','wau','mau'].map((k,i)=>[k,series[i].data.at(-1)]));
   app.opened=Object.fromEntries(['dau','wau','mau'].map((k,i)=>[k,series[i+4].data.at(-1)]));
   app.daily=series[0].days.map((date,i)=>({date,value:series[0].data[i]}));
   const total=series[3].data.at(-1);
   app.outcome=app.id==='fit_journal'?'Записывали подходы: '+app.active.dau+' пользователей · событий записи подхода: '+total+'.':'Смотрели детали сигналов: '+app.active.dau+' пользователей · загрузок деталей: '+total+'.';
   for(const n of [1,7,30])app.retention['d'+n]=calendarRetention(results[app.id+'_d'+n].results,asOf,n);
   app.retention.cohort_window='Первое действие: 23 октября 2026 — '+dayLabel(asOf)+'. Для каждого горизонта включены только зрелые когорты.';
  }
 }
 validateDailyPair(activity,summary,headlines,{previousAsOf:previous.as_of});
 return {summary,headlineDays:headlines};
}
