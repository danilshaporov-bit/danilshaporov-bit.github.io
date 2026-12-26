'use strict';
// Both tools build the same fictional deals from a shared seed. No CRM response is stored here.
const Demo=(()=>{
  const seed=271903;
  let state=seed;
  const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)};
  const pick=a=>a[rand(a.length)],pad=n=>String(n).padStart(2,'0');
  const date=days=>{const d=new Date();d.setDate(d.getDate()-days);return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')};
  const channels=['Яндекс Директ','Блогеры','Авито','Циан','ВКонтакте','Органика','Telegram'];
  const creators=['За городом','Ключи от дома','Северный сад','Город и лес','Рядом с парком','Среда обитания','Пешком по городу','Квартирный вопрос'].map((name,i)=>({name,code:'demo_'+pad(i+1),format:pick(['Обзор ЖК','Видеоролик','Пост в канале','Серия историй']),fee:15000+rand(31)*1000,contacts:50+rand(80),extra:4+rand(22)}));
  const potential=['Реальный потенциал','Средние','Слабые','С существенными ограничениями'];
  const scripts=[
    [['Выбрали два варианта с кухней-гостиной. Первый взнос готов.','Согласовать показ обеих квартир в субботу.'],['Подходит этаж и бюджет. Покупатель запросил договор.','Отправить образец договора и обсудить условия брони.']],
    [['Планировка подходит, но сумма ежемесячного платежа пока под вопросом.','Подготовить два графика платежей и уточнить лимит.'],['Сравнивают планировки в двух комплексах. Важна дорога до школы.','Отправить карту маршрута и предложить время визита.']],
    [['Смотрит варианты на следующий год, район ещё не выбрал.','Согласовать дату следующего контакта.'],['Попросили презентацию без звонка. Срок покупки не определён.','Отправить подборку в чат и уточнить приоритеты.']],
    [['Для первого взноса нужно продать квартиру. Объект ещё не выставлен.','Уточнить сроки продажи и предложить консультацию по обмену.'],['Текущий бюджет ниже цены подходящей квартиры.','Проверить варианты меньшей площади до следующего звонка.']]
  ];
  const byStage={'Новый лид':['Получен запрос на планировки.','Уточнить площадь и бюджет.'],'Лид обработан':['Покупателю отправили презентацию.','Уточнить, какие варианты заинтересовали.'],'Неконтактный':['На первый звонок не ответили.','Предложить удобное время в чате.'],'Спам':['Поступило рекламное предложение.','Исключить из воронки продаж.'],'Презентация/показ':['Покупатели выбрали два корпуса для просмотра.','Подтвердить дату и отправить схему проезда.'],'Бесплатная бронь':['Вариант предварительно забронирован.','Проверить готовность документов.'],'Сделка успешна':['Покупка оформлена.','Передать документы в сопровождение.'],'Провал':['Покупатель выбрал другой район.','Зафиксировать причину отказа.'],'Фиксация клиента':['Запрос зафиксирован у партнёра.','Согласовать дальнейшую работу с агентом.']};
  const stages=['В работе','Презентация/показ','Лид обработан','Новый лид','Спам','Неконтактный','В работе','Фиксация клиента','Бесплатная бронь','Провал','Сделка успешна'];
  const leads=[];
  function generate(project,days,count){
    for(let age=0;age<days;age++){
      const n=age===0?count:3+rand(6);
      for(let j=0;j<n;j++){
        const id=String((810000)+leads.length+1),d=date(age);
        const t=pad(8+rand(12))+':'+pad(rand(60)),ch=channels[!age?j%6:pick([0,0,0,1,1,1,2,3,4,5,6])];
        const kind=!age?['Звонок','Чат','Форма','Звонок','Форма','Другое'][j%6]:pick(['Звонок','Чат','Форма','Форма','Другое']);
        const stage=!age?stages[(j+1)%10]:pick(stages),level=rand(4);
        const [text,action]=byStage[stage]||pick(scripts[level]);
        const creator=ch==='Блогеры'?pick(creators):null;
        const via=creator?.code||(ch==='Яндекс Директ'?pick(['Поиск','РСЯ','Ретаргетинг']):'');
        const risk=stage==='Спам'?75+rand(24):rand(stage==='Неконтактный'?75:29);
        const campaign=via||'demo_campaign_'+(1+rand(8));
        const source=['yandex','creator','avito','cian','vk','organic','telegram'][channels.indexOf(ch)];
        const fee=ch==='Блогеры'||ch==='Органика'||ch==='Telegram'?0:600+rand(3500);
        const name='Клиент '+id.slice(-3);
        const next=pick(['Запланировано','Просрочено','Нет задачи']);
        leads.push({id,d,t,ch,kind,stage,via,creator,project,level,n:name,action,fee,next,risk,rep:rand(17)===0,
          why:risk>60?['повтор запроса','короткий контакт']:[],why_no:risk<=60?['просмотр планировок','посещение нескольких страниц']:[],
          vis:{dev:pick(['компьютер','телефон']),sec:risk>60?8:80+rand(450)},
          comm:{text,at:d+' '+t,new:action},
          mk:{'Проект в аналитике':'ЭКОС','Воронка Б24':'Продажи','Название сделки':kind+' · '+name,'Источник':ch,'Метка блогера':creator?.code,'Комментарий':text,'UTM Source':source,'UTM Medium':via==='Поиск'?'cpc':creator?'social':'referral','UTM Campaign':campaign,'UTM Content':'creative_'+rand(10),'Первый источник (utm_source)':source,'Первая кампания (utm_campaign)':campaign,'Страница входа с рекламы':'/apartments','Yandex Client Id B242YA':'demo-'+id,'ДКТ: Тип заявки':kind,'ДКТ: Канал':ch}
        });
      }
    }
  }
  generate('ecos',60,14);
  const primary=leads.filter(x=>x.project==='ecos');
  creators.forEach(c=>{const rows=primary.filter(x=>x.creator===c);c.ids=rows.map(x=>x.id);rows.forEach((x,i)=>x.fee=Math.floor(c.fee/rows.length)+(i<c.fee%rows.length?1:0))});
  window.PERIOD={from:date(59),leads:primary};
  const base='period.html?sample='+seed;
  const link=x=>base+'#lead-'+x.id;

  return {channels,creators,potential,leads:primary,link,base,date,seed};
})();
addEventListener('keydown',e=>{if(e.key==='Escape'&&parent!==window)parent.postMessage({type:'minimize'},'*')});
