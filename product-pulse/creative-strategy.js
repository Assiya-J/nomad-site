// Recommendations are recalculated from the current filters; creative briefs are editorial hypotheses.
const creativeReferenceAds={'Fit Journal':'6932265092279','Stock Pulse':'6932265316479','Hum':'6932283872479','Algopelago':'6932875157879'};
const creativeReferenceNames={'Fit Journal':'Fit Video02 · Log every set','Stock Pulse':'Stock Video06 · The alert','Hum':'Hum01 · Meet Hum · Waitlist','Algopelago':'Algo03 · Heaviest parcel · Instagram','Hemily':'What’s happening today?, Your day at a glance, Gentle family reminders и Any school emails today?'};
const creativePlaybook={
 'Fit Journal':{
  action:'Продолжить ограниченный тест лидера рядом со светлым интерфейсным макетом. Не переносить весь бюджет на видео до сопоставимого повторного теста.',
  style:'Приоритет — понятная проблема памяти о прошлой тренировке: человек в зале и читаемый экран дневника. Для статики — светлый фон, крупные веса/повторы, один фиолетовый акцент.',
  avoid:'Новые общие фото зала без демонстрации дневника пока не ставить в приоритет. На карточках с малым числом показов не делать вывод о провале.',
  briefs:[
   {title:'F1 · Человек и последняя тренировка',format:'Видео 9:16',hook:'What did you lift last time?',composition:'Первый кадр — человек у штанги и короткий вопрос. Далее — крупная карточка последней тренировки и запись следующего подхода.',style:'Естественный свет зала, крупный текст, реальный интерфейс. Одна операция на экран; без обещаний прироста силы.',cta:'Log your next set',hypothesis:'Сохранить узнаваемый вопрос и проверить, помогает ли показ дневника после первого кадра.'},
   {title:'F2 · Одна карточка вместо таблицы',format:'Статика 4:5',hook:'Pick up where you left off.',composition:'Светлый фон, один пример упражнения с весом и повторами, компактная карточка последней сессии и одна кнопка.',style:'Белый/светло-серый фон, чёрный заголовок, фиолетовый акцент. Пример тренировки пометить как иллюстрацию.',cta:'Open your training log',hypothesis:'Проверить, понятнее ли польза дневника при одном крупном примере, чем при длинном списке упражнений.'}
  ]
 },
 'Stock Pulse':{
  action:'Продолжить ограниченный тест видео с экраном сигналов. Макет Full record оставить контролем: у вариантов мало равномерных совместных показов.',
  style:'Приоритет — реальный экран приложения, одна крупная карточка сигнала и короткое объяснение. Тёмный фон и акценты текущего интерфейса; для контрольной статики — история сигналов.',
  avoid:'Не выбирать следующий дизайн по самой большой цифре роста в кадре. Изображение не подтверждает доход пользователя; крупный экран должен объяснять продукт.',
  briefs:[
   {title:'S1 · Один сигнал крупно',format:'Видео 9:16',hook:'A signal. With the context.',composition:'Первый кадр — один крупный экран сигнала. Следом — причина движения и переход к истории; один короткий заголовок вместо нескольких абзацев.',style:'Тёмный фон, оранжевый акцент из показанного интерфейса, крупные элементы. Не добавлять новые цифры доходности.',cta:'Explore the signal',hypothesis:'Проверить читаемость одной карточки против мелкого списка из нескольких сигналов.'},
   {title:'S2 · Полная история',format:'Статика 4:5',hook:'See the full signal history.',composition:'Одна крупная карточка истории с понятными датами и коротким пояснением; небольшая область реального интерфейса вместо декоративного графика.',style:'Светлый фон и контрастная тёмная карточка, один акцент. Сохранить пояснение, что движение цены не является результатом сделки.',cta:'Explore Stock Pulse',hypothesis:'Сравнить обещание прозрачной истории с обещанием уведомления в одной аудитории.'}
  ]
 },
 'Hemily':{
  action:'Лидера по установкам сейчас не назначать. Проверить измерение установок Meta и переход после клика; существующие сценарии сравнивать в одной аудитории.',
  style:'Сценарные креативы уже есть: What’s happening today?, Your day at a glance, Gentle family reminders, Any school emails today? и Turn chores into a plan. Сохранить их сюжеты и фирменный стиль; проверять читаемость, длину реплики и видимость результата.',
  avoid:'Отсутствие установочных действий в отчёте Meta не доказывает, что сценарные макеты не работают. Не объявлять разговорный подход новой идеей и не выбирать победителя по одному брендовому макету или разнице US и GB+CA.',
  briefTitle:'Доработать существующие макеты',
  briefIntro:'Новые вариации уже используемых сценариев. Сначала сохранить сюжет и аудиторию, затем менять один элемент; эти вариации ещё не запускались.',
  briefs:[
   {title:'H1 · Короче реплика о планах на день',format:'Вариация статики 4:5',hook:'School pickup at 3. Dinner at 6.',composition:'Основа — существующие What’s happening today? / Your day at a glance. Сохранить однотонный фон, персонажа там, где он есть, и типографику. Проверить сокращённую реплику вместо длинного абзаца; остальное оставить как в контрольном макете.',style:'Сохранить цвет выбранного исходника: голубой либо тёмно-зелёный с лаймовым. Не менять цвет одновременно с длиной текста. Реальную функцию напоминаний проверить перед использованием соответствующего обещания.',cta:'Как в исходном объявлении',hypothesis:'Сравнить длинную и короткую реплику одного сценария. Сам сценарий уже существует; проверяем только читаемость.'},
   {title:'H2 · Показать ответ на вопрос о школьной почте',format:'Вариация статики 4:5',hook:'Any school emails I need to see today?',composition:'Основа — существующий Any school emails today? Сохранить семейное фото, вопрос и бренд. В варианте добавить одну короткую строку ответа, проверенную в текущем продукте; исходный макет с одним вопросом оставить контролем.',style:'Та же композиция фото, лаймовый акцент и крупный контрастный текст. Пример ответа — иллюстративный, без персональных данных и неподтверждённых действий.',cta:'Как в исходном объявлении',hypothesis:'Проверить, помогает ли видимый ответ понять пользу уже существующего сценария. Не заявлять, что направление с почтой новое.'}
  ]
 },
 'Hum':{
  action:'Продолжить продвигать лидирующий макет в кампании Waitlist с целью Lead. Сравнивать новые варианты в той же группе; старые кампании Reserve/Checkout не считать контролем по лидам.',
  style:'Предметное фото устройства в руке, светлый фон, крупная антиква и явное обещание AI-агента одним нажатием. Бренд, устройство и действие должны читаться сразу.',
  avoid:'Малую выборку Less phone не объявлять проигравшей. Не смешивать лист ожидания с покупками или бронированием.',
  briefs:[
   {title:'HU1 · Одно нажатие',format:'Статика 4:5',hook:'Your AI agent, one press away.',composition:'Крупный предметный кадр устройства в руке, один персонаж на экране, одна строка обещания и кнопка листа ожидания.',style:'Молочный фон, чёрная антиква, естественная кожа/материал устройства и синий персонаж как акцент.',cta:'Join the free waitlist',hypothesis:'Сохранить явную связь устройства с AI-агентом; менять только кадр руки или формулировку действия.'},
   {title:'HU2 · Команда и следующий шаг',format:'Вертикальный макет 9:16',hook:'Say it once. Get on with your day.',composition:'Устройство крупно и одна короткая голосовая команда рядом; нижняя часть — один конкретный пример помощи и кнопка ожидания.',style:'Та же предметная съёмка и типографика. Без лишних персонажей, мелких подписей и обещаний функций, которых нет в текущем продукте.',cta:'Join the free waitlist',hypothesis:'Сравнить конкретный сценарий с lifestyle-хуком Less phone. More done в одной Lead-кампании.'}
  ]
 },
 'Algopelago':{
  action:'Продолжить тест сюжета Heaviest parcel в Instagram. Find a book fast дать сопоставимую выборку в той же группе; дешёвые единичные клики Facebook пока не считать победой.',
  style:'Уютная 3D-диорама, знакомые предметы, крупный вопрос и один визуально понятный алгоритм. Сначала задача, затем действие; минимум текста в первом кадре.',
  avoid:'Результат здесь — клик по ссылке, а не установка или платная подписка. Кампания очень молодая; не переносить бюджет только по одному дню.',
  briefs:[
   {title:'A1 · Найти самую тяжёлую посылку',format:'Видео 9:16',hook:'Which parcel is the heaviest?',composition:'Сохранить диораму с пятью шкафчиками, персонажем и тележкой. Крупный вопрос сверху; показать один шаг поиска вместо длинного объяснения внизу.',style:'Мягкий 3D, тёплый песочный фон, синие предметы и округлая крупная типографика. Не менять визуальную систему одновременно с хуком.',cta:'Explore the idea',hypothesis:'Проверить короткое объяснение задачи против нынешнего повторения вопроса сверху и снизу.'},
   {title:'A2 · Найти книгу',format:'Видео 9:16',hook:'How would you find book 38?',composition:'Та же диорама библиотеки и персонаж. Крупный номер книги и одно заметное действие поиска; лишние полки и длинные подписи убрать из первого кадра.',style:'Та же 3D-сцена, тёплое дерево и спокойные зелёные акценты. Задача должна читаться без звука.',cta:'Try the next puzzle',hypothesis:'Проверить библиотечный сюжет на сравнимом числе показов, прежде чем выбирать между ним и посылками.'}
  ]
 }
};
function creativeQualified(a){return a.stats.spend_cents>0&&!!a.result.result&&a.stats.impressions>=1000&&a.stats[a.result.result]>=10&&a.cost!==null}
function creativeGroupKey(a){return [a.product,a.campaign_id,a.adset_id].join('|')}
function creativeCandidateOrder(a,b){const aq=creativeQualified(a),bq=creativeQualified(b);return Number(bq)-Number(aq)||(aq&&bq?a.cost-b.cost||b.stats[b.result.result]-a.stats[a.result.result]:(b.stats[b.result.result]||0)-(a.stats[a.result.result]||0)||b.stats.impressions-a.stats.impressions)||a.ad_id.localeCompare(b.ad_id)}
function creativeCommonDays(a,b){
 const bDates=new Set(b.rows.map(r=>r.date)),dates=[...new Set(a.rows.map(r=>r.date))].filter(d=>bDates.has(d)).sort();
 const selected=new Set(dates),left=creativeSum(a.rows.filter(r=>selected.has(r.date))),right=creativeSum(b.rows.filter(r=>selected.has(r.date)));
 const key=a.result.result,comparable=dates.length>0&&left.impressions>=1000&&right.impressions>=1000&&key&&left[key]>=10&&right[key]>=10;
 return {dates,left,right,leftCost:creativeCost(left,key),rightCost:creativeCost(right,key),comparable:!!comparable};
}
function creativeStrategyModel(product,all){
 const ads=all.filter(a=>a.product===product),groups=new Map();
 for(const a of ads.filter(creativeQualified)){const key=creativeGroupKey(a);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a)}
 const champions=[...groups.values()].map(group=>{group.sort(creativeCandidateOrder);return {leader:group[0],volume:group.reduce((s,a)=>s+a.stats[a.result.result],0)}}).sort((a,b)=>b.volume-a.volume||b.leader.stats.impressions-a.leader.stats.impressions);
 const leader=champions[0]?.leader||null;
 const peers=leader?ads.filter(a=>a.ad_id!==leader.ad_id&&creativeGroupKey(a)===creativeGroupKey(leader)&&a.result.result&&a.stats[a.result.result]>0).sort((a,b)=>Number(creativeQualified(b))-Number(creativeQualified(a))||(creativeQualified(a)&&creativeQualified(b)?a.cost-b.cost:b.stats.impressions-a.stats.impressions)):[];
 const control=peers[0]||null,comparison=leader&&control?creativeCommonDays(leader,control):null,result=creativeResult(product),total=creativeSum(ads.map(a=>a.stats)),blocked=!!result.result&&total[result.result]===0;
 const context=leader||[...ads].sort((a,b)=>b.stats.spend_cents-a.stats.spend_cents||a.ad_id.localeCompare(b.ad_id))[0]||null;
 const shortlist=context?ads.filter(a=>creativeGroupKey(a)===creativeGroupKey(context)).sort(creativeCandidateOrder).slice(0,3):[];
 return {product,ads,leader,leaders:shortlist.filter(creativeQualified),shortlist,control,comparison,champions,blocked,context,total,result,playbook:creativePlaybook[product]||null};
}
function creativeLeaderRole(a,all){const model=creativeStrategyModel(a.product,all),i=model.shortlist.findIndex(x=>x.ad_id===a.ad_id);if(i<0)return null;return creativeQualified(a)?{kind:'leader',label:'Предварительный лидер №'+(i+1)+' · цена Meta'}:{kind:'shortlist',label:model.blocked?'Для сравнения · результат не измерен':a.stats[a.result.result]>0?'Кандидат №'+(i+1)+' · мало данных':'Для сравнения · нет результата Meta'}}
function creativeRecommendedOrder(a,b,all){
 if(a.product!==b.product)return creativeOrder.indexOf(a.product)-creativeOrder.indexOf(b.product);
 const model=creativeStrategyModel(a.product,all),rank=x=>{const i=model.shortlist.findIndex(v=>v.ad_id===x.ad_id);return i<0?3:i};
 return rank(a)-rank(b)||b.stats.spend_cents-a.stats.spend_cents;
}
function creativeRecommendationIndex(all){
 const products=creativeOrder.filter(p=>all.some(a=>a.product===p));if(!products.length)return '';
 return '<section class="panel creative-recommendation-index"><h2>Что продвигать и рисовать дальше</h2><p>До трёх креативов каждого продукта: предварительные лидеры и кандидаты в текущем фильтре. Рекомендации не меняют рекламу и не подтверждают стоимость платящего подписчика.</p><div class="creative-decision-grid">'+products.map(product=>{const model=creativeStrategyModel(product,all),a=model.leader;return '<button type="button" data-creative-product-jump="'+esc(product)+'"><b>'+esc(product)+'</b><span class="creative-index-state '+(model.blocked?'blocked':a?'ready':'pending')+'">'+(model.blocked?'Сначала измерение':a?'Продолжить ограниченный тест':'Пока нет лидера')+'</span><span>'+model.shortlist.map((ad,i)=>esc((i+1)+'. '+ad.name)).join('<br>')+'</span>'+(a?'<strong>'+metaMoney(a.cost)+' · '+esc(a.result.cost||'за результат')+' Meta · №1</strong>':'')+'</button>'}).join('')+'</div><p class="sub">По умолчанию Facebook + Instagram. Тройка выбирается внутри кампании и группы; разные аудитории не объединяются в общий рейтинг по цене.</p></section>';
}
function creativeStrategyStats(a){return '<dl class="creative-leader-stats"><div><dt>Расходы</dt><dd>'+metaMoney(a.stats.spend_cents)+'</dd></div><div><dt>'+esc(a.result.result==='app_installs'?'Установочные действия Meta':a.result.label)+'</dt><dd>'+metaCount(a.stats[a.result.result]||0)+'</dd></div><div><dt>'+esc(a.result.cost||'Цена результата')+' Meta</dt><dd>'+metaMoney(a.cost)+'</dd></div><div><dt>Показы</dt><dd>'+metaCount(a.stats.impressions)+'</dd></div></dl>'}
function creativeComparisonTable(model){
 const {leader:a,control:b,comparison:c}=model;if(!a||!b||!c)return '<p class="creative-strategy-note">Нет второго варианта с результатом в той же группе. Новый контроль тестировать с той же целью и аудиторией.</p>';
 const row=(ad,s,cost)=>'<tr><th scope="row">'+esc(ad.name)+'</th><td data-label="Показы">'+metaCount(s.impressions)+'</td><td data-label="Результат Meta">'+metaCount(s[ad.result.result])+'</td><td data-label="Цена результата">'+metaMoney(cost)+'</td></tr>';
 return '<details class="creative-overlap"><summary>Проверить на общих днях данных Meta</summary><p>'+(c.dates.length?esc(metaDate(c.dates[0])+' — '+metaDate(c.dates.at(-1)))+' · общих дней: '+c.dates.length:'Общих дней нет')+'</p><p class="creative-strategy-note">'+(c.comparable?'Порог предварительного сравнения достигнут, но это не рандомизированный A/B-тест.':'Сопоставимой выборки пока нет: разный объём показов и/или мало результатов. Это не доказанный победитель.')+'</p><div class="creative-comparison-scroll"><table><thead><tr><th>Объявление</th><th>Показы</th><th>Результат Meta</th><th>Цена результата</th></tr></thead><tbody>'+row(a,c.left,c.leftCost)+row(b,c.right,c.rightCost)+'</tbody></table></div><p class="sub">Сохранены все строки отчёта на общих датах, включая результаты при нулевых показах. Атрибуция может дополняться позже.</p></details>';
}
function creativeBriefCard(brief){return '<article class="creative-design-brief"><div class="creative-brief-heading"><h4>'+esc(brief.title)+'</h4><span>'+esc(brief.format)+'</span></div><p class="creative-hook">'+esc(brief.hook)+'</p><dl><div><dt>Композиция</dt><dd>'+esc(brief.composition)+'</dd></div><div><dt>Стиль</dt><dd>'+esc(brief.style)+'</dd></div><div><dt>CTA</dt><dd>'+esc(brief.cta)+'</dd></div><div><dt>Что проверяем</dt><dd>'+esc(brief.hypothesis)+'</dd></div></dl></article>'}
function creativeShortlistCard(a,model,index){
 const qualified=creativeQualified(a),hasResult=!!a.result.result&&a.stats[a.result.result]>0,review=a.visual_review,plan=model.playbook;
 const label=qualified?'Предварительный лидер №'+(index+1):model.blocked?'Для сравнения · результат не измерен':hasResult?'Кандидат №'+(index+1)+' · мало данных':'Для сравнения · нет результата Meta';
 const action=qualified?(index===0&&a.ad_id===creativeReferenceAds[model.product]?plan.action:index===0?'Продолжить ограниченный тест в этой группе. Сравнить с другими вариантами при одинаковой цели и аудитории.':'Оставить в тройке для сопоставимого теста. Проверить результат на общих днях; более высокая цена не доказывает проигрыш дизайна.'):model.blocked?'Сначала проверить измерение целевого результата. Этот макет показан для сравнения, а не как победитель по установкам.':hasResult?'Дособрать сопоставимую выборку в этой группе. Пока не достигнут порог 1000 показов и 10 результатов Meta.':'В выбранном окне Meta не вернула целевой результат. Проверить измерение и условия теста перед дальнейшим продвижением.';
 return '<article class="creative-shortlist-card '+(qualified?'has-evidence':'needs-evidence')+'" data-shortlist-ad="'+esc(a.ad_id)+'"><div class="creative-shortlist-label">'+label+'</div>'+creativePicture(a)+'<h3>'+esc(a.name)+'</h3>'+creativeStrategyStats(a)+'<p><b>Что делать:</b> '+esc(action)+'</p><p><b>В каком стиле:</b> '+esc(review?.style||plan.style)+'</p><p><b>Следующая вариация:</b> '+esc(review?.next_test||plan.avoid)+'</p><p class="creative-strategy-scope">'+esc(a.campaign)+'<br>'+esc(a.adset)+'</p><button type="button" data-creative-ad-jump="'+esc(a.ad_id)+'" data-creative-product="'+esc(model.product)+'">Посмотреть исходную карточку</button></article>';
}
function creativeStrategySection(product,all){
 const model=creativeStrategyModel(product,all),plan=model.playbook;if(!model.shortlist.length||!plan)return '';
 const title=model.blocked?'Лидера по результату пока нет':model.leader?'Лидеры и кандидаты для следующего теста':'Нужна дополнительная выборка';
 return '<section class="creative-strategy '+(model.leader?'has-leader':'needs-data')+'" id="creative-strategy-'+esc(product.replace(/ /g,'-'))+'"><div class="creative-strategy-top"><span class="creative-strategy-tag">'+title+'</span><span>Креативов: '+model.shortlist.length+' · Наблюдение, не доказанный эффект дизайна</span></div><p class="creative-shortlist-intro">Три варианта из одной кампании и группы. Лидеры проходят порог 1000 показов и 10 результатов Meta; остальные явно отмечены как кандидаты или варианты для сравнения.'+(!model.leader?' В текущем фильтре ни один вариант не набрал 1000 показов и 10 результатов Meta.':'')+(model.shortlist.length<3?' В текущем фильтре доступно только '+model.shortlist.length+' — недостающие карточки не добавляем.':'')+'</p><div class="creative-shortlist-grid">'+model.shortlist.map((a,i)=>creativeShortlistCard(a,model,i)).join('')+'</div>'+(model.champions.length>1?'<p class="creative-strategy-note">Есть лидеры и в других группах. Здесь показана группа с большим числом квалифицированных результатов; аудитории не ранжируются по общей цене.</p>':'')+creativeComparisonTable(model)+'<div class="creative-next-heading"><h3>'+esc(plan.briefTitle||'Нарисовать следующими')+'</h3><p>'+esc(plan.briefIntro||'Конкретные гипотезы: один меняемый элемент за тест. Макеты ещё не запускались.')+'</p><p>Основа брифа: '+esc(creativeReferenceNames[product]||product)+' и просмотренные картинки на 30 ноября 2026. Это отдельные гипотезы дизайна; они не переоцениваются автоматически при смене фильтра.</p></div><div class="creative-brief-grid">'+plan.briefs.map(creativeBriefCard).join('')+'</div></section>';
}
function wireCreativeStrategy(){
 document.querySelectorAll('[data-creative-product-jump]').forEach(b=>b.onclick=()=>{document.getElementById('creative-strategy-'+b.dataset.creativeProductJump.replace(/ /g,'-'))?.scrollIntoView({behavior:'smooth',block:'start'})});
 document.querySelectorAll('[data-creative-ad-jump]').forEach(b=>b.onclick=()=>{creativeExpanded.add(b.dataset.creativeProduct);render();document.getElementById('creative-'+b.dataset.creativeAdJump)?.scrollIntoView({behavior:'smooth',block:'start'})});
}
