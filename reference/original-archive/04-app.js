(function(){
'use strict';
var TODAY='2026-11-11';
var BR=[
 {id:'b1',city:'ბათუმი',name:'ბათუმი · ფილიალი 1',addr:'რუსთაველის გამზ. (სატესტო მისამართი)'},
 {id:'b2',city:'ბათუმი',name:'ბათუმი · ფილიალი 2',addr:'ხიმშიაშვილის ქ. (სატესტო მისამართი)'},
 {id:'b3',city:'ქობულეთი',name:'ქობულეთი · ფილიალი',addr:'ცენტრალური ქუჩა (სატესტო მისამართი)'},
 {id:'b4',city:'თბილისი',name:'თბილისი · ფილიალი',addr:'ვაჟა-ფშაველას გამზ. (სატესტო მისამართი)'},
 {id:'b5',city:'ქუთაისი',name:'ქუთაისი · ფილიალი',addr:'ჭავჭავაძის ქ. (სატესტო მისამართი)'}];
var ST=[['new','ახალი','n'],['interview','გასაუბრება','warn'],['hired','დასაქმება','ok'],['rejected','უარი','bad'],['reserve','რეზერვი','']];
var VAT={},VSF='published';
var VST=[['published','გამოქვეყნებული','ok'],['finished','დასრულებული','warn']];
var SEC=[];var SECF=[['desc','სამუშაოს აღწერა'],['duties','მოვალეობები'],['notDuties','რა არ შედის მოვალეობებში'],['schedule','სამუშაო გრაფიკი'],['breaks','შესვენება და დასვენება'],['requirements','მოთხოვნები'],['training','სწავლება'],['probation','გამოსაცდელი ვადა'],['stages','შერჩევის ეტაპები']];
var SRC={direct:'პირდაპირი ბმული',fb:'Facebook',ig:'Instagram',google:'Google'};
var REC=[['','აირჩიეთ'],['hire','ვრეკომენდებ აყვანას'],['reserve','ვრეკომენდებ რეზერვში'],['reject','არ ვრეკომენდებ']];
var DEC=[['hire','ვიღებთ'],['reserve','რეზერვი'],['reject','უარი']];

function tpl(o){return Object.assign({desc:'',duties:'',notDuties:'',schedule:'',breaks:'',requirements:'',training:'',probation:'',stages:'',salary:'',salaryType:'net',bonus:'',payTime:''},o)}
function seed(){
 var o=seed0(),v1=o.vacancies[0];
 v1.branches=['b1'];
 [[6,'b2',2],[7,'b3',3]].forEach(function(x){var c=JSON.parse(JSON.stringify(v1));c.id=x[0];c.branches=[x[1]];o.vacancies.splice(x[2]-1,0,c)});
 o.cands.forEach(function(c){if(c.id===6)c.vid=3});
 o.stats[1]={views:170,unique:110,repeat:60,seen:[],starts:40,submits:17,steps:[40,36,30,26,21,17],src:{direct:37,fb:87,ig:22,google:24}};
 o.stats[6]={views:150,unique:100,repeat:50,seen:[],starts:35,submits:15,steps:[35,32,27,23,19,15],src:{direct:33,fb:77,ig:20,google:20}};
 o.stats[7]={views:92,unique:58,repeat:34,seen:[],starts:22,submits:9,steps:[22,20,17,14,12,9],src:{direct:20,fb:46,ig:10,google:16}};
 var v2=o.vacancies.find(function(v){return v.id===2});
 o.templates=[{id:'t1',title:v1.title,d:JSON.parse(JSON.stringify(v1.d)),extra:JSON.parse(JSON.stringify(v1.extra))},{id:'t2',title:v2.title,d:JSON.parse(JSON.stringify(v2.d)),extra:[]}];
 o.vacancies.forEach(function(v){v.tplId=(v.id===1||v.id===6||v.id===7)?'t1':v.id===2?'t2':'';v.custom=!v.tplId});
 var FN=['ნინო','გიორგი','მარიამ','ლევან','თეონა','დავით','ანა','ნუცა','საბა','ლიკა','ანი','რუსუდან','ნიკა','თამარ','ირაკლი','სალომე','ბექა','ელენე','გვანცა','ლუკა','მაკა','დათო','ქეთი','ზურა'],LN=['ბერიძე','ლომიძე','ჯაფარიძე','გოგია','მესხი','ხარაიშვილი','ქავთარაძე','გელაშვილი','ბერაძე','წულაძე','კალანდაძე','ფარცხალაძე','აბაშიძე','მგელაძე','კვარაცხელია','სურმანიძე'];
 var PA=['new','new','interview','new','rejected','new','interview','hired','new','reserve','new','interview','rejected','new','interview','new','hired','reserve','new','rejected'],PF=['rejected','hired','rejected','reserve','rejected','hired','rejected','rejected','reserve','rejected'];
 var nid=20,seq=0;
 o.vacancies.forEach(function(v){var fin=v.status==='paused'||v.status==='closed'||v.status==='finished',br=v.branches[0],bo=BR.find(function(b){return b.id===br}),have=o.cands.filter(function(c){return c.vid===v.id}).length,k=0;
  while(have<20){var st=(fin?PF:PA)[k%(fin?PF.length:PA.length)];k++;seq++;
   var c=mk(nid++,FN[(seq*7)%FN.length],LN[(seq*5+k)%LN.length],'555 1'+p2(10+(seq%80))+' '+String(100+(seq*37)%900),1990+(seq%15),bo.city,String(v.id),br,st,'2026-'+(seq%2?'11-':'10-')+p2(1+(seq*3)%28),k%4===0,k%4===0?[]:[{place:'სატესტო სამუშაო ადგილი',role:'თანამშრომელი',period:'2021-2024'}],'საშუალო','ენები: ქართული');
   if(st!=='new'){c.interview={date:'2026-11-'+p2(1+(seq*2)%28),time:(10+seq%8)+':00',place:bo.name,channel:'sms',contact:c.phone,who:seq%2?'ირაკლი მაისურაძე':'თამარ კვარაცხელია',whoPhone:seq%2?'599 111 001':'599 111 002',token:'g'+c.id+'x'+seq,notif:'queued',reply:st==='interview'?[null,'confirmed','declined'][seq%3]:'confirmed',note:''}}
   if(st==='hired'||st==='rejected'||st==='reserve'){c.ev={answers:{q1:'სატესტო პასუხი.',q2:'სატესტო პასუხი.',q3:'სატესტო პასუხი.',q4:'სატესტო პასუხი.',q5:'სატესტო პასუხი.'},character:'სატესტო დახასიათება.',rec:st==='hired'?'hire':st==='reserve'?'reserve':'reject',sent:true};c.dec={v:st==='hired'?'hire':st==='reserve'?'reserve':'reject',note:'',at:'2026-11-05',share:'director'}}
   o.cands.push(c);have++}});
 return o}
function seed0(){
 return {
  nid:100,role:'admin',
  templates:[
   {id:'t1',name:'გაყიდვების თანამშრომელი',d:tpl({desc:'მყიდველების მომსახურება, საქონლის გამოფენა და სალაროს მუშაობა.',duties:'მყიდველის მიღება და კონსულტაცია\nსაქონლის განლაგება თაროებზე\nსალაროს მართვა\nმაღაზიის სისუფთავის დაცვა',notDuties:'ტვირთის გადმოტვირთვა დიდი რაოდენობით\nსაწყობის ინვენტარიზაცია ცალკე დავალების გარეშე',schedule:'ცვლაში, შეთანხმებული გრაფიკით',breaks:'შესვენება ცვლის განმავლობაში, კვირაში ორი დასვენება',requirements:'მეგობრული ურთიერთობა მყიდველთან\nპასუხისმგებლობა',training:'პირველ კვირას გაივლის სწავლებას ფილიალში',probation:'1 თვე',stages:'განაცხადი → გასაუბრება → დირექტორის გადაწყვეტილება',salaryType:'net',payTime:'თვეში ორჯერ'})},
   {id:'t2',name:'საწყობი',d:tpl({desc:'საქონლის მიღება, დახარისხება და გაცემა.',duties:'საქონლის მიღება\nდახარისხება და განლაგება\nშეკვეთების აწყობა',notDuties:'მყიდველთა მომსახურება სალაროში',schedule:'ორშაბათი-პარასკევი',breaks:'შესვენება 1 საათი',requirements:'ფიზიკური გამძლეობა\nმოწესრიგებულობა',training:'სწავლება სამუშაო ადგილზე',probation:'1 თვე',stages:'განაცხადი → გასაუბრება → დირექტორის გადაწყვეტილება',salaryType:'net'})}],
  vacancies:[
   {id:1,title:'მოლარე-კონსულტანტი',status:'published',branches:['b1','b2','b3'],extra:[{"title": "სამუშაო გრაფიკი", "text": "ცვლების საათები მიეთითება კონკრეტული ფილიალის მიხედვით.\nკვირაში 37.5 სამუშაო საათი\nდღეში 7.5 სამუშაო საათი და 1.5-საათიანი შესვენება\nკვირაში ორი დასვენების დღე"}, {"title": "სამუშაო პირობები", "text": "სამთვიანი გამოსაცდელი ვადა\nანაზღაურება ირიცხება საბანკო ანგარიშზე\nშესაძლებელია ბონუსი ან პრემია განსაკუთრებული შედეგებისთვის"}, {"title": "ხელფასის ჩარიცხვა", "text": "ხელფასი ორ ეტაპად ირიცხება:\nპირველი ჩარიცხვა: 25 რიცხვიდან თვის ბოლომდე\nმეორე ჩარიცხვა: თვის ბოლოდან 15 რიცხვამდე\nბონუსები და დამატებითი საათების ანაზღაურება მეორე ეტაპზე ირიცხება"}, {"title": "რას გააკეთებს მოლარე-კონსულტანტი", "text": "სალაროს გახსნა და დახურვა\nგადახდებისა და ქვითრების კონტროლი\nსალაროში თანხის დათვლა და ცვლის გადაბარება შემცვლელისთვის ან ხელმძღვანელისთვის\nსალაროსა და სამუშაო პროგრამებში მონაცემების სწორად, სრულად და დროულად ასახვა\nმაღაზიაში არსებული პროდუქციის შესწავლა\nმომხმარებლის კონსულტაცია და პროდუქტზე სრული ინფორმაციის მიწოდება\nგაყიდვების ზრდაზე მუშაობა\nპროდუქციის თაროებზე განლაგება მაღაზიის სტანდარტის მიხედვით\nპროდუქციის დახარისხება და მარკირება\nინვენტარიზაციაში მონაწილეობა\nსამუშაო ადგილის მოწესრიგება და სისუფთავის დაცვა"}, {"title": "რას ვითხოვთ კანდიდატისგან", "text": "პასუხისმგებლიან და კეთილსინდისიერ დამოკიდებულებას სამუშაოს მიმართ\nსამსახურში დროულად გამოცხადებას და სამუშაო დისციპლინის დაცვას\nმომხმარებლებთან და თანამშრომლებთან პატივისცემით ურთიერთობას\nსამუშაო ადგილის სისუფთავისა და სანიტარულ-ჰიგიენური წესების დაცვას\nკომპანიის ქონებისა და სამუშაო მოწყობილობების სათანადო მოვლას\nსამუშაოს ფარგლებში ხელმძღვანელის მითითებების შესრულებას\nკომპანიის კონფიდენციალური ინფორმაციის დაცვას\nსალაროსა და პროგრამაში მონაცემების სიზუსტეს"}],d:tpl({desc:'კომპანია Giftoy აცხადებს მოლარე-კონსულტანტის ვაკანსიას.',salary:'900 ₾',salaryType:'net'})},
   {id:2,title:'საწყობის თანამშრომელი',status:'published',branches:['b1'],extra:[],d:tpl({desc:'საქონლის მიღება, დახარისხება და გაცემა.',duties:'საქონლის მიღება\nდახარისხება და განლაგება\nშეკვეთების აწყობა',notDuties:'მყიდველთა მომსახურება სალაროში',schedule:'ორშაბათი-პარასკევი, 10:00-19:00',breaks:'შესვენება 1 საათი',requirements:'ფიზიკური გამძლეობა\nმოწესრიგებულობა',training:'სწავლება სამუშაო ადგილზე',probation:'1 თვე',stages:'განაცხადი → გასაუბრება → დირექტორის გადაწყვეტილება',salary:'1 300 ₾',salaryType:'gross'})},
   {id:3,title:'მაღაზიის მენეჯერი',status:'paused',branches:['b4'],extra:[],d:tpl({desc:'ფილიალის ყოველდღიური მართვა.',duties:'გუნდის მართვა\nგაყიდვების კონტროლი',requirements:'მართვის გამოცდილება'})},
   {id:4,title:'ვიტრინის მომწყობი',status:'closed',branches:['b2'],extra:[],d:tpl({desc:'ვიტრინისა და სეზონური დეკორის მოწყობა.',schedule:'კვირაში 3 დღე'})},
   {id:5,title:'კურიერი',status:'draft',branches:['b1'],extra:[],d:tpl({desc:'შეკვეთების მიტანა ქალაქში.'})}],
  questions:[
   {id:'q1',t:'რატომ გსურთ ამ პოზიციაზე მუშაობა?'},
   {id:'q2',t:'მოგვიყევით თქვენი ბოლო სამუშაო გამოცდილების შესახებ.'},
   {id:'q3',t:'როგორ მოიქცეოდით გაბრაზებულ მყიდველთან?'},
   {id:'q4',t:'რა გრაფიკით შეძლებთ მუშაობას და როდის შეგიძლიათ დაწყება?'},
   {id:'q5',t:'რა მოლოდინი გაქვთ ანაზღაურებასთან დაკავშირებით?'}],
  stats:{
   1:{views:412,unique:268,repeat:144,seen:[],starts:97,submits:41,steps:[97,88,74,63,52,41],src:{direct:90,fb:210,ig:52,google:60}},
   2:{views:150,unique:101,repeat:49,seen:[],starts:30,submits:14,steps:[30,27,23,19,16,14],src:{direct:40,fb:70,ig:10,google:30}},
   3:{views:60,unique:44,repeat:16,seen:[],starts:6,submits:2,steps:[6,5,4,3,2,2],src:{direct:30,fb:20,ig:0,google:10}},
   4:{views:210,unique:150,repeat:60,seen:[],starts:44,submits:20,steps:[44,40,34,28,24,20],src:{direct:60,fb:100,ig:20,google:30}},
   5:{views:0,unique:0,repeat:0,seen:[],starts:0,submits:0,steps:[0,0,0,0,0,0],src:{direct:0,fb:0,ig:0,google:0}}},
  cands:[
   mk(1,'ნინო','ბერიძე','555 000 111',1999,'ბათუმი','1','b1','new','2026-11-09',false,[{place:'მაღაზია „ნიმუში“ (სატესტო)',role:'გამყიდველი',period:'2022-2024'}],'საშუალო სპეციალური','ენები: ქართული, ინგლისური'),
   mk(2,'გიორგი','ლომიძე','555 000 222',2001,'ბათუმი','1','b1','interview','2026-11-06',false,[{place:'კაფე (სატესტო)',role:'ოფიციანტი',period:'2023-2025'}],'უმაღლესი','ენები: ქართული, რუსული'),
   mk(3,'მარიამ','ჯაფარიძე','555 000 333',1996,'ბათუმი','1','b1','interview','2026-11-02',false,[{place:'სუპერმარკეტი (სატესტო)',role:'მოლარე',period:'2019-2024'}],'საშუალო','ენები: ქართული, ინგლისური'),
   mk(4,'ლევან','გოგია','555 000 444',2003,'ბათუმი','2','b1','new','2026-11-08',true,[],'სტუდენტი','ენები: ქართული'),
   mk(5,'თეონა','მესხი','555 000 555',1992,'ბათუმი','2','b1','hired','2026-10-20',false,[{place:'საწყობი (სატესტო)',role:'საწყობის მუშაკი',period:'2018-2025'}],'საშუალო სპეციალური','ენები: ქართული'),
   mk(6,'დავით','ხარაიშვილი','555 000 666',1998,'თბილისი','4','b4','rejected','2026-10-25',false,[{place:'მაღაზია (სატესტო)',role:'მენეჯერის ასისტენტი',period:'2021-2023'}],'უმაღლესი','ენები: ქართული, ინგლისური'),
   mk(7,'ანა','ქავთარაძე','555 000 777',2000,'ბათუმი','1','b1','new','2026-11-10',false,[{place:'ტანსაცმლის მაღაზია (სატესტო)',role:'გამყიდველი',period:'2021-2024'}],'საშუალო სპეციალური','ენები: ქართული, ინგლისური'),
   mk(8,'ნუცა','გელაშვილი','555 000 888',1997,'ბათუმი','1','b1','interview','2026-11-07',false,[{place:'სათამაშოების მაღაზია (სატესტო)',role:'კონსულტანტი',period:'2020-2025'}],'უმაღლესი','ენები: ქართული, რუსული, ინგლისური'),
   mk(9,'საბა','ბერაძე','555 000 999',2004,'ბათუმი','1','b1','new','2026-11-10',true,[],'სტუდენტი','ენები: ქართული, ინგლისური'),
   mk(10,'ლიკა','წულაძე','555 001 000',1995,'ბათუმი','1','b1','reserve','2026-10-30',false,[{place:'სასაჩუქრე მაღაზია (სატესტო)',role:'გამყიდველი',period:'2017-2023'}],'საშუალო','ენები: ქართული'),
   mk(11,'ანი','კალანდაძე','555 001 111',1994,'ბათუმი','1','b1','hired','2026-10-24',false,[{place:'სუპერმარკეტი (სატესტო)',role:'უფროსი მოლარე',period:'2016-2025'}],'უმაღლესი','ენები: ქართული, ინგლისური'),
   mk(12,'რუსუდან','ფარცხალაძე','555 001 222',2002,'ბათუმი','1','b1','rejected','2026-10-28',false,[{place:'კაფე (სატესტო)',role:'ბარისტა',period:'2023-2024'}],'საშუალო','ენები: ქართული'),
   mk(13,'ნიკა','აბაშიძე','555 001 333',2000,'ბათუმი','1','b1','new','2026-11-11',true,[],'უმაღლესი','ენები: ქართული, ინგლისური')]
 };
}
function mk(id,fn,ln,ph,yr,city,vid,br,st,dt,noExp,exp,edu,langs){
 var c={id:id,vid:+vid,first:fn,last:ln,phone:ph,email:'',year:yr,city:city,street:'',branch:br,start:'დაუყოვნებლივ',noExp:noExp,exp:exp,edu:edu,spec:'',langs:langs,skills:'',about:'სატესტო განაცხადი, გამოგონილი მონაცემებით.',social:'',photo:'',cv:'',status:st,at:dt,
  interview:null,ev:{answers:{},character:'',rec:'',sent:false},dec:null,share:'director'};
 if(id===2){c.interview={date:'2026-11-14',time:'12:00',place:'ბათუმი · ფილიალი 2',channel:'sms',contact:ph,who:'ირაკლი მაისურაძე',whoPhone:'599 111 001',token:'demo2gio',notif:'queued',reply:null,note:''};}
 if(id===3){c.interview={date:'2026-11-05',time:'15:30',place:'ბათუმი · ფილიალი 1',channel:'email',contact:'mariami@example.com',who:'ირაკლი მაისურაძე',whoPhone:'599 111 001',token:'demo3mar',notif:'queued',reply:'confirmed',note:''};
  c.ev={answers:{q1:'ამბობს, რომ ახლოს ცხოვრობს და გუნდში მუშაობა უყვარს.',q2:'5 წელი მუშაობდა მოლარედ, დატვირთულ სამუშაო დღეებს იცნობს.',q3:'მშვიდად მოუსმენდა და მენეჯერს მიმართავდა.',q4:'შეუძლია ცვლაში, დაწყება 1 კვირაში.',q5:'ელოდება შეთავაზებულ ანაზღაურებას.'},character:'მშვიდი, პასუხისმგებლიანი, კომუნიკაბელური.',rec:'hire',sent:true};
  c.share='director';}
 if(id===8){c.interview={date:'2026-11-13',time:'11:00',place:'ბათუმი · ფილიალი 1',channel:'sms',contact:ph,who:'თამარ კვარაცხელია',whoPhone:'599 111 002',token:'demo8nuts',notif:'queued',reply:'confirmed',note:''};}
 if(id===10){c.interview={date:'2026-11-03',time:'16:00',place:'ბათუმი · ფილიალი 1',channel:'sms',contact:ph,who:'თამარ კვარაცხელია',whoPhone:'599 111 002',token:'demo10lik',notif:'queued',reply:'confirmed',note:''};c.ev={answers:{q1:'უყვარს ბავშვებთან და სასაჩუქრე სფეროში მუშაობა.',q2:'6 წელი მუშაობდა გამყიდველად.',q3:'მშვიდად გაარკვევდა პრობლემას.',q4:'შეუძლია მხოლოდ დილის ცვლა.',q5:'ელოდება 1000 ₾-ს.'},character:'თბილი და პასუხისმგებლიანი, ცვლის გრაფიკი შეზღუდული აქვს.',rec:'reserve',sent:true};c.dec={v:'reserve',note:'რეზერვში, როცა დილის ცვლა გაჩნდება.',at:'2026-11-05',share:'director'};}
 if(id===11){c.interview={date:'2026-10-29',time:'12:00',place:'ბათუმი · ფილიალი 1',channel:'sms',contact:ph,who:'ირაკლი მაისურაძე',whoPhone:'599 111 001',token:'demo11ani',notif:'queued',reply:'confirmed',note:''};c.ev={answers:{q1:'გამოცდილი მოლარეა და გუნდის მართვა სურს.',q2:'9 წელი მუშაობდა სუპერმარკეტში.',q3:'მშვიდად მოუსმენდა და პრობლემას გადაჭრიდა.',q4:'მზადაა ნებისმიერი ცვლისთვის, დაწყება მომავალ კვირას.',q5:'ელოდება 1 300 ₾-ს.'},character:'გამოცდილი, მშვიდი, კომუნიკაბელური.',rec:'hire',sent:true};c.dec={v:'hire',note:'დასაქმდა უფროს მოლარედ.',at:'2026-10-31',share:'director'};}
 if(id===12){c.interview={date:'2026-11-01',time:'14:00',place:'ბათუმი · ფილიალი 1',channel:'sms',contact:ph,who:'თამარ კვარაცხელია',whoPhone:'599 111 002',token:'demo12rus',notif:'queued',reply:'confirmed',note:''};c.ev={answers:{q1:'სურს დამატებითი შემოსავალი.',q2:'მხოლოდ ერთი წელი მუშაობდა.',q3:'ვერ გაიგო კითხვა დაწვრილებით.',q4:'მხოლოდ საღამოს შეუძლია.',q5:'ელოდება 1 500 ₾-ს.'},character:'მორცხვი, გრაფიკი შეზღუდული აქვს.',rec:'reject',sent:true};c.dec={v:'reject',note:'გრაფიკი ვერ შეათანხმა.',at:'2026-11-03',share:'director'};}
 if(id===5){c.dec={v:'hire',note:'დასაქმდა.',at:'2026-10-27',share:'director'};}
 if(id===6){c.dec={v:'reject',note:'გრაფიკი ვერ შეათანხმა.',at:'2026-11-01',share:'director'};}
 return c;}

var COMPANY_PHONE='032 200 00 00';
function callBox(){return '<div class="notice">შეკითხვის შემთხვევაში დაგვირეკეთ: <b class="mono">'+COMPANY_PHONE+'</b> <span class="muted">(სატესტო ნომერი)</span></div>'}
var SMSD={invite:'Giftoy-ში გასაუბრებაზე გიწვევთ.',staff:'თქვენ გექნებათ გასაუბრება კანდიდატთან.',hire:'გილოცავთ! Giftoy-მ მიიღო გადაწყვეტილება, დაგიწყოთ სტაჟირება. დეტალებს მალე შეგატყობინებთ.',reserve:'გმადლობთ გასაუბრებისთვის. ამ ეტაპზე თქვენი კანდიდატურა რეზერვშია, ადგილის გაჩენისას პირველ რიგში დაგიკავშირდებით.',reject:'გმადლობთ გასაუბრებისთვის. ამჯერად გადაწყვეტილება სხვა კანდიდატის სასარგებლოდ მივიღეთ. გისურვებთ წარმატებას.'};
var SMSN=[['invite','გასაუბრების დანიშვნა · კანდიდატს','ჯერ ემატება: „გამარჯობა, სახელი.“ ტექსტის შემდეგ ავტომატურად ემატება: თარიღი, დრო, ადგილი, თანამშრომელი და დასადასტურებელი ბმული.'],['staff','გასაუბრების დანიშვნა · თანამშრომელს','ტექსტის შემდეგ ავტომატურად ემატება: კანდიდატის სახელი და ტელეფონი, პოზიცია, თარიღი, დრო და ადგილი.'],['hire','დასაქმება / სტაჟირების დაწყება','ჯერ ემატება: „გამარჯობა, სახელი.“ ტექსტის შემდეგ ავტომატურად ემატება: პოზიცია და კანდიდატის ბმული.'],['reserve','რეზერვი','ჯერ ემატება: „გამარჯობა, სახელი.“ ტექსტის შემდეგ ავტომატურად ემატება კანდიდატის ბმული.'],['reject','უარი','ჯერ ემატება: „გამარჯობა, სახელი.“ ტექსტის შემდეგ ავტომატურად ემატება კანდიდატის ბმული.']];
function smsT(k){return (S.sms&&S.sms[k]!=null&&S.sms[k]!==''?S.sms[k]:SMSD[k])}
function smsCompose(k,c,lnk){var t=smsT(k),v=vac(c.vid),i=c.interview||{},pos=v?v.title:'',hello='გამარჯობა, '+c.first+'. ',when=(i.date?fdate(i.date):'')+(i.time?', '+i.time:'');
 if(k==='invite')return hello+t+' თარიღი: '+when+'. ადგილი: '+(i.place||'')+'. გასაუბრებას ჩაგიტარებთ: '+(i.who||'')+'. დასადასტურებლად ან უარის სათქმელად: '+lnk;
 if(k==='staff')return t+' კანდიდატი: '+c.first+' '+c.last+' ('+c.phone+'), პოზიცია „'+pos+'“, თარიღი: '+when+', ადგილი: '+(i.place||'')+'.';
 if(k==='hire')return hello+t+' პოზიცია: „'+pos+'“. '+lnk;
 return hello+t+' '+lnk}
function smsSample(k){var c={first:'ნინო',last:'ბერიძე',phone:'555 000 111',vid:1,interview:{date:'2026-11-20',time:'12:00',place:'ბათუმი · ფილიალი 1',who:'ირაკლი მაისურაძე'}};return smsCompose(k,c,'giftoy.ge/…')}
var S=load();flatAll();
(function(){var mx=S.nid||0,seen={};S.cands.forEach(function(c){if(c.id>mx)mx=c.id});S.cands.forEach(function(c){if(seen[c.id])c.id=++mx;seen[c.id]=1});S.nid=mx})();
function flatAll(){
 function f(o){var d=o.d;if(!d)return;var add=[];SECF.forEach(function(s){if(d[s[0]]&&String(d[s[0]]).trim()){add.push({title:s[1],text:d[s[0]]});d[s[0]]=''}});if(add.length)o.extra=add.concat(o.extra||[])}
 S.vacancies.forEach(function(v){if(!v.pub){var d=new Date(Date.now()-(6+(v.id*7)%50)*864e5);v.pub=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}if(v.status==='draft')v.status='published';if(v.status==='closed')v.status='finished';if(v.status==='paused'||v.status==='cancelled')v.status='finished'});S.cands.forEach(function(c){if(c.status==='review')c.status='new';if(['invite','done','next'].indexOf(c.status)>=0)c.status='interview';if(c.status==='offer')c.status='hired'});if(!S.sms||Object.keys(S.sms).some(function(k){return String(S.sms[k]).indexOf('{')>=0}))S.sms=JSON.parse(JSON.stringify(SMSD));S.cands.forEach(function(c){if(c.dec)decTok(c)});S.templates.forEach(f);S.vacancies.forEach(f);S.templates.forEach(function(t){if(!t.qs)t.qs=S.questions.map(function(q){return {id:q.id,t:q.t}})});S.templates.forEach(function(t){if(t.id==='t1'&&!t.qv){t.qs=JSON.parse("[{\"id\":\"cq1\",\"t\":\"მოგვიყევით, სად გიმუშავიათ და რა იყო თქვენი ძირითადი მოვალეობები.\",\"g\":\"1. გამოცდილება და მოტივაცია\",\"gh\":\"თუ სამუშაო გამოცდილება არ აქვს, შეუძლია მაგალითი სწავლიდან ან სხვა საქმიანობიდან მოიყვანოს.\"},{\"id\":\"cq2\",\"t\":\"გიმუშავიათ სალაროსთან, გაყიდვებში ან მომხმარებლის მომსახურებაში? რომელ პროგრამებს იყენებდით?\"},{\"id\":\"cq3\",\"t\":\"რატომ გსურთ Giftoy-ში მუშაობა?\"},{\"id\":\"cq4\",\"t\":\"რას ელით ახალი სამსახურისგან?\"},{\"id\":\"cq5\",\"t\":\"წინა საქმიანობაში რა გამოგდიოდათ კარგად და რა იყო თქვენთვის რთული?\"},{\"id\":\"cq6\",\"t\":\"მომხმარებელი საჩუქარს ეძებს, მაგრამ არ იცის, რა შეარჩიოს. რას ჰკითხავთ და როგორ დაეხმარებით?\",\"g\":\"2. მომხმარებელთან ურთიერთობა და გაყიდვა\"},{\"id\":\"cq7\",\"t\":\"მომხმარებელი პროდუქტზე გეკითხებათ ისეთ რამეს, რაც არ იცით. როგორ მოიქცევით?\"},{\"id\":\"cq8\",\"t\":\"მომხმარებელი უკმაყოფილოა და თანხის დაბრუნებას ითხოვს. როგორ დაელაპარაკებით და რა ნაბიჯებს გადადგამთ?\"},{\"id\":\"cq9\",\"t\":\"მომხმარებელს იაფი პროდუქტი სურს. როგორ შესთავაზებთ მისთვის შესაფერის არჩევანს?\"},{\"id\":\"cq10\",\"t\":\"ერთდროულად რამდენიმე მომხმარებელი გელოდებათ. როგორ მოემსახურებით?\"},{\"id\":\"cq11\",\"t\":\"ცვლის დაწყებისას და დასრულებისას სალაროს რა უნდა გადაამოწმოთ?\",\"g\":\"3. სალარო და სიზუსტე\"},{\"id\":\"cq12\",\"t\":\"სალაროს დათვლისას თანხა პროგრამაში მითითებულს არ ემთხვევა. რას გააკეთებთ?\"},{\"id\":\"cq13\",\"t\":\"თუ გაყიდვა შეცდომით არასწორად გაატარეთ, როგორ მოიქცევით?\"},{\"id\":\"cq14\",\"t\":\"ტერმინალზე გადახდა არ დადასტურდა, მაგრამ მომხმარებელი ამბობს, რომ თანხა ჩამოეჭრა. რას გააკეთებთ?\"},{\"id\":\"cq15\",\"t\":\"ნაცნობი გთხოვთ ფასდაკლებას ნებართვის გარეშე ან პროდუქტის გაუტარებლად გატანას. რას უპასუხებთ?\"},{\"id\":\"cq16\",\"t\":\"როგორ შეისწავლით ახალ პროდუქციას, რომელსაც ჯერ არ იცნობთ?\",\"g\":\"4. პროდუქცია და მაღაზიის მოწესრიგება\"},{\"id\":\"cq17\",\"t\":\"თუ თაროზე მითითებული ფასი პროგრამაში არსებულისგან განსხვავდება, რას გააკეთებთ?\"},{\"id\":\"cq18\",\"t\":\"თუ დაზიანებულ ნივთს ან რაოდენობრივ შეუსაბამობას შენიშნავთ, როგორ იმოქმედებთ?\"},{\"id\":\"cq19\",\"t\":\"როცა მაღაზიაში მომხმარებელი არ არის, რა სამუშაოს შეასრულებთ?\"},{\"id\":\"cq20\",\"t\":\"როგორ დაალაგებდით პროდუქტებს თაროზე, რომ მომხმარებლისთვის მარტივად მოსაძებნი იყოს?\"},{\"id\":\"cq21\",\"t\":\"გაიხსენეთ შეცდომა, რომელიც მუშაობისას ან სხვა საქმიანობისას დაუშვით. როგორ მოაგვარეთ?\",\"g\":\"5. პასუხისმგებლობა და გუნდური მუშაობა\"},{\"id\":\"cq22\",\"t\":\"თუ იცით, რომ სამსახურში დროულად ვერ მიხვალთ, რას გააკეთებთ?\"},{\"id\":\"cq23\",\"t\":\"თანამშრომელთან უთანხმოება თუ გექნებათ, როგორ მოაგვარებთ?\"},{\"id\":\"cq24\",\"t\":\"თუ ხელმძღვანელის დავალება ვერ გაიგეთ ან არსებულ წესს ეწინააღმდეგება, როგორ მოიქცევით?\"},{\"id\":\"cq25\",\"t\":\"რა შემთხვევაში მიმართავდით ხელმძღვანელს დამოუკიდებლად მოქმედების ნაცვლად?\"},{\"id\":\"cq26\",\"t\":\"მისაღებია თქვენთვის ამ ფილიალში და აღნიშნული გრაფიკით მუშაობა? გაქვთ კონკრეტული შეზღუდვები დღეებზე ან საათებზე?\",\"g\":\"6. სამუშაო პირობები და ხელმისაწვდომობა\",\"gh\":\"ამ კითხვებამდე კანდიდატს დეტალურად აუხსენით ფილიალი, მოვალეობები, გრაფიკი, შესვენება, დასვენების დღეები და ანაზღაურება.\"},{\"id\":\"cq27\",\"t\":\"პოზიციაზე ანაზღაურება 900 ლარია. მისაღებია თქვენთვის ეს პირობა?\",\"h\":\"900 ლარის განხილვამდე უნდა განისაზღვროს და კანდიდატს ეთქვას, ეს თანხა ხელზეა თუ დარიცხული. ბონუსის პირობებიც მხოლოდ დადასტურების შემდეგ უნდა განვუმარტოთ.\"},{\"id\":\"cq28\",\"t\":\"როდის შეძლებთ მუშაობის დაწყებას?\"},{\"id\":\"cq29\",\"t\":\"რომელი მოვალეობის შესასრულებლად დაგჭირდებოდათ სწავლება?\"},{\"id\":\"cq30\",\"t\":\"რა შეკითხვები გაქვთ ჩვენთან სამუშაოს შესახებ?\"},{\"id\":\"cq31\",\"t\":\"პროდუქტი ღირს 37.50 ლარი, მომხმარებელმა გადაიხადა 50 ლარი. რამდენი უნდა დაუბრუნოთ?\",\"g\":\"7. მოკლე პრაქტიკული შემოწმება\",\"gh\":\"გამოიყენეთ გამოგონილი მონაცემები. ეს უნარების მოკლე შემოწმებაა და არა უფასო სამუშაო ცვლა.\",\"h\":\"სწორი პასუხია 12.50 ლარი.\"},{\"id\":\"cq32\",\"t\":\"აჩვენეთ პროდუქტის აღწერა და სთხოვეთ, მოკლედ აუხსნას მომხმარებელს, რისთვის გამოიყენება.\"},{\"id\":\"cq33\",\"t\":\"აჩვენეთ ცვლის გადაბარების საცდელი მონაცემები და ჰკითხეთ, რას გადაამოწმებდა.\"},{\"id\":\"cq34\",\"t\":\"მომხმარებელთან ურთიერთობა: ქულა (1–5) და მიზეზი\",\"g\":\"8. ინტერვიუერის შეფასება\",\"gh\":\"თითოეული მიმართულება შეაფასეთ 1-დან 5 ქულამდე და მიუწერეთ მიზეზი. 1 ნიშნავს, რომ მიდგომა არასაკმარისია; 3 — საფუძველი აქვს, მაგრამ სწავლება სჭირდება; 5 — მოქმედებებს კარგად ხსნის და მაგალითიც მოჰყავს.\"},{\"id\":\"cq35\",\"t\":\"სალაროს სიზუსტე: ქულა (1–5) და მიზეზი\"},{\"id\":\"cq36\",\"t\":\"პრობლემის მოგვარება: ქულა (1–5) და მიზეზი\"},{\"id\":\"cq37\",\"t\":\"სწავლის სურვილი და უნარი: ქულა (1–5) და მიზეზი\"},{\"id\":\"cq38\",\"t\":\"პასუხისმგებლობა და გუნდური მუშაობა: ქულა (1–5) და მიზეზი\"},{\"id\":\"cq39\",\"t\":\"გრაფიკი: მისაღებია / დასაზუსტებელია / შეუთავსებელია (მიზეზი)\"},{\"id\":\"cq40\",\"t\":\"ხელფასი: მისაღებია / დასაზუსტებელია / შეუთავსებელია (მიზეზი)\"}]");t.qv=1}if(t.id==='t1'&&t.qv<2){cqFlags(t);t.qv=2}if(t.id==='t1'&&t.qv<3){(t.qs||[]).forEach(function(q){if(q.id==='cq31'){q.t='პრაქტიკული შემოწმება: პროდუქტი ღირს 37.50 ₾, მომხმარებელმა 50 ₾ გადაიხადა. რამდენი უნდა დაუბრუნოს? სწორად დათვალა?';q.h='სწორი პასუხია 12.50 ₾.'}if(q.id==='cq32')q.t='პროდუქტის აღწერა: მოკლედ და გასაგებად აუხსნა მომხმარებელს?';if(q.id==='cq33')q.t='ცვლის გადაბარების საცდელი მონაცემები: გადაამოწმა მთავარი პუნქტები?';if(['cq31','cq32','cq33'].indexOf(q.id)>=0)q.ot='yn'});t.qv=3}if(t.id==='t1'&&t.qv<4){t.qs=(t.qs||[]).filter(function(q){var n=/^cq(\d+)$/.exec(q.id);return !(n&&+n[1]>=34)});t.qv=4}if(t.id==='t1'&&t.qv<5){t.qs=(t.qs||[]).filter(function(q){var n=/^cq(\d+)$/.exec(q.id);return !(n&&+n[1]>=31)});t.qv=5}})}
function smsT(k){return (S.sms&&S.sms[k]!=null&&S.sms[k]!==''?S.sms[k]:SMSD[k])}
function decTok(c){if(!c.dtoken)c.dtoken='d'+c.id+Math.random().toString(36).slice(2,8);return c.dtoken}
function decSms(c){var v=vac(c.vid),pos=v?v.title:'',k=c.dec&&c.dec.v,l=link('interview-'+decTok(c)),n=c.first;
 if(k==='hire')return {title:'გილოცავთ, '+n+'!',lead:'კომპანია Giftoy-მ მიიღო გადაწყვეტილება, დაგიწყოთ სტაჟირება პოზიციაზე „'+pos+'“.',more:'მალე დაგიკავშირდებით სტაჟირების დაწყების დეტალების შესათანხმებლად.',sms:smsCompose('hire',c,l),kind:'ok'};
 if(k==='reserve')return {title:'გმადლობთ, '+n,lead:'გასაუბრება წარმატებით გაიარეთ, მაგრამ ამ ეტაპზე თქვენი კანდიდატურა რეზერვში გადავიტანეთ.',more:'როგორც კი ადგილი გაჩნდება, პირველ რიგში თქვენ დაგიკავშირდებით.',sms:smsCompose('reserve',c,l),kind:'warn'};
 return {title:'გმადლობთ, '+n,lead:'გმადლობთ ინტერესისა და გასაუბრებაზე გამოყოფილი დროისთვის. ამჯერად გადაწყვეტილება სხვა კანდიდატის სასარგებლოდ მივიღეთ.',more:'გისურვებთ წარმატებას და მადლობას გიხდით Giftoy-ს მიმართ ინტერესისთვის.',sms:smsCompose('reject',c,l),kind:'bad'}}
var OT={yn:['კი','არა'],r5:['1','2','3','4','5'],ok3:['მისაღებია','დასაზუსტებელია','შეუთავსებელია']},OTL=[['','ტექსტური პასუხი'],['yn','კი / არა'],['r5','ქულა 1–5'],['ok3','მისაღებია / დასაზუსტებელია / შეუთავსებელია']];
function hasShort(qs){return qs.some(function(q){return q.s})}
function evMode(c){var m=EVM[c.id];return (m&&m.mode)||c.ev.mode||'short'}
function evCh(c,id){var m=EVM[c.id];if(m&&m.ch&&m.ch[id]!=null)return m.ch[id];return (c.ev.ch&&c.ev.ch[id])||''}
function evSummary(c){var QL=qsFor(c.vid),sum=0,n=0,flags=[],yes=0,yn=0;QL.forEach(function(q){var v=evCh(c,q.id);if(!v)return;if(q.ot==='r5'){sum+=+v;n++}else if(q.ot==='ok3'){flags.push([q.t.split(':')[0],v])}else if(q.ot==='yn'){yn++;if(v==='კი')yes++}});if(!n&&!flags.length&&!yn)return '';
 return '<div class="notice" style="display:flex;flex-direction:column;gap:6px"><b>შეჯამება</b>'+(n?'<span>საშუალო ქულა: <b>'+(sum/n).toFixed(1).replace('.0','')+' / 5</b> <span class="muted">('+n+' მიმართულებიდან)</span></span>':'')+(yn?'<span>„კი“ პასუხი: <b>'+yes+' / '+yn+'</b></span>':'')+flags.map(function(f){return '<span>'+esc(f[0])+': <span class="pill '+(f[1]==='მისაღებია'?'ok':f[1]==='შეუთავსებელია'?'bad':'warn')+'">'+esc(f[1])+'</span></span>'}).join('')+'</div>'}
function cqFlags(t){var yn=[2,26,27],r5=[34,35,36,37,38],ok=[39,40],sh=[1,2,6,8,12,15,26,27,28,31,34,35,36,37,38,39,40];(t.qs||[]).forEach(function(q){var n=+String(q.id).replace('cq','');if(!/^cq\d+$/.test(q.id))return;q.ot=yn.indexOf(n)>=0?'yn':r5.indexOf(n)>=0?'r5':ok.indexOf(n)>=0?'ok3':'';q.s=sh.indexOf(n)>=0?1:0})}
function qsFor(vid){var v=S.vacancies.find(function(x){return x.id===vid}),t=v&&S.templates.find(function(x){return x.id===v.tplId});return t&&t.qs&&t.qs.length?t.qs:S.questions}
function qForm(){var q=ET.t.qs||(ET.t.qs=[]);return '<h3>შეფასების კითხვები</h3><div class="small muted">ეს კითხვები გამოჩნდება ამ პოზიციის ყველა კანდიდატის გასაუბრების შეფასებაში. მონიშნე, რომელი კითხვები შევიდეს მოკლე გასაუბრებაში და რომელს ჰქონდეს მარტივი პასუხი (კი / არა, ქულა).</div>'+q.map(function(x,i){return (x.g!=null?'<div class="small" style="font-weight:600;margin-top:12px;color:var(--accent)">'+esc(x.g)+'</div>'+(x.gh?'<div class="small muted">'+esc(x.gh)+'</div>':''):'')+(x.h?'<div class="small muted" style="margin-left:22px">⚠ '+esc(x.h)+'</div>':'')+'<div class="qrow"><span class="qn">'+(i+1)+'.</span><textarea class="qt" rows="2" id="t-q'+i+'" data-o="et" data-k="qs.'+i+'.t">'+esc(x.t)+'</textarea><div class="qbt"><button class="btn sec sm" data-act="movetq" data-i="'+i+'" data-dir="-1" aria-label="ზედა">↑</button><button class="btn sec sm" data-act="movetq" data-i="'+i+'" data-dir="1" aria-label="ქვედა">↓</button><button class="btn bad sm" data-act="deltq" data-i="'+i+'">წაშლა</button></div></div><div class="row" style="margin:-4px 0 6px 30px;gap:8px"><select id="t-qt'+i+'" data-o="et" data-k="qs.'+i+'.ot" aria-label="პასუხის ტიპი" style="max-width:260px">'+opts(OTL,x.ot||'')+'</select><button type="button" class="chip" data-act="toggleshort" data-i="'+i+'" aria-pressed="'+(x.s?'true':'false')+'">მოკლე გასაუბრებაშიც</button></div>'}).join('')+'<div><button class="btn sec" data-act="addtq">+ კითხვის დამატება</button></div>'}
function load(){try{var r=localStorage.getItem('giftoy_jobs_v6');if(r){var o=JSON.parse(r);if(o&&o.vacancies)return o}}catch(e){}return seed()}
function save(){try{localStorage.setItem('giftoy_jobs_v6',JSON.stringify(S))}catch(e){}}
var LOG=S.log=S.log||[{t:'2026-11-09 10:12',r:'admin',m:'ვაკანსია „მოლარე-კონსულტანტი“ გამოქვეყნდა (სატესტო ჩანაწერი)'}];
function addLog(m){LOG.unshift({t:now(),r:S.role,m:m});if(LOG.length>80)LOG.length=80}
function now(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes())}
function p2(n){return String(n).padStart(2,'0')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fdate(s){if(!s)return '';var m=String(s).match(/^(\d{4})-(\d\d)-(\d\d)/);return m?m[3]+'.'+m[2]+'.'+m[1]:s}
function brs(ids){return ids.map(function(i){return BR.find(function(b){return b.id===i})}).filter(Boolean)}
function cityList(ids){var o=[];brs(ids).forEach(function(b){if(o.indexOf(b.city)<0)o.push(b.city)});return o}
function vac(id){return S.vacancies.find(function(v){return v.id===id})}
function cand(id){return S.cands.find(function(c){return c.id===id})}
function stOf(k){return ST.find(function(s){return s[0]===k})||ST[0]}
function pill(arr,k){var s=arr.find(function(x){return x[0]===k})||arr[0];return '<span class="pill '+s[2]+'">'+s[1]+'</span>'}
function lines(t){return String(t||'').split('\n').map(function(x){return x.trim()}).filter(Boolean)}
/* ---------- ხატულები და ღილაკების გამშვენება ---------- */
var IC={
 history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 trash:'<path d="M3.5 6h17M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6M18.5 6l-.8 13.2A2 2 0 0 1 15.7 21H8.3a2 2 0 0 1-2-1.8L5.5 6M10 10.5v6M14 10.5v6"/>',
 'arrow-left':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 'arrow-right':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 'arrow-up':'<path d="M12 19V5M6 11l6-6 6 6"/>',
 'arrow-down':'<path d="M12 5v14M6 13l6 6 6-6"/>',
 'chevron-right':'<path d="m9 6 6 6-6 6"/>',
 send:'<path d="M21.5 2.5 10.5 13.5M21.5 2.5l-6.8 19-4.2-8-8-4.2 19-6.8z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 'calendar-check':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M9.2 15.6l2 2 3.8-3.8"/>',
 pencil:'<path d="M4 20l1-4.2L16.6 4.2a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19 4 20zM14.5 6.5l3 3"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 refresh:'<path d="M20 11a8 8 0 0 0-14.3-3.6M4 5v4h4M4 13a8 8 0 0 0 14.3 3.6M20 19v-4h-4"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 bookmark:'<path d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.5L5 21V4.5A1.5 1.5 0 0 1 6.5 3z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
 users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14.5c1.8.8 3 2.6 3 5.5"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/>',
 camera:'<path d="M4 8.5h3L8.7 6h6.6L17 8.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
 upload:'<path d="M12 16V4M7 9l5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
 briefcase:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
 wallet:'<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H17v3"/><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M16.5 14h1.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'file-text':'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 'shield-check':'<path d="M12 3 4.5 6v6c0 4.4 3.2 8 7.5 9 4.3-1 7.5-4.6 7.5-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
 'list-check':'<path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6h9M12 12h9M12 18h9"/>',
 sparkle:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
 gift:'<rect x="3" y="8" width="18" height="4.5" rx="1.5"/><path d="M12 8v13M5 12.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.5"/><path d="M12 8C10.5 8 7.6 7.6 7.6 5.5a2.1 2.1 0 0 1 4.4-.4M12 8c1.5 0 4.4-.4 4.4-2.5a2.1 2.1 0 0 0-4.4-.4"/>',
 lock:'<rect x="4.5" y="11" width="15" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.4 3.2 14.6 0 18M12 3c-3.2 3.4-3.2 14.6 0 18"/>',
 home:'<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 inbox:'<path d="M22 13h-5.5l-1.5 3h-6l-1.5-3H2"/><path d="M5.5 5h13l3.5 8v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z"/>',
 ban:'<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
 phone:'<path d="M5 4h3.5l1.8 4.5-2.2 1.4a11 11 0 0 0 5 5l1.4-2.2L19 14.5V18a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
};
function ico(n,c){return '<svg class="bi'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||IC.sparkle)+'</svg>'}
var AI={addtq:'plus',addq:'plus',addsec:'plus',addexp:'plus',
 deltq:'trash',delq:'trash',delsec:'trash',delexp:'trash',askdel:'trash',confdel:'trash',askdeltpl:'trash',confdeltpl:'trash',rmphoto:'trash',
 back:'arrow-left',scheduleiv:'calendar-check',editiv:'pencil',customize:'pencil',
 canceliv:'x',canceldel:'x',canceldeltpl:'x',clearfl:'x',rsvno:'x',rsvout:'x',rsvdrop:'x',
 sendiv:'send',rsvask:'send',submit:'send',newfromtpl:'send',pubvac:'send',
 saveev:'check',decide:'check',savevac:'check',savetemplate:'check',savetpl:'check',savetpl2:'check',usetpl:'check',rsvyes:'check',rsvhire:'check',
 uncustomize:'undo',reopen:'undo',rsvreset:'refresh',reset:'refresh',resetsms:'refresh',rsvlink:'eye',rsvopen:'bookmark',asadmin:'user',
 next:'>arrow-right',sendev:'>arrow-right'};
function iconFor(el){
 var a=el.dataset.act,t=(el.textContent||'').trim(),h=el.getAttribute('href')||'',f=el.getAttribute('for')||'';
 if(a==='copy')return /პოსტერ/.test(t)?'image':/ბმულ/.test(t)?'link':/გაზიარ/.test(t)?'share':'copy';
 if(a==='quickdec')return {hire:'check',reserve:'bookmark',reject:'x'}[el.dataset.v]||'';
 if(a==='rsvans'||a==='ivreply')return (el.dataset.v==='yes'||el.dataset.v==='confirmed')?'check':'x';
 if(a==='movetq'||a==='movesec')return +el.dataset.dir<0?'arrow-up':'arrow-down';
 if(a&&AI[a])return AI[a];
 if(f==='ap-photo-cam')return 'camera';
 if(f==='ap-photo')return 'upload';
 if(/#admin-(vacancy|template)-new$/.test(h))return 'plus';
 if(/^#preview(-apply)?-\d+$/.test(h)||/^#previewdone/.test(h))return 'eye';
 if(/^#admin-(vacancy|template)-(\d+|t\d+)$/.test(h))return 'pencil';
 if(/^#admin-applications-/.test(h))return 'users';
 if(/^#admin-candidate-/.test(h))return '>arrow-right';
 if(/^#(apply|preview-apply)-/.test(h))return '>arrow-right';
 if(h==='#home')return 'home';
 if(h==='#admin')return 'lock';
 return ''}
function fitTa(r){(r||document).querySelectorAll('textarea.qt').forEach(function(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px'})}
document.addEventListener('input',function(e){if(e.target.matches&&e.target.matches('textarea.qt'))fitTa(e.target.parentNode)});
function decorate(root){fitTa(root);
 root.querySelectorAll('.btn').forEach(function(b){
  if(b.querySelector('svg'))return;
  var n=iconFor(b);if(!n)return;
  var end=n.charAt(0)==='>';if(end)n=n.slice(1);
  if(b.dataset.act==='movetq'||b.dataset.act==='movesec'){b.textContent='';b.classList.add('ico')}
  else{var w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),tn=w.nextNode();if(tn)tn.nodeValue=tn.nodeValue.replace(/^\s*\+\s*/,'')}
  var t=document.createElement('template');t.innerHTML=ico(n,end?'end':'');
  if(end)b.appendChild(t.content.firstChild);else b.insertBefore(t.content.firstChild,b.firstChild)});
 root.querySelectorAll('.tabs.fbar').forEach(function(t){var a=t.querySelector('[aria-current=page]');if(a&&t.scrollWidth>t.clientWidth+2)t.scrollLeft=Math.max(0,a.offsetLeft-(t.clientWidth-a.offsetWidth)/2)})}
function secIc(t){t=String(t||'');
 if(/არ შედის/.test(t))return 'ban';
 if(/ფილიალ|მისამართ|ლოკაც/.test(t))return 'pin';
 if(/ანაზღაურ|ხელფას|ბონუს|გადახდ/.test(t))return 'wallet';
 if(/გრაფიკ|დრო|შესვენ|დასვენ/.test(t))return 'clock';
 if(/აღწერ|მოვალეობ/.test(t))return 'file-text';
 if(/გამოსაცდელ|პირობ/.test(t))return 'shield-check';
 if(/მოთხოვნ/.test(t))return 'list-check';
 if(/ეტაპ|გასაუბრ/.test(t))return 'users';
 return 'sparkle'}

function toast(m){var t=document.getElementById('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(function(){t.hidden=true},2600)}
function link(h){return location.origin+location.pathname+'#'+h}
function opts(list,sel,first){return (first?'<option value="">'+first+'</option>':'')+list.map(function(x){var v=Array.isArray(x)?x[0]:x,l=Array.isArray(x)?x[1]:x;return '<option value="'+esc(v)+'"'+(String(v)===String(sel)?' selected':'')+'>'+esc(l)+'</option>'}).join('')}
function salaryText(d){if(!d.salary)return '';return d.salary+(d.salaryType==='net'?' · ხელზე მისაღები':' · დარიცხული')}

/* ---------- stats ---------- */
function vid(){try{var v=localStorage.getItem('gt_vid');if(!v){v='v'+Math.random().toString(36).slice(2,10);localStorage.setItem('gt_vid',v)}return v}catch(e){return vid.m||(vid.m='s'+Math.random().toString(36).slice(2,10))}}
function stat(id){return S.stats[id]||(S.stats[id]={views:0,unique:0,repeat:0,seen:[],starts:0,submits:0,steps:[0,0,0,0,0,0],src:{direct:0,fb:0,ig:0,google:0}})}
function track(id,src){var s=stat(id),me=vid();s.views++;if(s.seen.indexOf(me)<0){s.seen.push(me);s.unique++}else s.repeat++;src=SRC[src]?src:'direct';s.src[src]=(s.src[src]||0)+1;save()}

/* ---------- apply state ---------- */
var APS=[1,3,4,5,6];var AP=null,ED=null,ET=null,DELT=null,FL={q:'',city:'',branch:'',vid:'',st:'',from:''},SF={vid:''},IV={},IVE={},EVM={},PUB={city:'',title:''},DEL=null;
var speech={on:false};

/* ---------- views: public ---------- */
function shell(inner,cls){return '<div class="demo">სატესტო ვერსია · გამოგონილი მონაცემები · განაცხადი არსად იგზავნება</div><div class="'+(cls||'wrap')+'">'+inner+'</div>'}
function pubFoot(){return '<div class="pubfoot"><span class="logo">'+ico('gift')+'</span><span>Giftoy · კარიერა · სატესტო ვერსია</span></div>'}
function pubTop(){return '<header class="top"><a class="brand" href="#home"><span class="logo">'+ico('gift')+'</span><span>Giftoy <small>კარიერა</small></span></a><a class="btn sec sm" href="#admin">'+ico('lock')+'ადმინი</a></header>'}
function pHome(){
 var pub=S.vacancies.filter(function(v){return v.status==='published'&&!v.hidden});
 var seen=[],it=[];pub.forEach(function(v){if(seen.indexOf(v.title)<0){seen.push(v.title);it.push(v)}});
 var cities=[];pub.forEach(function(v){cityList(v.branches).forEach(function(c){if(cities.indexOf(c)<0)cities.push(c)})});
 var h=pubTop();
 h+='<section class="homehero"><div class="hcopy"><span class="eyebrow">'+ico('sparkle')+'Giftoy · კარიერა</span><h1>შემოგვიერთდი Giftoy-ს გუნდს</h1><p>აირჩიე ვაკანსია, გაიცანი პირობები და შეავსე განაცხადი ტელეფონიდან. რეგისტრაცია არ არის საჭირო.</p><ul class="perks"><li>'+ico('check')+'რეგისტრაციის გარეშე</li><li>'+ico('check')+'საკმარისია სახელი და ტელეფონი</li></ul></div>'
  +(pub.length?'<div class="hstats"><div><b>'+it.length+'</b><span>ღია პოზიცია</span></div><div><b>'+cities.length+'</b><span>ქალაქი</span></div></div>':'')+'</section>';
 if(pub.length){
  h+='<h2 class="sect-title">აირჩიე პოზიცია <small>'+it.length+' ვაკანსია</small></h2><div class="pgrid">'+it.map(function(v){
   return '<article class="pcard"><button type="button" class="pbtn" data-act="openpub" data-id="'+v.id+'" aria-label="'+esc(v.title)+'"><img class="poster" data-poster="'+v.id+'" alt="'+esc(v.title)+'"></button>'
   +'<div class="pcard-actions"><button type="button" class="btn warm" data-act="openpub" data-id="'+v.id+'">ვაკანსიის ნახვა'+ico('arrow-right','end')+'</button>'
   +'<button type="button" class="btn sec sm" data-act="copy" data-text="'+esc(posterText(v))+'">გაზიარება</button>'
   +'<button type="button" class="btn sec sm" data-act="copy" data-text="'+esc(link('poster-'+v.id))+'">პოსტერის ბმული</button></div></article>'}).join('')+'</div>'}
 else h+='<div class="card empty">'+ico('inbox')+'<b>ამ ეტაპზე მოქმედი ვაკანსია არ არის.</b><span class="small">მალე დაემატება, შემოგვიარე მოგვიანებით.</span></div>';
 h+=pubFoot();
 return shell(h,'wrap lg')}

function secCard(t,body){return '<div class="card sec"><h3><span class="sic">'+ico(secIc(t))+'</span>'+t+'</h3>'+body+'</div>'}
function vacancyBody(v,bid){
 var h='',d=v.d;
 var bl=brs(v.branches).filter(function(x){return !bid||x.id===bid});
 h+=secCard('ფილიალები და მისამართი','<ul>'+bl.map(function(b){return '<li><b>'+esc(b.name)+'</b> · '+esc(b.addr)+'</li>'}).join('')+'</ul>');
 SEC.forEach(function(s){var t=d[s[0]];if(!t||!String(t).trim())return;
  var ls=lines(t);var multi=(s[0]==='duties'||s[0]==='notDuties'||s[0]==='requirements'||ls.length>1&&s[0]!=='desc');
  h+=secCard(s[1],multi?'<ul>'+ls.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'<p>'+esc(t)+'</p>')});
 if(d.salary||d.bonus||d.payTime){
  h+=secCard('ანაზღაურება',(d.salary?'<p><b>'+esc(salaryText(d))+'</b></p>':'')+(d.bonus?'<p>ბონუსი: '+esc(d.bonus)+'</p>':'')+(d.payTime?'<p>გადახდა: '+esc(d.payTime)+'</p>':''))}
 (v.extra||[]).forEach(function(e){if(e.title||e.text){var xl=lines(e.text);h+=secCard(esc(e.title),xl.length>1?'<ul>'+xl.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'<p>'+esc(e.text)+'</p>')}});
 return h}

function shareBtns(v,bid){
 return '<button class="btn" data-act="copy" data-text="'+esc(posterText(v))+'">გაზიარება</button><button class="btn sec" data-act="copy" data-text="'+esc(link('vacancy-'+v.id+(bid?'-at-'+bid:'')))+'">ბმულის გაზიარება</button><button class="btn sec" data-act="copy" data-text="'+esc(link('poster-'+v.id))+'">პოსტერის ბმული</button>'}
function pVacancy(id,src,preview,bid){
 var v=vac(id);if(v&&v.branches.indexOf(bid)<0)bid='';
 if(!v||(!preview&&v.hidden))return shell(pubTop()+'<div class="card stack doc-card"><h2>ვაკანსია ვერ მოიძებნა</h2><p class="muted">ბმული შეიძლება არასწორია.</p><div><a class="btn" href="#home">ყველა ვაკანსია</a></div></div>');
 var h=preview?'<div class="notice warn" style="margin-top:10px">გადახედვა: ასე გამოჩნდება საჯარო გვერდი. სტატუსი: '+pill(VST,v.status)+' <a href="#admin-vacancy-'+v.id+'">უკან რედაქტირებაზე</a></div>':'';
 h+=pubTop()+back('#'+(preview?'admin-vacancies':'home'),(preview?'ადმინი':'ყველა ვაკანსია'));
 var cl_=(bid?cityList([bid]):cityList(v.branches));
 var hero='<div class="vhero"><h1>'+esc(v.title)+'</h1><div class="cities">'+cl_.map(function(c){return '<span class="city">'+esc(c)+'</span>'}).join('')+'</div>'+(v.d.salary?'<div class="vsal">'+ico('wallet')+'<span>'+esc(v.d.salary)+'</span><small>'+(v.d.salaryType==='net'?'ხელზე მისაღები':'დარიცხული')+'</small></div>':'')+'</div>';
 var poster='<img class="poster" data-poster="'+v.id+'" alt="'+esc(v.title)+'">';
 var closed=(v.status==='finished');
 if(closed&&!preview){
  h+='<div class="vpage"><div class="vmain">'+hero+'<div class="card stack"><h2>განაცხადების მიღება დასრულდა</h2><p class="muted">ეს ვაკანსია ამჟამად აღარ არის მოქმედი. სხვა ვაკანსიები ნახე მთავარ გვერდზე.</p><div><a class="btn" href="#home">ყველა ვაკანსია</a></div></div></div><aside class="vside">'+poster+'</aside></div>';
  return shell(h+pubFoot(),'wrap lg')}
 var applyHref='#'+(preview?'preview-apply-':'apply-')+v.id+(bid&&!preview?'-at-'+bid:'');
 var locs=(function(){var sib=S.vacancies.filter(function(x){return x.title===v.title&&x.status==='published'&&!x.hidden});if(sib.length<2)return '';
  return '<div class="card sec"><h3><span class="sic">'+ico('pin')+'</span>ლოკაციები</h3><div class="small muted">აირჩიე სასურველი ფილიალი.</div><div class="locs">'+sib.map(function(x){return brs(x.branches).map(function(b){return '<a class="loc'+(x.id===v.id&&(!bid||b.id===bid)?' on':'')+'" href="#vacancy-'+x.id+'-at-'+b.id+'">'+ico('pin')+'<div><b>'+esc(b.name)+'</b><span>'+esc(b.addr)+'</span></div></a>'}).join('')}).join('')+'</div></div>'})();
 h+='<div class="vpage"><div class="vmain">'+hero+'<div class="stack" id="vtext">'+vacancyBody(v,bid)+'</div>'+locs
  +'<div class="card sec only-m"><h3><span class="sic">'+ico('share')+'</span>გაუზიარე მეგობარს</h3><div class="vshare">'+shareBtns(v,bid)+'</div><div class="small muted">პოსტერის შესანახად ტელეფონზე ხანგრძლივად დააჭირე სურათს.</div></div></div>'
  +'<aside class="vside">'+poster+'<div class="vcta"><a class="btn warm lg" href="'+applyHref+'">შეავსე განაცხადი</a></div><div class="vshare only-d">'+shareBtns(v,bid)+'</div></aside></div>';
 h+=pubFoot();
 h+='<div class="cta-bar"><div class="cinfo"><b>'+esc(v.title)+'</b><span>'+esc(cl_.join(', '))+(v.d.salary?' · '+esc(v.d.salary):'')+'</span></div><a class="btn warm" href="'+applyHref+'">შეავსე განაცხადი</a></div>';
 return shell(h,'wrap lg has-cta')}


function listenText(v){var p=[v.title+'.'];(v.extra||[]).forEach(function(x){if(x.title||x.text)p.push((x.title?x.title+'. ':'')+lines(x.text).join('. '))});if(v.d.salary)p.push('ანაზღაურება. '+salaryText(v.d));return p.join(' ')}

/* apply */
function newAP(id){var v=vac(id);return {vid:id,step:1,reached:{1:1},d:{first:'',last:'',phone:'',email:'',year:'',city:'',street:'',branch:(v&&v.branches.length===1)?v.branches[0]:'',start:'',noExp:false,exp:[{place:'',role:'',period:''}],edu:'',spec:'',langs:'',skills:'',about:'',social:'',photo:'',cv:'',consentData:false,consentSms:false},err:{}}}
function pApply(id,bid,pv){
 var v=vac(id);
 if(!v||(!pv&&(v.status!=='published'||v.hidden)))return shell(pubTop()+'<div class="card"><h2>განაცხადების მიღება დასრულდა</h2><p style="margin-top:12px"><a class="btn" href="#home">ყველა ვაკანსია</a></p></div>');
 if(!AP||AP.vid!==id||!!AP.pv!==!!pv){AP=newAP(id);AP.pv=!!pv;if(!pv){var s=stat(id);s.starts++;s.steps[0]++;save()}}
 if(bid&&v.branches.indexOf(bid)>=0)AP.d.branch=bid;
 var d=AP.d,e=AP.err,n=APS[AP.step-1],h=pubTop()+(pv?'<div class="notice warn">გადახედვა: განაცხადი სატესტოა და არსად შეინახება. <a href="#preview-'+id+'">უკან გადახედვაზე</a></div>':'')+back('#'+(pv?'preview':'vacancy')+'-'+id+(bid?'-at-'+bid:''),esc(v.title));
 h+='<div class="apply-top"><h1>განაცხადი: '+esc(v.title)+'</h1><div class="ap-meta"><span>ნაბიჯი <b>'+AP.step+'</b> / 5</span><span>'+Math.round(AP.step/5*100)+'%</span></div><div class="prog" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="'+AP.step+'"><i style="width:'+(AP.step/5*100)+'%"></i></div></div>';
 h+='<div class="card stack">';
 if(n===1){
  h+='<h2>ვინ ხარ?</h2><p class="small muted">სავალდებულოა მხოლოდ სახელი და ტელეფონი. დანარჩენი ველები სურვილისამებრაა.</p><div class="grid2">'+F('first','სახელი *',d.first,e,'text')+F('last','გვარი (სურვილისამებრ)',d.last,e,'text')+F('phone','ტელეფონი *',d.phone,e,'tel','მაგ. 555 123 456')+F('year','დაბადების წელი (სურვილისამებრ)',d.year,e,'number','მაგ. 1998')+'</div>'}
 if(n===2){
  var bl=brs(v.branches);
  h+='<h2>სად ცხოვრობ და სად გსურს მუშაობა?</h2><div class="grid2">'+F('city','საცხოვრებელი ქალაქი (სურვილისამებრ)',d.city,e,'text')+F('street','ქუჩა (სურვილისამებრ)',d.street,e,'text')+'</div>';
  h+='<label class="f">ფილიალი (სურვილისამებრ)<select id="ap-branch" data-o="ap" data-k="d.branch" class="'+(e.branch?'invalid':'')+'">'+(bl.length>1?'<option value="">აირჩიე ფილიალი</option>':'')+bl.map(function(b){return '<option value="'+b.id+'"'+(d.branch===b.id?' selected':'')+'>'+esc(b.name)+' · '+esc(b.addr)+'</option>'}).join('')+'</select>'+(e.branch?'<span class="err">'+e.branch+'</span>':'')+'</label>';
  h+=F('start','როდის შეგიძლია დაწყება?',d.start,e,'text','მაგ. დაუყოვნებლივ, 1 კვირაში')}
 if(n===3){
  h+='<h2>სამუშაო გამოცდილება</h2><p class="small muted">ეს ნაბიჯი სურვილისამებრაა, შეგიძლია გამოტოვო.</p><label class="check"><input type="checkbox" id="ap-noexp" data-o="ap" data-k="d.noExp" data-r="1"'+(d.noExp?' checked':'')+'> გამოცდილება არ მაქვს</label>';
  if(!d.noExp){d.exp.forEach(function(x,i){h+='<div class="stack" style="border-top:1px solid var(--line);padding-top:12px"><div class="row" style="justify-content:space-between"><h3>ადგილი '+(i+1)+'</h3>'+(d.exp.length>1?'<button class="btn bad sm" data-act="delexp" data-i="'+i+'">წაშლა</button>':'')+'</div><div class="grid2">'+F('exp'+i+'p','სად მუშაობდი',x.place,e,'text','',{o:'ap',k:'d.exp.'+i+'.place'})+F('exp'+i+'r','პოზიცია',x.role,e,'text','',{o:'ap',k:'d.exp.'+i+'.role'})+'</div>'+F('exp'+i+'t','პერიოდი',x.period,e,'text','მაგ. 2021-2024',{o:'ap',k:'d.exp.'+i+'.period'})+'</div>'});
   h+='<button class="btn sec" data-act="addexp">+ კიდევ ერთი სამუშაო ადგილი</button>'}
  if(e.exp)h+='<span class="err">'+e.exp+'</span>'}
 if(n===4){
  h+='<h2>ენები და უნარები</h2>'+F('langs','ენები',d.langs,e,'text','მაგ. ქართული, ინგლისური')+F('skills','უნარები',d.skills,e,'text','მაგ. სალაროს პროგრამა, კომუნიკაცია')}
 if(n===5){
  h+='<h2>რამდენიმე სიტყვა შენს შესახებ</h2><label class="f">მოკლედ საკუთარ თავზე<textarea id="ap-about" data-o="ap" data-k="d.about">'+esc(d.about)+'</textarea></label>'
  +'<div class="stack" style="gap:6px"><b>ფოტო</b><span class="small muted">რეკომენდებულია, მაგრამ სავალდებულო არაა</span><div class="row"><label class="btn sec" for="ap-photo-cam">გადაღება</label><label class="btn sec" for="ap-photo">ფოტოს ატვირთვა</label></div></div><input type="file" id="ap-photo-cam" accept="image/*" capture="user" data-file="photo" style="position:absolute;opacity:0;width:1px;height:1px"><input type="file" id="ap-photo" accept="image/*" data-file="photo" style="position:absolute;opacity:0;width:1px;height:1px">'+(d.photo?'<div class="avatar" style="width:72px;height:72px"><img alt="ატვირთული ფოტო" src="'+d.photo+'"></div><div><button class="btn bad sm" data-act="rmphoto">ფოტოს წაშლა</button></div>':'')
  
  +'<label class="f">საჯარო პროფესიული გვერდი ან პორტფოლიო <span class="hint">თუ გსურს, გაგვიზიარე ბმული, რომ უკეთ გავეცნოთ შენს საქმიანობას. პირადი პროფილის გახსნას არ გთხოვთ.</span><input type="url" id="ap-social" data-o="ap" data-k="d.social" value="'+esc(d.social)+'" placeholder="https://"></label>'}
 if(n===6){
  var b=BR.find(function(x){return x.id===d.branch});
  h+='<h2>გადაამოწმე და გაგზავნე</h2><div class="kvs small">'
  +R('სახელი, გვარი',d.first+' '+d.last)+R('ტელეფონი',d.phone)+R('დაბადების წელი',d.year)+R('ენები',d.langs)+R('უნარები',d.skills)
  +R('გამოცდილება',d.noExp?'გამოცდილება არ მაქვს':d.exp.filter(function(x){return x.place||x.role}).map(function(x){return x.place+' · '+x.role+' · '+x.period}).join('; '))
  +R('ჩემს შესახებ',d.about)+R('ბმული',d.social)+R('ფოტო',d.photo?'დართულია':'')
  +'</div><label class="check"><input type="checkbox" id="ap-cdata" data-o="ap" data-k="d.consentData" data-r="1"'+(d.consentData?' checked':'')+'><span>ვეთანხმები, რომ Giftoy-მ დაამუშაოს ჩემს მიერ მოწოდებული პერსონალური მონაცემები (სახელი, ტელეფონი და სხვა მითითებული ინფორმაცია) მხოლოდ დასაქმების განხილვის მიზნით. *</span></label>'+(e.consentData?'<span class="err">'+e.consentData+'</span>':'')+'<label class="check"><input type="checkbox" id="ap-csms" data-o="ap" data-k="d.consentSms" data-r="1"'+(d.consentSms?' checked':'')+'><span>ვეთანხმები, რომ გასაუბრებასა და გადაწყვეტილებასთან დაკავშირებული SMS შეტყობინებები (ბმულით) მივიღო მითითებულ ტელეფონზე. თანხმობის გარეშე ბმული არ გამოგეგზავნება.</span></label><div class="notice">სატესტო ვერსიაში განაცხადი ინახება მხოლოდ ამ ბრაუზერში.</div>'}
 h+='<div class="apply-actions">'+(n>1?'<button class="btn sec" data-act="back">უკან</button>':'')+(n<6?'<button class="btn" data-act="next">შემდეგი</button>':'<button class="btn warm" data-act="submit"'+(d.consentData?'':' disabled aria-disabled="true"')+'>გაგზავნა</button>')+'</div></div>';
 return shell(h+pubFoot())}
function F(id,label,val,err,type,ph,bind){
 bind=bind||{o:'ap',k:'d.'+id};
 var key=bind.k.indexOf('d.exp')===0?id:id;
 return '<label class="f">'+label+'<input id="ap-'+id+'" type="'+type+'" data-o="'+bind.o+'" data-k="'+bind.k+'" value="'+esc(val)+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+(type==='tel'?' inputmode="tel"':'')+(type==='number'?' inputmode="numeric"':'')+' class="'+(err[id]?'invalid':'')+'">'+(err[id]?'<span class="err">'+err[id]+'</span>':'')+'</label>'}
function R(l,v){return '<div class="kv"><span>'+l+'</span><b>'+(esc(v)||'<span class="muted" style="font-weight:500">არ არის მითითებული</span>')+'</b></div>'}
function validate(n){
 var d=AP.d,e={},v=vac(AP.vid);
 if(n===1){
  if(!d.first.trim())e.first='შეიყვანე სახელი';
  
  if(d.phone.replace(/\D/g,'').length<9)e.phone='შეიყვანე სრული ტელეფონის ნომერი (მინიმუმ 9 ციფრი)';
  else if(!AP.pv&&S.cands.some(function(x){return x.vid===AP.vid&&pkey(x.phone)===pkey(d.phone)&&(x.status==='new'||x.status==='interview')}))e.phone='ამ ნომრით ამ ვაკანსიაზე განაცხადი უკვე გაგზავნილია და განიხილება';
  var y=+d.year;if(d.year&&(!y||y<1940||y>2012))e.year='შეიყვანე დაბადების წელი, მაგ. 1998';
  }
 if(n===2){
  
  }
 if(n===6&&!d.consentData)e.consentData='პერსონალური მონაცემების დამუშავებაზე თანხმობა სავალდებულოა';
 if(false){
  var ok=d.exp.some(function(x){return x.place.trim()&&x.role.trim()});
  if(!ok)e.exp='შეავსე ერთი სამუშაო ადგილი ან მონიშნე „გამოცდილება არ მაქვს“'}
 return e}
function pDone(pv){if(pv)return shell(pubTop()+'<div class="notice warn" style="margin-top:8px">გადახედვა: ასე დაინახავს კანდიდატი განაცხადის გაგზავნის შემდეგ. განაცხადი არსად შეინახა.</div><div class="card stack doc-card"><span class="okmark">'+ico('check')+'</span><h1>განაცხადი მიღებულია</h1><p>გმადლობთ. მალე დაგიკავშირდებით მითითებულ ტელეფონზე.</p><div class="row"><a class="btn" href="#preview-'+pv+'">გადახედვაზე დაბრუნება</a><a class="btn sec" href="#admin-vacancy-'+pv+'">რედაქტირება</a></div></div>');return shell(pubTop()+'<div class="card stack doc-card"><span class="okmark">'+ico('check')+'</span><h1>განაცხადი მიღებულია</h1><p>გმადლობთ. მალე დაგიკავშირდებით მითითებულ ტელეფონზე. ეს სატესტო ვერსიაა, ამიტომ განაცხადი მხოლოდ ამ ბრაუზერში შეინახა.</p><div class="row"><a class="btn" href="#home">ვაკანსიებზე დაბრუნება</a><a class="btn sec" href="#admin">ადმინში ნახვა</a></div></div>')}
function tomorrow(){var d=new Date(Date.now()+864e5);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function ivSms(c){var i=c.interview;return {cand:smsCompose('invite',c,i.token?link('interview-'+i.token):''),staff:smsCompose('staff',c,'')}}
function pInterview(tok){
 var rc=S.cands.find(function(x){return x.rv&&x.rv.tok===tok});
 if(rc){var rb=BR.find(function(x){return x.id===cbranch(rc)}),rs=rc.rv.state,rh=pubTop()+'<div class="card stack doc-card"><h1>გამარჯობა, '+esc(rc.first)+'</h1>';
  if(rs==='ready')rh+='<div class="notice ok">მადლობა! დავაფიქსირეთ, რომ გსურთ სამსახურის დაწყება. მალე დაგიკავშირდებით.</div>';
  else if(rs==='declined')rh+='<div class="notice warn">მადლობა პასუხისთვის. დავაფიქსირეთ, რომ ამჯერად აღარ გსურთ სამსახურის დაწყება. გისურვებთ წარმატებას!</div>';
  else rh+='<p>Giftoy-ს '+esc(rb?rb.name:'')+' ობიექტზე იხსნება ვაკანსია და თქვენი კანდიდატურა რეზერვში გვყავს. გსურთ თუ არა სამსახურის დაწყება?</p><div class="ivbtns"><button class="btn go" data-act="rsvans" data-v="yes" data-t="'+tok+'">დიახ, მსურს დაწყება</button><button class="btn no" data-act="rsvans" data-v="no" data-t="'+tok+'">არ მსურს</button></div>';
  return shell(rh+callBox()+'</div>')}
 var cd=S.cands.find(function(x){return x.dec&&x.dtoken===tok});
 if(cd){var q=decSms(cd);return shell(pubTop()+'<div class="card stack doc-card"><h1>'+esc(q.title)+'</h1><div class="notice '+q.kind+'">'+esc(q.lead)+'</div><p>'+esc(q.more)+'</p>'+callBox()+'</div>')}
 var c=S.cands.find(function(x){return x.interview&&x.interview.token===tok});
 if(!c)return shell(pubTop()+'<div class="card"><h2>ბმული არასწორია ან ვადაგასულია</h2></div>');
 var i=c.interview,v=vac(c.vid);
 var h=pubTop()+'<div class="card stack doc-card"><h1>გასაუბრების მოწვევა</h1><p>გამარჯობა, '+esc(c.first)+'. გიწვევთ გასაუბრებაზე პოზიციაზე „'+esc(v?v.title:'')+'“.</p><div class="stack"><div><b>თარიღი:</b> '+fdate(i.date)+'</div><div><b>დრო:</b> '+esc(i.time)+'</div><div><b>ადგილი:</b> '+esc(i.place)+'</div>'+(i.who?'<div><b>გასაუბრებას ჩაგიტარებთ:</b> '+esc(i.who)+'</div>':'')+'</div>';
 if(i.reply==='confirmed')h+='<div class="notice ok">დადასტურებულია. გნახავთ!</div>';
 else if(i.reply==='declined')h+='<div class="notice warn">გაცნობეთ, რომ გასაუბრებაზე ვერ მოხვალთ. მალე დაგიკავშირდებით ახალი დროის შესათანხმებლად.</div>';
 if(!c.ev.sent&&!c.dec)h+='<div class="ivbtns"><button class="btn go" data-act="ivreply" data-v="confirmed" data-t="'+tok+'">ვადასტურებ</button><button class="btn no" data-act="ivreply" data-v="declined" data-t="'+tok+'">უარი, ვერ მოვალ</button></div>';
 return shell(h+callBox()+'</div>')}

/* ---------- admin ---------- */
var TABS=[['admin-vacancies','ვაკანსიები','briefcase'],['admin-templates','პოზიციის შაბლონები','layers'],['admin-reserve','რეზერვი','bookmark']];
function aShell(inner,cur){
 var NV=TABS.map(function(t){var l=t[1].replace(/^პოზიციის /,'<span class="nlx">პოზიციის </span>'),k=CNT[t[0]]?CNT[t[0]]().length:0;return '<a href="#'+t[0]+'"'+(t[0]===cur?' aria-current="page"':'')+'><span class="ni">'+ico(t[2])+'</span><span class="nl">'+l+'</span>'+(k?'<span class="pill">'+k+'</span>':'')+'</a>'}).join('');
 var roles=[['admin','ადმინისტრატორი'],['director','დირექტორი'],['manager','მენეჯერი']];
 return '<div class="adm"><div class="demo">სატესტო ვერსია · ადმინში შესვლა დაცული არ არის · მონაცემები გამოგონილია</div>'
 +'<aside class="adm-side"><a class="adm-brand" href="#admin"><span class="logo">'+ico('gift')+'</span><span class="bn">Giftoy<small>ადმინ პანელი</small></span></a>'
 +'<nav class="adm-nav" aria-label="ადმინის მენიუ">'+NV+'</nav>'
 +'<div class="adm-tools"><label class="rolesel"><span>როლი (დემო)</span><select id="role" data-chg="role" aria-label="როლი (დემო)">'+opts(roles,S.role)+'</select></label><a class="pubtool" href="#home" aria-label="საჯარო გვერდი">'+ico('globe')+'<span>საჯარო გვერდი</span></a></div></aside>'
 +'<nav class="adm-nav adm-top" aria-label="ადმინის მენიუ (ზედა)">'+NV+'</nav>'
 +'<main class="adm-main">'+inner+'</main></div>'}

function canSee(c){return S.role!=='manager'||(c.share==='managers')}
var DONE_ST=['rejected','hired','reserve'];
function stg1(){return S.cands.filter(function(c){return canSee(c)&&!c.interview&&!c.ev.sent&&!c.dec&&DONE_ST.indexOf(c.status)<0})}
function stg2(){return S.cands.filter(function(c){return canSee(c)&&c.interview&&!c.ev.sent&&!c.dec})}
function stg3(){return S.cands.filter(function(c){return canSee(c)&&(c.ev.sent||c.dec)})}
var CNT={'admin':stg1,'admin-schedule':stg2,'admin-decide':stg3,'admin-reserve':function(){return S.cands.filter(function(c){return c.status==='reserve'&&canSee(c)})}};

/* ---- რეზერვი ---- */
var RF='';
var RVS={none:['გასარკვევია','n'],asked:['პასუხს ელოდება','warn'],ready:['სურს დაწყება','ok'],declined:['აღარ სურს','bad']};
function cbranch(c){if(c.branch)return c.branch;var v=vac(c.vid);return v&&v.branches[0]||''}
function rsvList(){return S.cands.filter(function(c){return c.status==='reserve'&&canSee(c)})}
function rsvSms(c,l){var b=BR.find(function(x){return x.id===cbranch(c)});return 'გამარჯობა, '+c.first+'. Giftoy-ს '+(b?b.name:'')+' ობიექტზე იხსნება ვაკანსია. გსურთ თუ არა სამსახურის დაწყება? უპასუხეთ ბმულზე: '+l}
function rsvCard(c,mg){
 var v=vac(c.vid),b=BR.find(function(x){return x.id===cbranch(c)}),st=(c.rv&&c.rv.state)||'none',p=RVS[st],dir=S.role==='director',adm=S.role==='admin'||dir;
 var act='';
 if(adm){
  if(st==='none')act+='<button class="btn sm" data-act="rsvask" data-id="'+c.id+'">ბმულის გაგზავნა</button>';
  if(st==='asked')act+='<button class="btn sec sm" data-act="rsvask" data-id="'+c.id+'">თავიდან გაგზავნა</button>'+(c.rv.tok?'<button class="btn sec sm" data-act="rsvlink" data-id="'+c.id+'">კანდიდატის გვერდი (სატესტო)</button>':'');
  if(st==='asked'&&!c.rv.tok)act+='<button class="btn sec sm" data-act="rsvyes" data-id="'+c.id+'">სურს დაწყება</button><button class="btn sec sm" data-act="rsvno" data-id="'+c.id+'">აღარ სურს</button>';
  if(st==='ready'||st==='declined')act+='<button class="btn sec sm" data-act="rsvreset" data-id="'+c.id+'">თავიდან გადამოწმება</button>';
  if(dir&&st==='ready')act+='<button class="btn sm" data-act="rsvhire" data-id="'+c.id+'">დასაქმება</button>';
  if(st==='declined')act+='<button class="btn bad sm" data-act="rsvdrop" data-id="'+c.id+'">დადასტურება: რეზერვიდან ამოღება</button>';
 }
 return '<div class="card stack cs cs-reserve" role="link" tabindex="0" data-act="opencand" data-id="'+c.id+'"><div class="row" style="flex-wrap:nowrap"><div class="avatar">'+esc(c.first.charAt(0))+'</div><div style="min-width:0;flex:1"><b>'+esc((c.first+' '+c.last).trim())+'</b><div class="small muted">'+esc(c.phone)+'</div></div></div>'
 +'<div class="row" style="gap:8px;align-items:center"><span class="small muted">სურს თუ არა სამსახურის დაწყება?</span><span class="pill '+p[1]+'">'+p[0]+'</span></div>'
 +'<div class="meta"><span>'+esc(v?v.title:'')+'</span><span>რეზერვში: '+fdate(c.dec?c.dec.at:c.at)+'</span>'+(c.rv&&c.rv.at?'<span>გადამოწმება: '+fdate(c.rv.at)+'</span>':'')+'</div>'
 +(c.dec&&c.dec.note?'<div class="small muted">„'+esc(c.dec.note)+'“</div>':'')
 +(c.rv&&c.rv.byLink?'<div class="notice '+(st==='ready'?'ok':'warn')+'" style="padding:8px 10px;font-size:13px">პასუხი მოვიდა ბმულით: <b>'+(st==='ready'?'სურს დაწყება':'აღარ სურს')+'</b> · '+esc(c.rv.ans||'')+'<br><span class="muted">'+(st==='ready'?'შეამოწმე და დაუკავშირდი. დირექტორი დაასაქმებს.':'გადაამოწმე და დაადასტურე ამოღება.')+'</span></div>':'')
 +(st==='asked'&&c.rv.sms?'<div class="small muted" style="overflow-wrap:anywhere">გაგზავნილი SMS: '+esc(c.rv.sms)+'</div>':'')
 +(act?'<div class="row">'+act+'</div>':'')+'</div>'}
function pReserve(){
 var l=rsvList(),dir=S.role==='director',bset=[];
 l.forEach(function(c){var id=cbranch(c);if(bset.indexOf(id)<0)bset.push(id)});
 if(RF&&bset.indexOf(RF)<0)RF='';
 var h=stgHead('რეზერვი კადრებისთვის','კანდიდატები, რომლებიც მომავალი ვაკანსისთვის გვერდზე გვყავს გადადგმული. ახალი ვაკანსიის გამოცხადებამდე გადაამოწმე, სურთ თუ არა სამსახურის დაწყება.');
 if(!l.length)return aShell(h+emptyStg('რეზერვში კადრი ამ ეტაპზე არ არის.'),'admin-reserve');
 h+='<nav class="tabs fbar multi" aria-label="ობიექტი"><button type="button" data-act="rsvf" data-b=""'+(!RF?' aria-current="page"':'')+'>ყველა ობიექტი <span class="pill n">'+l.length+'</span></button>'+bset.map(function(id){var b=BR.find(function(x){return x.id===id}),k=l.filter(function(c){return cbranch(c)===id}).length;return '<button type="button" data-act="rsvf" data-b="'+id+'"'+(RF===id?' aria-current="page"':'')+'>'+esc(b?b.name:'ობიექტი')+' <span class="pill n">'+k+'</span></button>'}).join('')+'</nav>';
 bset.filter(function(id){return !RF||RF===id}).forEach(function(id){var b=BR.find(function(x){return x.id===id}),g=l.filter(function(c){return cbranch(c)===id});
  var ready=g.filter(function(c){return c.rv&&c.rv.state==='ready'}).length;
  h+='<h2 class="vh2" style="margin:18px 0 10px">'+esc(b?b.name:'ობიექტი')+' <span class="muted" style="font-weight:600">('+g.length+(ready?', მზადაა: '+ready:'')+')</span></h2><div class="grid">'+g.map(function(c){return rsvCard(c)}).join('')+'</div>'});
 return aShell(h,'admin-reserve')}
function rsvFor(branches){return S.cands.filter(function(c){return c.status==='reserve'&&branches.indexOf(cbranch(c))>=0})}
function rsvNotice(branches){var l=rsvFor(branches||[]);if(!l.length)return '';return '<div class="card stack"><h2>რეზერვში უკვე გყავს კადრი</h2><div class="small muted">ახალი ვაკანსიის გამოცხადებამდე გადაამოწმე, სურთ თუ არა სამსახურის დაწყება.</div>'+l.map(function(c){var st=(c.rv&&c.rv.state)||'none',p=RVS[st];return '<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span><b>'+esc((c.first+' '+c.last).trim())+'</b> <span class="small muted">'+esc(c.phone)+'</span></span><span class="pill '+p[1]+'">'+p[0]+'</span></div>'}).join('')+'<div><button class="btn sec sm" data-act="rsvopen" data-b="'+esc(branches[0])+'">რეზერვის გახსნა</button></div></div>'}
function stgHead(t,d){return '<div class="stg-head"><h1>'+t+'</h1><p class="muted">'+d+'</p></div>'}
function emptyStg(t){return '<div class="card empty">'+ico('inbox')+'<p>'+t+'</p></div>'}
function pkey(p){var d=String(p||'').replace(/\D/g,'');if(d.length>9&&d.indexOf('995')===0)d=d.slice(3);return d.slice(-9)}
function prevApps(c){var k=pkey(c.phone);if(!k)return [];return S.cands.filter(function(x){return x.id!==c.id&&pkey(x.phone)===k}).sort(function(a,b){return String(b.at).localeCompare(String(a.at))})}
function prevBadge(c){var n=prevApps(c).length;return n?'<span class="prevb">'+ico('history')+'წინა განაცხადი: '+n+'</span>':''}
function prevCard(c){var l=prevApps(c);if(!l.length)return '';
 return '<div class="card stack prev"><h2>'+ico('history')+' წინა განაცხადები ამავე ნომრით <span class="muted">('+l.length+')</span></h2><div class="small muted">ტელეფონის ნომერი კანდიდატის უნიკალური იდენტიფიკატორია: '+esc(c.phone)+'</div>'+l.map(function(x){var v=vac(x.vid),b=BR.find(function(z){return z.id===x.branch});
  var why='';if(x.status==='rejected'||x.status==='hired'||x.status==='reserve'){var dd=x.dec&&x.dec.at?fdate(x.dec.at):'';why='<div class="small"><b>'+(x.status==='hired'?'დასაქმდა':x.status==='rejected'?'უარი':'რეზერვში')+(dd?' · '+dd:'')+'</b>'+(x.dec&&x.dec.note?': '+esc(x.dec.note):x.status==='rejected'?': მიზეზი არ არის მითითებული':'')+'</div>'}
  var iv=x.interview?'<div class="small muted">გასაუბრება: '+fdate(x.interview.date)+' '+esc(x.interview.time)+(x.interview.who?' · '+esc(x.interview.who):'')+'</div>':'';
  return '<a class="prevrow" href="#admin-candidate-'+x.id+'"><div class="row" style="flex-wrap:nowrap;justify-content:space-between"><b>'+esc(v?v.title:'ვაკანსია')+'</b>'+pill(ST,x.status)+'</div><div class="small muted">'+esc(b?b.name:'')+' · განაცხადი: '+fdate(x.at)+'</div>'+iv+why+'</a>'}).join('')+'</div>'}
function sRow(c,mid){
 var v=vac(c.vid),b=BR.find(function(x){return x.id===c.branch});
 var iv=c.interview,rp=iv&&c.status==='interview'?(iv.reply==='confirmed'?'<span class="pill ok">დაადასტურა გასაუბრება</span>':iv.reply==='declined'?'<span class="pill bad">უარყო გასაუბრება</span>':'<span class="pill n">პასუხს ელოდება</span>'):'';
 return '<div class="card stack cs cs-'+c.status+'" role="link" tabindex="0" data-act="opencand" data-id="'+c.id+'"><div class="row" style="flex-wrap:nowrap"><div class="avatar">'+(c.photo?'<img alt="" src="'+c.photo+'">':esc(c.first.charAt(0)))+'</div><div style="min-width:0;flex:1"><a href="#admin-candidate-'+c.id+'" style="color:var(--ink);font-weight:700;text-decoration:none">'+esc((c.first+' '+c.last).trim())+'</a><div class="small muted">'+esc(c.phone)+'</div></div>'+pill(ST,c.status)+'</div>'+(rp?'<div class="row">'+rp+'</div>':'')+'<div class="meta"><span>'+esc(v?v.title:'')+'</span><span>'+esc(b?b.name:'ფილიალი არ არის მითითებული')+'</span><span>'+fdate(c.at)+'</span>'+prevBadge(c)+'</div>'+mid+'</div>'}
function pNew(){
 var l=stg1().sort(function(a,b){return a.at<b.at?1:-1});
 var lbl=S.role==='admin'?'გასაუბრების დანიშვნა':'ბარათის გახსნა';
 return aShell(stgHead('შემოსული განაცხადები','ახალი კანდიდატები, რომლებსაც გასაუბრება ჯერ არ დაუნიშნავთ. გახსენი ბარათი და დანიშნე გასაუბრება.')+(l.length?'<div class="grid">'+l.map(function(c){return sRow(c,'<div class="row"><a class="btn sm" href="#admin-candidate-'+c.id+'">'+lbl+'</a></div>')}).join('')+'</div>':emptyStg('ახალი განაცხადი ამ ეტაპზე არ არის.')),'admin')}
function pSched(){
 var l=stg2().sort(function(a,b){return (a.interview.date+a.interview.time)>(b.interview.date+b.interview.time)?1:-1});
 var adm=S.role==='admin',ro=S.role==='manager';
 return aShell(stgHead('გასაუბრების დანიშვნა','დანიშნული გასაუბრებები თარიღის მიხედვით. გასაუბრების შემდეგ შეავსე შეფასება და გადაუგზავნე ხელმძღვანელს.')+(l.length?'<div class="grid">'+l.map(function(c){
  var i=c.interview,mid='';
  if(!ro)mid='<div class="stack small"><div><b>'+fdate(i.date)+' · '+esc(i.time)+'</b> · '+esc(i.place)+'</div><div class="row">'+(i.notif==='queued'?'<span class="pill ok">შეტყობინება გაგზავნილია (სატესტო)</span>':i.notif==='blocked'?'<span class="pill bad">SMS არ გაიგზავნა: თანხმობა არ აქვს</span>':'<span class="pill n">შეტყობინება არ გაგზავნილა</span>')+(i.reply==='confirmed'?'<span class="pill ok">დაადასტურა</span>':i.reply==='declined'?'<span class="pill bad">დრო არ აწყობს</span>':'<span class="pill n">პასუხი ჯერ არ არის</span>')+'</div></div>';
  mid+='<div class="row"><a class="btn sm" href="#admin-candidate-'+c.id+'">'+(ro?'ბარათის გახსნა':'გასაუბრების დასრულება და შეფასება')+'</a>'+(adm&&i.notif!=='queued'?'<button class="btn sec sm" data-act="sendiv" data-id="'+c.id+'">შეტყობინების გაგზავნა</button>':'')+'</div>';
  return sRow(c,mid)}).join('')+'</div>':emptyStg('დანიშნული გასაუბრება ამ ეტაპზე არ არის.')),'admin-schedule')}
function pDecide(){
 var all=stg3(),pend=all.filter(function(c){return !c.dec}),done=all.filter(function(c){return c.dec}).sort(function(a,b){return a.dec.at<b.dec.at?1:-1});
 var dir=S.role==='director';
 var h=stgHead('დასრულება და გადაწყვეტილება','გასაუბრება დასრულებული კანდიდატები. ხელმძღვანელი იღებს გადაწყვეტილებას: დანიშვნა, რეზერვი ან უარი.');
 h+='<h2 style="margin-bottom:10px">ელოდება გადაწყვეტილებას ('+pend.length+')</h2>'+(pend.length?'<div class="grid">'+pend.map(function(c){
  var rec=c.ev.rec?REC.find(function(r){return r[0]===c.ev.rec})[1]:'რეკომენდაციის გარეშე',ch=c.ev.character||'';
  var mid='<div class="small"><b>რეკომენდაცია:</b> '+esc(rec)+(ch?'<div class="muted" style="margin-top:4px">'+esc(ch.length>140?ch.slice(0,140)+'…':ch)+'</div>':'')+'</div><div class="row">'+(dir?'<button class="btn sm" data-act="quickdec" data-id="'+c.id+'" data-v="hire">დანიშვნა</button><button class="btn sec sm" data-act="quickdec" data-id="'+c.id+'" data-v="reserve">რეზერვი</button><button class="btn bad sm" data-act="quickdec" data-id="'+c.id+'" data-v="reject">უარი</button>':'<span class="pill warn">ელოდება ხელმძღვანელის გადაწყვეტილებას</span>')+'<a class="btn sec sm" href="#admin-candidate-'+c.id+'">სრული ბარათი</a></div>';
  return sRow(c,mid)}).join('')+'</div>':emptyStg('გადაწყვეტილებას არავინ ელოდება.'));
 h+='<h2 style="margin:22px 0 10px">მიღებული გადაწყვეტილებები ('+done.length+')</h2>'+(done.length?'<div class="grid">'+done.map(function(c){
  var d=DEC.find(function(x){return x[0]===c.dec.v});
  return sRow(c,'<div class="row"><span class="pill '+(c.dec.v==='hire'?'ok':c.dec.v==='reject'?'bad':'')+'">'+(c.dec.v==='hire'?'დანიშნულია':d[1])+'</span><span class="small muted">'+fdate(c.dec.at)+'</span></div>'+(c.dec.note?'<div class="small">„'+esc(c.dec.note)+'“</div>':''))}).join('')+'</div>':emptyStg('გადაწყვეტილება ჯერ არ არის მიღებული.'));
 return aShell(h,'admin-decide')}
function pCands(){
 var list=S.cands.filter(function(c){
  if(!canSee(c))return false;
  var v=vac(c.vid),b=BR.find(function(x){return x.id===c.branch});
  if(FL.q&&(c.first+' '+c.last+' '+c.phone).toLowerCase().indexOf(FL.q.toLowerCase())<0)return false;
  if(FL.city&&(!b||b.city!==FL.city))return false;
  if(FL.branch&&c.branch!==FL.branch)return false;
  if(FL.vid&&String(c.vid)!==FL.vid)return false;
  if(FL.st&&c.status!==FL.st)return false;
  if(FL.from&&c.at<FL.from)return false;
  return true}).sort(function(a,b){return a.at<b.at?1:-1});
 var cities=[];BR.forEach(function(b){if(cities.indexOf(b.city)<0)cities.push(b.city)});
 var h='<div class="stack"><div class="row" style="justify-content:space-between"><h1>კანდიდატები <span class="muted" style="font-weight:600">('+list.length+')</span></h1>'+(S.role==='director'?'<span class="pill warn">დირექტორის გადაწყვეტილებას ელოდება: '+S.cands.filter(function(c){return c.ev.sent&&!c.dec}).length+'</span>':'')+'</div>'
 +(S.role==='manager'?'<div class="notice">მენეჯერს ჩანს მხოლოდ ის ბარათები, რომლებიც დირექტორმა გაუზიარა.</div>':'')
 +'<div class="card grid2"><label class="f">ძებნა<input type="text" id="fl-q" data-o="fl" data-k="q" data-r="1" value="'+esc(FL.q)+'" placeholder="სახელი, გვარი ან ტელეფონი"></label>'
 +'<label class="f">ქალაქი<select id="fl-city" data-o="fl" data-k="city" data-r="1">'+opts(cities,FL.city,'ყველა')+'</select></label>'
 +'<label class="f">ფილიალი<select id="fl-branch" data-o="fl" data-k="branch" data-r="1">'+opts(BR.map(function(b){return [b.id,b.name]}),FL.branch,'ყველა')+'</select></label>'
 +'<label class="f">პოზიცია<select id="fl-vid" data-o="fl" data-k="vid" data-r="1">'+opts(S.vacancies.map(function(v){return [v.id,v.title]}),FL.vid,'ყველა')+'</select></label>'
 +'<label class="f">სტატუსი<select id="fl-st" data-o="fl" data-k="st" data-r="1">'+opts(ST.map(function(s){return [s[0],s[1]]}),FL.st,'ყველა')+'</select></label>'
 +'<label class="f">თარიღიდან<input type="date" id="fl-from" data-o="fl" data-k="from" data-r="1" value="'+esc(FL.from)+'"></label></div>'
 +'<div><button class="btn sec sm" data-act="clearfl">ფილტრების გასუფთავება</button></div>';
 if(!list.length)h+='<div class="card">ამ ფილტრით კანდიდატი ვერ მოიძებნა.</div>';
 else h+='<div class="grid">'+list.map(function(c){
  var v=vac(c.vid),b=BR.find(function(x){return x.id===c.branch});
  return '<a class="card vcard" href="#admin-candidate-'+c.id+'"><div class="row" style="flex-wrap:nowrap"><div class="avatar">'+(c.photo?'<img alt="" src="'+c.photo+'">':esc(c.first.charAt(0)))+'</div><div style="min-width:0"><span class="pos" style="font-size:16px">'+esc(c.first+' '+c.last)+'</span><div class="small muted">'+esc(c.phone)+'</div></div></div>'
  +'<div class="row">'+pill(ST,c.status)+(c.ev.sent&&!c.dec?'<span class="pill warn">დირექტორთან</span>':'')+(c.dec?'<span class="pill '+(c.dec.v==='hire'?'ok':c.dec.v==='reject'?'bad':'')+'">'+DEC.find(function(x){return x[0]===c.dec.v})[1]+'</span>':'')+'</div>'
  +'<div class="meta"><span>'+esc(v?v.title:'')+'</span><span>'+esc(b?b.name:'')+'</span><span>'+fdate(c.at)+'</span></div></a>'}).join('')+'</div>';
 return aShell(h+'</div>','admin-all')}
function pCandidate(id){
 var c=cand(id);if(!c||!canSee(c))return aShell('<div class="card">ბარათი ვერ მოიძებნა ან წვდომა არ გაქვს.</div>','admin');
 var v=vac(c.vid),b=BR.find(function(x){return x.id===c.branch}),adm=S.role==='admin',dir=S.role==='director',ro=S.role==='manager',fin=!!v&&v.status==='finished';if(fin){adm=false;dir=false;ro=true}
 var h=back('#admin-applications-'+c.vid,esc(v?v.title:'განაცხადები'))+'<div class="stack" style="margin-top:8px">';
 h+='<div class="card row" style="flex-wrap:nowrap;align-items:flex-start"><div class="avatar" style="width:72px;height:72px">'+(c.photo?'<img alt="ფოტო" src="'+c.photo+'">':esc(c.first.charAt(0)))+'</div><div style="min-width:0;flex:1" class="stack"><h1>'+esc(c.first+' '+c.last)+'</h1><div class="row"><span class="small"><b>სტატუსი:</b></span>'+pill(ST,c.status)+'<span class="small muted">'+esc(v?v.title:'')+' · '+esc(b?b.name:'')+' · განაცხადი: '+fdate(c.at)+'</span></div><div class="small"><b>იდენტიფიკატორი (ტელეფონი):</b> '+esc(c.phone)+'</div></div></div>';h+=prevCard(c);
 h+='<div class="grid2" style="align-items:start"><div class="stack">';
 h+='<div class="card kvs"><h2>განაცხადი</h2>'+R('ტელეფონი',c.phone)+R('დაბადების წელი',c.year)+R('საცხოვრებელი',[c.city,c.street].filter(Boolean).join(', '))+R('დაწყება',c.start)+R('განათლება',[c.edu,c.spec].filter(Boolean).join(', '))+R('ენები',c.langs)+R('უნარები',c.skills)+(c.social?'<div class="kv"><span>ბმული</span><a href="'+esc(c.social)+'" target="_blank" rel="noopener">'+esc(c.social)+'</a></div>':R('ბმული',''))+R('ჩემს შესახებ',c.about)+R('თანხმობა: პერს. მონაცემები',c.consentData===false?'არ აქვს':'აქვს')+R('თანხმობა: SMS',c.consentSms===false?'არ აქვს':'აქვს')+'</div>';
 h+='<div class="card stack"><h2>გამოცდილება</h2>'+(c.noExp?'<p class="muted">კანდიდატმა მიუთითა, რომ გამოცდილება არ აქვს.</p>':c.exp.map(function(x){return '<div><b>'+esc(x.role)+'</b> · '+esc(x.place)+'<div class="small muted">'+esc(x.period)+'</div></div>'}).join('')||'<p class="muted">არ არის მითითებული</p>')+'</div>';
 h+='</div><div class="stack">';
 /* interview */
 h+='<div class="card stack"><h2>გასაუბრება</h2>';
 if(ro)h+='<p class="muted small">გასაუბრების დეტალები მხოლოდ უფლებამოსილი ადმინისტრატორებისთვისაა.</p>';
 else{
  var i=c.interview;
  if(i&&!IVE[c.id]){
   h+='<div class="stack small"><div><b>'+fdate(i.date)+' · '+esc(i.time)+'</b> · '+esc(i.place)+'</div><div>გაგზავნის არხი: '+(i.channel==='sms'?'SMS ტელეფონზე':'ელფოსტა')+' · '+esc(i.contact)+'</div>'
   +(i.who?'<div>გასაუბრებას ატარებს: <b>'+esc(i.who)+'</b> · '+esc(i.whoPhone||'')+'</div>':'')+'<div>შეტყობინება (SMS კანდიდატსაც და თანამშრომელსაც): '+(i.notif==='queued'?'<span class="pill ok" style="white-space:normal">გაეგზავნა კანდიდატს და თანამშრომელს (სატესტო)</span>':i.notif==='blocked'?'<span class="pill bad" style="white-space:normal">კანდიდატს SMS არ გაეგზავნა: თანხმობა არ აქვს. თანამშრომელს გაეგზავნა</span>':'<span class="pill n">არ გაგზავნილა</span>')+'</div>'+(i.who?(function(){var q=ivSms(c);return '<div class="card stack" style="background:var(--bg)"><div class="small muted">კანდიდატს ('+esc(i.contact)+') გაეგზავნება:</div><div class="small">'+esc(q.cand)+'</div><div class="small muted">თანამშრომელს ('+esc(i.whoPhone||'')+') გაეგზავნება:</div><div class="small">'+esc(q.staff)+'</div></div>'})():'')
   +'<div class="notice '+(i.reply==='confirmed'?'ok':i.reply==='declined'?'bad':'')+'"><b>კანდიდატის პასუხი:</b> '+(i.reply==='confirmed'?'დაადასტურა გასაუბრება':i.reply==='declined'?'უარი თქვა გასაუბრებაზე / დრო არ აწყობს':'ჯერ არ უპასუხია')+(i.note?'<div>„'+esc(i.note)+'“</div>':'')+'</div>'
   +'</div>'
   +(c.dec?'':'<div class="row">'+(adm&&!c.ev.sent?'<button class="btn sec sm" data-act="editiv" data-id="'+c.id+'">გასაუბრების რედაქტირება</button>':'')+(adm?'<button class="btn sm" data-act="sendiv" data-id="'+c.id+'">შეტყობინების თავიდან გაგზავნა</button>':'')+'</div>')}
  else if(adm){
   var m=IV[c.id]||(IV[c.id]={date:tomorrow(),time:'12:00',place:b?b.name+(b.addr?' · '+b.addr:''):'',channel:'sms',contact:c.phone,who:'ირაკლი მაისურაძე',whoPhone:'599 111 001'});
   h+='<div class="grid2"><label class="f">თარიღი<input type="date" id="iv-date" data-o="iv" data-k="'+c.id+'.date" value="'+esc(m.date)+'"></label><label class="f">დრო<input type="time" id="iv-time" data-o="iv" data-k="'+c.id+'.time" value="'+esc(m.time)+'"></label></div><label class="f">ადგილი<input type="text" id="iv-place" data-o="iv" data-k="'+c.id+'.place" value="'+esc(m.place)+'"></label>'
   +'<div class="grid2"><label class="f">გაგზავნა<select id="iv-ch" data-o="iv" data-k="'+c.id+'.channel" data-r="1">'+opts([['sms','SMS ტელეფონზე'],['email','ელფოსტაზე']],m.channel)+'</select></label><label class="f">'+(m.channel==='sms'?'კანდიდატის ტელეფონი':'კანდიდატის ელფოსტა')+'<input type="text" id="iv-contact" data-o="iv" data-k="'+c.id+'.contact" value="'+esc(m.contact)+'"></label></div><div class="grid2"><label class="f">რომელ თანამშრომელთან იქნება გასაუბრება<input type="text" id="iv-who" data-o="iv" data-k="'+c.id+'.who" value="'+esc(m.who||'')+'" placeholder="სახელი და გვარი"></label><label class="f">თანამშრომლის ტელეფონი<input type="text" id="iv-whop" data-o="iv" data-k="'+c.id+'.whoPhone" value="'+esc(m.whoPhone||'')+'" placeholder="5XX XXX XXX"></label></div><div class="small muted">დრო და ადგილი SMS-ით ორივეს მიუვა: კანდიდატს და თანამშრომელს. თითოეული გაიგებს, ვისთან ან ვის ექნება გასაუბრება. ველები წინასწარ შევსებულია და შეგიძლია შეცვალო.</div>'+(m.date&&m.time&&m.who?(function(){var q=ivSms({first:c.first,last:c.last,phone:c.phone,vid:c.vid,interview:m});return '<div class="card stack" style="background:var(--bg)"><div class="small muted">კანდიდატს გაეგზავნება:</div><div class="small">'+esc(q.cand)+'</div><div class="small muted">თანამშრომელს გაეგზავნება:</div><div class="small">'+esc(q.staff)+'</div></div>'})():'')+'<div class="row"><button class="btn" data-act="scheduleiv" data-id="'+c.id+'">'+(i?'ცვლილებების შენახვა':'გასაუბრების დანიშვნა')+'</button>'+(i?'<button class="btn sec" data-act="canceliv" data-id="'+c.id+'">გაუქმება</button>':'')+'</div>'}
  else h+='<p class="muted small">გასაუბრება ჯერ არ არის დანიშნული.</p>';
  }
 h+='</div></div></div>';
 /* evaluation */
 h+='<div class="card stack"><h2>გასაუბრების შეფასება</h2>';
 if(ro&&!c.ev.sent)h+='<p class="muted">შეფასება ჯერ არ არის დასრულებული.</p>';
 else{
  var locked=c.ev.sent||dir||ro;
  var QL=qsFor(c.vid),hs=hasShort(QL),md=hs?evMode(c):'full',pend=null;
  if(hs)h+=locked?'<div class="small muted">'+(md==='short'?'მოკლე გასაუბრება':'სრული გასაუბრება')+'</div>':'<div class="tabs fbar" role="group" aria-label="გასაუბრების ტიპი" style="grid-template-columns:1fr 1fr"><button type="button" data-act="evmode" data-c="'+c.id+'" data-v="short"'+(md==='short'?' aria-current="page"':'')+'>მოკლე</button><button type="button" data-act="evmode" data-c="'+c.id+'" data-v="full"'+(md==='full'?' aria-current="page"':'')+'>სრული</button></div><div class="small muted">მოკლე: მხოლოდ მთავარი კითხვები, სწრაფი პასუხებით. სრული: ყველა კითხვა.</div>';
  QL.forEach(function(q,k){var a=c.ev.answers[q.id]||'',ch=evCh(c,q.id),op=OT[q.ot];
   if(q.g)pend=q;
   if(md==='short'&&!q.s)return;
   if(pend){h+='<h3 class="qgh" style="margin:18px 0 2px;color:var(--accent)">'+esc(pend.g)+'</h3>'+(pend.gh?'<div class="small muted">'+esc(pend.gh)+'</div>':'');pend=null}
   if(q.h)h+='<div class="qhint">'+esc(q.h)+'</div>';
   if(locked){if(op&&!ch&&!a)return;h+='<div class="qa"><h3>'+(k+1)+'. '+esc(q.t)+'</h3>'+(op&&ch?'<p><span class="pill n">'+esc(ch)+'</span></p>':'')+((a||!op)?'<p style="white-space:pre-line">'+(esc(a)||'<span class="muted">პასუხი არ არის ჩაწერილი</span>')+'</p>':'')+'</div>'}
   else if(op)h+='<div class="f"><span>'+(k+1)+'. '+esc(q.t)+'</span><div class="row" role="group" style="gap:8px;margin:6px 0">'+op.map(function(o){return '<button type="button" class="chip" data-act="evch" data-c="'+c.id+'" data-q="'+q.id+'" data-v="'+esc(o)+'" aria-pressed="'+(ch===o?'true':'false')+'">'+esc(o)+'</button>'}).join('')+'</div><input type="text" id="ev-'+q.id+'" data-o="evm" data-k="'+c.id+'.a.'+q.id+'" value="'+esc(evVal(c,'a.'+q.id))+'" placeholder="შენიშვნა (არასავალდებულო)"></div>';
   else h+='<label class="f">'+(k+1)+'. '+esc(q.t)+'<textarea id="ev-'+q.id+'" data-o="evm" data-k="'+c.id+'.a.'+q.id+'">'+esc(evVal(c,'a.'+q.id))+'</textarea></label>'});
  h+=evSummary(c);
  if(locked){h+='<div class="qa"><h3>დახასიათება</h3><p style="white-space:pre-line">'+(esc(c.ev.character)||'<span class="muted">არ არის</span>')+'</p></div><div class="qa"><h3>რეკომენდაცია</h3><p>'+(c.ev.rec?esc(REC.find(function(r){return r[0]===c.ev.rec})[1]):'<span class="muted">არ არის მითითებული</span>')+'</p></div>'+(c.ev.sent?'<div class="notice ok">შეფასება დირექტორს გადაეცა.</div>':'')}
  else h+='<label class="f">სრული წერილობითი დახასიათება <span class="hint">არასავალდებულო</span><textarea id="ev-char" data-o="evm" data-k="'+c.id+'.character">'+esc(evVal(c,'character'))+'</textarea></label><label class="f">რეკომენდაცია <span class="hint">არასავალდებულო</span><select id="ev-rec" data-o="evm" data-k="'+c.id+'.rec">'+opts(REC.slice(1),evVal(c,'rec'),'აირჩიეთ')+'</select></label><div class="row"><button class="btn sec" data-act="saveev" data-id="'+c.id+'">შენახვა</button><button class="btn" data-act="sendev" data-id="'+c.id+'">შემდეგი: გადაწყვეტილებისთვის</button></div><div class="small muted">„შემდეგი“ შეფასებას დირექტორს გადაუგზავნის და გადაწყვეტილების ეტაპზე გადავა. გადაწყვეტილებას ხელმძღვანელი იღებს.</div>'}
 h+='</div>';
 /* decision */
 h+='<div class="card stack"><h2>დირექტორის გადაწყვეტილება</h2>'+(c.ev&&c.ev.ch?evSummary(c):'');
 if(c.dec)h+='<div class="row"><span class="pill '+(c.dec.v==='hire'?'ok':c.dec.v==='reject'?'bad':'')+'">'+DEC.find(function(x){return x[0]===c.dec.v})[1]+'</span><span class="small muted">'+fdate(c.dec.at)+'</span></div>'+(c.dec.note?'<p>„'+esc(c.dec.note)+'“</p>':'')+(function(){var q=decSms(c);return '<div class="card stack" style="background:var(--bg)"><div class="small muted">კანდიდატს ('+esc(c.phone)+') გაეგზავნა SMS (სატესტო, რეალურად არ გაიგზავნა):</div><div class="small">'+esc(q.sms)+'</div></div>'})();
 else if(dir){var dm=EVM['d'+c.id]||(EVM['d'+c.id]={v:'',note:''});
  h+=(c.ev.sent?'':'<div class="notice small">შეფასება დირექტორს არ გადაცემია, მაგრამ გადაწყვეტილების მიღება მაინც შეგიძლია.</div>')+'<label class="f">გადაწყვეტილება<select id="d-v" data-o="evm" data-k="d'+c.id+'.v">'+opts(DEC,dm.v,'აირჩიეთ')+'</select></label><label class="f">კომენტარი<textarea id="d-note" data-o="evm" data-k="d'+c.id+'.note">'+esc(dm.note)+'</textarea></label><button class="btn" data-act="decide" data-id="'+c.id+'">გადაწყვეტილების შენახვა</button>'}
 else h+='<p class="muted small">'+(c.ev.sent?'დირექტორის გადაწყვეტილებას ელოდება.':'შეფასება დირექტორს ჯერ არ გადაცემია. გადაწყვეტილებას დირექტორი იღებს.')+'</p>';
 if(c.dec&&c.dec.v==='reserve'&&dir){var rm=EVM['d'+c.id]||(EVM['d'+c.id]={v:'',note:''});
  h+='<div class="notice small">რეზერვშია: კანდიდატი გვერდზე გადადგა. საბოლოო გადაწყვეტილება: დასაქმება ან უარი.</div><label class="f">საბოლოო გადაწყვეტილება<select id="d-v" data-o="evm" data-k="d'+c.id+'.v">'+opts(DEC.filter(function(x){return x[0]!=='reserve'}),rm.v,'აირჩიეთ')+'</select></label><label class="f">კომენტარი<textarea id="d-note" data-o="evm" data-k="d'+c.id+'.note">'+esc(rm.note)+'</textarea></label><button class="btn" data-act="decide" data-id="'+c.id+'">გადაწყვეტილების შენახვა</button>'}
 if(dir)h+='<label class="f">ვის შეუძლია ამ ბარათის ნახვა<select id="c-share" data-chg="share" data-id="'+c.id+'">'+opts([['director','მხოლოდ დირექტორი და ადმინი'],['managers','დირექტორი, ადმინი და მენეჯერები']],c.share)+'</select></label>';
 else h+='<div class="small muted">ბარათის ხილვადობა: '+(c.share==='managers'?'გაზიარებულია მენეჯერებთან':'მხოლოდ დირექტორი და ადმინი')+'</div>';
 h+='</div>';
 return aShell(h+'</div>','admin-vacancies')}
function evVal(c,path){var m=EVM[c.id];if(m){if(path==='character'&&m.character!=null)return m.character;if(path==='rec'&&m.rec!=null)return m.rec;if(path.indexOf('a.')===0&&m.a&&m.a[path.slice(2)]!=null)return m.a[path.slice(2)]}
 if(path==='character')return c.ev.character;if(path==='rec')return c.ev.rec;return c.ev.answers[path.slice(2)]||''}

function pVacApps(id){
 var v=vac(id);
 if(!v)return aShell('<div class="card">ვაკანსია ვერ მოიძებნა.</div>','admin-vacancies');
 var l=S.cands.filter(function(c){return c.vid===id&&canSee(c)}).sort(function(a,b){return a.at<b.at?1:-1});
 var tot=S.cands.filter(function(c){return c.vid===id}).length,hid=tot-l.length;
 var st=stat(id),canEdit=S.role==='admin'||S.role==='director';
 var vt=[['all','ყველა',l.length]].concat(ST.map(function(s){return [s[0],s[1],l.filter(function(c){return c.status===s[0]}).length]})),cur=VAT[id]||'all',vl=cur==='all'?l:l.filter(function(c){return c.status===cur});
 function tile(t,n){return '<div class="stile"><div class="small muted">'+t+'</div><div class="snum">'+n+'</div></div>'}
 var h=''+back('#admin-vacancies','ვაკანსიები')+'<div class="stack" style="margin-top:12px"><div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:wrap;align-items:flex-start"><div style="min-width:0"><h1>'+esc(v.title)+'</h1><div class="cities" style="margin-top:8px">'+brs(v.branches).map(function(b){return '<span class="city">'+esc(b.name)+'</span>'}).join('')+'</div></div>'+pill(VST,v.status)+(v.hidden?' <span class="pill n">დამალულია</span>':'')+'</div><div class="vr muted"><svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span>გამოცხადდა: '+fmtD(v.pub)+'</span></div>'
+(v.status==='finished'?'<div class="notice">ვაკანსია დასრულებულია და ისტორიაშია. ცვლილება აღარ შეიძლება, მხოლოდ ნახვაა შესაძლებელი.</div>'+reopenBtns(v):((S.role==='admin'||S.role==='director')?'<label class="f">სტატუსი<select data-chg="vstatus" data-id="'+id+'">'+opts(VST.map(function(x){return [x[0],x[1]]}),v.status)+'</select></label>'+reopenBtns(v):''))+'<hr class="vhr"><div class="vact">'+(v.status==='finished'?'':canEdit?'<a class="btn sec" href="#admin-vacancy-'+id+'"><svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 7l3 3"/></svg>რედაქტირება</a>':'<button class="btn sec" data-act="asadmin"><svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 7l3 3"/></svg>რედაქტირება (ადმინის როლით)</button>')+'<a class="btn sec" href="#preview-'+id+'"><svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>გადახედვა</a>'+(v.status==='published'?'<button class="btn sec vwide" data-act="copy" data-text="'+esc(link('vacancy-'+id))+'"><svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>ბმულის კოპირება</button>':'')+'</div></div>'
 +'<div class="card sstats">'+tile('შემოსული განაცხადები',tot)+tile('ვაკანსიის გახსნები',st.views)+tile('დაწყებული შევსება',st.starts)+'</div>'
 
 +(hid>0?'<div class="notice warn">მენეჯერის როლში '+hid+' ბარათი დაფარულია, რადგან დირექტორს ჯერ არ გაუზიარებია. <button class="btn sm" data-act="asadmin">ადმინის როლზე გადართვა</button></div>':'')+'<h2 class="vh2"><svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14.5c1.8.8 3 2.6 3 5.5"/></svg>განაცხადები</h2><nav class="card tabs vtabs" aria-label="ეტაპები">'+vt.map(function(x){var cl=(ST.filter(function(q){return q[0]===x[0]})[0]||[0,0,'all'])[2];return '<button type="button" class="vt-'+(x[0]==='all'?'all':x[0])+'" data-act="vatab" data-v="'+id+'" data-s="'+x[0]+'"'+(x[0]===cur?' aria-current="page"':'')+'>'+x[1]+' <span class="pill n">'+x[2]+'</span></button>'}).join('')+'</nav>'
 +(vl.length?'<div class="grid">'+vl.map(function(c){return sRow(c,'')}).join('')+'</div>':emptyStg(l.length?'ამ ეტაპზე კანდიდატი არ არის.':'ამ ვაკანსიაზე განაცხადი ჯერ არ შემოსულა.'))+'</div>';
 return aShell(h,'admin-vacancies')}
function vacGroups(fn){
 var cities=[];BR.forEach(function(b){if(cities.indexOf(b.city)<0)cities.push(b.city)});
 return cities.map(function(c){
  var l=S.vacancies.filter(function(v){var b=brs(v.branches)[0];return b&&b.city===c&&(!VSF||v.status===VSF)}).sort(function(a,b){var x=brs(a.branches)[0].id,y=brs(b.branches)[0].id;return x<y?-1:x>y?1:a.title<b.title?-1:1});
  return l.length?'<h2 class="grp">'+ico('pin')+esc(c)+' <span class="muted">('+l.length+')</span></h2><div class="grid" style="margin-bottom:18px">'+l.map(fn).join('')+'</div>':'';
 }).join('')}

function back(h,l){return '<a class="backbtn" href="'+h+'">'+ico('arrow-left')+l+'</a>'}
function fmtD(d){if(!d)return '—';var a=d.slice(0,10).split('-');return a[2]+'.'+a[1]+'.'+a[0]}
function reopenBtns(v){if(!(S.role==='admin'||S.role==='director'))return '';if(v.status==='finished')return '<div class="notice small">დასრულებულია. თუ შეცდომით დასრულდა, შეგიძლია უკან დააბრუნო. არავის არაფერი გაეგზავნება.</div><div class="row"><button class="btn sm" data-act="reopen" data-id="'+v.id+'" data-pub="1">უკან დაბრუნება და გამოქვეყნება</button><button class="btn sec sm" data-act="reopen" data-id="'+v.id+'" data-pub="0">დაბრუნება გამოქვეყნების გარეშე</button></div>';if(v.hidden)return '<div class="row"><button class="btn sm" data-act="pubvac" data-id="'+v.id+'">გამოქვეყნება</button></div>';return ''}
function kpiTile(ic,cls,n,l,href){var t=href?'a':'div';return '<'+t+(href?' href="'+href+'"':'')+' class="kpi '+cls+'"><span class="kic">'+ico(ic)+'</span><div><b>'+n+'</b><span class="kl">'+l+'</span></div></'+t+'>'}
function kpiStrip(){var v=S.cands.filter(canSee);return '<div class="kpis">'+kpiTile('inbox','k-new',v.filter(function(c){return c.status==='new'}).length,'ახალი განაცხადი')+kpiTile('calendar-check','k-iv',v.filter(function(c){return c.status==='interview'}).length,'გასაუბრებაზე')+kpiTile('clock','k-wait',v.filter(function(c){return c.ev&&c.ev.sent&&!c.dec}).length,'გადაწყვეტილებას ელოდება')+kpiTile('bookmark','k-rsv',v.filter(function(c){return c.status==='reserve'}).length,'რეზერვში','#admin-reserve')+'</div>'}
function pVacancies(){
 var h='<div class="stack"><div class="page-head"><h1>ვაკანსიები</h1><a class="btn" href="#admin-vacancy-new">ახალი ვაკანსია</a></div>'+'<nav class="tabs fbar vfil" aria-label="სტატუსი">'+[VST[0],['','ყველა'],VST[1]].map(function(x){return [x[0],x[1]]}).map(function(x){var k=x[0]?S.vacancies.filter(function(v){return v.status===x[0]}).length:S.vacancies.length;return '<button type="button" data-act="vsf" data-s="'+x[0]+'"'+(x[0]===VSF?' aria-current="page"':'')+'>'+x[1]+' <span class="pill n">'+k+'</span></button>'}).join('')+'</nav>'+vacGroups(function(v){
  var all=S.cands.filter(function(c){return c.vid===v.id}),n=all.length,bl=brs(v.branches);
  var bar=ST.map(function(x){var k=all.filter(function(c){return c.status===x[0]}).length;return k?'<i class="s-'+x[0]+'" style="flex:'+k+'" title="'+x[1]+': '+k+'"></i>':''}).join('');
  return '<div class="card vcard" role="link" tabindex="0" data-act="openvac" data-id="'+v.id+'"><div class="vh"><span class="vico">'+ico('briefcase')+'</span><div class="vtw"><b class="vt">'+esc(v.title)+'</b><span class="vs">'+pill(VST,v.status)+(v.hidden?' <span class="pill n">დამალულია</span>':'')+'</span></div><span class="vch">'+ico('chevron-right')+'</span></div>'
  +'<div class="vinfo"><div class="vr">'+ico('pin')+'<span>'+esc(bl.map(function(b){return b.name}).join(', '))+'</span></div><div class="vr muted">'+ico('map')+'<span>'+esc(bl.map(function(b){return b.addr}).join('; '))+'</span></div></div><hr class="vhr">'
  +'<div class="vmeta"><div class="vr">'+ico('calendar')+'<span>გამოცხადდა: <b>'+fmtD(v.pub)+'</b></span></div><div class="vr">'+ico('users')+'<span>განაცხადები სულ: <b>'+n+'</b></span></div></div>'
  +(n?'<div class="vbar" role="img" aria-label="განაცხადების განაწილება სტატუსის მიხედვით">'+bar+'</div>':'')
  +'<div class="vchips">'+ST.map(function(x){var k=all.filter(function(c){return c.status===x[0]}).length;return k?'<span class="pill '+x[2]+' vp">'+x[1]+': '+k+'</span>':''}).join('')+'</div></div>'})+'</div>';
 return aShell(h,'admin-vacancies')}

function newVac(){return {id:0,title:'',status:'published',branches:[],extra:[{title:'',text:''}],d:tpl({}),tplId:'',custom:true,salary:''}}
function condForm(o,obj,pf){
 var d=obj.d;
 return SEC.map(function(s){return '<label class="f">'+s[1]+(['duties','notDuties','requirements'].indexOf(s[0])>=0?' <span class="hint">თითო პუნქტი ახალ ხაზზე</span>':'')+'<textarea id="'+pf+s[0]+'" data-o="'+o+'" data-k="d.'+s[0]+'">'+esc(d[s[0]])+'</textarea></label>'}).join('')
 +'<h3>ანაზღაურება</h3><div class="grid2"><label class="f">თანხა<input type="text" id="'+pf+'salary" data-o="'+o+'" data-k="d.salary" value="'+esc(d.salary)+'" placeholder="მაგ. 1 200 ₾"></label><label class="f">დარიცხულია თუ ხელზე<select id="'+pf+'stype" data-o="'+o+'" data-k="d.salaryType">'+opts([['net','ხელზე მისაღები'],['gross','დარიცხული']],d.salaryType)+'</select></label><label class="f">ბონუსის პირობები<input type="text" id="'+pf+'bonus" data-o="'+o+'" data-k="d.bonus" value="'+esc(d.bonus)+'"></label><label class="f">გადახდის დრო<input type="text" id="'+pf+'pay" data-o="'+o+'" data-k="d.payTime" value="'+esc(d.payTime)+'"></label></div><div class="small muted">ცარიელი ველი საჯარო გვერდზე არ გამოჩნდება. უცნობი პირობები არ შეივსება.</div>'
 +'<h3>სათაურები და აღწერები</h3><div class="small muted">დაამატე რამდენიც საჭიროა: მოვალეობები, გრაფიკი, მოთხოვნები, სწავლება და სხვა. თითო პუნქტი აღწერს ახალ ხაზზე დაწერე. ცარიელი სათაური საჯარო გვერდზე არ გამოჩნდება.</div>'+(obj.extra||[]).map(function(x,i){return '<div class="stack" style="border-top:1px solid var(--line);padding-top:10px"><label class="f">სათაური<input type="text" id="'+pf+'xt'+i+'" data-o="'+o+'" data-k="extra.'+i+'.title" value="'+esc(x.title)+'" placeholder="მაგ. მოვალეობები"></label><label class="f">ტექსტი<textarea id="'+pf+'xx'+i+'" data-o="'+o+'" data-k="extra.'+i+'.text">'+esc(x.text)+'</textarea></label><div class="row"><button class="btn sec sm" data-act="movesec" data-t="'+o+'" data-i="'+i+'" data-dir="-1" aria-label="ზედა">↑</button><button class="btn sec sm" data-act="movesec" data-t="'+o+'" data-i="'+i+'" data-dir="1" aria-label="ქვედა">↓</button><button class="btn bad sm" data-act="delsec" data-t="'+o+'" data-i="'+i+'">წაშლა</button></div></div>'}).join('')+'<div><button class="btn sec" data-act="addsec" data-t="'+o+'">+ სათაურისა და აღწერის დამატება</button></div>'}
function condSummary(t){
 var d=t.d,rows=(t.extra||[]).filter(function(x){return x.title||x.text}).map(function(x){return '<div class="small"><b>'+esc(x.title)+':</b> '+esc(lines(x.text).join(' · '))+'</div>'});
 if(d.salary)rows.push('<div class="small"><b>ანაზღაურება:</b> '+esc(salaryText(d))+(d.bonus?' · '+esc(d.bonus):'')+(d.payTime?' · '+esc(d.payTime):'')+'</div>');
 return rows.length?'<div class="stack" style="gap:6px">'+rows.join('')+'</div>':'<p class="muted small">პირობები ჯერ არ არის შევსებული.</p>'}
function pTemplates(){
 var adm=S.role==='admin'||S.role==='director';
 var h='<div class="stack"><div class="row" style="justify-content:space-between"><div><h1>პოზიციის შაბლონები</h1><p class="muted">პირობები ერთხელ იწერება და ყველა ამ პოზიციის ვაკანსიაზე ერთნაირად ინახება, სანამ შაბლონს არ შევუცვლით. ვაკანსიის გამოცხადებისას მხოლოდ ქალაქისა და ფილიალის არჩევა გადარჩება.</p></div>'+(adm?'<a class="btn" href="#admin-template-new">+ ახალი შაბლონი</a>':'')+'</div>';
 h+=S.templates.length?'<div class="grid">'+S.templates.map(function(t){
  var used=S.vacancies.filter(function(v){return v.tplId===t.id&&!v.custom}).length;
  return '<div class="card stack"><h3 style="font-size:17px">'+esc(t.title)+'</h3><div class="small muted">გამოყენებულია '+used+' ვაკანსიაში</div>'+condSummary(t)
  +(adm?'<div class="row"><a class="btn sm" href="#admin-template-'+t.id+'">რედაქტირება</a><button class="btn sec sm" data-act="newfromtpl" data-id="'+t.id+'">ვაკანსიის გამოცხადება</button>'+(DELT===t.id?'<button class="btn bad sm" data-act="confdeltpl" data-id="'+t.id+'">დიახ, წაშალე</button><button class="btn sec sm" data-act="canceldeltpl">გაუქმება</button>':'<button class="btn bad sm" data-act="askdeltpl" data-id="'+t.id+'">წაშლა</button>')+'</div>'+(DELT===t.id?'<div class="small muted">წაშლისას ვაკანსიები ინარჩუნებს მიმდინარე პირობებს და იქნება ინდივიდუალური.</div>':''):'')+'</div>'}).join('')+'</div>':'<div class="card muted">შაბლონები ჯერ არ არის.</div>';
 h+='<div class="card stack"><h2>SMS ტექსტები</h2><div class="small muted">აქ იცვლება მხოლოდ შეტყობინების ტექსტი. კანდიდატის სახელი, თარიღი, დრო, ადგილი, თანამშრომელი და ბმული ყოველ SMS-ში თავისით ემატება და არ იცვლება. ცვლილება ავტომატურად ინახება.</div>'+SMSN.map(function(x){return '<div class="stack" style="border-top:1px solid var(--line);padding-top:12px"><label class="f">'+x[1]+'<textarea id="sms-'+x[0]+'" data-o="sms" data-k="'+x[0]+'"'+(adm?'':' readonly')+'>'+esc(smsT(x[0]))+'</textarea></label><div class="small muted">'+x[2]+'</div><div class="card" style="background:var(--bg)"><div class="small muted">ასე გამოჩნდება (მაგალითი):</div><div class="small" id="smsp-'+x[0]+'">'+esc(smsSample(x[0]))+'</div></div></div>'}).join('')+(adm?'<div><button class="btn sec sm" data-act="resetsms">ტექსტების საწყისზე დაბრუნება</button></div>':'')+'</div>';
 return aShell(h+'</div>','admin-templates')}
function pTplEdit(id){
 if(!ET||ET.k!==id){var s0=id==='new'?{id:'',title:'',d:tpl({}),extra:[{title:'',text:''}],qs:S.questions.map(function(q){return {id:q.id,t:q.t}})}:S.templates.find(function(x){return x.id===id});if(!s0)return aShell('<div class="card">შაბლონი ვერ მოიძებნა.</div>','admin-templates');ET={k:id,t:cl(s0)}}
 if(!(S.role==='admin'||S.role==='director'))return aShell('<div class="card stack"><p>შაბლონის რედაქტირება შეუძლია ადმინისტრატორს და დირექტორს.</p><div><button class="btn" data-act="asadmin">გადართვა ადმინისტრატორზე</button></div></div>','admin-templates');
 var used=id==='new'?0:S.vacancies.filter(function(v){return v.tplId===id&&!v.custom}).length;
 var h=back('#admin-templates','შაბლონები')+'<div class="stack narrow" style="margin-top:8px"><h1>'+(id==='new'?'ახალი შაბლონი':'შაბლონის რედაქტირება')+'</h1><div class="card stack"><label class="f">პოზიცია<input type="text" id="t-title" data-o="et" data-k="title" value="'+esc(ET.t.title)+'" placeholder="მაგ. მოლარე-კონსულტანტი"></label>'+condForm('et',ET.t,'t-')+qForm()+'</div>'
 +(used?'<div class="notice warn">შენახვისას ცვლილება გავრცელდება '+used+' ვაკანსიაზე, რომლებიც ამ შაბლონს ესაბამებიან.</div>':'')
 +'<div class="row"><button class="btn" data-act="savetemplate">შენახვა</button><a class="btn sec" href="#admin-templates">გაუქმება</a></div></div>';
 return aShell(h,'admin-templates')}
function pVacEdit2(id){
 if(!ED||ED.k!==id){var src=id==='new'?newVac():cl(vac(+id));ED={k:id,v:src,tname:''}}
 var v=ED.v;
 if(!(S.role==='admin'||S.role==='director'))return aShell('<div class="card stack"><p>ვაკანსიის რედაქტირება შეუძლია ადმინისტრატორს და დირექტორს.</p><div><button class="btn" data-act="asadmin">გადართვა ადმინისტრატორზე</button></div></div>','admin-vacancies');
 if(id!=='new'&&vac(+id)&&vac(+id).status==='finished')return aShell('<div class="card stack"><div class="notice">დასრულებული ვაკანსია ისტორიაა. მისი შეცვლა აღარ შეიძლება.</div><div><a class="btn" href="#admin-applications-'+id+'">განაცხადების ნახვა</a></div></div>','admin-vacancies');
 var t=v.tplId&&S.templates.find(function(x){return x.id===v.tplId}),linked=!!t&&!v.custom;
 var cities=[];BR.forEach(function(b){if(cities.indexOf(b.city)<0)cities.push(b.city)});
 var h=back('#admin-vacancies','ვაკანსიები')+'<div class="stack narrow" style="margin-top:8px"><h1>'+(id==='new'?'ახალი ვაკანსია':'რედაქტირება')+'</h1>';
 h+='<div class="card stack"><h2>1. პოზიცია და ხელფასი</h2><label class="f">შაბლონი<select id="e-tpl" data-chg="edtpl">'+opts(S.templates.map(function(x){return [x.id,x.title]}),v.tplId||'','შაბლონის გარეშე (ხელით)')+'</select></label>'+(linked?'<label class="f">ხელფასი ამ ვაკანსიაზე <span class="hint">თუ ცარიელია, შაბლონის ხელფასი გამოჩნდება'+(t.d.salary?': '+esc(t.d.salary):'')+'</span><input type="text" id="e-vsal" data-o="ed" data-k="salary" value="'+esc(v.salary||'')+'" placeholder="მაგ. 1 200 ₾"></label>':'<label class="f">პოზიციის სახელი<input type="text" id="e-title" data-o="ed" data-k="title" value="'+esc(v.title)+'" placeholder="მაგ. მოლარე-კონსულტანტი"></label><div class="small muted">ხელფასი და სხვა პირობები ქვემოთ, მე-3 ბლოკშია.</div>')+'<div class="small muted">შაბლონის არჩევისას პირობები თავისით მოდის. ახალი შაბლონი არ იქმნება, ვაკანსია უბრალოდ გამოქვეყნდება.</div></div>';
 h+='<div class="card stack"><h2>2. ქალაქი და ფილიალი</h2><div class="small muted">ერთი ვაკანსია სრულიად ერთ ფილიალს ეკუთვნის. ახალი ვაკანსიის შექმნისას რამდენიმე ფილიალის არჩევისას თითოეულისთვის ცალკე ვაკანსია შეიქმნება.</div>';
 cities.forEach(function(c){h+='<div><h3>'+c+'</h3><div class="row">'+BR.filter(function(b){return b.city===c}).map(function(b){return '<label class="check" style="min-width:220px"><input type="'+(ED.k==='new'?'checkbox':'radio')+'" name="e-br" id="e-br-'+b.id+'" data-act="togglebr" data-id="'+b.id+'"'+(v.branches.indexOf(b.id)>=0?' checked':'')+'> '+esc(b.name)+'</label>'}).join('')+'</div></div>'});
 h+='</div>';
 if(linked){h+='<div class="card stack"><h2>3. პირობები</h2><div class="notice">პირობები მოდის შაბლონიდან „'+esc(t.title)+'“ და ყველა ამ შაბლონის ვაკანსიაზე ერთნაირია, სანამ შაბლონს არ შევუცვლით.</div>'+condSummary(t)+'<div class="row"><a class="btn sec" href="#admin-template-'+t.id+'">შაბლონის რედაქტირება (ყველა ვაკანსიაზე)</a><button class="btn sec" data-act="customize">მხოლოდ ამ ვაკანსიისთვის შეცვლა</button></div></div>'}
 else{h+='<div class="card stack"><h2>3. პირობები</h2>'+(t?'<div class="notice warn">ეს ვაკანსია ინდივიდუალურია და შაბლონის ცვლილებებს აღარ მიყვება.</div>':'')+condForm('ed',v,'e-')+(t?'<div><button class="btn sec" data-act="uncustomize">დაბრუნება შაბლონის პირობებზე</button></div>':'')+'</div>'}
 h+=rsvNotice(ED.v.branches);
 h+='<div class="card stack"><h2>4. გამოქვეყნება</h2><label class="f">სტატუსი<select id="e-status" data-o="ed" data-k="status">'+opts(VST.map(function(s){return [s[0],s[1]]}),v.status)+'</select></label><div class="small muted">გამოქვეყნებული ვაკანსია ჩანს საჯარო გვერდზე. დასრულებული ვაკანსია სიიდან ქრება, განაცხადები ინახება.</div><div class="row"><button class="btn" data-act="savevac">'+(id==='new'?'გამოქვეყნება':'შენახვა')+'</button>'+(id!=='new'?'<a class="btn sec" href="#preview-'+id+'">გადახედვა</a>':'')+'</div></div>';
 if(id!=='new'&&v.status==='published'){h+='<div class="card stack"><h2>ბმულის გაზიარება</h2><div class="small muted">თითო არხის ბმული ცალკე ითვლება სტატისტიკაში.</div>'+Object.keys(SRC).map(function(k){var l=link('vacancy-'+id+(k==='direct'?'':'-'+k));return '<div class="row" style="flex-wrap:nowrap"><b style="min-width:120px">'+SRC[k]+'</b><span class="mono" style="flex:1">'+esc(l)+'</span><button class="btn sec sm" data-act="copy" data-text="'+esc(l)+'">კოპირება</button></div>'}).join('')+'</div>'}
 return aShell(h+'</div>','admin-vacancies')}
function pVacEdit(id){
 if(!ED||ED.k!==id){var src=id==='new'?newVac():JSON.parse(JSON.stringify(vac(+id)));ED={k:id,v:src,tname:''}}
 var v=ED.v,d=v.d,adm=S.role==='admin'||S.role==='director';
 if(!adm)return aShell('<div class="card stack"><p>ვაკანსიის რედაქტირება შეუძლია ადმინისტრატორს და დირექტორს.</p><div><button class="btn" data-act="asadmin">გადართვა ადმინისტრატორზე</button></div></div>','admin-vacancies');
 var cities=[];BR.forEach(function(b){if(cities.indexOf(b.city)<0)cities.push(b.city)});
 var h=back('#admin-vacancies','ვაკანსიები')+'<div class="stack narrow" style="margin-top:8px"><h1>'+(id==='new'?'ახალი ვაკანსია':'რედაქტირება')+'</h1>';
 h+='<div class="card stack"><h2>1. შაბლონი</h2><div class="row"><select id="e-tpl" data-o="ed" data-k="tplId" style="max-width:320px">'+opts(S.templates.map(function(t){return [t.id,t.name]}),v.tplId||'','აირჩიე შაბლონი')+'</select><button class="btn sec" data-act="usetpl">გამოყენება</button></div><div class="small muted">შაბლონი შეავსებს პირობებს. კონკრეტულ განცხადებაში მათი შეცვლა შეგიძლია.</div></div>';
 h+='<div class="card stack"><h2>2. პოზიცია, ქალაქი და ფილიალი</h2><div class="small muted">ერთი ვაკანსია სრულიად ერთ ფილიალს ეკუთვნის. ახალი ვაკანსიის შექმნისას რამდენიმე ფილიალის არჩევისას თითოეულისთვის ცალკე ვაკანსია შეიქმნება.</div><label class="f">პოზიცია<input type="text" id="e-title" data-o="ed" data-k="title" value="'+esc(v.title)+'"></label>';
 cities.forEach(function(c){h+='<div><h3>'+c+'</h3><div class="row">'+BR.filter(function(b){return b.city===c}).map(function(b){return '<label class="check" style="min-width:220px"><input type="'+(ED.k==='new'?'checkbox':'radio')+'" name="e-br" id="e-br-'+b.id+'" data-act="togglebr" data-id="'+b.id+'"'+(v.branches.indexOf(b.id)>=0?' checked':'')+'> '+esc(b.name)+'</label>'}).join('')+'</div></div>'});
 h+='</div><div class="card stack"><h2>3. პირობები</h2>'+SEC.map(function(s){return '<label class="f">'+s[1]+(['duties','notDuties','requirements'].indexOf(s[0])>=0?' <span class="hint">თითო პუნქტი ახალ ხაზზე</span>':'')+'<textarea id="e-'+s[0]+'" data-o="ed" data-k="d.'+s[0]+'">'+esc(d[s[0]])+'</textarea></label>'}).join('')
 +'<h3>ანაზღაურება</h3><div class="grid2"><label class="f">თანხა<input type="text" id="e-salary" data-o="ed" data-k="d.salary" value="'+esc(d.salary)+'" placeholder="მაგ. 1 200 ₾"></label><label class="f">დარიცხულია თუ ხელზე<select id="e-stype" data-o="ed" data-k="d.salaryType">'+opts([['net','ხელზე მისაღები'],['gross','დარიცხული']],d.salaryType)+'</select></label><label class="f">ბონუსის პირობები<input type="text" id="e-bonus" data-o="ed" data-k="d.bonus" value="'+esc(d.bonus)+'"></label><label class="f">გადახდის დრო<input type="text" id="e-pay" data-o="ed" data-k="d.payTime" value="'+esc(d.payTime)+'"></label></div><div class="small muted">ცარიელი ველი საჯარო გვერდზე არ გამოჩნდება. უცნობი პირობები არ შეივსება.</div></div>';
 h+='<div class="card stack"><h2>4. დამატებითი განყოფილებები</h2>'+v.extra.map(function(x,i){return '<div class="stack" style="border-top:1px solid var(--line);padding-top:10px"><label class="f">სათაური<input type="text" id="e-xt'+i+'" data-o="ed" data-k="extra.'+i+'.title" value="'+esc(x.title)+'"></label><label class="f">ტექსტი<textarea id="e-xx'+i+'" data-o="ed" data-k="extra.'+i+'.text">'+esc(x.text)+'</textarea></label><div><button class="btn bad sm" data-act="delsec" data-i="'+i+'">წაშლა</button></div></div>'}).join('')+'<div><button class="btn sec" data-act="addsec">+ განყოფილების დამატება</button></div></div>';
 h+=rsvNotice(ED.v.branches);
 h+='<div class="card stack"><h2>5. გამოქვეყნება</h2><label class="f">სტატუსი<select id="e-status" data-o="ed" data-k="status">'+opts(VST.map(function(s){return [s[0],s[1]]}),v.status)+'</select></label><div class="small muted">გამოქვეყნებული ვაკანსია ჩანს საჯარო გვერდზე. შეჩერებული და დახურული ვაკანსია სიიდან ქრება, განაცხადები ინახება.</div>'
 +'<div class="row"><button class="btn" data-act="savevac">შენახვა</button>'+(id!=='new'?'<a class="btn sec" href="#preview-'+id+'">გადახედვა</a>':'')+'</div>'
 +'<div class="row" style="border-top:1px solid var(--line);padding-top:12px"><input type="text" id="e-tname" data-o="ed" data-k="tname" value="'+esc(ED.tname)+'" placeholder="შაბლონის სახელი" style="max-width:260px"><button class="btn sec" data-act="savetpl">შაბლონად შენახვა</button></div></div>';
 if(id!=='new'&&v.status==='published'){h+='<div class="card stack"><h2>ბმულის გაზიარება</h2><div class="small muted">თითო არხის ბმული ცალკე ითვლება სტატისტიკაში.</div>'+Object.keys(SRC).map(function(k){var l=link('vacancy-'+id+(k==='direct'?'':'-'+k));return '<div class="row" style="flex-wrap:nowrap"><b style="min-width:120px">'+SRC[k]+'</b><span class="mono" style="flex:1">'+esc(l)+'</span><button class="btn sec sm" data-act="copy" data-text="'+esc(l)+'">კოპირება</button></div>'}).join('')+'</div>'}
 return aShell(h+'</div>','admin-vacancies')}

function frow(l,w,c){return '<div class="fr"><span>'+l+'</span><b>'+c+'</b><div class="t"><i style="width:'+Math.max(0,Math.min(100,w))+'%"></i></div></div>'}
function pStats(){
 var vid0=SF.vid||String(S.vacancies[0].id);
 var rows=S.vacancies.map(function(v){var s=stat(v.id);return '<tr><td>'+esc(v.title)+'<div>'+pill(VST,v.status)+'</div></td><td class="num">'+s.views+'</td><td class="num">'+s.unique+'</td><td class="num">'+s.repeat+'</td><td class="num">'+s.starts+'</td><td class="num">'+s.submits+'</td><td class="num">'+(s.starts?Math.round(s.submits/s.starts*100)+'%':'–')+'</td></tr>'}).join('');
 var s=stat(+vid0),mx=Math.max(1,s.steps[0],s.views);
 var stepNames=['1 · პირადი ინფორმაცია','','2 · გამოცდილება','3 · ენები და უნარები','4 · ჩემს შესახებ','5 · გადამოწმება'];
 var tot=Object.keys(s.src).reduce(function(a,k){return a+s.src[k]},0)||1;
 var h='<div class="stack"><h1>სტატისტიკა</h1><div class="notice">უნიკალური ვიზიტორების რიცხვი საორიენტაციოა, რადგან ითვლება ბრაუზერის მიხედვით. რეკლამის დანახვებისა და ხარჯების სანახავად საჭიროა შესაბამისი პლატფორმის დაკავშირება ან მონაცემების ხელით შეტანა. ამ სატესტო გვერდზე ციფრები გამოგონილია, ახალი ნახვები და განაცხადები კი ნამდვილად ემატება.</div>'
 +'<div class="card scroll"><table><thead><tr><th>ვაკანსია</th><th class="num">გახსნები</th><th class="num">უნიკალური</th><th class="num">განმეორებითი</th><th class="num">დაწყება</th><th class="num">გაგზავნა</th><th class="num">კონვერსია</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
 +'<div class="card stack"><div class="row" style="justify-content:space-between"><h2>რომელ ეტაპზე წყვეტენ შევსებას</h2><select id="sf" data-o="sf" data-k="vid" data-r="1" style="max-width:280px">'+opts(S.vacancies.map(function(v){return [v.id,v.title]}),vid0)+'</select></div><div class="funnel">'
 +frow('გვერდის გახსნა',s.views/mx*100,s.views)
 +stepNames.map(function(n,i){if([0,2,3,4,5].indexOf(i)<0)return '';var c=s.steps[i];return frow(n,c/mx*100,c)}).join('')+'</div></div>'
 +'<div class="card stack"><h2>წყაროები</h2><div class="funnel">'+Object.keys(SRC).map(function(k){var c=s.src[k]||0;return frow(SRC[k],c/tot*100,c)}).join('')+'</div></div></div>';
 return aShell(h,'admin-stats')}
function pQuestions(){
 var adm=S.role==='admin';
 var h='<div class="stack"><h1>ზოგადი შეფასების კითხვები</h1><div class="notice">თითოეული პოზიციის კითხვები იწერება პოზიციის შაბლონში. აქ მხოლოდ ზოგადი კითხვებია: ისინი ახალ შაბლონს ავტომატურად ემატება. </div><div class="notice">შეფასების წესები საჯაროა. გასაუბრების პასუხები და დახასიათება კი მხოლოდ უფლებამოსილი ადმინისტრატორებისთვისაა.</div><div class="card stack">'
 +S.questions.map(function(q,i){return '<div class="row" style="flex-wrap:nowrap"><span class="muted" style="min-width:22px">'+(i+1)+'.</span>'+(adm?'<input type="text" id="qq-'+q.id+'" data-o="q" data-k="'+q.id+'" value="'+esc(q.t)+'"><button class="btn bad sm" data-act="delq" data-id="'+q.id+'">წაშლა</button>':'<span>'+esc(q.t)+'</span>')+'</div>'}).join('')
 +(adm?'<div><button class="btn sec" data-act="addq">+ კითხვა</button></div>':'')+'</div></div>';
 return aShell(h,'admin-questions')}
function pLog(){return aShell('<div class="stack"><h1>მოქმედებების ისტორია</h1><div class="card scroll"><table><thead><tr><th>დრო</th><th>როლი</th><th>მოქმედება</th></tr></thead><tbody>'+LOG.map(function(l){return '<tr><td style="white-space:nowrap">'+esc(l.t)+'</td><td>'+esc({admin:'ადმინი',director:'დირექტორი',manager:'მენეჯერი'}[l.r]||l.r)+'</td><td>'+esc(l.m)+'</td></tr>'}).join('')+'</tbody></table></div><div><button class="btn bad sm" data-act="reset">საწყისი სატესტო მონაცემების აღდგენა</button></div></div>','admin-log')}

/* ---------- router ---------- */
var lastHash=null;
function cl(x){return JSON.parse(JSON.stringify(x))}
function syncTpl(){S.vacancies.forEach(function(v){if(v.tplId&&!v.custom&&v.status!=='finished'){var t=S.templates.find(function(x){return x.id===v.tplId});if(t){v.d=cl(t.d);if(v.salary)v.d.salary=v.salary;v.extra=cl(t.extra||[]);v.title=t.title}else{v.tplId='';v.custom=true}}})}

/* ---- პოსტერი გასაზიარებლად ---- */
var PH_SRC='data:image/jpeg;base64,__POSTER_BASE64_REMOVED__',PHI=null,PCACHE={};
function posterCities(v){var o=[];S.vacancies.filter(function(x){return x.title===v.title&&((x.status==='published'&&!x.hidden)||x.id===v.id)}).forEach(function(x){cityList(x.branches).forEach(function(c){if(o.indexOf(c)<0)o.push(c)})});return o}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fitText(c,t,x,y,maxW,size,weight,align){var sz=size;do{c.font=weight+' '+sz+'px "Noto Sans Georgian","Segoe UI",system-ui,sans-serif';sz-=2}while(c.measureText(t).width>maxW&&sz>20);c.textAlign=align||'left';c.fillText(t,x,y);return c.measureText(t).width}
function drawPoster(title,cities){
 var cv=document.createElement('canvas');cv.width=1122;cv.height=1402;var c=cv.getContext('2d');
 var P='#3a0d52',O='#f26a10';
 if(PHI)c.drawImage(PHI,0,0,1122,1402);else{c.fillStyle='#fff';c.fillRect(0,0,1122,1402)}
 var same=title==='მოლარე-კონსულტანტი'&&cities.join('|')==='ბათუმი|ქობულეთი';
 if(PHI&&!same){
  var g=c.createLinearGradient(0,0,1122,0);g.addColorStop(0,'rgb(248,239,243)');g.addColorStop(.5,'rgb(254,251,252)');g.addColorStop(1,'rgb(247,237,239)');c.fillStyle=g;c.fillRect(0,768,1122,206);
  c.textBaseline='alphabetic';c.fillStyle=P;fitText(c,title,80,868,960,80,800);
  var ct=cities.join('  •  ');c.font='700 42px "Noto Sans Georgian","Segoe UI",system-ui,sans-serif';var cw=Math.min(960,c.measureText(ct).width+150);
  rr(c,66,882,cw,84,42);c.fillStyle='#fde6d6';c.fill();
  c.fillStyle=O;c.beginPath();c.arc(122,916,17,Math.PI,0);c.lineTo(122,950);c.lineTo(105,919);c.closePath();c.fill();c.fillStyle='#fde6d6';c.beginPath();c.arc(122,916,7,0,7);c.fill();
  c.fillStyle=P;fitText(c,ct,170,938,cw-130,42,700)}
 return cv.toDataURL('image/png')}
function posterFor(v){var key=v.title+'|'+posterCities(v).join(',');if(!PCACHE[key])PCACHE[key]=drawPoster(v.title,posterCities(v));return PCACHE[key]}
function homePoster(){var pub=S.vacancies.filter(function(v){return v.status==='published'&&!v.hidden}),t=[],c=[];pub.forEach(function(v){if(t.indexOf(v.title)<0)t.push(v.title);cityList(v.branches).forEach(function(x){if(c.indexOf(x)<0)c.push(x)})});var title=t.length===1?t[0]:'ღია ვაკანსიები',key='home|'+title+'|'+c.join(',');if(!PCACHE[key])PCACHE[key]=drawPoster(title,c);return PCACHE[key]}
function fillPosters(){document.querySelectorAll('img[data-poster]').forEach(function(im){var v=vac(+im.dataset.poster);if(v)im.src=posterFor(v)});document.querySelectorAll('img[data-homeposter]').forEach(function(im){im.src=homePoster()})}
(function(){var i=new Image();i.onload=function(){PHI=i;PCACHE={};fillPosters()};i.src=PH_SRC;if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){PCACHE={};fillPosters()})})();
function posterText(v){return 'შემოუერთდი გიფთოის გუნდს! ვაკანსია: '+v.title+' · '+posterCities(v).join(', ')+'. განაცხადი ტელეფონიდან, რეგისტრაციის გარეშე: '+link('vacancy-'+v.id)}
function posterCard(v,pub){return '<div class="card stack"><h2 class="vh2" style="margin:0">პოსტერი გასაზიარებლად</h2><div class="small muted">ქალაქები ავტომატურად აიღება ამ პოზიციის გამოქვეყნებული ვაკანსიებიდან.</div><img class="poster" data-poster="'+v.id+'" alt="ვაკანსიის პოსტერი" style="max-width:460px;margin-inline:auto"><div class="small muted">სურათის შესანახად ან გასაზიარებლად დააჭირე და გეჭიროს.</div><div class="vact"><button class="btn sec" data-act="copy" data-text="'+esc(link('poster-'+v.id))+'">პოსტერის ბმული</button><button class="btn sec" data-act="copy" data-text="'+esc(posterText(v))+'">ტექსტის კოპირება</button>'+(pub?'':'<a class="btn sec vwide" href="#poster-'+v.id+'">პოსტერის გახსნა</a>')+'</div></div>'}
function pPoster(id){var v=vac(id);if(!v||(v.status!=='published'||v.hidden)&&!(S.role==='admin'||S.role==='director'))return shell(pubTop()+'<div class="card stack doc-card"><h2>ვაკანსია ვერ მოიძებნა</h2><div><a class="btn" href="#home">ყველა ვაკანსია</a></div></div>');
 return shell(pubTop()+'<div class="stack" style="margin-top:12px;max-width:520px;margin-inline:auto"><img class="poster" data-poster="'+v.id+'" alt="ვაკანსიის პოსტერი"><a class="btn warm lg" href="#home">ნახე ვაკანსიები</a><div class="small muted" style="text-align:center">სურათის შესანახად ან გასაზიარებლად დააჭირე და გეჭიროს.</div></div>')}
function render(){syncTpl();
 var h=(location.hash||'#home').slice(1),m,html,newRoute=h!==lastHash;
 if(newRoute){window.scrollTo(0,0);stopSpeech();if(!/^admin-vacancy/.test(h))ED=null;if(!/^admin-template/.test(h)){ET=null;DELT=null}if(!/^apply/.test(h)&&h!=='done'){}}
 if(h==='home'||h==='')html=pHome();
 else if(m=h.match(/^vacancy-(\d+)(?:-at-(b\d+))?(?:-([a-z0-9]+))?$/)){if(newRoute&&vac(+m[1])&&vac(+m[1]).status==='published'&&!vac(+m[1]).hidden)track(+m[1],m[3]);html=pVacancy(+m[1],m[3],false,m[2])}
 else if(m=h.match(/^preview-(\d+)$/))html=pVacancy(+m[1],null,true);
 else if(m=h.match(/^poster-(\d+)$/))html=pPoster(+m[1]);
 else if(m=h.match(/^apply-(\d+)(?:-at-(b\d+))?$/))html=pApply(+m[1],m[2]);
  else if(m=h.match(/^preview-apply-(\d+)$/))html=pApply(+m[1],null,true);
  else if(m=h.match(/^previewdone-(\d+)$/))html=pDone(+m[1]);
 else if(h==='done')html=pDone();
 else if(m=h.match(/^interview-([a-z0-9]+)$/))html=pInterview(m[1]);
 else if(h==='admin'||h==='admin-schedule'||h==='admin-decide'||h==='admin-all')html=pVacancies();
 else if(m=h.match(/^admin-candidate-(\d+)$/))html=pCandidate(+m[1]);
 else if(h==='admin-vacancies')html=pVacancies();
 else if(m=h.match(/^admin-applications-(\d+)$/))html=pVacApps(+m[1]);
 else if(m=h.match(/^admin-vacancy-(new|\d+)$/))html=pVacEdit2(m[1]);
 else if(h==='admin-templates')html=pTemplates();
 else if(m=h.match(/^admin-template-(new|t\d+)$/))html=pTplEdit(m[1]);
 else if(h==='admin-stats')html=pStats();
 else if(h==='admin-reserve')html=pReserve();
 else if(h==='admin-questions')html=pQuestions();
 else if(h==='admin-log')html=pLog();
 else html=pHome();
 var a=document.activeElement,aid=a&&a.id,ss=a&&a.selectionStart,se=a&&a.selectionEnd;
 var app=document.getElementById('app');
 if(!newRoute)app.classList.remove('enter');
 app.innerHTML=html;decorate(app);fillPosters();
 document.body.classList.toggle('in-adm',/^admin/.test(h));
 if(newRoute){app.classList.remove('enter');void app.offsetWidth;app.classList.add('enter');clearTimeout(render.t);render.t=setTimeout(function(){app.classList.remove('enter')},900)}
 lastHash=h;
 if(aid&&!newRoute){var n=document.getElementById(aid);if(n){n.focus();try{if(ss!=null)n.setSelectionRange(ss,se)}catch(e){}}}
}
window.addEventListener('hashchange',render);

/* ---------- speech ---------- */
function stopSpeech(){try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
function say(m){var n=document.getElementById('speechmsg');if(n)n.textContent=m}
function listen(){
 var h=(location.hash||'').slice(1),m=h.match(/^(?:vacancy|preview)-(\d+)/),v=m&&vac(+m[1]);
 if(!v)return;
 if(!('speechSynthesis' in window)){say('ამ ბრაუზერში გახმოვანება მხარდაჭერილი არ არის. ტექსტი ქვემოთაა.');return}
 var voices=speechSynthesis.getVoices(),ka=voices.filter(function(x){return /^ka/i.test(x.lang)})[0];
 stopSpeech();
 var u=new SpeechSynthesisUtterance(listenText(v));u.lang='ka-GE';if(ka)u.voice=ka;u.onend=function(){say('მოსმენა დასრულდა.')};
 speechSynthesis.speak(u);
 say(ka?'მიმდინარეობს მოსმენა...':'ამ მოწყობილობაზე ქართული ხმა ვერ მოიძებნა, ამიტომ გახმოვანება შეიძლება არ იმუშაოს ან ვერ გაიგოს. ტექსტი ქვემოთაა.')}

/* ---------- events ---------- */
var OBJ=function(o){return {ap:AP,ed:ED&&ED.v,et:ET&&ET.t,fl:FL,sf:SF,iv:IV,evm:EVM,pub:PUB,q:null}[o]};
function setPath(root,path,val){var p=path.split('.'),o=root;for(var i=0;i<p.length-1;i++){if(o[p[i]]==null)o[p[i]]={};o=o[p[i]]}o[p[p.length-1]]=val}
function bind(el){
 var o=el.dataset.o,k=el.dataset.k;if(!o)return false;
 var val=el.type==='checkbox'?el.checked:el.value;
 if(o==='ed'&&(k==='tname'||k==='tplId')){if(k==='tname')ED.tname=val;else ED.v.tplId=val;return true}
 if(o==='ap'){setPath(AP,k,val)}
 else if(o==='q'){var q=S.questions.find(function(x){return x.id===k});if(q)q.t=val;save()}
 else if(o==='sms'){S.sms[k]=val;save();var pe=document.getElementById('smsp-'+k);if(pe)pe.textContent=smsSample(k)}
 else if(o==='iv'){setPath(IV,k,val)}
 else if(o==='evm'){var pp=k.split('.'),id=pp[0];EVM[id]=EVM[id]||{};if(pp[1]==='a'){EVM[id].a=EVM[id].a||{};EVM[id].a[pp[2]]=val}else if(/^d/.test(id)&&!/^\d+$/.test(id)){EVM[id][pp[1]]=val}else EVM[id][pp[1]]=val}
 else if(OBJ(o))setPath(OBJ(o),k,val);
 return true}
['input','change'].forEach(function(ev){document.addEventListener(ev,function(e){
 var el=e.target;
 if(ev==='change'&&el.dataset.file){fileIn(el);return}
 if(ev==='change'&&el.dataset.chg){CHG[el.dataset.chg](el);return}
 if(ev==='change'&&el.dataset.act==='togglebr'){var id=el.dataset.id,a=ED.v.branches,i=a.indexOf(id);if(el.type==='radio'){ED.v.branches=[id]}else if(i>=0)a.splice(i,1);else a.push(id);render();return}
 if(!el.dataset.o)return;
 bind(el);
 if(el.dataset.r&&((el.tagName==='INPUT'&&el.type==='text')?ev==='input':ev==='change')){render()}
})});
function fileIn(el){
 var f=el.files&&el.files[0];if(!f)return;
 if(el.dataset.file==='cv'){AP.d.cv=f.name;render();return}
 var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,240/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);AP.d.photo=cv.toDataURL('image/jpeg',.7);render()};im.onerror=function(){toast('ფოტოს გახსნა ვერ მოხერხდა')};im.src=r.result};r.readAsDataURL(f)}
var CHG={
 edtpl:function(el){var v=ED.v,id=el.value;v.tplId=id;v.salary='';if(id){var t=S.templates.find(function(x){return x.id===id});v.title=t.title;v.custom=false;v.d=cl(t.d);v.extra=cl(t.extra||[])}else{v.custom=true}render()},
 role:function(el){S.role=el.value;save();render()},
 vstatus:function(el){var v=vac(+el.dataset.id);if(v.status==='finished')return;v.status=el.value;v.hidden=false;addLog('ვაკანსიის სტატუსი: '+v.title+' → '+VST.find(function(x){return x[0]===el.value})[1]);save();render();toast('სტატუსი შეიცვალა. არავის შეტყობინება არ გაგზავნილა')},
 cstatus:function(el){var c=cand(+el.dataset.id);c.status=el.value;addLog('კანდიდატის სტატუსი: '+c.first+' '+c.last+' → '+stOf(el.value)[1]);save();render();toast('სტატუსი შეიცვალა')},
 share:function(el){var c=cand(+el.dataset.id);c.share=el.value;addLog('ბარათის ხილვადობა შეიცვალა: '+c.first+' '+c.last);save();render();toast('ხილვადობა შეიცვალა')}};
function copy(t){
 function fb(){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('ბმული დაკოპირდა')}catch(e){toast('დააკოპირე ხელით: '+t)}ta.remove()}
 try{navigator.clipboard.writeText(t).then(function(){toast('ბმული დაკოპირდა')},fb)}catch(e){fb()}}
var ACT={
 reopen:function(t){var v=vac(+t.dataset.id);if(v.status!=='finished')return;v.status='published';v.hidden=t.dataset.pub!=='1';addLog('ვაკანსია უკან დაბრუნდა: '+v.title+(v.hidden?' (გამოქვეყნების გარეშე)':' (გამოქვეყნებით)'));save();render();toast(v.hidden?'ვაკანსია დაბრუნდა და საჯაროდ დამალულია':'ვაკანსია დაბრუნდა და გამოქვეყნდა')},
 pubvac:function(t){var v=vac(+t.dataset.id);v.hidden=false;addLog('ვაკანსია გამოქვეყნდა: '+v.title);save();render();toast('ვაკანსია გამოქვეყნდა')},
 pubcity:function(t){PUB.city=t.dataset.v;render()},
 listen:listen,
 pause:function(){try{speechSynthesis.pause()}catch(e){}},
 resume:function(){try{speechSynthesis.resume()}catch(e){}},
 stoplisten:function(){stopSpeech();say('გაჩერდა.')},
 copy:function(t){copy(t.dataset.text)},
 rmphoto:function(){AP.d.photo='';render()},
 asadmin:function(){S.role='admin';save();render()},
 toggleshort:function(t){var q=ET.t.qs[+t.dataset.i];q.s=q.s?0:1;render()},
 evch:function(t){var m=EVM[t.dataset.c]||(EVM[t.dataset.c]={});m.ch=m.ch||{};m.ch[t.dataset.q]=m.ch[t.dataset.q]===t.dataset.v?'':t.dataset.v;render()},
 evmode:function(t){var m=EVM[t.dataset.c]||(EVM[t.dataset.c]={});m.mode=t.dataset.v;render()},
 addtq:function(){ET.t.qs.push({id:'q'+(++S.nid),t:''});render()},
 deltq:function(t){ET.t.qs.splice(+t.dataset.i,1);render()},
 movetq:function(t){var g=ET.t.qs,i=+t.dataset.i,j=i+(+t.dataset.dir);if(j<0||j>=g.length)return;var x=g.splice(i,1)[0];g.splice(j,0,x);render()},
 vsf:function(t){VSF=t.dataset.s;render()},
 resetsms:function(){S.sms=JSON.parse(JSON.stringify(SMSD));save();render();toast('ტექსტები დაბრუნდა საწყისზე')},
 gotolist:function(){var e=document.getElementById('vlist');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})},
 openpub:function(t){location.hash='#vacancy-'+t.dataset.id},
 pubtitle:function(t){PUB.title=t.dataset.t;PUB.city='';render();setTimeout(function(){var e=document.getElementById('vlist');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})},50)},
 pubtitleoff:function(){PUB.title='';render()},
 rsvf:function(t){RF=t.dataset.b;render()},
 rsvopen:function(t){RF=t.dataset.b;location.hash='#admin-reserve'},
 rsvask:function(t){var c=cand(+t.dataset.id),ok=c.consentSms!==false,tk=ok?((c.rv&&c.rv.tok)||'r'+c.id+Math.random().toString(36).slice(2,8)):'';c.rv={state:'asked',at:now().slice(0,10),tok:tk,sms:ok?rsvSms(c,link('interview-'+tk)):''};addLog('რეზერვის გადამოწმება: '+c.first+' '+c.last+(ok?' (SMS ბმულით)':' (ტელეფონით)'));save();render();toast(ok?'SMS ბმულით გაეგზავნა კანდიდატს (სატესტო). პასუხი ბარათზე მოვა შესამოწმებლად':'SMS-ზე თანხმობა არ აქვს, ბმული არ გაიგზავნა. დაურეკე: '+c.phone)},
 rsvlink:function(t){var c=cand(+t.dataset.id);if(c.rv&&c.rv.tok)location.hash='#interview-'+c.rv.tok},
 rsvans:function(t){var c=S.cands.find(function(x){return x.rv&&x.rv.tok===t.dataset.t});if(!c||c.status!=='reserve')return;var d=now().slice(0,16);c.rv.state=t.dataset.v==='yes'?'ready':'declined';c.rv.at=d.slice(0,10);c.rv.ans=d;c.rv.byLink=true;addLog('რეზერვი: ბმულით პასუხი მოვიდა ('+(t.dataset.v==='yes'?'სურს დაწყება':'აღარ სურს')+'): '+c.first+' '+c.last);save();render()},
 rsvdrop:function(t){var c=cand(+t.dataset.id);var d=now().slice(0,10);c.dec={v:'reject',note:'თავად უარი თქვა რეზერვიდან',at:d,self:true};decTok(c);c.status='rejected';addLog('რეზერვიდან ამოღებულია (კანდიდატმა თავად თქვა უარი): '+c.first+' '+c.last);save();render();toast('ამოღებულია რეზერვიდან')},
 rsvyes:function(t){var c=cand(+t.dataset.id);c.rv={state:'ready',at:now().slice(0,10),sms:''};addLog('რეზერვი: სურს დაწყება: '+c.first+' '+c.last);save();render();toast('ჩაიწერა: სურს სამსახურის დაწყება')},
 rsvno:function(t){var c=cand(+t.dataset.id);c.rv={state:'declined',at:now().slice(0,10),sms:''};addLog('რეზერვი: აღარ სურს: '+c.first+' '+c.last);save();render();toast('ჩაიწერა: აღარ სურს')},
 rsvreset:function(t){var c=cand(+t.dataset.id);c.rv={state:'none',at:'',sms:''};save();render()},
 rsvhire:function(t){if(S.role!=='director')return;var c=cand(+t.dataset.id);c.dec={v:'hire',note:'',at:now().slice(0,10)};decTok(c);c.status='hired';addLog('რეზერვიდან დასაქმდა: '+c.first+' '+c.last);save();render();toast(c.consentSms===false?'დასაქმდა. SMS-ზე თანხმობა არ აქვს, ბმული არ გაიგზავნა':'დასაქმდა · SMS ბმულით გაეგზავნა კანდიდატს (სატესტო)')},
 rsvout:function(t){if(S.role!=='director')return;var c=cand(+t.dataset.id);c.dec={v:'reject',note:'',at:now().slice(0,10)};decTok(c);c.status='rejected';addLog('რეზერვიდან ამოღებულია: '+c.first+' '+c.last);save();render();toast(c.consentSms===false?'ამოღებულია. SMS-ზე თანხმობა არ აქვს, ბმული არ გაიგზავნა':'ამოღებულია · SMS ბმულით გაეგზავნა კანდიდატს (სატესტო)')},
 opencand:function(t){location.hash='#admin-candidate-'+t.dataset.id},
 openvac:function(t){location.hash='#admin-applications-'+t.dataset.id},
 openstage:function(t){VAT[+t.dataset.v]=t.dataset.s;location.hash='#admin-applications-'+t.dataset.v},
 vatab:function(t){VAT[+t.dataset.v]=t.dataset.s;render()},
 movesec:function(t){var g=t.dataset.t==='et'?ET.t:ED.v,i=+t.dataset.i,j=i+(+t.dataset.dir);if(j<0||j>=g.extra.length)return;var x=g.extra.splice(i,1)[0];g.extra.splice(j,0,x);render()},
 customize:function(){ED.v.custom=true;render()},
 uncustomize:function(){var t=S.templates.find(function(x){return x.id===ED.v.tplId});if(t){ED.v.d=cl(t.d);ED.v.extra=cl(t.extra||[]);ED.v.title=t.title}ED.v.custom=false;render()},
 savetpl2:function(){var v=ED.v,n=(ED.tname||v.title||'').trim();if(!n){toast('ჩაწერე პოზიციის სახელი');return}var t={id:'t'+(++S.nid),title:n,d:cl(v.d),extra:cl(v.extra||[])};S.templates.push(t);v.tplId=t.id;v.custom=false;v.title=n;ED.tname='';addLog('შაბლონი შეინახა: '+n);save();render();toast('შაბლონი შეინახა')},
 savetemplate:function(){var t=ET.t;if(!t.title.trim()){toast('ჩაწერე პოზიციის სახელი');return}if(ET.k==='new'){S.nid++;t.id='t'+S.nid;S.templates.push(cl(t));addLog('შაბლონი შეიქმნა: '+t.title)}else{var i=S.templates.findIndex(function(x){return x.id===t.id});S.templates[i]=cl(t);addLog('შაბლონი შეიცვალა: '+t.title)}syncTpl();save();ET=null;location.hash='#admin-templates';toast('შაბლონი შენახულია')},
 askdeltpl:function(t){DELT=t.dataset.id;render()},
 canceldeltpl:function(){DELT=null;render()},
 confdeltpl:function(t){var id=t.dataset.id,tt=S.templates.find(function(x){return x.id===id});S.vacancies.forEach(function(v){if(v.tplId===id){v.tplId='';v.custom=true}});S.templates=S.templates.filter(function(x){return x.id!==id});addLog('შაბლონი წაიშალა: '+tt.title);DELT=null;save();render();toast('შაბლონი წაიშალა')},
 newfromtpl:function(t){var tt=S.templates.find(function(x){return x.id===t.dataset.id}),v=newVac();v.tplId=tt.id;v.custom=false;v.title=tt.title;v.d=cl(tt.d);v.extra=cl(tt.extra||[]);ED={k:'new',v:v,tname:''};if(location.hash==='#admin-vacancy-new')render();else location.hash='#admin-vacancy-new'},
 quickdec:function(t){if(S.role!=='director')return;var c=cand(+t.dataset.id),v=t.dataset.v;c.dec={v:v,note:'',at:now().slice(0,10)};decTok(c);c.status=v==='hire'?'hired':v==='reserve'?'reserve':'rejected';addLog('დირექტორის გადაწყვეტილება: '+(c.first+' '+c.last).trim()+' → '+DEC.find(function(x){return x[0]===v})[1]);save();render();toast(c.consentSms===false?'გადაწყვეტილება შენახულია. SMS-ზე თანხმობა არ აქვს, ბმული არ გაიგზავნა':'გადაწყვეტილება შენახულია · SMS ბმულით გაეგზავნა კანდიდატს (სატესტო)')},
 addexp:function(){AP.d.exp.push({place:'',role:'',period:''});render()},
 delexp:function(t){AP.d.exp.splice(+t.dataset.i,1);render()},
 back:function(){AP.step--;AP.err={};render();window.scrollTo(0,0)},
 next:function(){var e=validate(APS[AP.step-1]);AP.err=e;if(Object.keys(e).length){render();var f=document.querySelector('.invalid,.err');if(f&&f.scrollIntoView)f.scrollIntoView({block:'center'});return}
  AP.step++;if(!AP.reached[AP.step]){AP.reached[AP.step]=1;if(!AP.pv){var s=stat(AP.vid);s.steps[APS[AP.step-1]-1]++;save()}}render();window.scrollTo(0,0)},
 submit:function(){
  var e=validate(1);if(Object.keys(e).length){AP.step=1;AP.err=e;render();return}
  if(!AP.d.consentData){AP.step=5;AP.err={consentData:'პერსონალური მონაცემების დამუშავებაზე თანხმობა სავალდებულოა'};render();return}
  var d=AP.d,v=vac(AP.vid);
  if(AP.pv){var pid=AP.vid;AP=null;location.hash='#previewdone-'+pid;return}
  S.nid++;
  S.cands.push({id:S.nid,vid:AP.vid,first:d.first.trim(),last:d.last.trim(),phone:d.phone.trim(),email:d.email.trim(),year:+d.year||'',city:d.city.trim(),street:d.street.trim(),branch:d.branch||(v.branches.length===1?v.branches[0]:''),start:d.start,noExp:d.noExp,exp:d.noExp?[]:d.exp.filter(function(x){return x.place.trim()||x.role.trim()}),edu:d.edu,spec:d.spec,langs:d.langs,skills:d.skills,about:d.about,social:d.social,photo:d.photo,cv:d.cv,consentData:true,consentSms:!!d.consentSms,status:'new',at:now().slice(0,10),interview:null,ev:{answers:{},character:'',rec:'',sent:false},dec:null,share:'director'});
  stat(AP.vid).submits++;addLog('ახალი განაცხადი: '+d.first+' '+d.last+' · '+v.title);save();AP=null;location.hash='#done'},
 clearfl:function(){FL={q:'',city:'',branch:'',vid:'',st:'',from:''};render()},
 scheduleiv:function(t){var c=cand(+t.dataset.id),m=IV[c.id]||{};
  if(!m.date||!m.time||!m.place||!m.contact||!(m.who||'').trim()||!(m.whoPhone||'').trim()){toast('შეავსე თარიღი, დრო, ადგილი, კანდიდატის კონტაქტი და თანამშრომლის სახელი და ტელეფონი');return}
  c.interview={date:m.date,time:m.time,place:m.place,channel:m.channel||'sms',contact:m.contact,who:m.who.trim(),whoPhone:m.whoPhone.trim(),token:c.interview?c.interview.token:Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6),notif:'none',reply:null,note:''};
  var nok=c.consentSms!==false;c.interview.notif=nok?'queued':'blocked';
  if(c.status==='new')c.status='interview';
  var edit=!!IVE[c.id];addLog((edit?'გასაუბრება შეიცვალა: ':'გასაუბრება დაინიშნა: ')+c.first+' '+c.last+', '+fdate(m.date)+' '+m.time);delete IV[c.id];delete IVE[c.id];save();render();toast(nok?(edit?'გასაუბრება შეიცვალა · განახლებული SMS გაეგზავნა კანდიდატს და თანამშრომელს (სატესტო)':'გასაუბრება დაინიშნა · SMS გაეგზავნა კანდიდატს და თანამშრომელს (სატესტო)'):'გასაუბრება დაინიშნა. კანდიდატს SMS-ზე თანხმობა არ აქვს, ამიტომ ბმული არ გაიგზავნა')},
 editiv:function(t){var c=cand(+t.dataset.id),i=c.interview;IV[c.id]={date:i.date,time:i.time,place:i.place,channel:i.channel,contact:i.contact,who:i.who||'',whoPhone:i.whoPhone||''};IVE[c.id]=true;render()},
 canceliv:function(t){var id=+t.dataset.id;delete IV[id];delete IVE[id];render()},
 sendiv:function(t){var c=cand(+t.dataset.id),ok=c.consentSms!==false;c.interview.notif=ok?'queued':'blocked';addLog(ok?'გასაუბრების შეტყობინება თავიდან გაიგზავნა (სატესტო): '+c.first+' '+c.last:'SMS არ გაიგზავნა, თანხმობა არ არის: '+c.first+' '+c.last);save();render();toast(ok?'შეტყობინება თავიდან გაეგზავნა კანდიდატს და თანამშრომელს (სატესტო)':'კანდიდატს SMS-ზე თანხმობა არ აქვს, ბმული არ გაიგზავნა')},
 ivreply:function(t){var c=S.cands.find(function(x){return x.interview&&x.interview.token===t.dataset.t});c.interview.reply=t.dataset.v;c.interview.note=(IV.note||'');IV.note='';addLog('კანდიდატმა უპასუხა გასაუბრების მოწვევას: '+c.first+' '+c.last);save();render()},
 saveev:function(t){var c=cand(+t.dataset.id);applyEv(c);save();toast('შენახულია')},
 sendev:function(t){var c=cand(+t.dataset.id);applyEv(c);
  
  c.ev.sent=true;addLog('შეფასება დირექტორს გადაეცა: '+c.first+' '+c.last);save();render();toast('დირექტორს გადაეცა')},
 decide:function(t){var c=cand(+t.dataset.id),m=EVM['d'+c.id]||{};if(!m.v){toast('აირჩიე გადაწყვეტილება');return}
  c.dec={v:m.v,note:m.note||'',at:now().slice(0,10)};decTok(c);c.status=m.v==='hire'?'hired':m.v==='reserve'?'reserve':'rejected';addLog('დირექტორის გადაწყვეტილება: '+c.first+' '+c.last+' → '+DEC.find(function(x){return x[0]===m.v})[1]);delete EVM['d'+c.id];save();render();toast(c.consentSms===false?'გადაწყვეტილება შენახულია. SMS-ზე თანხმობა არ აქვს, ბმული არ გაიგზავნა':'გადაწყვეტილება შენახულია · SMS ბმულით გაეგზავნა კანდიდატს (სატესტო)')},
 askdel:function(t){DEL=+t.dataset.id;render()},canceldel:function(){DEL=null;render()},
 confdel:function(t){var id=+t.dataset.id,c=cand(id);S.cands=S.cands.filter(function(x){return x.id!==id});addLog('კანდიდატის მონაცემები წაიშალა: '+c.first+' '+c.last);DEL=null;save();location.hash='#admin';toast('ბარათი წაიშალა')},
 usetpl:function(){var t=S.templates.find(function(x){return x.id===ED.v.tplId});if(!t){toast('აირჩიე შაბლონი');return}ED.v.d=Object.assign({},ED.v.d,JSON.parse(JSON.stringify(t.d)));render();toast('პირობები შეივსო. შეგიძლია შეცვალო')},
 savetpl:function(){var n=(ED.tname||'').trim();if(!n){toast('ჩაწერე შაბლონის სახელი');return}S.templates.push({id:'t'+(++S.nid),name:n,d:JSON.parse(JSON.stringify(ED.v.d))});ED.tname='';addLog('შაბლონი შეინახა: '+n);save();render();toast('შაბლონი შეინახა')},
 addsec:function(t){var g=t.dataset.t==='et'?ET.t:ED.v;g.extra=g.extra||[];g.extra.push({title:'',text:''});render()},
 delsec:function(t){var g=t.dataset.t==='et'?ET.t:ED.v;g.extra.splice(+t.dataset.i,1);render()},
 savevac:function(){var v=ED.v,t0=v.tplId&&!v.custom&&S.templates.find(function(x){return x.id===v.tplId});if(t0){v.d=cl(t0.d);if(v.salary)v.d.salary=v.salary;v.extra=cl(t0.extra||[]);v.title=t0.title}
  if(!v.title.trim()){toast('ჩაწერე პოზიციის სახელი');return}
  if(!v.branches.length){toast('აირჩიე მინიმუმ ერთი ფილიალი');return}
  var out=JSON.parse(JSON.stringify(v));
  if(ED.k==='new'){out.branches.forEach(function(b){var c=JSON.parse(JSON.stringify(out));c.branches=[b];S.nid++;c.id=S.nid;c.pub=now().slice(0,10);S.vacancies.push(c)});addLog('ვაკანსია შეიქმნა: '+out.title+' ('+out.branches.length+' ფილიალი)')}
  else{var i=S.vacancies.findIndex(function(x){return x.id===out.id});S.vacancies[i]=out;addLog('ვაკანსია შეიცვალა: '+out.title+' ('+VST.find(function(s){return s[0]===out.status})[1]+')')}
  var rsb=(ED.k==='new')?ED.v.branches.filter(function(b){return rsvFor([b]).length}):[];save();ED=null;if(rsb.length){RF=rsb[0];location.hash='#admin-reserve';toast('ვაკანსია გამოქვეყნდა. რეზერვში არის კადრი ამ ობიექტზე, გადაამოწმე')}else{location.hash='#admin-vacancies';toast('ვაკანსია შენახულია')}},
 addq:function(){S.questions.push({id:'q'+(++S.nid),t:'ახალი კითხვა'});save();render()},
 delq:function(t){S.questions=S.questions.filter(function(q){return q.id!==t.dataset.id});save();render()},
 reset:function(){S=seed();S.log=undefined;LOG=S.log=[];save();ED=null;AP=null;toast('საწყისი მონაცემები აღდგა');render()}};
function applyEv(c){var m=EVM[c.id];if(!m)return;if(m.a)Object.keys(m.a).forEach(function(k){c.ev.answers[k]=m.a[k]});if(m.ch){c.ev.ch=c.ev.ch||{};Object.keys(m.ch).forEach(function(k){c.ev.ch[k]=m.ch[k]})}if(m.mode)c.ev.mode=m.mode;if(m.character!=null)c.ev.character=m.character;if(m.rec!=null)c.ev.rec=m.rec}
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.getAttribute&&e.target.getAttribute('role')==='link'&&e.target.dataset.act){e.target.click()}});
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-act]');if(!t||t.tagName==='INPUT')return;
 var f=ACT[t.dataset.act];if(f){f(t,e)}});
render();
})();
