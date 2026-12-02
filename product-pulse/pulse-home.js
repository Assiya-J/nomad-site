// Dated, aggregate homepage report. Existing historical snapshots retain their definitions.
let homeSummary=null,homeProduct='all';
const pulseViews=['overview','metrics','meta','creatives','ui-tests','quality'];
function pulseCloseMore(){const extra=$('#secondaryNav');if(extra)extra.hidden=true;document.querySelectorAll('[data-more-nav]').forEach(b=>b.setAttribute('aria-expanded','false'))}
function pulseNavigate(nextView,{replace=false}={}){
 if(!pulseViews.includes(nextView))return false;
 view=nextView;
 pulseCloseMore();
 if(typeof history!=='undefined'&&typeof location!=='undefined'&&location.hash!=='#'+view){
  if(!replace&&typeof history.pushState==='function')history.pushState(null,'','#'+view);else history.replaceState(null,'','#'+view);
 }
 render();if(typeof window!=='undefined')window.scrollTo({top:0});return true;
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('hashchange',()=>{const next=location.hash.slice(1);if(pulseViews.includes(next))pulseNavigate(next,{replace:true})});
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
 document.addEventListener('click',e=>{if(!e.target.closest('nav'))pulseCloseMore()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const extra=$('#secondaryNav');if(extra&&!extra.hidden){pulseCloseMore();document.querySelector('[data-more-nav]')?.focus()}}});
}
function pulseIcon(name){
 const paths={home:'<path d="M3 11 12 3l9 8v10h-6v-7H9v7H3z"/>',metrics:'<path d="M4 21V12M12 21V3M20 21V8"/>',meta:'<path d="M3 17 9 7l6 10 6-10"/><path d="M3 21h18"/>',creatives:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m3 16 6-6 5 5 3-3 4 4"/><circle cx="16" cy="7" r="1"/>',more:'<circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/>',tests:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="m9 11 2 2 4-5M10 18h4"/>',quality:'<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6z"/><path d="m8 12 3 3 5-6"/>',people:'<circle cx="8" cy="7" r="4"/><path d="M1 22v-5a7 7 0 0 1 14 0v5M16 3a4 4 0 0 1 0 8M19 14a6 6 0 0 1 4 6v2"/>'};
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="square" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.metrics)+'</svg>';
}
function homeModel(input=homeSummary){
 if(!input||input.version!==1||!/^\d{4}-\d{2}-\d{2}$/.test(input.as_of||'')||!Array.isArray(input.apps))return null;
 const apps=input.apps.filter(a=>['hemily','fit_journal','stock_pulse'].includes(a.id));
 if(apps.length!==3||new Set(apps.map(a=>a.id)).size!==3)return null;
 if(!input.meta?.apps||!/^\d{4}-\d{2}-\d{2}$/.test(input.meta.date||'')||!input.subscriptions?.apps||!input.windows)return null;
 if(apps.some(a=>['active','opened'].some(kind=>['dau','wau','mau'].some(k=>!Number.isSafeInteger(a[kind]?.[k])||a[kind][k]<0))))return null;
 if(apps.some(a=>a.active.dau>a.active.wau||a.active.wau>a.active.mau))return null;
 return {...input,apps:homeProduct==='all'?apps:apps.filter(a=>a.id===homeProduct),allApps:apps};
}
function homeNumber(n){return Number.isFinite(n)?n.toLocaleString('ru-RU',{maximumFractionDigits:1}):'—'}
function homePercent(row){return row?.eligible>0&&row.returned>=0?homeNumber(100*row.returned/row.eligible)+'%':'Ещё рано'}
function homeDay(d){return new Date(d+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'})}
function homeMetaMoney(cents){return Number.isFinite(cents)?'$'+(cents/100).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'}
const homeGoalColors={hemily:'#79578b',fit_journal:'#376cb7',stock_pulse:'#b76520'};
function homeSubscriptionCard(m){
 const s=m.subscriptions,verified=typeof subscriptionGoalModel==='function'?subscriptionGoalModel(typeof subscriptionCriteria==='undefined'?null:subscriptionCriteria,m.as_of):null,isVerified=verified?.complete&&verified.known!==null,values=isVerified?Object.fromEntries(verified.apps.map(a=>[a.id,a.value])):s.apps,total=Object.values(values).some(Number.isFinite)?Object.values(values).filter(Number.isFinite).reduce((n,x)=>n+x,0):null,target=verified?.target||s.target||1000;
 const percent=total===null?null:Math.min(100,Math.max(0,100*total/target)),asOf=isVerified?verified.asOf:s.as_of;
 const contribution=a=>Number.isFinite(values[a.id])?homeNumber(values[a.id]):'нет данных';
 const segments=m.allApps.filter(a=>Number.isFinite(values[a.id])&&values[a.id]>0).map(a=>'<span class="home-goal-segment" data-goal-app="'+esc(a.id)+'" style="flex-grow:'+values[a.id]+';background:'+homeGoalColors[a.id]+'" title="'+esc(a.name+': '+contribution(a))+'"></span>').join('');
 const legend='<ul class="home-goal-legend" aria-label="Вклад приложений в общую цель">'+m.allApps.map(a=>'<li class="'+(Number.isFinite(values[a.id])?'known':'unknown')+'" data-goal-legend="'+esc(a.id)+'" style="--goal-color:'+homeGoalColors[a.id]+'"><span class="home-goal-swatch" aria-hidden="true"></span><span>'+esc(a.name)+'</span><b>'+contribution(a)+'</b></li>').join('')+'</ul>';
 const bar='<div class="home-goal-bar">'+(percent===null?'':'<progress class="home-goal-progress home-goal-accessible" max="'+target+'" value="'+Math.min(target,Math.max(0,total))+'" aria-label="Прогресс общей цели подписок" aria-valuetext="'+(isVerified?'Сверено: ':'Предварительно: ')+homeNumber(total)+' из '+homeNumber(target)+' подписок; '+esc(m.allApps.map(a=>a.name+': '+contribution(a)).join('; '))+'">'+homeNumber(percent)+'%</progress>')+'<div class="home-goal-track" aria-hidden="true"><div class="home-goal-fill" style="width:'+(percent??0)+'%">'+segments+'</div></div></div>';
 return '<section class="home-block home-subscriptions home-goal" aria-labelledby="portfolio-goal-title"><div class="home-block-heading"><h2 id="portfolio-goal-title">Цель: '+homeNumber(target)+' подписок</h2><strong>'+homeNumber(total)+' / '+homeNumber(target)+'</strong></div>'+bar+'<div class="home-goal-caption"><span>'+(isVerified?'СВЕРЕНО · Полный проверенный реестр.':'Предварительно по событиям')+'</span><b>'+(percent===null?'Пока нет данных':homeNumber(percent)+'%')+'</b></div>'+legend+'<p class="home-muted">Общая цель трёх приложений · срез '+esc(homeDay(asOf))+'.</p><details><summary>Что входит в счётчик</summary><p>'+esc(s.definition)+'</p><p>'+(isVerified?'Полный проверенный реестр.':(!Number.isFinite(values.hemily)?'Hemily пока без данных. ':'')+'Возвраты и дубли между устройствами не сверены.')+'</p></details></section>';
}
function homeRetentionPanel(a){
 const r=a.retention;if(!r)return '';
 return '<tr class="home-retention-row"><th scope="row">'+esc(a.name)+(a.id==='hemily'?'':'<small>Google Play</small>')+'</th>'+[1,7,30].map(n=>{const row=r['d'+n];return '<td><b>'+homePercent(row)+'</b><small>'+(row?.eligible>0?homeNumber(row.returned)+' / '+homeNumber(row.eligible):'Когорта ещё не созрела')+'</small></td>'}).join('')+'</tr>';
}
function homeMetaPanel(m){
 const meta=m.meta;if(!meta?.apps)return '<p>Рекламный срез ещё не загружен.</p>';
 return '<div class="home-block-heading"><h2>Реклама Meta</h2><span>'+esc(homeDay(meta.date))+' · Лос-Анджелес</span></div><div class="home-table-wrap"><table class="home-table home-meta-table" aria-label="Расходы и результаты Meta"><thead><tr><th>Приложение</th><th>Расходы</th><th>Клики</th><th>Установочные действия</th></tr></thead><tbody>'+m.apps.map(a=>{const r=meta.apps[a.id];if(!r)return '';const cost=r.install_actions>0?r.spend_cents/r.install_actions:null;return '<tr class="home-meta-row"><th scope="row">'+esc(a.name)+'</th><td>'+homeMetaMoney(r.spend_cents)+'</td><td>'+homeNumber(r.link_clicks)+'</td><td>'+homeNumber(r.install_actions)+'<small>За действие: '+homeMetaMoney(cost)+'</small></td></tr>'}).join('')+'</tbody></table></div><details><summary>Период и ограничения Meta</summary><p>USD · '+esc(homeDay(meta.date))+' — последний полный день кабинета на момент выгрузки. Установочные действия — атрибуция Meta, не уникальные установки и не оплаты. Атрибуция последних трёх дней предварительная.</p>'+(m.apps.some(a=>a.id==='hemily')?'<p>Meta не вернула установочные действия Hemily. Это не означает, что установок не было. Цена действия не определена.</p>':'')+'<p>Продуктовые и рекламные дни относятся к разным часовым поясам и не используются для расчёта стоимости платящего подписчика.</p><button type="button" data-home-view="meta">Подробная реклама и графики</button></details>';
}
function homeHemilyReview(){
 if(homeProduct!=='all'&&homeProduct!=='hemily')return '';
 return `<section class="home-block home-hemily-review" id="hemily-next-steps" aria-labelledby="hemily-review-title">
 <div class="home-block-heading"><h2 id="hemily-review-title">Hemily: что делаем дальше</h2><span>Разбор 2 декабря · данные по 1 декабря</span></div>
 <ol class="home-priorities">
 <li><b>Сначала закрыть пробелы измерения.</b> Аудит выполнен, пробелы ещё открыты: подтвердить публичный выпуск исправления Meta и приём событий; для подписок — боевую покупку и источник проверенных транзакций. Отчёт со связью установки и аккаунта уже сохранён.</li>
 <li><b>Провести пилот «голосом организовать завтрашний день».</b> Протокол готов. Следующий шаг — набрать 5–8 добровольных участников, наблюдать первый проход и проверить самостоятельное повторение через неделю. Набор и наблюдения ещё не начаты.</li>
 <li><b>Выбрать изменение по результатам пилота.</b> Сравнение путей уже выполнено: к разговору на следующий день вернулись 2 из 27 аккаунтов. У обоих в первый день был завершённый ответ в основном голосовом звонке; среди остальных — у 4 из 25. Проверяем причину возврата и конкретные барьеры; двух аккаунтов недостаточно для вывода о победившем сценарии.</li>
 </ol>
 <details><summary>Чем отличаются вернувшиеся и остальные</summary>
 <div class="home-table-wrap"><table class="home-table home-review-table" aria-label="Первый день зрелых когорт Hemily"><thead><tr><th>Первый день</th><th>Вернулись D1</th><th>Не вернулись D1</th></tr></thead><tbody>
 <tr><th scope="row">Аккаунтов</th><td>2</td><td>25</td></tr>
 <tr><th scope="row">Завершённый ответ в основном голосовом звонке</th><td>2 / 2</td><td>4 / 25</td></tr>
 <tr><th scope="row">Завершённый голосовой ответ на любой поверхности</th><td>2 / 2</td><td>8 / 25</td></tr>
 <tr><th scope="row">Зафиксировано проблемное завершение звонка</th><td>1 / 2</td><td>4 / 25</td></tr>
 </tbody></table></div>
 <p>Когорты первого завершённого разговора: 28–30 ноября, возврат ровно на следующий день UTC. Только production Hemily, известные QA исключены. Один аккаунт может пользоваться и текстом, и голосом. D7/D30 ещё не созрели; «не вернулся D1» не означает, что человек ушёл навсегда.</p>
 <p>Для сопоставленных текстовых запросов первого дня медиана до финального ответа — 12,18 с у вернувшихся (7 ответов, 2 аккаунта) и 2,56 с у остальных (399 ответов, 20 аккаунтов). Это длительность до завершения текста, не задержка первого звука. Маленькие и неравные группы не доказывают влияние скорости на возвращение.</p>
 <p>29 ноября один аккаунт дал 261 из 449 событий результата. Проверка нашла у него 261 разных result_id; во всём дне — 448 уникальных результатов. Массовая повторная доставка не объясняет всплеск. Непомеченного тестировщика по этим данным исключить нельзя.</p>
 <p>Темы запросов в событиях не размечены. Содержимое разговоров не использовалось. Разбор — разовый, по рабочему, пока не утверждённому <a href="https://us.posthog.com/project/706459/data-catalog/metrics/hemily_calendar_retention_v1_production" target="_blank" rel="noopener">определению удержания</a>.</p>
 </details>
 <details><summary>Готовый протокол пилота: завтрашний день</summary>
 <p><b>Гипотеза.</b> Короткий голосовой разбор конкретных планов даст понятную причину открыть Hemily снова. Сценарий уже есть в <a href="https://hemily-team-plan-nov26.xp6xvdgrvd.chatgpt.site/" target="_blank" rel="noopener">предложениях команды</a>; данные пока не доказывают его преимущество.</p>
 <p><b>Первый проход.</b> 5–8 добровольных целевых участников открывают текущую версию и голосом разбирают собственные планы на завтра. Наблюдатель отмечает только этапы: нашёл звонок, начал задачу, дождался ответа, оценил результат как полезный или нет, понадобилась ли помощь. Тексты и аудио в отчёт не включаются.</p>
 <p><b>Повтор.</b> В течение следующих 7 суток проверяем, выполняет ли участник такую задачу самостоятельно в другой день. Сохраняем число всех начавших, получивших первый результат и повторивших; помощь наблюдателя и напоминание отделяем от самостоятельного возврата. Для итоговой доли нужны полные 7 суток наблюдения каждого участника.</p>
 <p><b>Решение.</b> Нужны повторная польза и объяснение участника, зачем он вернулся. Завершённый ответ сам по себе не подтверждает решённую задачу. Такой пилот ищет причины и барьеры; он не заменяет статистический A/B-тест. Численный порог роста пока не установлен.</p>
 <p><b>Статус:</b> протокол готов, набор и наблюдения не начаты. Метки сценария в приложении пока нет; в пилоте фиксируем обезличенный код участника и этапы вручную. Цель 1000 подписок и прежние продуктовые определения сохраняются.</p>
 </details>
 <details><summary>Реклама → первая польза → оплата: что подтверждено</summary>
 <p><b>Связь с аккаунтом.</b> В PostHog сохранён <a href="https://us.posthog.com/project/706459/insights/VqQx4nUK" target="_blank" rel="noopener">диагностический отчёт</a>. За 28 ноября — 1 декабря есть 45 аккаунтов с явной связью установки и 34 из них с разговором. Это наблюдаемые события периода, не зрелая конверсия за 24 часа. Обычная воронка по person_id показывала 0 разговоров: идентификаторы установки и аккаунта намеренно разделены. Склеивать их через identify/alias для исправления отчёта не нужно.</p>
 <p><b>Meta.</b> В актуальном коде включены флаги измерения Hemily и добавлена регистрация SKAdNetwork. Последующая <a href="https://github.com/nomadhouse-ai/companion/pull/2405" target="_blank" rel="noopener">правка команды</a> сохраняет App Events только после разрешения ATT; системная регистрация SKAdNetwork остаётся. По <a href="https://github.com/nomadhouse-ai/companion/pull/2406" target="_blank" rel="noopener">отчёту от 1 декабря</a>, версия 1.0.5 (8) подана на ревью. Текущая доступность в App Store и приём postback после выпуска отдельно не подтверждены.</p>
 <p>Следующая проверка: подтвердить публичную сборку с исправлением, затем реальное открытие и результат в Events Manager на разрешённом ATT, отдельно — системные postback SKAdNetwork. Старый срез Meta за 30 ноября ($69,71, 54 клика, 0 зарегистрированных установочных действий) не показывает эффект ещё не подтверждённого выпуска. Связи рекламного креатива с конкретным аккаунтом в найденной схеме нет; стоимость полезного или платящего пользователя пока не считаем.</p>
 <p><b>Оплаты.</b> В <a href="https://github.com/nomadhouse-ai/companion/blob/main/clients/apps/ios/docs/EDITIONS.md" target="_blank" rel="noopener">актуальной документации клиента</a> описаны mock-покупки, а StoreKit 2 — как отдельная работа. Подключённого проверенного реестра оплат Hemily и его событий в проекте не найдено. Это неизвестный прогресс, не 0 подписок.</p>
 <p>Чтобы считать прогресс к 1000: подтвердить боевой путь покупки, подключить серверно проверенные транзакции и возвраты, отделить sandbox, trial и продления, связать оплату с аккаунтом и убрать дубли по transaction_id. Событие нажатия или локального успеха оплаты этого не заменяет.</p>
 </details></section>`;
}
function renderPulseHome(){
 const m=homeModel();if(!m)return '<section class="home-report"><h2>Сводка загружается</h2><p>История и остальные разделы доступны в навигации.</p><button data-home-view="metrics">Открыть исторические метрики</button></section>';
 return '<div class="home-report"><div class="home-product-filters" role="group" aria-label="Продукт в сводке"><button type="button" data-home-product="all" aria-pressed="'+(homeProduct==='all')+'">Все</button>'+m.allApps.map(a=>'<button type="button" data-home-product="'+esc(a.id)+'" aria-pressed="'+(homeProduct===a.id)+'">'+esc(a.name)+'</button>').join('')+'</div><section class="home-block"><div class="home-block-heading"><h2>Активность</h2><span>'+esc(homeDay(m.as_of))+' · UTC</span></div><div class="home-table-wrap"><table class="home-table" aria-label="Активность по приложениям"><thead><tr><th>Приложение</th><th>DAU<small>день</small></th><th>WAU<small>7 дней</small></th><th>MAU<small>30 дней</small></th></tr></thead><tbody>'+m.apps.map(a=>'<tr class="home-activity-row"><th scope="row">'+esc(a.name)+'</th><td><b>'+homeNumber(a.active.dau)+'</b></td><td>'+homeNumber(a.active.wau)+'</td><td>'+homeNumber(a.active.mau)+'</td></tr>').join('')+'</tbody></table></div><details><summary>Что считаем активностью</summary><p>Один пользователь учитывается один раз за период. DAU: '+esc(m.windows.dau)+'. WAU: '+esc(m.windows.wau)+'. MAU: '+esc(m.windows.mau)+'.</p>'+m.apps.map(a=>'<p><b>'+esc(a.name)+':</b> '+esc(a.action)+'. '+esc(a.outcome)+' Открыли приложение: '+homeNumber(a.opened.dau)+'.</p><p class="home-muted">'+esc(a.identity)+'. '+esc(a.scope)+'</p>').join('')+'<p class="home-muted">Рабочие определения PostHog. Это наблюдаемая аудитория, не все установки.</p></details></section><section class="home-block"><div class="home-block-heading"><h2>Удержание</h2><span>Возврат к полезному действию</span></div><div class="home-table-wrap"><table class="home-table home-retention-table" aria-label="Возвращаемость D1 D7 D30"><thead><tr><th>Приложение</th><th>D1</th><th>D7</th><th>D30</th></tr></thead><tbody>'+m.apps.map(homeRetentionPanel).join('')+'</tbody></table></div><details><summary>Как считаем возвращение</summary><p>D1, D7 и D30 — повторное действие ровно через 1, 7 и 30 календарных дней после первого. Процент и база считаются только по зрелым когортам.</p>'+m.apps.map(a=>'<p><b>'+esc(a.name)+':</b> '+esc(a.retention.anchor)+' '+esc(a.retention.scope)+'. '+esc(a.retention.cohort_window)+'</p>').join('')+'<p>«Ещё рано» означает отсутствие зрелой когорты, а не 0% возвратов. Маленькие выборки пока не дают устойчивой оценки.</p></details></section><section class="home-block">'+homeMetaPanel(m)+'</section>'+homeHemilyReview()+'<div class="home-bottom-links"><button type="button" data-home-view="metrics">История и подробные метрики</button><span>Ежедневный сбор: 09:00 · Алматы</span></div></div>';
}
function wirePulseHome(){
 document.querySelectorAll('[data-home-product],[data-home-detail]').forEach(b=>b.onclick=()=>{homeProduct=b.dataset.homeProduct||b.dataset.homeDetail;render()});
 document.querySelectorAll('[data-home-view]').forEach(b=>b.onclick=()=>pulseNavigate(b.dataset.homeView));
}
