/* INWARD · рабочее пространство бренда.
   Данные: localStorage «inward-game» (формат v:1, совместим с прежней версией) + Google-таблица через Apps Script.
   План (этапы, задачи, материалы) — js/plan.js. Иллюстрации — js/scene.js. */
(function(){
"use strict";

/* ================= Время и даты (Ташкент, день начинается в 4:00) ================= */
const TZ="Asia/Tashkent",DAY_SHIFT=4*3600e3,VERSION="2.0";
const DTF=new Intl.DateTimeFormat("sv-SE",{timeZone:TZ});
const TF=new Intl.DateTimeFormat("ru-RU",{timeZone:TZ,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const MON_G=["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
const MON=["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"];
const WD=["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"];
const WDS=["вс","пн","вт","ср","чт","пт","сб"];
function today(){return DTF.format(new Date(Date.now()-DAY_SHIFT))}
function nowHM(){let h=0,m=0;TF.formatToParts(new Date()).forEach(p=>{if(p.type==="hour")h=+p.value;if(p.type==="minute")m=+p.value});return {h,m}}
function d2n(s){const p=s.split("-");return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
function n2d(n){const d=new Date(n*864e5);return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0")}
function addD(s,n){return n2d(d2n(s)+n)}
function wdOf(s){return (d2n(s)+4)%7}
function weekKey(s){return addD(s,-((wdOf(s)+6)%7))}
function monthKey(s){return s.slice(0,7)}
function lastDay(k){const y=+k.slice(0,4),m=+k.slice(5,7);return new Date(Date.UTC(y,m,0)).getUTCDate()}
function monthFrom(k){return k+"-01"}
function monthTo(k){return k+"-"+String(lastDay(k)).padStart(2,"0")}
function prevMonth(k){let y=+k.slice(0,4),m=+k.slice(5,7)-1;if(m<1){m=12;y--}return y+"-"+String(m).padStart(2,"0")}
function nextMonth(k){let y=+k.slice(0,4),m=+k.slice(5,7)+1;if(m>12){m=1;y++}return y+"-"+String(m).padStart(2,"0")}
function fmtDay(s){return (+s.slice(8,10))+" "+MON_G[+s.slice(5,7)-1]}
function fmtDayW(s){return WD[wdOf(s)]+", "+fmtDay(s)}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function monthName(k){return MON[+k.slice(5,7)-1]+" "+k.slice(0,4)}
function relDay(s){const t=today();if(s===t)return "сегодня";if(s===addD(t,1))return "завтра";if(s===addD(t,-1))return "вчера";return fmtDay(s)}
function plural(n,a,b,c){const m=n%100,k=n%10;return (m>10&&m<20)?c:k===1?a:(k>1&&k<5)?b:c}
function fmtMin(m){m=Math.round(m||0);if(m<60)return m+" мин";const h=Math.floor(m/60),r=m%60;return h+" ч"+(r?" "+r+" мин":"")}
function fmtClock(ms){const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+String(m).padStart(2,"0"):String(m))+":"+String(x).padStart(2,"0")}
function dec1(n){return String(Math.round(n*10)/10).replace(".",",")}
function money(n){return Math.round(n||0).toLocaleString("ru-RU").replace(/ /g," ")+" сум"}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function uid(p){return (p||"x")+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function $(id){return document.getElementById(id)}

/* ================= Иконки ================= */
const IC={
 today:'<path d="M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>',
 plan:'<path d="M9 4.5L3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
 notes:'<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h5M9.5 12.5h6M9.5 16h4"/>',
 review:'<path d="M5 20v-8M12 20V5M19 20v-5"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.6M12 18.9v2.6M4.6 4.6l1.9 1.9M17.5 17.5l1.9 1.9M2.5 12h2.6M18.9 12h2.6M4.6 19.4l1.9-1.9M17.5 6.5l1.9-1.9"/>',
 play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M7 5.5h3.4v13H7zM13.6 5.5H17v13h-3.4z" fill="currentColor" stroke="none"/>',
 stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
 more:'<circle cx="5.5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 left:'<path d="M15 5l-7 7 7 7"/>',
 right:'<path d="M9 5l7 7-7 7"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 trash:'<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 13h9l1-13M9.5 7V4.5h5V7"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
 sync:'<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8M4 13a8 8 0 0 0 14.3 4.6L20 16"/><path d="M4 4v4h4M20 20v-4h-4"/>'
};
function ic(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||"")+'</svg>'}
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ================= Справочники ================= */
const DIRS={"цех":["var(--green)","var(--green-soft)","#5B7F52"],"бренд":["var(--terra)","var(--terra-soft)","#AE5230"],"деньги":["#7A5418","var(--ochre-soft)","#B9832F"],"сообщество":["var(--water)","var(--water-soft)","#4F7779"],"продажи":["var(--wood)","var(--wood-soft)","#7A5234"],"юр":["var(--slate)","var(--slate-soft)","#56657A"],"я":["var(--olive)","var(--olive-soft)","#6E6C2E"],"минимум":["var(--ink-3)","var(--surface-2)","#9A9F94"],"без задачи":["var(--ink-3)","var(--surface-2)","#B5B0A2"]};
const DIR_LIST=["цех","бренд","деньги","сообщество","продажи","юр","я"];
const PRIO={1:"блокирует путь",2:"важно",3:"можно позже"};
const BUDGETS=[{m:0,t:"Сегодня нет времени",s:"Ничего не планируем"},{m:15,t:"10–15 минут",s:"Один короткий шаг"},{m:45,t:"30–60 минут",s:"Одна-две задачи"},{m:90,t:"Больше часа",s:"Можно взять крупное"}];
const FEELS=["Устала","Нормально","Хорошо","Вдохновлена","Тревожно","Работа забрала всё"];
const NOTE_KINDS=["мысль","идея","вывод","вопрос"];
const FIN_CATS=["образец","ткань и пошив","печать и вышивка","бирки и упаковка","консультации","контент","домен и сервисы","прочее"];
const LAUNCH_DEFAULT="2027-03-01";
const FREE_ID="free";

/* ================= Состояние ================= */
let S=null;
const ui={tab:"today",sub:{plan:"stages",notes:"notes",review:"overview"},stageSel:null,dirF:"all",hideDone:false,weekOff:0,monthOff:0,period:"week",noteF:"all",draft:{},sheet:null,toastT:0,celebQ:[],lastDay:null};

function fresh(){return {v:1,done:{},subs:{},est:{},spent:{},log:[],minLog:[],today:null,timer:null,focus:null,diary:[],coins:0,rest:{},coinDay:{},seen:{},wxM:null,cr:2,sess:[],days:{},xp:0,xpDay:{},custom:[],mats:{},reviews:{w:{},m:{}},plan:{},ach:{},msgSeen:{},
  fin:{budget:0,items:[]},stageWhen:{},weekPrio:{},launch:LAUNCH_DEFAULT}}
function merge(o){const f=fresh();for(const k in f)if(o[k]===undefined||o[k]===null&&k!=="timer"&&k!=="focus"&&k!=="today"&&k!=="wxM")o[k]=f[k];
  if(!o.reviews.w)o.reviews.w={};if(!o.reviews.m)o.reviews.m={};if(!o.fin.items)o.fin.items=[];return o}
function loadLocal(){try{const r=localStorage.getItem("inward-game");if(r){const o=JSON.parse(r);if(o&&o.v===1)return o}}catch(x){}return null}
function localAt(){try{return +localStorage.getItem("inward-game-at")||0}catch(x){return 0}}
function save(noSync){
  try{localStorage.setItem("inward-game",JSON.stringify(S));localStorage.setItem("inward-game-at",String(Date.now()))}catch(x){toast("Не получилось сохранить на устройстве: "+x.message)}
  if(!noSync)syncSchedule();
}
/* приведение данных после загрузки (идемпотентно) */
function fixState(){
  T=T.filter(t=>!t[8]);(S.custom||[]).forEach(t=>T.push(t));
  S.diary.forEach((n,i)=>{if(!n.id)n.id="n"+i+"-"+(n.d||"");if(!n.k)n.k="мысль"});
  if(!S.m2){ /* один раз: перенос «плана на сегодня» прежней версии в общий план по датам */
    const add=(d,ids)=>{if(!d||!ids)return;const a=S.plan[d]||[];ids.forEach(id=>{if(id&&a.indexOf(id)<0)a.push(id)});S.plan[d]=a};
    if(S.today&&S.today.d)add(S.today.d,(S.today.ids||[]).concat(S.today.mdone||[]));
    Object.keys(S.days).forEach(d=>add(d,S.days[d].ids));
    S.m2=1;
  }
  if(!S.achInit){ACH.forEach(a=>{if(!S.ach[a[0]]&&achOk(a))S.ach[a[0]]=today()});S.achInit=1}
}

/* ================= План: задачи ================= */
function byId(id){for(let i=0;i<T.length;i++)if(T[i][1]===id)return T[i];return null}
function minById(id){for(let i=0;i<MIN.length;i++)if(MIN[i][0]===id)return MIN[i];return null}
function isPre(t){return !!t[7]}
function isDone(t){return !!(t&&(t[7]||S.done[t[1]]))}
function estOf(t){return S.est[t[1]]!=null?S.est[t[1]]:t[5]}
function spentMin(id){return Math.round((S.spent[id]||0)/60000)}
function remainMin(t){return Math.max(10,(estOf(t)||30)-spentMin(t[1]))}
function nextSub(t){for(let i=0;i<t[6].length;i++)if(!S.subs[t[1]+":"+i])return t[6][i];return null}
function stageTasks(s){return T.filter(t=>t[0]===s&&!t[8])}
function stageProg(s){const a=stageTasks(s);return {n:a.filter(isDone).length,all:a.length}}
function stageDone(s){const p=stageProg(s);return p.all>0&&p.n===p.all}
function curStage(){for(let s=0;s<STAGES.length;s++)if(!stageDone(s))return s;return STAGES.length-1}
function stageWhen(s){return S.stageWhen[s]||STAGES[s].when}
function totalProg(){const a=T.filter(t=>!t[8]);return {n:a.filter(isDone).length,all:a.length}}
function item(id){
  if(id===FREE_ID)return {id,kind:"free",name:"Работа над брендом",dir:"без задачи",est:0};
  const t=byId(id);if(t)return {id,kind:"task",t,name:t[2],dir:t[3],est:estOf(t),prio:t[4],stage:t[0]};
  const m=minById(id);if(m)return {id,kind:"min",m,name:m[1],dir:"минимум",est:m[2]};
  return null;
}
function itemDoneOn(id,d){const it=item(id);if(!it)return false;if(it.kind==="task")return isDone(it.t);if(it.kind==="min")return S.minLog.some(x=>x.id===id&&x.d===d);return false}
function candTasks(){
  const cs=curStage(),srt=(a,b)=>(a[4]-b[4])||(a[0]-b[0]);
  const a=T.filter(t=>!isDone(t)&&(t[0]===cs||(t[8]&&t[0]<=cs)));
  const b=T.filter(t=>!isDone(t)&&!t[8]&&t[0]===cs+1);
  return a.sort(srt).concat(b.sort(srt));
}
function plannedOn(id){const t=today();let best=null;Object.keys(S.plan).forEach(d=>{if(d>=t&&S.plan[d].indexOf(id)>=0&&(!best||d<best))best=d});return best}
function planOf(d){return S.plan[d]||[]}
function addToPlan(d,id){const a=S.plan[d]||[];if(a.indexOf(id)<0)a.push(id);S.plan[d]=a}
function removeFromPlan(d,id){if(!S.plan[d])return;S.plan[d]=S.plan[d].filter(x=>x!==id);if(!S.plan[d].length)delete S.plan[d]}
function unplanFuture(id){Object.keys(S.plan).forEach(d=>{if(d>=today())removeFromPlan(d,id)})}
function overdue(){
  const t=today(),from=addD(t,-45),seen={},out=[];
  Object.keys(S.plan).sort().forEach(d=>{if(d<from||d>=t)return;S.plan[d].forEach(id=>{const it=item(id);if(!it||it.kind!=="task"||isDone(it.t)||seen[id]||plannedOn(id))return;seen[id]=1;out.push({id,d})})});
  return out;
}

/* ================= Подбор задач на день ================= */
function itemEst(id){const it=item(id);if(!it)return 0;return it.kind==="task"?remainMin(it.t):it.est}
function suggest(m,have){
  /* m: 15 — «10–15 минут», 45 — «30–60 минут», 90 — «больше часа». Сначала текущий этап, следующий — только если в текущем ничего не осталось. */
  const ids=have.slice();if(m===0)return ids;
  const cs=curStage(),cand=candTasks().filter(t=>ids.indexOf(t[1])<0);
  const cur=cand.filter(t=>t[0]<=cs),pool=cur.length?cur:cand;
  if(m<=15){
    if(!ids.some(id=>!itemDoneOn(id,today()))){const small=pool.filter(t=>remainMin(t)<=20)[0];ids.push((small||pool[0]||[])[1]||MIN[0][0])}
    return ids;
  }
  const cap=m<=45?60:150,maxN=m<=45?2:3;
  let left=cap;ids.forEach(id=>{if(!itemDoneOn(id,today()))left-=itemEst(id)});
  const nT=()=>ids.filter(id=>byId(id)&&!itemDoneOn(id,today())).length;
  pool.forEach(t=>{if(nT()>=maxN)return;const need=remainMin(t);if(need<=left+10||nT()===0){ids.push(t[1]);left-=need}});
  return ids;
}
function timeLabel(m){if(m==null)return "";if(m===0)return "нет времени";if(m<=15)return "10–15 минут";if(m<=60)return "30–60 минут";return "больше часа"}
function dayRec(d){S.days[d]=S.days[d]||{};return S.days[d]}

/* ================= Таймер ================= */
function tMs(){const t=S.timer;if(!t)return 0;return t.acc+(t.run?Date.now()-t.t0:0)}
function startTimer(id){
  if(S.timer&&S.timer.id!==id)stopTimer({silent:true});
  if(S.timer&&S.timer.id===id){if(!S.timer.run){S.timer.run=true;S.timer.t0=Date.now()}}
  else S.timer={id,acc:0,run:true,t0:Date.now(),goal:0};
  S.focus=id;
  const it=item(id);if(it&&it.kind!=="free"&&!planOf(today()).includes(id))addToPlan(today(),id);
  save();render();
}
function pauseTimer(){const t=S.timer;if(t&&t.run){t.acc+=Date.now()-t.t0;t.run=false;save();render()}}
function resumeTimer(){const t=S.timer;if(t&&!t.run){t.run=true;t.t0=Date.now();save();render()}}
function recSess(id,ms){
  const it=item(id);
  S.sess.push({id,d:today(),t:Date.now(),ms:Math.round(ms),l:it?(it.kind==="min"?"минимум":it.dir):"",n:it?it.name:id});
  if(S.sess.length>3000)S.sess=S.sess.slice(-3000);
}
function stopTimer(o){
  o=o||{};const t=S.timer;if(!t)return;
  const ms=tMs(),id=t.id;S.timer=null;
  if(ms>=60000){S.spent[id]=(S.spent[id]||0)+ms;recSess(id,ms)}
  save();
  if(o.silent){return}
  if(ms<60000){toast("Меньше минуты — сессию не записали.");render();return}
  render();afterSession(id,ms);
}

/* ================= Действия с задачами ================= */
function completeTask(id,opt){
  const t=byId(id);if(!t||isDone(t))return;
  const before=curStage();
  if(S.timer&&S.timer.id===id)stopTimer({silent:true});
  S.done[id]=today();
  t[6].forEach((_,i)=>{S.subs[id+":"+i]=1});
  S.log.push({id,d:today(),est:estOf(t),act:spentMin(id),l:t[3]});
  if(S.focus===id)S.focus=null;
  if(!planOf(today()).includes(id))addToPlan(today(),id);
  Object.keys(S.plan).forEach(d=>{if(d>today())removeFromPlan(d,id)});
  save();
  const p=stageProg(t[0]);
  if(!(opt&&opt.quiet))toast("Готово: «"+t[2]+"». Этап «"+STAGES[t[0]].n+"»: "+p.n+" из "+p.all+".",{label:"Вернуть",fn:()=>uncomplete(id)});
  checkAch(before);render(id);
}
function uncomplete(id){const t=byId(id);if(!t||isPre(t))return;delete S.done[id];S.log=S.log.filter(l=>l.id!==id);save();render()}
function toggleTask(id){const t=byId(id);if(!t||isPre(t))return;if(isDone(t))uncomplete(id);else completeTask(id)}
function toggleSub(id,i){
  const k=id+":"+i,t=byId(id);if(!t)return;
  if(S.subs[k])delete S.subs[k];else S.subs[k]=1;
  if(!isDone(t)&&t[6].every((_,j)=>S.subs[id+":"+j])){completeTask(id);refreshSheet();return}
  save();render();refreshSheet();
}
function minDone(id,d){
  d=d||today();const m=minById(id);if(!m)return;
  if(S.timer&&S.timer.id===id)stopTimer({silent:true});
  if(S.minLog.some(x=>x.id===id&&x.d===d)){S.minLog=S.minLog.filter(x=>!(x.id===id&&x.d===d));save();render();return}
  S.minLog.push({id,d});addToPlan(d,id);save();toast(m[3]||"Шаг сделан.");render();
}
function toggleItem(id,d){const it=item(id);if(!it)return;if(it.kind==="task")toggleTask(id);else if(it.kind==="min")minDone(id,d)}
function addCustom(name,dir,est,stage){
  const id="u"+Date.now().toString(36),t=[stage==null?curStage():stage,id,name,dir,2,est,[],undefined,1];
  S.custom.push(t);T.push(t);return id;
}
function deleteCustom(id){S.custom=S.custom.filter(t=>t[1]!==id);T=T.filter(t=>t[1]!==id);Object.keys(S.plan).forEach(d=>removeFromPlan(d,id));delete S.done[id];if(S.focus===id)S.focus=null}

/* ================= Статистика ================= */
function totalMin(){let s=0;for(const k in S.spent)s+=S.spent[k];return s/60000}
function evAll(){
  const ev=[];
  S.sess.forEach(x=>ev.push({k:"s",d:x.d,at:x.t,txt:"Работа: "+x.n+" · "+fmtMin(x.ms/60000)}));
  for(const k in S.done){const t=byId(k);if(t&&!isPre(t))ev.push({k:"d",d:S.done[k],at:0,txt:"Закрыта задача «"+t[2]+"»"})}
  S.minLog.forEach(m=>{const mm=minById(m.id);ev.push({k:"m",d:m.d,at:0,txt:"Шаг: "+(mm?mm[1]:m.id)})});
  S.diary.forEach(n=>ev.push({k:"n",d:n.d,at:n.at||0,txt:"Запись: "+String(n.t).slice(0,80)}));
  return ev;
}
function activeDays(){const s={};evAll().forEach(x=>{if(x.k!=="n")s[x.d]=1});return s}
function rangeStats(from,to){
  const r={tasks:[],steps:0,min:0,dir:{},days:{},byDay:{},mats:[],notes:0,decisions:0,eves:0,feels:[],est:0,act:0,spend:0};
  T.forEach(t=>{const d=S.done[t[1]];if(!isPre(t)&&d&&d>=from&&d<=to){r.tasks.push(t);r.days[d]=1}});
  S.minLog.forEach(m=>{if(m.d>=from&&m.d<=to){r.steps++;r.days[m.d]=1}});
  S.sess.forEach(x=>{if(x.d>=from&&x.d<=to){const mm=x.ms/60000,l=x.l||"минимум";r.min+=mm;r.dir[l]=(r.dir[l]||0)+mm;r.byDay[x.d]=(r.byDay[x.d]||0)+mm;r.days[x.d]=1}});
  S.log.forEach(l=>{if(l.d>=from&&l.d<=to&&l.act){r.est+=l.est;r.act+=l.act}});
  MAT.forEach(m=>{const q=S.mats[m[2]];if(q&&q.done&&q.done>=from&&q.done<=to)r.mats.push(m)});
  S.diary.forEach(n=>{if(n.d>=from&&n.d<=to){if(n.k==="решение")r.decisions++;else r.notes++}});
  Object.keys(S.days).forEach(d=>{if(d<from||d>to)return;const e=S.days[d].eve;if(e){r.eves++;if(e.feel)r.feels.push(e.feel)}});
  S.fin.items.forEach(x=>{if(x.d>=from&&x.d<=to)r.spend+=+x.sum||0});
  r.min=Math.round(r.min);return r;
}
function launchDate(){return S.launch||LAUNCH_DEFAULT}
function weeksTo(d){return Math.max(0,Math.ceil((d2n(d)-d2n(today()))/7))}
function lastActivity(){let best=null;evAll().forEach(x=>{if(x.k==="n")return;if(!best||x.d>best.d||(x.d===best.d&&x.at>best.at))best=x});return best}
function pace(){
  const t=today(),from=addD(t,-27),r=rangeStats(from,t);
  const open=T.filter(x=>!x[8]&&x[0]<=4&&!isDone(x)),remain=open.reduce((s,x)=>s+remainMin(x),0);
  const wMin=r.min/4,wTasks=r.tasks.length/4;
  return {open:open.length,remain,wMin,wTasks,weeksByTime:wMin>0?Math.ceil(remain/wMin):null,weeksByTasks:wTasks>0?Math.ceil(open.length/wTasks):null,toLaunch:weeksTo(launchDate())};
}

/* ================= Достижения (только за значимые результаты) ================= */
function tdone(id){return !!S.done[id]||isDone(byId(id))}
const ACH=[
 ["st0","stage","Подготовка пройдена","Закончен этап «Подготовка»",()=>stageDone(0)],
 ["st1","stage","Цеха пройдены","Закончен этап «Цеха»",()=>stageDone(1)],
 ["st2","stage","Образец готов","Закончен этап «Образец»",()=>stageDone(2)],
 ["st3","stage","Спрос проверен","Закончен этап «Проверка спроса»",()=>stageDone(3)],
 ["st4","stage","Запуск","Закончен этап «Запуск»",()=>stageDone(4)],
 ["st5","stage","Первый круг пройден","Закончен «Разбор» и принято решение о втором дропе",()=>stageDone(5)],
 ["r_b4","result","Первый цех","Визит в первый цех",()=>tdone("b4")],
 ["r_c1","result","Цех и ткань выбраны","Выбор сделан и записан",()=>tdone("c1")],
 ["r_c4","result","Образец в руках","Получен образец с печатью и вышивкой",()=>tdone("c4")],
 ["r_c7","result","Цена посчитана","Себестоимость и цена по фактам",()=>tdone("c7")],
 ["r_d7","result","Порог предзаказа","Контрольная точка предзаказа пройдена",()=>tdone("d7")],
 ["r_e4","result","Первый дроп","Дроп с датой, заказы приняты",()=>tdone("e4")],
 ["f600","time","10 часов работы","10 часов с фокус-таймером",()=>totalMin()>=600],
 ["f3000","time","50 часов работы","50 часов с фокус-таймером",()=>totalMin()>=3000],
 ["mw4","rhythm","Четыре недели","4 итога недели",()=>Object.keys(S.reviews.w).length>=4],
 ["mm3","rhythm","Три разбора","3 итога месяца",()=>Object.keys(S.reviews.m).length>=3],
 ["l5","learn","Пять материалов","Изучено 5 материалов",()=>matsDone()>=5]
];
function achOk(a){try{return !!a[4]()}catch(x){return false}}
function matsDone(){return MAT.filter(m=>{const r=S.mats[m[2]];return r&&r.done}).length}
function checkAch(stageBefore){
  let any=false;
  ACH.forEach(a=>{if(S.ach[a[0]]||!achOk(a))return;S.ach[a[0]]=today();any=true;
    if(a[1]==="stage"){const i=+a[0].slice(2);ui.celebQ.push({stage:i})}else ui.celebQ.push({a})});
  if(any){save();nextCeleb()}
}
function nextCeleb(){
  if(ui.sheet&&ui.sheet.kind!=="celebrate")return;
  const o=ui.celebQ.shift();if(!o)return;
  let h;
  if(o.stage!=null){
    const nx=Math.min(o.stage+1,STAGES.length-1),last=o.stage>=STAGES.length-1;
    h='<div class="celebrate">'+SCENE.render(nx,{id:"cel",label:STAGES[nx].place})+'<div class="t-cap">Этап '+(o.stage+1)+' пройден</div><h2 class="t-title" style="margin:6px 0 8px">'+esc(last?"Первый круг пройден":"Открыта новая локация: "+STAGES[nx].place)+'</h2><p class="muted">'+esc(last?"Все шесть этапов позади. Дальше — решение о втором дропе.":"Впереди этап «"+STAGES[nx].n+"» ("+stageWhen(nx)+").")+'</p></div>';
  }else{
    const a=o.a;h='<div class="celebrate"><div class="burst">'+SCENE.medal(true,a[1]).replace('class="medal"','class="medal" style="width:72px;height:72px"')+'</div><div class="t-cap">Достижение</div><h2 class="t-title" style="margin:6px 0 8px">'+esc(a[2])+'</h2><p class="muted">'+esc(a[3])+'</p></div>';
  }
  openSheet({kind:"celebrate",html:h+'<div class="sheet-foot"><button class="btn block" data-act="celebnext">Дальше</button></div>',noHead:true});
  try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}
}

/* ================= Рендер: каркас ================= */
const TABS=[["today","Сегодня"],["plan","План"],["notes","Записи"],["review","Итоги"]];
function shell(){
  const mk=SCENE.mark("currentColor")+"<span>INWARD</span>";
  $("brandSide").innerHTML=mk;$("brandTop").innerHTML=mk;
  $("topGear").innerHTML=ic("settings");
  $("sideNav").innerHTML=TABS.map(t=>'<button class="navbtn" data-act="go" data-tab="'+t[0]+'">'+ic(t[0])+t[1]+'</button>').join("");
  $("tabNav").innerHTML=TABS.map(t=>'<button data-act="go" data-tab="'+t[0]+'">'+ic(t[0])+'<span>'+t[1]+'</span></button>').join("");
}
function navState(){
  document.querySelectorAll("[data-act=go][data-tab]").forEach(b=>{if(b.id==="topGear")return;if(b.dataset.tab===ui.tab)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
  const st=SYNC.url?SYNC.st:"off",dot='<span class="syncdot '+(st==="ok"||st==="idle"?"ok":st==="err"?"err":st==="sync"?"sync":"")+'"></span>';
  $("sideFoot").innerHTML='<button class="navbtn" data-act="go" data-tab="settings"'+(ui.tab==="settings"?' aria-current="page"':'')+'>'+ic("settings")+'Настройки</button><div class="t-xs muted row nowrap" style="padding:0 12px">'+dot+'<span>'+(SYNC.url?syncLabel():"Только на этом устройстве")+'</span></div>';
  $("topSync").innerHTML=SYNC.url&&st==="err"?'<button class="chip warn" data-act="go" data-tab="settings" style="border:0">нет связи</button>':"";
}
function render(flash){
  if(!S)return;
  const v=$("view");
  let h="";
  if(ui.tab==="today")h=viewToday();
  else if(ui.tab==="plan")h=viewPlan();
  else if(ui.tab==="notes")h=viewNotes();
  else if(ui.tab==="review")h=viewReview();
  else h=viewSettings();
  v.innerHTML=h;
  v.querySelectorAll("[data-draft]").forEach(el=>{const k=el.dataset.draft;if(ui.draft[k]!=null)el.value=ui.draft[k]});
  if(flash){const b=v.querySelector('.tick[data-id="'+flash+'"]');if(b)b.classList.add("pop")}
  navState();timerBar();
}
function setTab(t,sub){ui.tab=t;if(sub)ui.sub[t]=sub;if(location.hash!=="#"+t)history.replaceState(null,"","#"+t);render();window.scrollTo(0,0)}

/* ================= Общие фрагменты ================= */
function dirChip(d){const c=DIRS[d]||DIRS["минимум"];return '<span class="chip dir" style="--c:'+c[0]+';--c-soft:'+c[1]+'">'+esc(d)+'</span>'}
function seg(group,items,cur){return '<div class="seg" role="group">'+items.map(i=>'<button data-act="seg" data-g="'+group+'" data-v="'+i[0]+'" aria-pressed="'+(cur===i[0])+'">'+esc(i[1])+'</button>').join("")+'</div>'}
function bar(n,all,cls){const p=all?Math.round(n/all*100):0;return '<div class="bar '+(cls||"")+'" role="progressbar" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+p+'%"></i></div>'}
function empty(title,text,btn){return '<div class="empty">'+SCENE.duo()+'<b>'+esc(title)+'</b><div class="t-sm">'+esc(text)+'</div>'+(btn||"")+'</div>'}
/* строка задачи; ctx: {d: дата плана, plan: true — показать действия плана} */
function itemRow(id,ctx){
  ctx=ctx||{};const it=item(id);if(!it)return "";
  const d=ctx.d||today(),dn=itemDoneOn(id,d),run=S.timer&&S.timer.id===id;
  let meta="";
  if(it.kind==="task"){
    const t=it.t;meta+=dirChip(t[3]);if(t[4]===1&&!dn)meta+='<span class="chip block">блокирует путь</span>';
    if(!dn&&estOf(t))meta+='<span class="chip">~'+fmtMin(remainMin(t))+'</span>';
    if(spentMin(id))meta+='<span class="chip">в работе '+fmtMin(spentMin(id))+'</span>';
    if(ctx.showStage)meta+='<span class="chip">'+esc(STAGES[Math.min(t[0],5)].n)+'</span>';
    if(ctx.showPlanned&&!dn){const pd=plannedOn(id);if(pd)meta+='<span class="chip ok">'+ic("cal").replace("<svg","<svg width=\"12\" height=\"12\"")+' '+esc(relDay(pd))+'</span>'}
    if(isPre(t))meta+='<span class="chip ok">сделано до приложения</span>';
  }else if(it.kind==="min"){meta+='<span class="chip">маленький шаг · ~'+it.est+' мин</span>'}
  const ns=it.kind==="task"&&!dn?nextSub(it.t):null;
  let acts="";
  if(!dn&&!ctx.noTimer)acts+='<button class="iconbtn '+(run?"on":"play")+'" data-act="'+(run?"opentimer":"timer")+'" data-id="'+id+'" aria-label="'+(run?"Открыть таймер":"Запустить таймер")+'">'+ic(run?"pause":"play")+'</button>';
  if(ctx.plan)acts+='<button class="iconbtn" data-act="itemmenu" data-id="'+id+'" data-d="'+d+'" aria-label="Действия">'+ic("more")+'</button>';
  return '<div class="item'+(dn?" done":"")+(run?" running":"")+'"><button class="tick'+(dn?" on":"")+'" data-act="toggle" data-id="'+id+'" data-d="'+d+'" aria-label="'+(dn?"Снять отметку":"Отметить выполненной")+': '+esc(it.name)+'"'+(it.kind==="task"&&isPre(it.t)?" disabled":"")+'>'+TICK+'</button>'+
    '<div class="item-body" data-act="'+(it.kind==="task"?"opentask":"none")+'" data-id="'+id+'"><div class="item-title">'+esc(it.name)+'</div>'+(ns?'<div class="item-next">Следующий шаг: '+esc(ns)+'</div>':'')+(meta?'<div class="item-meta">'+meta+'</div>':'')+'</div>'+
    (acts?'<div class="item-acts">'+acts+'</div>':'')+'</div>';
}

/* ================= Сегодня ================= */
function heroCard(){
  const cs=curStage(),st=STAGES[cs],p=stageProg(cs),tp=totalProg(),wl=weeksTo(launchDate());
  return '<section class="hero" aria-label="Где мы сейчас">'+SCENE.render(cs,{id:"hero",label:"Сейчас: "+st.place})+
  '<div class="hero-body"><div class="hero-top"><div><div class="t-cap">Этап '+(cs+1)+' из '+STAGES.length+' · '+esc(st.place)+'</div><h2 class="t-title" style="margin-top:2px">'+esc(st.n)+'</h2></div>'+
  '<div class="t-sm muted">срок этапа: '+esc(stageWhen(cs))+'</div></div>'+
  '<div style="margin-top:12px">'+bar(p.n,p.all)+'</div>'+
  '<div class="row between t-sm" style="margin-top:8px"><span><b>'+p.n+' из '+p.all+'</b> задач этапа</span><span class="muted">весь план: '+tp.n+' из '+tp.all+' · до запуска '+wl+' '+plural(wl,"неделя","недели","недель")+'</span></div>'+
  '<div class="row" style="margin-top:12px"><button class="btn secondary sm" data-act="gostage" data-s="'+cs+'">Задачи этапа</button><button class="btn ghost sm" data-act="go" data-tab="review" data-sub="path">Путь и достижения</button></div></div></section>';
}
function claudeCard(){
  const m=(SYNC.msgs||[]).filter(x=>!S.msgSeen[msgKey(x)]).slice(-1)[0];if(!m)return "";
  return '<section class="card claude"><div class="row between nowrap"><div class="t-cap">Сообщение от Claude · '+esc(m.date||"")+'</div><button class="btn ghost sm" data-act="msgok" data-id="'+esc(msgKey(m))+'">Прочитано</button></div><div class="note-text" style="margin-top:6px">'+esc(m.text)+'</div></section>';
}
function msgKey(x){const t=String(x.text||"");let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return String(x.id||"")+"~"+(h>>>0).toString(36)}
function checkinCard(){
  return '<section class="card"><div class="card-head"><div><h2>Сколько времени есть на бренд сегодня?</h2><div class="t-sm muted" style="margin-top:2px">Подберём задачи из плана под это время. Любую можно заменить.</div></div></div>'+
  '<div class="choice">'+BUDGETS.map(b=>'<button data-act="checkin" data-m="'+b.m+'"><b>'+b.t+'</b><span>'+b.s+'</span></button>').join("")+'</div>'+
  '<div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="checkinskip">Пропустить</button></div></section>';
}
function returnCard(){
  const la=lastActivity();if(!la)return "";
  const gap=d2n(today())-d2n(la.d);if(gap<3)return "";
  if(activeDays()[today()])return "";
  const cand=(S.focus&&item(S.focus)&&!(item(S.focus).kind==="task"&&isDone(item(S.focus).t)))?S.focus:(candTasks()[0]||[])[1];
  const it=cand?item(cand):null;
  return '<section class="card flat"><div class="t-cap">С возвращением</div><p style="margin-top:6px">Последнее действие — '+esc(relDay(la.d))+' ('+gap+' '+plural(gap,"день","дня","дней")+' назад): '+esc(la.txt)+'.</p>'+
  (it?'<p style="margin-top:6px">Продолжить можно с задачи «'+esc(it.name)+'»'+(it.kind==="task"&&nextSub(it.t)?', следующий шаг: '+esc(nextSub(it.t)):'')+'.</p><div class="row" style="margin-top:10px"><button class="btn sm" data-act="timer" data-id="'+cand+'">'+ic("play")+'Продолжить</button><button class="btn ghost sm" data-act="opentask" data-id="'+cand+'">Открыть задачу</button></div>':'')+'</section>';
}
function dueWeek(){const d=today(),wd=wdOf(d),cur=weekKey(d),prev=addD(cur,-7);
  if(wd===0&&nowHM().h>=12&&!S.reviews.w[cur])return cur;
  if((wd===1||wd===2)&&!S.reviews.w[prev]&&Object.keys(activeDays()).some(x=>x>=prev&&x<cur))return prev;
  return null}
function dueMonth(){const d=today(),day=+d.slice(8,10),cur=monthKey(d),prev=prevMonth(cur);
  if(day>=lastDay(cur)-2&&!S.reviews.m[cur])return cur;
  if(day<=5&&!S.reviews.m[prev]&&Object.keys(S.days).concat(Object.keys(activeDays())).some(x=>monthKey(x)===prev))return prev;
  return null}
function viewToday(){
  const d=today(),day=S.days[d]||{},plan=planOf(d),hm=nowHM();
  let h='<div class="stack">';
  h+='<div class="pagehead"><div><div class="t-cap">'+esc(cap(fmtDayW(d)))+'</div><h1 class="t-page" style="margin-top:2px">Сегодня</h1></div></div>';
  h+=heroCard();
  h+=claudeCard();
  const mk=dueMonth(),wk=dueWeek();
  if(mk)h+='<div class="banner"><div class="grow"><b>Итог месяца: '+esc(monthName(mk))+'</b><span class="t-sm">Главный разбор: прогресс, сроки, деньги, решения.</span></div><button class="btn sm" data-act="review" data-k="m" data-key="'+mk+'">Начать</button></div>';
  if(wk)h+='<div class="banner"><div class="grow"><b>Итог недели</b><span class="t-sm">'+esc(fmtDay(wk))+' — '+esc(fmtDay(addD(wk,6)))+' · 10–15 минут</span></div><button class="btn sm" data-act="review" data-k="w" data-key="'+wk+'">Начать</button></div>';
  h+=returnCard();
  if(!day.at&&!day.skip)h+=checkinCard();
  /* план на сегодня */
  const done=plan.filter(id=>itemDoneOn(id,d)),open=plan.filter(id=>!itemDoneOn(id,d));
  const estOpen=open.reduce((s,id)=>s+itemEst(id),0),worked=Math.round(rangeStats(d,d).min+(S.timer&&S.timer.run?0:0));
  h+='<section class="card"><div class="card-head"><div><h2>План на сегодня</h2><div class="t-sm muted" style="margin-top:2px">'+
    (plan.length?(done.length+' из '+plan.length+' сделано'+(open.length?' · осталось ~'+fmtMin(estOpen):'')+(worked?' · в работе '+fmtMin(worked):'')):(day.at&&day.time===0?'Сегодня без бренда — так бывает.':'Пока пусто.'))+
    (day.at&&day.time!=null?' · время: '+timeLabel(day.time):'')+'</div></div>'+
    (day.at||plan.length?'<button class="btn ghost sm" data-act="recheck">Изменить</button>':'')+'</div>';
  if(plan.length){
    h+='<div class="list">'+open.concat(done).map(id=>itemRow(id,{d,plan:true})).join("")+'</div>';
  }else{
    const top=candTasks().slice(0,3);
    if(top.length&&(day.at||day.skip))h+='<div class="t-sm muted" style="margin-bottom:6px">Самое важное на этапе сейчас:</div><div class="list">'+top.map(t=>itemRow(t[1],{d,plan:false,noTimer:false})).join("")+'</div>';
  }
  h+='<div class="row" style="margin-top:12px"><button class="btn secondary sm" data-act="picker" data-d="'+d+'">'+ic("plus")+'Добавить задачу</button><button class="btn ghost sm" data-act="timer" data-id="'+FREE_ID+'">'+ic("play")+'Таймер без задачи</button></div></section>';
  /* главное на этапе (если план на сегодня уже есть) */
  if(plan.length){
    const nx=candTasks().filter(t=>plan.indexOf(t[1])<0).slice(0,3);
    if(nx.length)h+='<section class="card"><div class="card-head"><div><h2>Главное на этапе</h2><div class="t-sm muted" style="margin-top:2px">Следующие задачи по дорожной карте, по важности.</div></div><button class="btn ghost sm" data-act="gostage" data-s="'+curStage()+'">Все задачи</button></div><div class="list">'+nx.map(t=>itemRow(t[1],{showPlanned:true})).join("")+'</div></section>';
  }
  /* хвосты */
  const od=overdue();
  if(od.length){
    h+='<section class="card"><div class="card-head"><div><h2>Не сделано в прошлые дни</h2><div class="t-sm muted" style="margin-top:2px">Перенести на сегодня или убрать из плана — задача останется в дорожной карте.</div></div></div><div class="list">';
    od.slice(0,6).forEach(x=>{const it=item(x.id);h+='<div class="item"><div class="item-body" data-act="opentask" data-id="'+x.id+'"><div class="item-title">'+esc(it.name)+'</div><div class="item-meta">'+dirChip(it.dir)+'<span class="chip">было на '+esc(relDay(x.d))+'</span></div></div><div class="item-acts" style="margin-top:0"><button class="btn secondary sm" data-act="carry" data-id="'+x.id+'" data-d="'+x.d+'">На сегодня</button><button class="iconbtn" data-act="drop" data-id="'+x.id+'" data-d="'+x.d+'" aria-label="Убрать из плана">'+ic("close")+'</button></div></div>'});
    h+='</div></section>';
  }
  /* быстрая запись */
  h+='<section class="card"><div class="card-head"><h2>Записать мысль</h2><button class="btn ghost sm" data-act="go" data-tab="notes">Все записи</button></div>'+
    '<textarea class="textarea" id="qnote" data-draft="qnote" rows="2" placeholder="Мысль, идея, вывод или вопрос — пара строк"></textarea>'+
    '<div class="row between" style="margin-top:10px"><div class="chips" id="qkind">'+NOTE_KINDS.map((k,i)=>'<button class="fchip" data-act="qkind" data-v="'+k+'" aria-pressed="'+((ui.qkind||"мысль")===k)+'">'+k+'</button>').join("")+'</div><button class="btn sm" data-act="qsave">Сохранить</button></div></section>';
  /* итог дня */
  const ev=day.eve,late=hm.h>=18||hm.h<4;
  h+='<section class="card '+(late&&!ev?"accent":"")+'"><div class="row between nowrap"><div class="grow"><h2 class="t-sub">'+(ev?"Итог дня сохранён":"Итог дня")+'</h2><div class="t-sm '+(late&&!ev?"":"muted")+'" style="margin-top:2px">'+
    (ev?esc([ev.feel,ev.text].filter(Boolean).join(" · ")||"Сохранено"):late?"Пара минут: что сделано, что поняла, что перенести на завтра.":"Вечером — короткий итог: сделанное, время, мысли и план на завтра.")+'</div></div>'+
    '<button class="btn '+(late&&!ev?"light":"secondary")+' sm" data-act="evening">'+(ev?"Изменить":"Подвести")+'</button></div></section>';
  return h+'</div>';
}

/* ================= План ================= */
function viewPlan(){
  const sub=ui.sub.plan;
  let h='<div class="stack"><div class="pagehead"><div><h1 class="t-page">План</h1><div class="t-sm muted">Дорожная карта, календарь и то, что после первых продаж</div></div></div>';
  h+=seg("plan",[["stages","Этапы"],["week","Неделя"],["month","Месяц"],["later","Позже"]],sub);
  if(sub==="stages")h+=planStages();
  else if(sub==="week")h+=planWeek();
  else if(sub==="month")h+=planMonth();
  else h+=planLater();
  return h+'</div>';
}
function planStages(){
  const cs=curStage(),s=ui.stageSel==null?cs:ui.stageSel,st=STAGES[s],p=stageProg(s);
  let h='<div class="stepper">'+STAGES.map((x,i)=>{const q=stageProg(i);return '<button class="step'+(stageDone(i)?" done":"")+'" data-act="stage" data-s="'+i+'" aria-pressed="'+(i===s)+'" aria-label="Этап '+(i+1)+': '+esc(x.n)+'"><span class="n">'+(stageDone(i)?"✓ ":"")+(i+1)+'</span><span class="nm">'+esc(x.n)+'</span>'+bar(q.n,q.all,"thin")+'</button>'}).join("")+'</div>';
  h+='<section class="card"><div class="row between" style="align-items:flex-start"><div class="grow"><div class="t-cap">Этап '+(s+1)+' · '+esc(st.place)+' · '+esc(st.season)+(s===cs?' · сейчас здесь':'')+'</div><h2 class="t-title" style="margin-top:2px">'+esc(st.n)+'</h2><div class="t-sm muted" style="margin-top:2px">Срок: '+esc(stageWhen(s))+(S.stageWhen[s]?' (изменён на разборе, в плане: '+esc(st.when)+')':'')+'</div></div><div class="t-sm strong num">'+p.n+' / '+p.all+'</div></div><div style="margin-top:10px">'+bar(p.n,p.all)+'</div>';
  const tasks=T.filter(t=>t[0]===s),dirs=DIR_LIST.filter(d=>tasks.some(t=>t[3]===d));
  h+='<div class="row between" style="margin-top:14px"><div class="chips"><button class="fchip" data-act="dirf" data-v="all" aria-pressed="'+(ui.dirF==="all")+'">Все</button>'+dirs.map(d=>'<button class="fchip" data-act="dirf" data-v="'+d+'" aria-pressed="'+(ui.dirF===d)+'">'+d+'</button>').join("")+'</div><label class="check t-sm"><input type="checkbox" data-act="hidedone"'+(ui.hideDone?" checked":"")+'> скрыть сделанное</label></div>';
  let list=tasks.filter(t=>ui.dirF==="all"||t[3]===ui.dirF);
  const openT=list.filter(t=>!isDone(t)).sort((a,b)=>a[4]-b[4]),doneT=list.filter(isDone);
  list=ui.hideDone?openT:openT.concat(doneT);
  h+=list.length?'<div class="list" style="margin-top:8px">'+list.map(t=>itemRow(t[1],{showPlanned:true,plan:false})).join("")+'</div>':'<div class="empty"><b>Здесь пусто</b><div class="t-sm">'+(ui.hideDone&&doneT.length?"Все задачи с этим фильтром сделаны.":"Нет задач с этим направлением.")+'</div></div>';
  h+='<div class="row" style="margin-top:12px"><button class="btn secondary sm" data-act="newtask" data-s="'+s+'">'+ic("plus")+'Своя задача в этот этап</button></div></section>';
  const mats=MAT.map((m,i)=>[m,i]).filter(x=>x[0][0]===s);
  if(mats.length)h+='<section class="card"><div class="card-head"><h2>Материалы этапа</h2><span class="t-sm muted">'+mats.filter(x=>(S.mats[x[0][2]]||{}).done).length+' из '+mats.length+' изучено</span></div><div class="list">'+mats.map(x=>matRow(x[0],x[1])).join("")+'</div></section>';
  return h;
}
function matRow(m,i){
  const r=S.mats[m[2]]||{},t=byId(m[3]);
  return '<div class="item'+(r.done?" done":"")+'"><button class="tick sq'+(r.done?" on":"")+'" data-act="matdone" data-i="'+i+'" aria-label="Изучено: '+esc(m[2])+'">'+TICK+'</button><div class="item-body" data-act="matnote" data-i="'+i+'"><div class="item-title" style="text-decoration:none;color:var(--ink)">'+esc(m[2])+'</div><div class="item-meta"><span class="chip">'+esc(m[1])+'</span>'+(t?'<span class="chip">к задаче «'+esc(t[2])+'»</span>':'<span class="chip">'+esc(m[3])+'</span>')+(r.done?'<span class="chip ok">изучено '+esc(relDay(r.done))+'</span>':'')+'</div><div class="item-next">'+esc(m[4])+'</div>'+(r.note?'<div class="note-text t-sm" style="margin-top:6px;color:var(--ink-2)">'+esc(r.note)+'</div>':'')+'</div><button class="btn ghost sm" data-act="matnote" data-i="'+i+'">'+(r.note?"Заметка":"Записать")+'</button></div>';
}
function planWeek(){
  const base=addD(weekKey(today()),ui.weekOff*7),t=today();
  const prio=S.weekPrio[base]||[];
  let h='<div class="row between"><div class="row"><button class="iconbtn" data-act="weekoff" data-v="-1" aria-label="Предыдущая неделя">'+ic("left")+'</button><b>'+esc(fmtDay(base))+' — '+esc(fmtDay(addD(base,6)))+'</b><button class="iconbtn" data-act="weekoff" data-v="1" aria-label="Следующая неделя">'+ic("right")+'</button></div>'+(ui.weekOff?'<button class="btn ghost sm" data-act="weekoff" data-v="0">Эта неделя</button>':'')+'</div>';
  const r=rangeStats(base,addD(base,6));
  h+='<div class="t-sm muted">'+(r.min?'В работе '+fmtMin(r.min)+' · ':'')+r.tasks.length+' '+plural(r.tasks.length,"задача закрыта","задачи закрыто","задач закрыто")+'</div>';
  if(prio.length)h+='<section class="card flat"><div class="t-cap" style="margin-bottom:6px">Приоритеты недели (из воскресного обзора)</div><div class="list">'+prio.map(id=>itemRow(id,{showPlanned:true})).join("")+'</div></section>';
  h+='<div class="week">';
  for(let i=0;i<7;i++){
    const d=addD(base,i),p=planOf(d),wm=Math.round(r.byDay[d]||0);
    h+='<div class="wday'+(d===t?" today":"")+'"><div class="wday-head"><div><b>'+esc(cap(WD[wdOf(d)]))+'</b> <span class="t-sm muted">'+esc(fmtDay(d))+(d===t?' · сегодня':'')+'</span></div><div class="row nowrap">'+(wm?'<span class="chip">'+fmtMin(wm)+'</span>':'')+'<button class="iconbtn" data-act="picker" data-d="'+d+'" aria-label="Добавить на '+esc(fmtDay(d))+'">'+ic("plus")+'</button></div></div>';
    if(p.length)h+='<div class="list">'+p.map(id=>itemRow(id,{d,plan:true,noTimer:d!==t})).join("")+'</div>';
    h+='</div>';
  }
  return h+'</div>';
}
function planMonth(){
  const k=(function(){let x=monthKey(today());for(let i=0;i<Math.abs(ui.monthOff);i++)x=ui.monthOff>0?nextMonth(x):prevMonth(x);return x})();
  const from=monthFrom(k),to=monthTo(k),r=rangeStats(from,to),t=today(),start=addD(from,-((wdOf(from)+6)%7));
  let h='<div class="row between"><div class="row"><button class="iconbtn" data-act="monthoff" data-v="-1" aria-label="Предыдущий месяц">'+ic("left")+'</button><b>'+esc(cap(monthName(k)))+'</b><button class="iconbtn" data-act="monthoff" data-v="1" aria-label="Следующий месяц">'+ic("right")+'</button></div>'+(ui.monthOff?'<button class="btn ghost sm" data-act="monthoff" data-v="0">Этот месяц</button>':'')+'</div>';
  h+='<section class="card"><div class="mgrid">'+["пн","вт","ср","чт","пт","сб","вс"].map(x=>'<div class="wd">'+x+'</div>').join("");
  for(let i=0;i<42;i++){
    const d=addD(start,i);if(i>=35&&d>to)break;
    const p=planOf(d),wm=r.byDay[d]||0;
    h+='<button class="mcell'+(d<from||d>to?" out":"")+(d===t?" today":"")+(wm>=1?" act":"")+'" data-act="day" data-d="'+d+'" aria-label="'+esc(fmtDay(d))+(p.length?", задач: "+p.length:"")+'"><span>'+(+d.slice(8))+'</span><span class="pips">'+p.slice(0,5).map(id=>'<i class="'+(itemDoneOn(id,d)?"d":"")+'"></i>').join("")+'</span></button>';
  }
  h+='</div><div class="row t-xs muted" style="margin-top:10px;gap:14px"><span class="row"><span class="dot" style="--c:var(--ochre)"></span>запланировано</span><span class="row"><span class="dot" style="--c:var(--green)"></span>сделано</span><span class="row"><span class="dot" style="--c:var(--green-soft);border:1px solid var(--line-2)"></span>день с работой</span></div></section>';
  h+='<div class="stats"><div class="stat"><b>'+fmtMin(r.min)+'</b><span>в работе</span></div><div class="stat"><b>'+r.tasks.length+'</b><span>задач закрыто</span></div><div class="stat"><b>'+Object.keys(r.days).length+'</b><span>дней с делом</span></div><div class="stat"><b>'+(r.spend?money(r.spend):"—")+'</b><span>расходы</span></div></div>';
  return h;
}
function planLater(){
  let h='<section class="card"><div class="card-head"><h2>Позже, после первых продаж</h2></div><ul class="bul">'+LATER.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section>';
  h+='<section class="card"><div class="card-head"><h2>Маленькие шаги на тихие дни</h2><span class="t-sm muted">1–10 минут</span></div><div class="list">'+MIN.map(m=>'<div class="item"><div class="item-body"><div class="item-title">'+esc(m[1])+'</div><div class="item-meta"><span class="chip">~'+m[2]+' мин</span></div></div><button class="btn secondary sm" data-act="addmin" data-id="'+m[0]+'">На сегодня</button></div>').join("")+'</div></section>';
  h+='<section class="card flat"><div class="card-head"><h2>Если станет трудно</h2></div>'+RISKS.map(r=>'<div style="margin-bottom:10px"><b>'+esc(r[0])+'</b><div class="t-sm ink2">'+esc(r[1])+'</div></div>').join("")+'</section>';
  return h;
}

/* ================= Записи ================= */
function viewNotes(){
  const sub=ui.sub.notes;
  let h='<div class="stack"><div class="pagehead"><div><h1 class="t-page">Записи</h1><div class="t-sm muted">Мысли, решения, материалы и расходы</div></div></div>';
  h+=seg("notes",[["notes","Заметки"],["decisions","Решения"],["mats","Материалы"],["money","Расходы"]],sub);
  if(sub==="notes")h+=notesList();
  else if(sub==="decisions")h+=decisionsList();
  else if(sub==="mats")h+=matsList();
  else h+=moneyView();
  return h+'</div>';
}
function noteRow(n){
  const t=n.task?item(n.task):null;
  return '<div class="note"><div class="note-meta"><span class="chip">'+esc(n.k||"мысль")+'</span><span>'+esc(relDay(n.d))+'</span>'+(t?'<span>· '+esc(t.name)+'</span>':'')+'<span class="grow"></span><button class="btn ghost sm" data-act="editnote" data-id="'+esc(n.id)+'">Изменить</button></div><div class="note-text">'+esc(n.t)+'</div>'+(n.why?'<div class="t-sm ink2" style="margin-top:4px"><b>Почему:</b> '+esc(n.why)+'</div>':'')+(n.rev?'<div class="t-sm muted" style="margin-top:2px">Пересмотреть: '+esc(n.rev)+'</div>':'')+'</div>';
}
function notesList(){
  const f=ui.noteF,list=S.diary.filter(n=>n.k!=="решение"&&(f==="all"||n.k===f)).slice().reverse();
  let h='<section class="card"><div class="field"><label class="label" for="nnote">Новая запись</label><textarea class="textarea" id="nnote" data-draft="nnote" rows="3" placeholder="Что заметила, поняла, придумала"></textarea></div><div class="row between" style="margin-top:10px"><div class="chips">'+NOTE_KINDS.map(k=>'<button class="fchip" data-act="nkind" data-v="'+k+'" aria-pressed="'+((ui.nkind||"мысль")===k)+'">'+k+'</button>').join("")+'</div><button class="btn sm" data-act="nsave">Сохранить</button></div></section>';
  h+='<div class="chips"><button class="fchip" data-act="notef" data-v="all" aria-pressed="'+(f==="all")+'">Все</button>'+NOTE_KINDS.map(k=>'<button class="fchip" data-act="notef" data-v="'+k+'" aria-pressed="'+(f===k)+'">'+k+'</button>').join("")+'</div>';
  h+='<section class="card">'+(list.length?list.map(noteRow).join(""):empty("Записей пока нет","Первая запись может быть совсем короткой: одно наблюдение о ткани или вопрос к цеху."))+'</section>';
  const ev=Object.keys(S.days).filter(k=>S.days[k].eve&&(S.days[k].eve.text||S.days[k].eve.q)).sort().reverse().slice(0,10);
  if(ev.length&&f==="all")h+='<section class="card"><div class="card-head"><h2>Из вечерних итогов</h2></div>'+ev.map(k=>{const e=S.days[k].eve;return '<div class="note"><div class="note-meta"><span class="chip">итог дня</span><span>'+esc(relDay(k))+'</span>'+(e.feel?'<span>· '+esc(e.feel)+'</span>':'')+'</div>'+(e.text?'<div class="note-text">'+esc(e.text)+'</div>':'')+(e.q?'<div class="t-sm ink2" style="margin-top:4px"><b>Непонятно:</b> '+esc(e.q)+'</div>':'')+'</div>'}).join("")+'</section>';
  return h;
}
function decisionsList(){
  const list=S.diary.filter(n=>n.k==="решение").slice().reverse();
  let h='<section class="card"><div class="card-head"><div><h2>Журнал решений</h2><div class="t-sm muted" style="margin-top:2px">Дата, решение, причина и когда пересмотреть.</div></div></div><div class="stack-sm">'+
   '<div class="field"><label class="label" for="dtext">Решение</label><input class="input" id="dtext" data-draft="dtext" placeholder="Например: ткань — кулирная гладь 200 г/м² из цеха №2"></div>'+
   '<div class="field"><label class="label" for="dwhy">Почему</label><textarea class="textarea" id="dwhy" data-draft="dwhy" rows="2" placeholder="Что стало основанием"></textarea></div>'+
   '<div class="field"><label class="label" for="drev">Когда пересмотреть (необязательно)</label><input class="input" id="drev" data-draft="drev" placeholder="Например: после трёх стирок образца"></div>'+
   '<div class="row"><button class="btn sm" data-act="dsave">Записать решение</button></div></div></section>';
  h+='<section class="card">'+(list.length?list.map(noteRow).join(""):empty("Решений пока нет","Сюда стоит записывать выбор цеха, ткани, цены и итоги контрольных точек."))+'</section>';
  return h;
}
function matsList(){
  let h="";
  STAGES.forEach((s,si)=>{const m=MAT.map((x,i)=>[x,i]).filter(x=>x[0][0]===si);if(!m.length)return;
    h+='<section class="card"><div class="card-head"><h2>'+(si+1)+'. '+esc(s.n)+'</h2><span class="t-sm muted">'+m.filter(x=>(S.mats[x[0][2]]||{}).done).length+' из '+m.length+'</span></div><div class="list">'+m.map(x=>matRow(x[0],x[1])).join("")+'</div></section>'});
  return h;
}
function moneyView(){
  const items=S.fin.items.slice().sort((a,b)=>a.d<b.d?1:-1),total=items.reduce((s,x)=>s+(+x.sum||0),0),k=monthKey(today());
  const month=items.filter(x=>monthKey(x.d)===k).reduce((s,x)=>s+(+x.sum||0),0),b=+S.fin.budget||0,reserve=Math.round(b*.2);
  let h='<section class="card"><div class="card-head"><h2>Бюджет</h2><button class="btn ghost sm" data-act="budget">'+(b?"Изменить":"Указать бюджет")+'</button></div>';
  h+='<div class="stats"><div class="stat"><b>'+(b?money(b):"—")+'</b><span>бюджет запуска</span></div><div class="stat"><b>'+money(total)+'</b><span>потрачено всего</span></div><div class="stat"><b>'+money(month)+'</b><span>в этом месяце</span></div><div class="stat"><b>'+(b?money(b-total):"—")+'</b><span>осталось</span></div></div>';
  if(b){h+='<div style="margin-top:12px">'+bar(Math.min(total,b),b)+'</div><div class="t-sm muted" style="margin-top:6px">Резерв 20% ('+money(reserve)+') не трогаем до подтверждения спроса. '+(b-total<reserve?'<b style="color:var(--danger)">Расходы уже заходят в резерв.</b>':'Свободно без резерва: '+money(Math.max(0,b-total-reserve))+'.')+'</div>'}
  h+='</section>';
  h+='<section class="card"><div class="card-head"><h2>Добавить расход</h2></div><div class="grid2" style="gap:10px">'+
   '<div class="field"><label class="label" for="fsum">Сумма, сум</label><input class="input" id="fsum" data-draft="fsum" inputmode="numeric" placeholder="150 000"></div>'+
   '<div class="field"><label class="label" for="fcat">Категория</label><select class="select" id="fcat">'+FIN_CATS.map(c=>'<option>'+c+'</option>').join("")+'</select></div>'+
   '<div class="field"><label class="label" for="fwhat">Что это</label><input class="input" id="fwhat" data-draft="fwhat" placeholder="Например: образец в цехе №2"></div>'+
   '<div class="field"><label class="label" for="fdate">Дата</label><input class="input" id="fdate" type="date" value="'+today()+'"></div></div>'+
   '<div class="row" style="margin-top:12px"><button class="btn sm" data-act="fsave">Добавить</button></div><div class="hint" style="margin-top:8px">Подробная себестоимость и безубыточность — в таблице «INWARD финансы». Здесь — фактические траты, они попадут в месячный разбор.</div></section>';
  h+='<section class="card"><div class="card-head"><h2>Расходы</h2></div>'+(items.length?'<div class="scrollx"><table class="table"><thead><tr><th>Дата</th><th>Что</th><th class="r">Сумма</th><th></th></tr></thead><tbody>'+items.map(x=>'<tr><td class="num">'+esc(fmtDay(x.d))+'</td><td>'+esc(x.what||"—")+'<div class="t-xs muted">'+esc(x.cat)+'</div></td><td class="r num">'+money(x.sum)+'</td><td class="r"><button class="iconbtn" data-act="fdel" data-id="'+x.id+'" aria-label="Удалить расход">'+ic("trash")+'</button></td></tr>').join("")+'</tbody></table></div>':empty("Расходов пока нет","Первые траты появятся с образцом и консультациями."))+'</section>';
  return h;
}

/* ================= Итоги ================= */
function viewReview(){
  const sub=ui.sub.review;
  let h='<div class="stack"><div class="pagehead"><div><h1 class="t-page">Итоги</h1><div class="t-sm muted">Прогресс, разборы и путь</div></div></div>';
  h+=seg("review",[["overview","Обзор"],["reviews","Разборы"],["path","Путь"]],sub);
  if(sub==="overview")h+=reviewOverview();
  else if(sub==="reviews")h+=reviewsList();
  else h+=pathView();
  return h+'</div>';
}
function periodRange(){const t=today();if(ui.period==="week")return [weekKey(t),addD(weekKey(t),6),"эта неделя"];if(ui.period==="month")return [monthFrom(monthKey(t)),monthTo(monthKey(t)),"этот месяц"];
  let mn=t;evAll().forEach(x=>{if(x.d<mn)mn=x.d});return [mn,t,"всё время"]}
function dirBars(dir){const ks=Object.keys(dir).sort((a,b)=>dir[b]-dir[a]);if(!ks.length)return '<div class="t-sm muted">Пока нет сессий с таймером.</div>';const mx=dir[ks[0]];
  return '<div class="hbars">'+ks.map(k=>'<div class="hbar" style="--c:'+(DIRS[k]||DIRS["минимум"])[2]+'"><span>'+esc(k)+'</span><span class="track"><i style="width:'+Math.max(3,Math.round(dir[k]/mx*100))+'%"></i></span><span class="v">'+fmtMin(dir[k])+'</span></div>').join("")+'</div>'}
function colChart(from,to,r){
  let days=d2n(to)-d2n(from)+1,cols=[];
  if(days<=31){for(let i=0;i<days;i++){const d=addD(from,i);cols.push([days<=7?WDS[wdOf(d)]:(i%5===0?String(+d.slice(8)):""),r.byDay[d]||0])}}
  else{let s=weekKey(from);while(s<=to){let m=0;for(let i=0;i<7;i++)m+=r.byDay[addD(s,i)]||0;cols.push([String(+s.slice(8))+"."+s.slice(5,7),m]);s=addD(s,7)}cols=cols.slice(-12);cols=cols.map((c,i,a)=>[i%2===a.length%2?c[0]:"",c[1]])}
  const mx=Math.max(1,...cols.map(c=>c[1]));
  return '<div class="cols" role="img" aria-label="Время в работе по '+(days<=31?"дням":"неделям")+'">'+cols.map(c=>'<div class="c" title="'+fmtMin(c[1])+'"><i class="'+(c[1]?"":"z")+'" style="height:'+Math.max(2,Math.round(c[1]/mx*96))+'px"></i><span>'+esc(c[0])+'</span></div>').join("")+'</div>';
}
function reviewOverview(){
  const pr=periodRange(),r=rangeStats(pr[0],pr[1]);
  let h='<div class="row between">'+seg("period",[["week","Неделя"],["month","Месяц"],["all","Всё время"]],ui.period)+'</div>';
  h+='<div class="stats"><div class="stat"><b>'+fmtMin(r.min)+'</b><span>в работе ('+pr[2]+')</span></div><div class="stat"><b>'+r.tasks.length+'</b><span>задач закрыто</span></div><div class="stat"><b>'+Object.keys(r.days).length+'</b><span>дней с делом</span></div><div class="stat"><b>'+(r.notes+r.decisions)+'</b><span>записей и решений</span></div></div>';
  h+='<section class="card"><div class="card-head"><h2>Время в работе</h2><span class="t-sm muted">по фокус-таймеру</span></div>'+colChart(pr[0],pr[1],r)+'</section>';
  h+='<div class="grid2"><section class="card"><div class="card-head"><h2>По направлениям</h2></div>'+dirBars(r.dir)+'</section>';
  h+='<section class="card"><div class="card-head"><h2>Этапы</h2></div><div class="stack-sm">'+STAGES.map((s,i)=>{const p=stageProg(i);return '<div><div class="row between t-sm"><span>'+(i+1)+'. '+esc(s.n)+'</span><span class="muted num">'+p.n+' / '+p.all+'</span></div><div style="margin-top:4px">'+bar(p.n,p.all,"thin")+'</div></div>'}).join("")+'</div></section></div>';
  if(r.tasks.length)h+='<section class="card"><div class="card-head"><h2>Закрыто за период</h2></div><div class="list">'+r.tasks.map(t=>'<div class="item"><div class="item-body" data-act="opentask" data-id="'+t[1]+'"><div class="item-title">'+esc(t[2])+'</div><div class="item-meta">'+dirChip(t[3])+'<span class="chip">'+esc(relDay(S.done[t[1]]))+'</span>'+(spentMin(t[1])?'<span class="chip">'+fmtMin(spentMin(t[1]))+' в работе</span>':'')+'</div></div></div>').join("")+'</div></section>';
  const L=S.log.filter(l=>l.act&&l.est).slice(-8).reverse();
  if(L.length)h+='<section class="card"><div class="card-head"><h2>Оценка и факт</h2><span class="t-sm muted">помогает планировать реалистичнее</span></div><div class="scrollx"><table class="table"><thead><tr><th>Задача</th><th class="r">Оценка</th><th class="r">Факт</th></tr></thead><tbody>'+L.map(l=>{const t=byId(l.id);return '<tr><td>'+esc(t?t[2]:l.id)+'</td><td class="r num">'+fmtMin(l.est)+'</td><td class="r num">'+fmtMin(l.act)+'</td></tr>'}).join("")+'</tbody></table></div></section>';
  return h;
}
function reviewsList(){
  const t=today(),wk=weekKey(t),mk=monthKey(t),ev=(S.days[t]||{}).eve;
  let h='<div class="grid2">';
  h+='<section class="card"><div class="t-cap">Каждый день · 2 минуты</div><h2 class="t-sub" style="margin:4px 0">Итог дня</h2><div class="t-sm muted">Сделанное, время, мысли, перенос на завтра.</div><div class="row" style="margin-top:12px"><button class="btn sm" data-act="evening">'+(ev?"Изменить итог":"Подвести итог")+'</button></div></section>';
  h+='<section class="card"><div class="t-cap">Воскресенье · 10–15 минут</div><h2 class="t-sub" style="margin:4px 0">Итог недели</h2><div class="t-sm muted">'+esc(fmtDay(wk))+' — '+esc(fmtDay(addD(wk,6)))+(S.reviews.w[wk]?' · сохранён':'')+'</div><div class="row" style="margin-top:12px"><button class="btn sm" data-act="review" data-k="w" data-key="'+wk+'">'+(S.reviews.w[wk]?"Открыть":"Начать")+'</button><button class="btn ghost sm" data-act="review" data-k="w" data-key="'+addD(wk,-7)+'">Прошлая неделя</button></div></section>';
  h+='</div><section class="card accent"><div class="t-cap">Раз в месяц · главный разбор</div><h2 class="t-sub" style="margin:4px 0">Итог месяца: '+esc(monthName(mk))+'</h2><div class="t-sm muted">Реальный прогресс, цели, сроки, проблемы, деньги и решение: идём дальше, меняем план или ставим паузу.</div><div class="row" style="margin-top:12px"><button class="btn light sm" data-act="review" data-k="m" data-key="'+mk+'">'+(S.reviews.m[mk]?"Открыть":"Начать разбор")+'</button><button class="btn ghost sm" style="color:#fff" data-act="review" data-k="m" data-key="'+prevMonth(mk)+'">'+esc(cap(MON[+prevMonth(mk).slice(5)-1]))+'</button></div></section>';
  const items=[];
  Object.keys(S.reviews.m).forEach(k=>items.push({t:"m",k,on:S.reviews.m[k].on||k,s:S.reviews.m[k].a&&S.reviews.m[k].a.score,name:"Месяц: "+monthName(k)}));
  Object.keys(S.reviews.w).forEach(k=>items.push({t:"w",k,on:S.reviews.w[k].on||k,s:S.reviews.w[k].a&&S.reviews.w[k].a.score,name:"Неделя: "+fmtDay(k)+" — "+fmtDay(addD(k,6))}));
  Object.keys(S.days).forEach(k=>{const e=S.days[k].eve;if(e)items.push({t:"d",k,on:k,name:"День: "+fmtDayW(k),txt:[e.feel,e.text].filter(Boolean).join(" · ")})});
  items.sort((a,b)=>a.on<b.on?1:-1);
  h+='<section class="card"><div class="card-head"><h2>История разборов</h2></div>'+(items.length?'<div class="list">'+items.slice(0,30).map(x=>'<div class="item"><div class="item-body" data-act="'+(x.t==="d"?"day":"review")+'" data-k="'+x.t+'" data-key="'+x.k+'" data-d="'+x.k+'"><div class="item-title">'+esc(x.name)+'</div>'+(x.txt?'<div class="item-next">'+esc(x.txt)+'</div>':'')+(x.s?'<div class="item-meta"><span class="chip">оценка '+x.s+(x.t==="m"?"/10":"/5")+'</span></div>':'')+'</div>'+ic("right").replace("<svg",'<svg width="18" height="18" style="color:var(--ink-3);flex:none;margin-top:2px"')+'</div>').join("")+'</div>':'<div class="t-sm muted">Пока нет сохранённых итогов.</div>')+'</section>';
  return h;
}
function pathView(){
  const cs=curStage(),got=ACH.filter(a=>S.ach[a[0]]).length;
  let h='<section class="card"><div class="card-head"><div><h2>Путь к запуску</h2><div class="t-sm muted" style="margin-top:2px">Каждый пройденный этап открывает новую локацию.</div></div></div><div class="trail">';
  STAGES.forEach((s,i)=>{const p=stageProg(i),open=i<=cs,dn=stageDone(i);
    h+='<div class="loc'+(open?"":" locked")+(i===cs?" cur":"")+'">'+SCENE.render(i,{id:"loc",small:true,chars:i===cs,label:s.place})+'<div class="lb"><div class="t-cap">'+(i+1)+' · '+esc(s.season)+'</div><b>'+esc(s.place)+'</b><div class="t-sm muted">'+esc(s.n)+' · '+(dn?'пройдено':i===cs?'сейчас здесь, '+p.n+' из '+p.all:'откроется после этапа «'+esc(STAGES[i-1].n)+'»')+'</div></div></div>'});
  h+='</div></section>';
  h+='<section class="card"><div class="card-head"><h2>Достижения</h2><span class="t-sm muted">'+got+' из '+ACH.length+'</span></div><div class="t-sm muted" style="margin-bottom:6px">Только за настоящие результаты: этапы, ключевые шаги к запуску, часы работы и регулярные разборы.</div>';
  h+=ACH.map(a=>{const on=!!S.ach[a[0]];return '<div class="ach'+(on?"":" off")+'">'+SCENE.medal(on,a[1])+'<div class="grow"><b>'+esc(a[2])+'</b><div class="t-sm muted">'+esc(a[3])+(on?' · '+esc(fmtDay(S.ach[a[0]])):'')+'</div></div></div>'}).join("");
  return h+'</section>';
}

/* ================= Настройки ================= */
function syncLabel(){return {ok:"Сохранено в таблице",sync:"Синхронизация…",err:"Нет связи с таблицей",idle:"Таблица подключена",off:"Только на этом устройстве"}[SYNC.st]||""}
function viewSettings(){
  let h='<div class="stack"><div class="pagehead"><div><h1 class="t-page">Настройки</h1><div class="t-sm muted">Синхронизация, напоминания и данные</div></div></div>';
  h+='<section class="card"><div class="card-head"><h2>Синхронизация между устройствами</h2></div>';
  if(!SYNC.url){
    h+='<p class="t-sm ink2">Сейчас данные хранятся только в этом браузере. Чтобы MacBook и телефон показывали одно и то же, подключите Google-таблицу «INWARD — второй мозг»: вставьте адрес веб-приложения Apps Script или код INWARD-… с другого устройства.</p><div class="field" style="margin-top:12px"><input class="input" id="syncIn" placeholder="https://script.google.com/… или INWARD-…" autocomplete="off"></div><div class="row" style="margin-top:10px"><button class="btn sm" data-act="syncset">Подключить</button></div>';
  }else{
    h+='<dl class="kv"><dt>Статус</dt><dd><span class="syncdot '+(SYNC.st==="err"?"err":SYNC.st==="sync"?"sync":"ok")+'"></span> '+esc(syncLabel())+'</dd><dt>Последний обмен</dt><dd>'+(SYNC.last?TF.format(new Date(SYNC.last)):"—")+'</dd></dl>'+(SYNC.st==="err"?'<p class="t-sm" style="color:var(--danger);margin-top:8px">'+esc(SYNC.err)+'. Данные сохранены на устройстве и уйдут в таблицу при следующей связи.</p>':'')+
     '<p class="t-sm muted" style="margin-top:10px">Изменения отправляются через пару секунд после сохранения. При открытии и каждые 5 минут приложение забирает более свежую версию из таблицы. Если работать одновременно на двух устройствах, сохранится последняя версия.</p>'+
     '<div class="row" style="margin-top:12px"><button class="btn secondary sm" data-act="syncnow">'+ic("sync")+'Синхронизировать</button><button class="btn secondary sm" data-act="paircopy">'+ic("copy")+'Код для другого устройства</button><button class="btn danger sm" data-act="syncoff">Отключить</button></div>';
  }
  h+='</section>';
  const nOn=notifOn(),perm=("Notification" in window)?Notification.permission:"unsupported";
  h+='<section class="card"><div class="card-head"><h2>Напоминания</h2></div>'+
   '<p class="t-sm ink2"><b>Основной способ — Google Календарь.</b> Там уже настроены события: «INWARD · утро» каждый день в 10:00, «итог дня» в 23:00, «итог недели» по воскресеньям в 19:00 и «большой разбор месяца» в последний день месяца в 15:00. Они приходят на телефон и Mac, даже когда сайт закрыт.</p>'+
   '<p class="t-sm ink2" style="margin-top:8px"><b>Уведомления браузера</b> — дополнительно. Работают, только пока INWARD открыт (вкладка или иконка на экране «Домой»): напомнят о таймере, утреннем выборе задач и итоге дня. Без собственного сервера сайт не может присылать уведомления, когда он закрыт.</p>'+
   '<div class="row" style="margin-top:12px">'+(perm==="unsupported"?'<span class="t-sm muted">Этот браузер не поддерживает уведомления. На iPhone они работают только у иконки на экране «Домой» (iOS 16.4+).</span>':'<label class="check"><input type="checkbox" data-act="notif"'+(nOn&&perm==="granted"?" checked":"")+'> Уведомления, пока сайт открыт</label>'+(perm==="denied"?'<span class="t-sm" style="color:var(--danger)">Запрещены в настройках браузера</span>':''))+'</div>'+
   '<div class="row" style="margin-top:12px"><button class="btn secondary sm" data-act="ics">'+ic("cal")+'Файл .ics для другого календаря</button></div></section>';
  h+='<section class="card"><div class="card-head"><h2>Срок запуска</h2></div><div class="row"><input class="input" type="date" id="launchIn" value="'+esc(launchDate())+'" style="max-width:220px"><button class="btn secondary sm" data-act="launchsave">Сохранить</button></div><div class="hint" style="margin-top:6px">Используется для обратного отсчёта и прогноза темпа. Сроки этапов меняются в месячном разборе.</div></section>';
  h+='<section class="card"><div class="card-head"><h2>Данные</h2></div><p class="t-sm ink2">Копия всех данных одним файлом: задачи, статусы, записи, сессии, итоги, расходы. Хранится у вас и восстанавливается кнопкой ниже.</p><div class="row" style="margin-top:12px"><button class="btn secondary sm" data-act="export">Скачать копию</button><label class="btn secondary sm" style="cursor:pointer">Восстановить из файла<input type="file" id="importIn" accept="application/json,.json" hidden></label><button class="btn ghost sm" data-act="copyclaude">'+ic("copy")+'Сводка для Claude</button></div></section>';
  h+='<section class="card flat"><div class="t-sm muted">INWARD '+VERSION+'. Сайт работает в браузере и как приложение на экране «Домой» (Safari → Поделиться → На экран «Домой»). Интерфейс открывается без интернета после первого визита; синхронизация с таблицей — при подключении.</div></section>';
  return h+'</div>';
}

/* ================= Панель таймера ================= */
function timerBar(){
  const el=$("timerbar"),t=S.timer;
  if(!t||(ui.sheet&&ui.sheet.kind==="timer")){el.innerHTML="";return}
  const it=item(t.id);
  el.innerHTML='<div class="timerbar'+(t.run?"":" paused")+'" role="region" aria-label="Фокус-таймер"><button class="tb-main" data-act="opentimer"><span class="tb-name">'+(t.run?"В работе":"Пауза")+' · '+esc(it?it.name:"")+'</span><span class="tb-time" data-clock>'+fmtClock(tMs())+'</span></button>'+
   '<button class="iconbtn" data-act="'+(t.run?"tpause":"tresume")+'" aria-label="'+(t.run?"Пауза":"Продолжить")+'">'+ic(t.run?"pause":"play")+'</button><button class="iconbtn" data-act="tstop" aria-label="Завершить сессию">'+ic("stop")+'</button></div>';
}
function tick(){
  if(!S)return;
  if(ui.lastDay&&ui.lastDay!==today()){ui.lastDay=today();if(!ui.sheet)render()}
  const t=S.timer;if(!t)return;
  const ms=tMs();
  document.querySelectorAll("[data-clock]").forEach(e=>e.textContent=fmtClock(ms));
  const ring=document.querySelector("[data-ring]");
  if(ring&&t.goal){const c=+ring.dataset.c;ring.setAttribute("stroke-dasharray",(c*Math.min(1,ms/t.goal)).toFixed(1)+" "+c)}
  const left=document.querySelector("[data-left]");
  if(left&&t.goal)left.textContent=ms<t.goal?"осталось "+fmtClock(t.goal-ms):"цель достигнута";
  if(t.goal&&t.run&&ms>=t.goal&&!t.rang){t.rang=1;save(true);const it=item(t.id);notify("Время вышло","«"+(it?it.name:"")+"»: "+fmtMin(t.goal/60000)+" позади. Можно завершить сессию или продолжить.","timer");toast("Время вышло: "+fmtMin(t.goal/60000)+". Таймер продолжает считать.");try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(x){}}
  document.title=(t.run?fmtClock(ms)+" · ":"")+"INWARD";
}

/* ================= Модальные окна ================= */
function openSheet(o){
  ui.sheet=o;const m=$("modal");
  const head=o.noHead?"":'<div class="sheet-head"><div class="grow">'+(o.cap?'<div class="t-cap">'+esc(o.cap)+'</div>':'')+'<h2 id="sheetTitle">'+esc(o.title||"")+'</h2>'+(o.sub?'<div class="t-sm muted" style="margin-top:4px">'+o.sub+'</div>':'')+'</div><button class="iconbtn" data-act="close" aria-label="Закрыть">'+ic("close")+'</button></div>';
  m.innerHTML='<div class="sheet" role="dialog" aria-modal="true"'+(o.noHead?' aria-label="Сообщение"':' aria-labelledby="sheetTitle"')+'>'+head+o.html+'</div>';
  m.hidden=false;document.body.classList.add("noscroll");
  m.querySelectorAll("[data-draft]").forEach(el=>{const k=el.dataset.draft;if(ui.draft[k]!=null)el.value=ui.draft[k]});
  if(!o.keepScroll){const s=m.querySelector(".sheet");if(s)s.scrollTop=0}
  timerBar();
}
function closeSheet(){const k=ui.sheet&&ui.sheet.kind;ui.sheet=null;const m=$("modal");m.hidden=true;m.innerHTML="";document.body.classList.remove("noscroll");timerBar();if(k==="celebrate"&&ui.celebQ.length)nextCeleb()}
function refreshSheet(){const s=ui.sheet;if(!s||!s.re)return;const sc=$("modal").querySelector(".sheet"),top=sc?sc.scrollTop:0;s.re();const sc2=$("modal").querySelector(".sheet");if(sc2)sc2.scrollTop=top}

/* карточка задачи */
function openTask(id){
  const t=byId(id);if(!t)return;
  const re=()=>openTask(id);
  const dn=isDone(t),run=S.timer&&S.timer.id===id,pd=plannedOn(id),notes=S.diary.filter(n=>n.task===id).slice().reverse(),mats=MAT.map((m,i)=>[m,i]).filter(x=>x[0][3]===id);
  let h='<div class="item-meta" style="margin-top:-6px">'+dirChip(t[3])+'<span class="chip'+(t[4]===1?" block":"")+'">'+PRIO[t[4]]+'</span><span class="chip">этап '+(t[0]+1)+': '+esc(STAGES[Math.min(t[0],5)].n)+'</span>'+(t[8]?'<span class="chip">своя задача</span>':'')+(dn?'<span class="chip ok">'+(isPre(t)?"сделано до приложения":"сделано "+esc(relDay(S.done[id])))+'</span>':'')+'</div>';
  if(!isPre(t))h+='<div class="row" style="margin-top:16px">'+(dn?'<button class="btn secondary" data-act="toggle" data-id="'+id+'">Вернуть в работу</button>':'<button class="btn" data-act="toggle" data-id="'+id+'">'+ic("check")+'Задача выполнена</button><button class="btn secondary" data-act="'+(run?"opentimer":"timer")+'" data-id="'+id+'">'+ic(run?"pause":"play")+(run?"Таймер идёт":"Запустить таймер")+'</button>')+'</div>';
  if(t[6].length){
    h+='<div class="section"><span class="t-cap">Шаги · '+t[6].filter((_,i)=>S.subs[id+":"+i]).length+' из '+t[6].length+'</span><div class="list">'+t[6].map((s,i)=>{const on=!!S.subs[id+":"+i];return '<div class="item'+(on?" done":"")+'" style="padding:9px 0"><button class="tick sq'+(on?" on":"")+'" data-act="sub" data-id="'+id+'" data-i="'+i+'" aria-label="Шаг: '+esc(s)+'"'+(isPre(t)?" disabled":"")+'>'+TICK+'</button><div class="item-body" data-act="sub" data-id="'+id+'" data-i="'+i+'"><div class="item-title">'+esc(s)+'</div></div></div>'}).join("")+'</div></div>';
  }
  if(!dn){
    h+='<div class="section"><span class="t-cap">Когда</span><div class="t-sm" style="margin-bottom:8px">'+(pd?'Запланировано на <b>'+esc(relDay(pd))+'</b>':'Не запланировано')+'</div><div class="row"><button class="btn secondary sm" data-act="planon" data-id="'+id+'" data-d="'+today()+'">Сегодня</button><button class="btn secondary sm" data-act="planon" data-id="'+id+'" data-d="'+addD(today(),1)+'">Завтра</button><input class="input" type="date" id="planDate" min="'+today()+'" value="'+(pd||"")+'" style="width:auto;min-height:32px;padding:4px 8px;font-size:14px" aria-label="Выбрать дату"><button class="btn ghost sm" data-act="planpick" data-id="'+id+'">Назначить</button>'+(pd?'<button class="btn danger sm" data-act="unplan" data-id="'+id+'">Убрать из календаря</button>':'')+'</div></div>';
  }
  h+='<div class="section"><span class="t-cap">Время</span><dl class="kv"><dt>Оценка</dt><dd><select class="select" id="estSel" data-act="est" data-id="'+id+'" style="min-height:30px;padding:2px 30px 2px 8px;font-size:14px;width:auto" aria-label="Оценка времени">'+[10,15,20,30,45,60,90,120,180,240].concat([estOf(t)]).filter((v,i,a)=>v&&a.indexOf(v)===i).sort((a,b)=>a-b).map(v=>'<option value="'+v+'"'+(v===estOf(t)?" selected":"")+'>'+fmtMin(v)+'</option>').join("")+'</select></dd><dt>В работе по таймеру</dt><dd>'+fmtMin(spentMin(id))+' · '+S.sess.filter(x=>x.id===id).length+' '+plural(S.sess.filter(x=>x.id===id).length,"сессия","сессии","сессий")+'</dd></dl></div>';
  if(mats.length)h+='<div class="section"><span class="t-cap">Материалы к задаче</span><div class="list">'+mats.map(x=>matRow(x[0],x[1])).join("")+'</div></div>';
  h+='<div class="section"><span class="t-cap">Заметки к задаче</span><textarea class="textarea" id="tnote" data-draft="tnote-'+id+'" rows="2" placeholder="Вывод, вопрос, договорённость"></textarea><div class="row between" style="margin-top:8px"><select class="select" id="tnoteK" style="width:auto;min-height:32px;padding:2px 30px 2px 8px;font-size:14px" aria-label="Тип записи">'+NOTE_KINDS.concat(["решение"]).map(k=>'<option>'+k+'</option>').join("")+'</select><button class="btn sm" data-act="tnsave" data-id="'+id+'">Сохранить</button></div>'+(notes.length?'<div style="margin-top:8px">'+notes.map(noteRow).join("")+'</div>':'')+'</div>';
  if(t[8])h+='<div class="section"><button class="btn danger sm" data-act="delcustom" data-id="'+id+'">'+ic("trash")+'Удалить свою задачу</button></div>';
  openSheet({kind:"task",title:t[2],cap:"Задача",html:h,re,keepScroll:!!(ui.sheet&&ui.sheet.kind==="task")});
}

/* выбор задач на дату */
function openPicker(d){
  const re=()=>openPicker(d),have=planOf(d),cs=curStage();
  const row=(id,name,meta)=>{const on=have.indexOf(id)>=0;return '<div class="item"><button class="tick'+(on?" on":"")+'" data-act="pick" data-id="'+id+'" data-d="'+d+'" aria-label="'+(on?"Убрать":"Добавить")+': '+esc(name)+'">'+TICK+'</button><div class="item-body" data-act="pick" data-id="'+id+'" data-d="'+d+'"><div class="item-title">'+esc(name)+'</div><div class="item-meta">'+meta+'</div></div></div>'};
  const open=T.filter(t=>!isDone(t)),cur=open.filter(t=>t[0]===cs||t[8]).sort((a,b)=>a[4]-b[4]),nxt=open.filter(t=>t[0]>cs&&!t[8]).sort((a,b)=>(a[0]-b[0])||(a[4]-b[4]));
  const tm=t=>dirChip(t[3])+(t[4]===1?'<span class="chip block">блокирует путь</span>':'')+'<span class="chip">~'+fmtMin(remainMin(t))+'</span>'+(plannedOn(t[1])&&plannedOn(t[1])!==d?'<span class="chip ok">'+esc(relDay(plannedOn(t[1])))+'</span>':'');
  let h='<div class="section" style="margin-top:0"><span class="t-cap">Текущий этап: '+esc(STAGES[cs].n)+'</span><div class="list">'+(cur.length?cur.map(t=>row(t[1],t[2],tm(t))).join(""):'<div class="t-sm muted">Все задачи этапа сделаны.</div>')+'</div></div>';
  if(nxt.length)h+='<details class="fold section"><summary>Следующие этапы</summary><div class="list" style="margin-top:6px">'+nxt.map(t=>row(t[1],t[2],tm(t)+'<span class="chip">этап '+(t[0]+1)+'</span>')).join("")+'</div></details>';
  h+='<details class="fold section"><summary>Маленькие шаги (1–10 минут)</summary><div class="list" style="margin-top:6px">'+MIN.map(m=>row(m[0],m[1],'<span class="chip">~'+m[2]+' мин</span>')).join("")+'</div></details>';
  h+='<div class="sheet-foot"><button class="btn" data-act="close">Готово</button><button class="btn secondary" data-act="newtask" data-d="'+d+'">'+ic("plus")+'Новая своя задача</button></div>';
  openSheet({kind:"picker",title:"Задачи на "+relDay(d),cap:cap(fmtDayW(d)),html:h,re,keepScroll:!!(ui.sheet&&ui.sheet.kind==="picker")});
}

/* меню строки плана */
function openItemMenu(id,d){
  const it=item(id);if(!it)return;
  const t=today();
  let h='<div class="stack-sm">';
  if(it.kind==="task")h+='<button class="btn secondary block" data-act="opentask" data-id="'+id+'">Открыть задачу</button>';
  if(!itemDoneOn(id,d)){
    h+='<div class="t-cap" style="margin-top:8px">Перенести</div><div class="row">'+(d!==t?'<button class="btn secondary sm" data-act="move" data-id="'+id+'" data-d="'+d+'" data-to="'+t+'">На сегодня</button>':'')+'<button class="btn secondary sm" data-act="move" data-id="'+id+'" data-d="'+d+'" data-to="'+addD(d>=t?d:t,1)+'">На '+esc(relDay(addD(d>=t?d:t,1)))+'</button><button class="btn secondary sm" data-act="move" data-id="'+id+'" data-d="'+d+'" data-to="'+addD(d>=t?d:t,2)+'">На '+esc(fmtDay(addD(d>=t?d:t,2)))+'</button></div>'+
    '<div class="row"><input class="input" type="date" id="moveDate" min="'+t+'" style="width:auto;min-height:36px;padding:4px 8px;font-size:15px" aria-label="Другая дата"><button class="btn secondary sm" data-act="movepick" data-id="'+id+'" data-d="'+d+'">Перенести на дату</button></div>';
  }
  h+='<div class="divider"></div><button class="btn danger block" data-act="unplanday" data-id="'+id+'" data-d="'+d+'">Убрать из плана на '+esc(relDay(d))+'</button></div>';
  openSheet({kind:"menu",title:it.name,cap:relDay(d),html:h});
}

/* день из календаря */
function openDay(d){
  const re=()=>openDay(d),p=planOf(d),r=rangeStats(d,d),e=(S.days[d]||{}).eve,ses=S.sess.filter(x=>x.d===d),notes=S.diary.filter(n=>n.d===d);
  let h='<div class="stats" style="grid-template-columns:repeat(3,1fr)"><div class="stat"><b>'+fmtMin(r.min)+'</b><span>в работе</span></div><div class="stat"><b>'+r.tasks.length+'</b><span>задач закрыто</span></div><div class="stat"><b>'+(r.steps)+'</b><span>шагов</span></div></div>';
  h+='<div class="section"><div class="row between"><span class="t-cap">План</span><button class="btn ghost sm" data-act="picker" data-d="'+d+'">'+ic("plus")+'Добавить</button></div>'+(p.length?'<div class="list">'+p.map(id=>itemRow(id,{d,plan:true,noTimer:d!==today()})).join("")+'</div>':'<div class="t-sm muted">Ничего не запланировано.</div>')+'</div>';
  if(ses.length)h+='<div class="section"><span class="t-cap">Сессии</span><div class="list">'+ses.map(x=>'<div class="item" style="padding:8px 0"><div class="item-body"><div class="item-title">'+esc(x.n)+'</div></div><span class="t-sm muted num">'+TF.format(new Date(x.t-x.ms))+' · '+fmtMin(x.ms/60000)+'</span></div>').join("")+'</div></div>';
  if(e)h+='<div class="section"><span class="t-cap">Итог дня</span>'+(e.feel?'<div class="chips" style="margin-bottom:6px"><span class="chip">'+esc(e.feel)+'</span></div>':'')+(e.text?'<div class="note-text">'+esc(e.text)+'</div>':'')+(e.q?'<div class="t-sm ink2" style="margin-top:4px"><b>Непонятно:</b> '+esc(e.q)+'</div>':'')+(e.help?'<div class="t-sm ink2" style="margin-top:4px"><b>Поможет завтра:</b> '+esc(e.help)+'</div>':'')+'</div>';
  if(notes.length)h+='<div class="section"><span class="t-cap">Записи</span>'+notes.map(noteRow).join("")+'</div>';
  if(d===today())h+='<div class="section"><button class="btn secondary sm" data-act="evening">'+(e?"Изменить итог дня":"Подвести итог дня")+'</button></div>';
  openSheet({kind:"day",title:cap(fmtDayW(d)),cap:d===today()?"Сегодня":"День",html:h,re,keepScroll:!!(ui.sheet&&ui.sheet.kind==="day")});
}

/* окно таймера */
function openTimer(){
  const t=S.timer;if(!t){closeSheet();return}
  const it=item(t.id),c=2*Math.PI*96,ms=tMs();
  let h='';
  if(t.goal){h+='<div class="ring"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="96" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle data-ring data-c="'+c.toFixed(1)+'" cx="110" cy="110" r="96" fill="none" stroke="var(--green)" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+(c*Math.min(1,ms/t.goal)).toFixed(1)+' '+c.toFixed(1)+'"/></svg><div class="clock"><span data-clock>'+fmtClock(ms)+'</span><small data-left></small></div></div>'}
  else h+='<div class="clock" data-clock style="margin:18px 0 8px">'+fmtClock(ms)+'</div>';
  h+='<div class="t-sm muted" style="text-align:center;margin-top:6px">'+(t.run?"Идёт":"На паузе")+(it&&it.kind==="task"&&nextSub(it.t)?' · следующий шаг: '+esc(nextSub(it.t)):'')+'</div>';
  h+='<div class="section"><span class="t-cap">Цель сессии</span><div class="chips">'+[[0,"без ограничения"],[15,"15 мин"],[25,"25 мин"],[45,"45 мин"],[60,"60 мин"],[90,"90 мин"]].map(g=>'<button class="fchip" data-act="tgoal" data-v="'+g[0]+'" aria-pressed="'+((t.goal||0)===g[0]*60000)+'">'+g[1]+'</button>').join("")+'</div></div>';
  h+='<div class="sheet-foot">'+(t.run?'<button class="btn secondary lg" data-act="tpause">'+ic("pause")+'Пауза</button>':'<button class="btn secondary lg" data-act="tresume">'+ic("play")+'Продолжить</button>')+'<button class="btn lg" data-act="tstop">'+ic("stop")+'Завершить сессию</button></div>';
  openSheet({kind:"timer",title:it?it.name:"Фокус",cap:"Фокус-таймер",html:h,re:openTimer});
  tick();
}
function afterSession(id,ms){
  const it=item(id);
  let h='<p class="ink2">Записали <b>'+fmtMin(ms/60000)+'</b>'+(it&&it.kind!=="free"?' по задаче «'+esc(it.name)+'»':'')+'.</p>';
  if(it&&it.kind==="task"&&!isDone(it.t))h+='<label class="check" style="margin-top:14px"><input type="checkbox" id="asDone"> Задача выполнена</label>';
  if(it&&it.kind==="min")h+='<label class="check" style="margin-top:14px"><input type="checkbox" id="asDone" checked> Шаг сделан</label>';
  h+='<div class="field" style="margin-top:14px"><label class="label" for="asNote">Короткий вывод (необязательно)</label><textarea class="textarea" id="asNote" rows="3" placeholder="Что получилось, что дальше"></textarea></div>';
  h+='<div class="sheet-foot"><button class="btn" data-act="assave" data-id="'+id+'">Сохранить</button><button class="btn ghost" data-act="close">Пропустить</button></div>';
  openSheet({kind:"after",title:"Сессия завершена",cap:"Фокус-таймер",html:h});
}

/* новая своя задача */
function openNewTask(o){
  o=o||{};
  let h='<div class="stack-sm"><div class="field"><label class="label" for="ntName">Название</label><input class="input" id="ntName" placeholder="Например: написать цеху на Чиланзаре"></div>'+
  '<div class="grid2" style="gap:10px"><div class="field"><label class="label" for="ntDir">Направление</label><select class="select" id="ntDir">'+DIR_LIST.map(d=>'<option>'+d+'</option>').join("")+'</select></div>'+
  '<div class="field"><label class="label" for="ntEst">Сколько займёт</label><select class="select" id="ntEst">'+[10,15,20,30,45,60,90,120].map(m=>'<option value="'+m+'"'+(m===30?" selected":"")+'>'+fmtMin(m)+'</option>').join("")+'</select></div>'+
  '<div class="field"><label class="label" for="ntStage">Этап</label><select class="select" id="ntStage">'+STAGES.map((s,i)=>'<option value="'+i+'"'+(i===(o.s!=null?o.s:curStage())?" selected":"")+'>'+(i+1)+'. '+esc(s.n)+'</option>').join("")+'</select></div>'+
  '<div class="field"><label class="label" for="ntDate">Запланировать на</label><input class="input" type="date" id="ntDate" min="'+today()+'" value="'+(o.d||"")+'"></div></div></div>';
  h+='<div class="sheet-foot"><button class="btn" data-act="ntsave">Добавить задачу</button><button class="btn ghost" data-act="close">Отмена</button></div>';
  openSheet({kind:"newtask",title:"Своя задача",cap:"План",html:h});
  setTimeout(()=>{const i=$("ntName");if(i)i.focus()},50);
}

/* заметка к материалу */
function openMatNote(i){
  const m=MAT[i],r=S.mats[m[2]]||{};
  let h='<div class="item-meta" style="margin-top:-6px"><span class="chip">'+esc(m[1])+'</span><span class="chip">этап '+(m[0]+1)+'</span></div><p class="t-sm ink2" style="margin-top:10px">'+esc(m[4])+'</p>';
  if(m[1]==="поиск"){const qs=String(m[2]).match(/«([^»]+)»/g)||[];if(qs.length)h+='<div class="row" style="margin-top:10px">'+qs.map(q=>{const s=q.slice(1,-1);return '<a class="btn secondary sm" target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent(s)+'">Искать: '+esc(s)+'</a>'}).join("")+'</div>'}
  h+='<div class="field section"><label class="label" for="mnText">Что узнала, что запомнилось, что применю</label><textarea class="textarea" id="mnText" rows="6">'+esc(r.note||"")+'</textarea></div>';
  h+='<label class="check" style="margin-top:12px"><input type="checkbox" id="mnDone"'+(r.done?" checked":"")+'> Изучено</label>';
  h+='<div class="sheet-foot"><button class="btn" data-act="mnsave" data-i="'+i+'">Сохранить</button><button class="btn ghost" data-act="close">Отмена</button></div>';
  openSheet({kind:"mat",title:m[2],cap:"Материал",html:h});
}
function openEditNote(id){
  const n=S.diary.find(x=>x.id===id);if(!n)return;
  let h='<div class="field"><label class="label" for="enText">'+(n.k==="решение"?"Решение":"Текст")+'</label><textarea class="textarea" id="enText" rows="5">'+esc(n.t)+'</textarea></div>';
  if(n.k==="решение")h+='<div class="field section"><label class="label" for="enWhy">Почему</label><textarea class="textarea" id="enWhy" rows="3">'+esc(n.why||"")+'</textarea></div><div class="field section"><label class="label" for="enRev">Когда пересмотреть</label><input class="input" id="enRev" value="'+esc(n.rev||"")+'"></div>';
  else h+='<div class="field section"><label class="label" for="enKind">Тип</label><select class="select" id="enKind">'+NOTE_KINDS.map(k=>'<option'+(k===n.k?" selected":"")+'>'+k+'</option>').join("")+'</select></div>';
  h+='<div class="sheet-foot"><button class="btn" data-act="ensave" data-id="'+esc(id)+'">Сохранить</button><button class="btn danger" data-act="endel" data-id="'+esc(id)+'">'+ic("trash")+'Удалить</button></div>';
  openSheet({kind:"note",title:n.k==="решение"?"Решение":"Запись",cap:fmtDayW(n.d),html:h});
}
function confirmSheet(title,text,act,data,btn){
  openSheet({kind:"confirm",title,html:'<p class="ink2">'+esc(text)+'</p><div class="sheet-foot"><button class="btn danger" style="background:var(--danger);color:#fff" data-act="'+act+'"'+Object.keys(data||{}).map(k=>' data-'+k+'="'+esc(data[k])+'"').join("")+'>'+esc(btn||"Удалить")+'</button><button class="btn ghost" data-act="close">Отмена</button></div>'});
}

/* ================= Итог дня ================= */
function openEvening(){
  const d=today(),day=dayRec(d),e=day.eve||{},r=rangeStats(d,d),plan=planOf(d);
  const open=plan.filter(id=>{const it=item(id);return it&&it.kind==="task"&&!itemDoneOn(id,d)});
  ui.eve={feel:e.feel||null};
  let h='<div class="card flat">';
  if(r.tasks.length||r.steps||r.min){
    h+='<div class="t-cap" style="margin-bottom:6px">Сделано</div>'+r.tasks.map(t=>'<div class="t-sm">✓ '+esc(t[2])+'</div>').join("")+S.minLog.filter(m=>m.d===d).map(m=>{const x=minById(m.id);return '<div class="t-sm">✓ '+esc(x?x[1]:m.id)+'</div>'}).join("")+(r.min?'<div class="t-sm muted" style="margin-top:6px">В работе по таймеру: '+fmtMin(r.min)+'</div>':'');
  }else h+='<div class="t-sm ink2">Сегодня по бренду без отмеченных действий. Так бывает — запишем, как прошёл день.</div>';
  h+='</div>';
  h+='<div class="section"><span class="t-cap">Самочувствие (необязательно)</span><div class="chips" id="eFeel">'+FEELS.map(f=>'<button class="fchip" data-act="efeel" data-v="'+esc(f)+'" aria-pressed="'+(ui.eve.feel===f)+'">'+esc(f)+'</button>').join("")+'</div></div>';
  h+='<div class="field section"><label class="label" for="eText">Мысли и выводы</label><textarea class="textarea" id="eText" rows="3" placeholder="Что заметила, что поняла, что сделаю иначе">'+esc(e.text||"")+'</textarea></div>';
  h+='<div class="field section"><label class="label" for="eQ">Что осталось непонятным (необязательно)</label><textarea class="textarea" id="eQ" rows="2" placeholder="Разберём на итоге недели или с Claude">'+esc(e.q||"")+'</textarea></div>';
  if(open.length){
    const tm=addD(d,1);
    h+='<div class="section"><span class="t-cap">Перенести на завтра</span><div class="stack-sm">'+open.map(id=>'<label class="check"><input type="checkbox" data-carry="'+id+'"'+(planOf(tm).includes(id)||!e.at?" checked":"")+'> '+esc(item(id).name)+'</label>').join("")+'</div></div>';
  }
  h+='<div class="sheet-foot"><button class="btn" data-act="esave">Сохранить итог</button><button class="btn ghost" data-act="close">Позже</button></div>';
  openSheet({kind:"evening",title:"Итог дня",cap:cap(fmtDayW(d)),html:h});
}

/* ================= Итог недели ================= */
const WEEKQ=[["best","Что получилось лучше всего?"],["block","Какие были сложности? Что мешало?"],["learn","Что нового узнала: о ткани, людях, цифрах, себе?"],["focus","Главный приоритет следующей недели — одно предложение"]];
function openWeek(key){
  const to=addD(key,6),r=rangeStats(key,to),rv=S.reviews.w[key]||{},a=rv.a||{},nk=addD(key,7);
  ui.rv={kind:"w",key,score:a.score||null,prio:(S.weekPrio[nk]||[]).slice()};
  let h='<div class="stats"><div class="stat"><b>'+r.tasks.length+'</b><span>задач закрыто</span></div><div class="stat"><b>'+fmtMin(r.min)+'</b><span>в работе</span></div><div class="stat"><b>'+Object.keys(r.days).length+'</b><span>дней с делом</span></div><div class="stat"><b>'+(r.notes+r.decisions)+'</b><span>записей</span></div></div>';
  if(r.tasks.length)h+='<div class="section"><span class="t-cap">Выполнено</span>'+r.tasks.map(t=>'<div class="t-sm">✓ '+esc(t[2])+'</div>').join("")+'</div>';
  h+='<div class="section"><span class="t-cap">По направлениям</span>'+dirBars(r.dir)+'</div>';
  const ev=Object.keys(S.days).filter(d=>d>=key&&d<=to&&S.days[d].eve).sort();
  if(ev.length)h+='<details class="fold section"><summary>Вечерние записи недели ('+ev.length+')</summary><div style="margin-top:6px">'+ev.map(d=>{const e=S.days[d].eve;return '<div class="t-sm" style="margin-top:6px"><b>'+esc(fmtDay(d))+':</b> '+esc([e.feel,e.text,e.q].filter(Boolean).join(" · "))+'</div>'}).join("")+'</div></details>';
  h+=WEEKQ.map(q=>'<div class="field section"><label class="label" for="wq-'+q[0]+'">'+esc(q[1])+'</label><textarea class="textarea" id="wq-'+q[0]+'" data-q="'+q[0]+'" rows="2">'+esc(a[q[0]]||"")+'</textarea></div>').join("");
  const cand=candTasks().slice(0,10);
  h+='<div class="section"><span class="t-cap">Приоритеты на неделю '+esc(fmtDay(nk))+' — '+esc(fmtDay(addD(nk,6)))+' (до трёх)</span><div class="stack-sm" id="wPrio">'+cand.map(t=>'<label class="check"><input type="checkbox" data-prio="'+t[1]+'"'+(ui.rv.prio.includes(t[1])?" checked":"")+'> '+esc(t[2])+' <span class="t-xs muted">· '+esc(t[3])+'</span></label>').join("")+'</div></div>';
  h+='<div class="section"><span class="t-cap">Как в целом прошла неделя (1–5)</span><div class="chips">'+[1,2,3,4,5].map(i=>'<button class="fchip" data-act="score" data-v="'+i+'" aria-pressed="'+(ui.rv.score===i)+'">'+i+'</button>').join("")+'</div></div>';
  h+='<div class="sheet-foot"><button class="btn" data-act="wsave">Сохранить итог недели</button><button class="btn secondary" data-act="copysum" data-k="w">'+ic("copy")+'Для Claude</button></div>';
  openSheet({kind:"week",title:"Итог недели",cap:fmtDay(key)+" — "+fmtDay(to)+(rv.on?" · сохранён":""),html:h});
}

/* ================= Итог месяца ================= */
const MONTHQ=[["where","Где я сейчас по плану: впереди, по графику или отстаю — и почему"],["worked","Что работало и помогало"],["notworked","Проблемы и препятствия: что мешало, что не работало"],["fin","Финансовые вопросы"],["change","Что меняю в плане: задачи, порядок, сроки"],["focus","Главный фокус следующего месяца"],["claude","Вопросы и мысли для разбора с Claude"]];
const DECISIONS=["Идём дальше по плану","Корректируем план","Пауза"];
function openMonth(key){
  const from=monthFrom(key),to=monthTo(key),r=rangeStats(from,to),rv=S.reviews.m[key]||{},a=rv.a||{},prev=S.reviews.m[prevMonth(key)],pa=pace(),cs=curStage();
  const goals=(prev&&prev.a&&prev.a.goals)||[],gres=a.goalRes||{},total=S.fin.items.reduce((s,x)=>s+(+x.sum||0),0),b=+S.fin.budget||0;
  ui.rv={kind:"m",key,score:a.score||null,decision:a.decision||null,gres:Object.assign({},gres)};
  let h='<div class="t-sm ink2">Цель разбора — принять решения: что оставить, что поменять, куда идти дальше. Займёт 20–30 минут.</div>';
  h+='<div class="section"><span class="t-cap">1. Реальный прогресс</span><div class="stats"><div class="stat"><b>'+r.tasks.length+'</b><span>задач закрыто</span></div><div class="stat"><b>'+fmtMin(r.min)+'</b><span>в работе</span></div><div class="stat"><b>'+Object.keys(r.days).length+'</b><span>дней с делом</span></div><div class="stat"><b>'+r.mats.length+'</b><span>материалов</span></div></div>';
  if(r.tasks.length)h+='<div style="margin-top:10px">'+r.tasks.map(t=>'<div class="t-sm">✓ '+esc(t[2])+'</div>').join("")+'</div>';
  h+='<div class="card flat" style="margin-top:10px"><div class="t-sm"><b>Темп за последние 4 недели:</b> '+fmtMin(pa.wMin)+' и '+dec1(pa.wTasks)+' '+(pa.wTasks%1?"задачи":plural(pa.wTasks,"задача","задачи","задач"))+' в неделю.</div><div class="t-sm" style="margin-top:4px">До готовности к запуску (этапы 1–5) осталось <b>'+pa.open+' '+plural(pa.open,"задача","задачи","задач")+'</b>, около '+fmtMin(pa.remain)+' по оценкам.</div><div class="t-sm" style="margin-top:4px">'+(pa.weeksByTasks?'При текущем темпе это примерно <b>'+pa.weeksByTasks+' '+plural(pa.weeksByTasks,"неделя","недели","недель")+'</b>; до даты запуска ('+esc(fmtDay(launchDate()))+') — '+pa.toLaunch+' '+plural(pa.toLaunch,"неделя","недели","недель")+'. '+(pa.weeksByTasks>pa.toLaunch?'<b>Темпа не хватает: стоит сдвинуть срок или сократить объём.</b>':'Темпа хватает.'):'Темп пока не рассчитать: за 4 недели нет закрытых задач. До даты запуска — '+pa.toLaunch+' '+plural(pa.toLaunch,"неделя","недели","недель")+'.')+'</div></div></div>';
  h+='<div class="section"><span class="t-cap">2. Цели месяца</span>'+(goals.length?'<div class="stack-sm">'+goals.map((g,i)=>'<div class="row between nowrap"><span class="t-sm grow">'+esc(g)+'</span><div class="seg" role="group">'+[["y","достигнута"],["p","частично"],["n","нет"]].map(o=>'<button data-act="gres" data-i="'+i+'" data-v="'+o[0]+'" aria-pressed="'+(ui.rv.gres[i]===o[0])+'">'+o[1]+'</button>').join("")+'</div></div>').join("")+'</div>':'<div class="t-sm muted">Целей на этот месяц не было — их можно поставить ниже, на следующий.</div>')+'</div>';
  h+='<div class="section"><span class="t-cap">3. Сроки этапов</span><div class="t-sm muted" style="margin-bottom:8px">Если сроки нереалистичны — поменяйте их здесь. Исходный план сохраняется.</div><div class="stack-sm">'+STAGES.map((s,i)=>{const p=stageProg(i);return '<div class="row nowrap"><span class="t-sm grow">'+(i+1)+'. '+esc(s.n)+' <span class="muted">· '+p.n+'/'+p.all+(i===cs?' · сейчас':'')+'</span></span><input class="input" data-when="'+i+'" value="'+esc(stageWhen(i))+'" style="max-width:190px;min-height:34px;padding:4px 8px;font-size:14px" aria-label="Срок этапа '+esc(s.n)+'"></div>'}).join("")+'<div class="row nowrap"><span class="t-sm grow strong">Дата запуска</span><input class="input" type="date" id="mLaunch" value="'+esc(launchDate())+'" style="max-width:190px;min-height:34px;padding:4px 8px;font-size:14px"></div></div></div>';
  h+='<div class="section"><span class="t-cap">4. Деньги</span><dl class="kv"><dt>Потрачено за месяц</dt><dd>'+money(r.spend)+'</dd><dt>Потрачено всего</dt><dd>'+money(total)+'</dd>'+(b?'<dt>Осталось от бюджета</dt><dd>'+money(b-total)+'</dd><dt>Резерв 20%</dt><dd>'+(b-total>=b*.2?"не тронут":"<span style=\"color:var(--danger)\">затронут</span>")+'</dd>':'<dt>Бюджет</dt><dd>не указан</dd>')+'</dl></div>';
  h+='<div class="section"><span class="t-cap">5. Вопросы</span></div>'+MONTHQ.map(q=>'<div class="field" style="margin-top:12px"><label class="label" for="mq-'+q[0]+'">'+esc(q[1])+'</label><textarea class="textarea" id="mq-'+q[0]+'" data-q="'+q[0]+'" rows="2">'+esc(a[q[0]]||"")+'</textarea></div>').join("");
  h+='<div class="section"><span class="t-cap">6. Решение</span><div class="chips">'+DECISIONS.map(d=>'<button class="fchip" data-act="mdec" data-v="'+esc(d)+'" aria-pressed="'+(ui.rv.decision===d)+'">'+esc(d)+'</button>').join("")+'</div><div class="hint" style="margin-top:6px">Правило остановки: нет ни заказов, ни энергии.</div></div>';
  const g=a.goals||[];
  h+='<div class="section"><span class="t-cap">7. Цели на '+esc(MON[+nextMonth(key).slice(5)-1])+' (до трёх)</span><div class="stack-sm">'+[0,1,2].map(i=>'<input class="input" data-goal="'+i+'" value="'+esc(g[i]||"")+'" placeholder="Цель '+(i+1)+': конкретный результат">').join("")+'</div></div>';
  h+='<div class="section"><span class="t-cap">Оценка месяца (1–10)</span><div class="chips">'+[1,2,3,4,5,6,7,8,9,10].map(i=>'<button class="fchip" data-act="score" data-v="'+i+'" aria-pressed="'+(ui.rv.score===i)+'">'+i+'</button>').join("")+'</div></div>';
  h+='<div class="sheet-foot"><button class="btn" data-act="msave">Сохранить разбор</button><button class="btn secondary" data-act="copysum" data-k="m">'+ic("copy")+'Для Claude</button></div>';
  openSheet({kind:"month",title:"Итог месяца: "+monthName(key),cap:rv.on?"Сохранён "+fmtDay(rv.on):"Большой разбор",html:h});
}
function grabAnswers(){const a={};document.querySelectorAll("#modal [data-q]").forEach(t=>{a[t.dataset.q]=t.value.trim()});return a}
function summaryText(kind,key){
  const cs=curStage(),out=[];let from,to,a;
  if(kind==="m"){key=key||monthKey(today());from=monthFrom(key);to=monthTo(key);out.push("Итог месяца INWARD: "+monthName(key));a=(S.reviews.m[key]||{}).a||{}}
  else{key=key||weekKey(today());from=key;to=addD(key,6);out.push("Итог недели INWARD: "+fmtDay(from)+" — "+fmtDay(to));a=(S.reviews.w[key]||{}).a||{}}
  if(ui.sheet&&(ui.sheet.kind==="week"||ui.sheet.kind==="month")){a=Object.assign({},a,grabAnswers());if(ui.rv&&ui.rv.score)a.score=ui.rv.score;if(ui.rv&&ui.rv.decision)a.decision=ui.rv.decision}
  const r=rangeStats(from,to);out.push("");
  out.push("Дней с делом: "+Object.keys(r.days).length+", в работе по таймеру: "+fmtMin(r.min)+", задач закрыто: "+r.tasks.length+", маленьких шагов: "+r.steps+".");
  if(r.tasks.length)out.push("Закрыто: "+r.tasks.map(t=>t[2]).join("; "));
  if(r.mats.length)out.push("Изучено: "+r.mats.map(m=>m[2]).join("; "));
  const ds=Object.keys(r.dir);if(ds.length)out.push("Время по направлениям: "+ds.map(c=>c+" "+fmtMin(r.dir[c])).join(", "));
  if(r.spend)out.push("Расходы за период: "+money(r.spend));
  out.push("Сейчас этап "+(cs+1)+" «"+STAGES[cs].n+"» (срок: "+stageWhen(cs)+"), сделано "+stageProg(cs).n+" из "+stageProg(cs).all+". Дата запуска: "+fmtDay(launchDate())+".");
  if(kind==="m"){const p=pace();out.push("Темп за 4 недели: "+fmtMin(p.wMin)+" и "+dec1(p.wTasks)+" задач в неделю; до готовности к запуску осталось "+p.open+" задач (~"+fmtMin(p.remain)+").")}
  if(a.score)out.push("Оценка: "+a.score+(kind==="m"?"/10":"/5"));
  if(a.decision)out.push("Решение: "+a.decision);
  (kind==="m"?MONTHQ:WEEKQ).forEach(q=>{if(a[q[0]])out.push(q[1]+" — "+a[q[0]])});
  if(kind==="m"&&a.goals&&a.goals.length)out.push("Цели на следующий месяц: "+a.goals.join("; "));
  const ev=Object.keys(S.days).filter(x=>x>=from&&x<=to&&S.days[x].eve).sort();
  if(ev.length){out.push("","Вечерние записи:");ev.forEach(x=>{const v=S.days[x].eve;out.push(fmtDay(x)+": "+[v.feel,v.text,v.q].filter(Boolean).join(" · "))})}
  const dec=S.diary.filter(n=>n.k==="решение"&&n.d>=from&&n.d<=to);
  if(dec.length){out.push("","Решения:");dec.forEach(n=>out.push(fmtDay(n.d)+": "+n.t+(n.why?" — "+n.why:"")))}
  return out.join("\n");
}
function copyText(t,msg){
  const fb=()=>{const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy")}catch(x){}ta.remove()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(fb);else fb();
  toast(msg||"Скопировано.");
}

/* ================= Тост ================= */
function toast(msg,action){
  const el=$("toast");clearTimeout(ui.toastT);
  el.innerHTML='<div class="toast" role="status"><span>'+esc(msg)+'</span>'+(action?'<button data-act="toastact">'+esc(action.label)+'</button>':'')+'</div>';
  ui.toastFn=action?action.fn:null;
  ui.toastT=setTimeout(()=>{el.innerHTML="";ui.toastFn=null},action?6000:3600);
}

/* ================= Уведомления (пока сайт открыт) ================= */
function notifOn(){try{return localStorage.getItem("inward-notify")==="1"}catch(x){return false}}
function notify(title,body,tag){
  if(!notifOn()||!("Notification" in window)||Notification.permission!=="granted")return;
  const o={body,tag:"inward-"+tag,icon:"icons/icon-192.png",badge:"icons/icon-192.png"};
  if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification(title,o)).catch(()=>{try{new Notification(title,o)}catch(x){}});
  else try{new Notification(title,o)}catch(x){}
}
function remindCheck(){
  if(!S||!notifOn())return;
  const d=today(),{h}=nowHM(),day=S.days[d]||{};let fired={};
  try{fired=JSON.parse(localStorage.getItem("inward-notified")||"{}")}catch(x){}
  const fire=(k,title,body)=>{if(fired[d+k])return;fired[d+k]=1;try{localStorage.setItem("inward-notified",JSON.stringify(fired))}catch(x){}notify(title,body,k)};
  if(h>=10&&h<22&&!day.at&&!day.skip&&!planOf(d).length)fire("m","INWARD · утро","Сколько времени есть на бренд сегодня? Подберём задачи за пару секунд.");
  if((h>=22||h<4)&&!day.eve)fire("e","INWARD · итог дня","Пара минут: что сделано, что перенести на завтра.");
  if(wdOf(d)===0&&h>=19&&!S.reviews.w[weekKey(d)])fire("w","INWARD · итог недели","10–15 минут на обзор недели и приоритеты.");
}
function icsFile(){
  const ev=(uidS,summary,rrule,start,desc)=>["BEGIN:VEVENT","UID:"+uidS+"@inward","DTSTAMP:20261202T000000Z","DTSTART;TZID=Asia/Tashkent:"+start,"DURATION:PT10M","RRULE:"+rrule,"SUMMARY:"+summary,"DESCRIPTION:"+desc,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+summary,"TRIGGER:PT0M","END:VALARM","END:VEVENT"].join("\r\n");
  const url=location.origin+location.pathname;
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//INWARD//RU","CALSCALE:GREGORIAN","BEGIN:VTIMEZONE","TZID:Asia/Tashkent","BEGIN:STANDARD","DTSTART:19700101T000000","TZOFFSETFROM:+0500","TZOFFSETTO:+0500","TZNAME:+05","END:STANDARD","END:VTIMEZONE",
    ev("morning","INWARD · утро: время и задачи","FREQ=DAILY","20261203T100000","Открой INWARD и выбери, сколько времени есть на бренд. "+url),
    ev("evening","INWARD · итог дня","FREQ=DAILY","20261203T230000","Пара минут: сделанное, мысли, перенос на завтра. "+url),
    ev("week","INWARD · итог недели","FREQ=WEEKLY;BYDAY=SU","20261206T190000","Обзор недели и приоритеты. "+url),
    ev("month","INWARD · большой разбор месяца","FREQ=MONTHLY;BYMONTHDAY=-1","20261231T150000","Прогресс, сроки, деньги, решения. "+url),
    "END:VCALENDAR"].join("\r\n");
}
function download(name,text,type){const b=new Blob([text],{type}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ================= Синхронизация с Google-таблицей ================= */
const SYNC={url:"",key:"",st:"off",msgs:[],t:0,busy:false,last:0,err:""};
function syncLoad(){try{const c=JSON.parse(localStorage.getItem("inward-sync")||"null");if(c&&c.url){SYNC.url=c.url;SYNC.key=c.key;SYNC.st="idle"}SYNC.msgs=JSON.parse(localStorage.getItem("inward-msgs")||"[]")}catch(x){}}
function syncSave(){try{localStorage.setItem("inward-sync",JSON.stringify({url:SYNC.url,key:SYNC.key}))}catch(x){}}
function pairCode(){return "INWARD-"+btoa(unescape(encodeURIComponent(SYNC.url+"|"+SYNC.key)))}
function syncSetup(v){
  v=(v||"").trim();
  if(/^INWARD-/.test(v)){try{const p=decodeURIComponent(escape(atob(v.slice(7)))).split("|");if(!/^https:\/\/script\.google\.com\//.test(p[0])||!p[1])throw 0;SYNC.url=p[0];SYNC.key=p[1]}catch(x){toast("Код не подошёл. Скопируйте его ещё раз целиком.");return}}
  else if(/^https:\/\/script\.google\.com\//.test(v)){SYNC.url=v;const a=new Uint8Array(18);crypto.getRandomValues(a);SYNC.key=Array.from(a,b=>b.toString(16).padStart(2,"0")).join("")}
  else{toast("Нужна ссылка вида https://script.google.com/… или код INWARD-…");return}
  syncSave();SYNC.st="idle";syncPull(true);render();
}
function syncPull(force){
  if(!SYNC.url)return Promise.resolve();
  SYNC.st="sync";navState();
  return fetch(SYNC.url+"?key="+encodeURIComponent(SYNC.key)+"&t="+Date.now()).then(r=>r.json()).then(o=>{
    if(!o.ok)throw new Error(o.err||"ошибка");
    let changed=false;
    if(o.msgs){if(JSON.stringify(o.msgs)!==JSON.stringify(SYNC.msgs))changed=true;SYNC.msgs=o.msgs;try{localStorage.setItem("inward-msgs",JSON.stringify(o.msgs))}catch(x){}}
    if(o.state){const r=JSON.parse(o.state);if(r&&r.v===1&&(o.at||0)>localAt()){
      if(S.timer&&!r.timer)r.timer=S.timer; /* не теряем идущий таймер этого устройства */
      S=merge(r);fixState();try{localStorage.setItem("inward-game",JSON.stringify(S));localStorage.setItem("inward-game-at",String(o.at))}catch(x){}changed=true}}
    if(!o.state||(o.at||0)<localAt())syncPush();
    SYNC.st="ok";SYNC.last=Date.now();SYNC.err="";
    if(changed||force||ui.tab==="settings"){if(ui.sheet&&ui.sheet.re&&changed)refreshSheet();if(!ui.sheet||changed)render();else navState()}else navState();
    if(force)toast(changed?"Загружена свежая версия из таблицы.":"Синхронизировано.");
  }).catch(x=>{SYNC.st="err";SYNC.err=String(x&&x.message||x);if(/fetch|network|load/i.test(SYNC.err))SYNC.err="нет соединения";navState();if(force)toast("Не получилось связаться с таблицей: "+SYNC.err)});
}
function syncSchedule(){if(!SYNC.url)return;clearTimeout(SYNC.t);SYNC.t=setTimeout(syncPush,2500)}
function syncPush(){
  if(!SYNC.url)return;
  if(SYNC.busy){syncSchedule();return}
  SYNC.busy=true;SYNC.st="sync";navState();
  let tables;try{tables=sheetTables()}catch(x){tables=null}
  const body=JSON.stringify({key:SYNC.key,at:localAt()||Date.now(),state:JSON.stringify(S),tables});
  fetch(SYNC.url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body}).then(r=>r.json()).then(o=>{
    SYNC.busy=false;if(!o.ok)throw new Error(o.err||"ошибка");SYNC.st="ok";SYNC.last=Date.now();SYNC.err="";navState();
  }).catch(x=>{SYNC.busy=false;SYNC.st="err";SYNC.err=String(x&&x.message||x);if(/fetch|network|load/i.test(SYNC.err))SYNC.err="нет соединения";navState()});
}
/* Читаемые листы таблицы: их читает Claude и можно смотреть самой. */
function sheetTables(){
  const nm=id=>{const it=item(id);return it?it.name:id};
  const days=[["Дата","День","Время на бренд","План на день","Сделано","Минут с таймером","Самочувствие вечером","Выводы / как прошёл день","Что непонятно","Что поможет завтра","На завтра"]];
  const ks={};Object.keys(S.days).forEach(d=>ks[d]=1);Object.keys(S.plan).forEach(d=>{if(d<=today())ks[d]=1});evAll().forEach(x=>ks[x.d]=1);
  Object.keys(ks).sort().reverse().forEach(d=>{const r=S.days[d]||{},ev=r.eve||{},st=rangeStats(d,d);
    days.push([d,WD[wdOf(d)],r.at?timeLabel(r.time):"",planOf(d).map(nm).join("; "),st.tasks.map(t=>t[2]).concat(S.minLog.filter(m=>m.d===d).map(m=>nm(m.id))).concat(st.mats.map(m=>"изучено: "+m[2])).join("; "),st.min,ev.feel||"",ev.text||"",ev.q||"",ev.help||"",planOf(addD(d,1)).map(nm).join("; ")])});
  const rev=[["Тип","Период","Сохранено","Оценка","Решение","Ответы"]];
  Object.keys(S.reviews.m).sort().reverse().forEach(k=>{const r=S.reviews.m[k],a=r.a||{};rev.push(["месяц",monthName(k),r.on||"",a.score||"",a.decision||"",MONTHQ.map(q=>a[q[0]]?q[1]+" — "+a[q[0]]:"").concat(a.goals&&a.goals.length?["Цели на следующий месяц — "+a.goals.join("; ")]:[]).filter(Boolean).join("\n")])});
  Object.keys(S.reviews.w).sort().reverse().forEach(k=>{const r=S.reviews.w[k],a=r.a||{};rev.push(["неделя",fmtDay(k)+" — "+fmtDay(addD(k,6)),r.on||"",a.score||"","",WEEKQ.map(q=>a[q[0]]?q[1]+" — "+a[q[0]]:"").concat(S.weekPrio[addD(k,7)]?["Приоритеты — "+S.weekPrio[addD(k,7)].map(nm).join("; ")]:[]).filter(Boolean).join("\n")])});
  const tasks=[["Этап","Задача","Направление","Приоритет","Оценка, мин","Факт, мин","Статус","Запланировано","Своя"]];
  T.forEach(t=>{tasks.push([STAGES[Math.min(t[0],5)].n,t[2],t[3],PRIO[t[4]],estOf(t),spentMin(t[1]),isPre(t)?"сделано до приложения":S.done[t[1]]?"сделано "+S.done[t[1]]:"",plannedOn(t[1])||"",t[8]?"да":""])});
  const mats=[["Этап","Тип","Материал","Изучено","Заметка"]];
  MAT.forEach(m=>{const r=S.mats[m[2]]||{};mats.push([STAGES[m[0]]?STAGES[m[0]].n:m[0],m[1],m[2],r.done||"",r.note||""])});
  const ach=[["Дата","Достижение","Описание"]];
  ACH.filter(a=>S.ach[a[0]]).forEach(a=>ach.push([S.ach[a[0]],a[2],a[3]]));
  const diary=[["Дата","Тип","Запись","Задача","Почему","Пересмотреть"]];S.diary.slice().reverse().forEach(n=>diary.push([n.d,n.k||"мысль",n.t,n.task?nm(n.task):"",n.why||"",n.rev||""]));
  const fin=[["Дата","Сумма, сум","Категория","Что"]];S.fin.items.slice().sort((a,b)=>a.d<b.d?1:-1).forEach(x=>fin.push([x.d,x.sum,x.cat,x.what]));
  const sess=[["Дата","Начало","Минут","Задача","Направление"]];S.sess.slice(-500).reverse().forEach(x=>sess.push([x.d,TF.format(new Date(x.t-x.ms)),Math.round(x.ms/60000),x.n,x.l]));
  const cs=curStage(),d=today(),day=S.days[d]||{},f=S.focus?item(S.focus):null,pa=pace(),act=activeDays();
  const sum=[["Показатель","Значение"],["Обновлено",new Date().toLocaleString("ru-RU",{timeZone:TZ})],["Сегодня (логический день)",d],["Утренний выбор времени",day.at?timeLabel(day.time):(day.skip?"пропущен":"ещё нет")],["План на сегодня",planOf(d).map(nm).join("; ")],["Итог дня сегодня",day.eve?"подведён":"нет"],
    ["Текущий этап",(cs+1)+". "+STAGES[cs].n+" (срок: "+stageWhen(cs)+"), сделано "+stageProg(cs).n+" из "+stageProg(cs).all],["Весь план",totalProg().n+" из "+totalProg().all],["Задача в работе",f?f.name:""],["Дата запуска",launchDate()],
    ["Дней с делом",Object.keys(act).length],["Последнее действие",(lastActivity()||{}).d||""],["Всего с таймером",fmtMin(totalMin())],["Темп за 4 недели",fmtMin(pa.wMin)+" и "+dec1(pa.wTasks)+" задач в неделю"],["Материалов изучено",matsDone()+" из "+MAT.length],["Достижений",ACH.filter(a=>S.ach[a[0]]).length+" из "+ACH.length],["Потрачено всего",money(S.fin.items.reduce((s,x)=>s+(+x.sum||0),0))]];
  return {"Сводка":sum,"Дни":days,"Итоги":rev,"Задачи":tasks,"Материалы":mats,"Награды":ach,"Дневник":diary,"Расходы":fin,"Сессии":sess};
}

/* ================= Обработчик действий ================= */
function val(id){const e=$(id);return e?e.value.trim():""}
document.addEventListener("input",ev=>{const el=ev.target;if(el.dataset&&el.dataset.draft)ui.draft[el.dataset.draft]=el.value});
document.addEventListener("change",ev=>{
  const el=ev.target;
  if(el.id==="importIn"&&el.files&&el.files[0]){const fr=new FileReader();fr.onload=()=>{try{const o=JSON.parse(fr.result),st=o&&o.state?o.state:o;if(!st||st.v!==1)throw new Error("это не файл INWARD");ui.importSt=st;confirmSheet("Восстановить данные из файла?","Текущие данные на этом устройстве будут заменены данными из файла"+(o.exported?" от "+String(o.exported).slice(0,10):"")+". Если подключена таблица, они уйдут и туда.","doimport",{},"Восстановить")}catch(x){toast("Не получилось прочитать файл: "+x.message)}el.value=""};fr.readAsText(el.files[0]);return}
  if(el.dataset.act==="est"){S.est[el.dataset.id]=+el.value;save();render();refreshSheet();return}
  if(el.dataset.act==="hidedone"){ui.hideDone=el.checked;render();return}
  if(el.dataset.act==="notif"){
    if(el.checked){if(!("Notification" in window)){el.checked=false;return}Notification.requestPermission().then(p=>{try{localStorage.setItem("inward-notify",p==="granted"?"1":"0")}catch(x){}if(p==="granted"){toast("Уведомления включены. Они приходят, пока INWARD открыт.");notify("INWARD","Так будут выглядеть напоминания.","test")}else toast("Браузер не разрешил уведомления.");render()})}
    else{try{localStorage.setItem("inward-notify","0")}catch(x){}render()}
    return}
});
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-act]");
  if(!b){if(ev.target.id==="modal"&&ui.sheet&&ui.sheet.kind!=="celebrate")closeSheet();return}
  const a=b.dataset.act,id=b.dataset.id,d=b.dataset.d;
  if(b.tagName==="INPUT"||b.tagName==="SELECT")return;
  if(a==="none")return;
  switch(a){
  case "go":{if(ui.sheet)closeSheet();setTab(b.dataset.tab,b.dataset.sub);return}
  case "seg":{const g=b.dataset.g,v=b.dataset.v;if(g==="period")ui.period=v;else ui.sub[g]=v;render();return}
  case "close":closeSheet();render();return;
  case "celebnext":closeSheet();return;
  case "toastact":{const fn=ui.toastFn;$("toast").innerHTML="";ui.toastFn=null;if(fn)fn();return}
  case "gostage":ui.stageSel=+b.dataset.s;ui.dirF="all";setTab("plan","stages");return;
  case "stage":ui.stageSel=+b.dataset.s;ui.dirF="all";render();return;
  case "dirf":ui.dirF=b.dataset.v;render();return;
  case "weekoff":ui.weekOff=b.dataset.v==="0"?0:ui.weekOff+(+b.dataset.v);render();return;
  case "monthoff":ui.monthOff=b.dataset.v==="0"?0:ui.monthOff+(+b.dataset.v);render();return;
  case "notef":ui.noteF=b.dataset.v;render();return;
  /* задачи */
  case "toggle":{const it=item(id);toggleItem(id,d||today());if(it&&it.kind==="task")refreshSheet();return}
  case "opentask":if(byId(id))openTask(id);return;
  case "sub":toggleSub(id,+b.dataset.i);return;
  case "timer":closeSheet();startTimer(id);openTimer();return;
  case "opentimer":openTimer();return;
  case "tpause":pauseTimer();if(ui.sheet&&ui.sheet.kind==="timer")openTimer();return;
  case "tresume":resumeTimer();if(ui.sheet&&ui.sheet.kind==="timer")openTimer();return;
  case "tstop":closeSheet();stopTimer();return;
  case "tgoal":if(S.timer){S.timer.goal=(+b.dataset.v)*60000;S.timer.rang=0;save();openTimer()}return;
  case "assave":{const dn=$("asDone"),note=val("asNote"),it=item(id);
    if(note){S.diary.push({id:uid("n"),d:today(),at:Date.now(),k:"вывод",t:note,task:it&&it.kind==="task"?id:undefined})}
    closeSheet();
    if(dn&&dn.checked){if(it.kind==="task")completeTask(id);else if(it.kind==="min"&&!itemDoneOn(id,today()))minDone(id)}
    save();render();if(note&&!(dn&&dn.checked))toast("Вывод записан.");return}
  case "itemmenu":openItemMenu(id,d);return;
  case "move":{removeFromPlan(d,id);addToPlan(b.dataset.to,id);save();closeSheet();render();toast("Перенесено на "+relDay(b.dataset.to)+".");return}
  case "movepick":{const to=val("moveDate");if(!to){toast("Выберите дату.");return}removeFromPlan(d,id);addToPlan(to,id);save();closeSheet();render();toast("Перенесено на "+relDay(to)+".");return}
  case "unplanday":removeFromPlan(d,id);save();closeSheet();render();return;
  case "carry":removeFromPlan(d,id);addToPlan(today(),id);save();render();return;
  case "drop":removeFromPlan(d,id);save();render();toast("Убрано из плана. Задача осталась в дорожной карте.");return;
  case "planon":unplanFuture(id);addToPlan(d,id);save();render();refreshSheet();toast("Запланировано на "+relDay(d)+".");return;
  case "planpick":{const to=val("planDate");if(!to){toast("Выберите дату.");return}unplanFuture(id);addToPlan(to,id);save();render();refreshSheet();toast("Запланировано на "+relDay(to)+".");return}
  case "unplan":unplanFuture(id);save();render();refreshSheet();return;
  case "picker":openPicker(d);return;
  case "pick":{if(planOf(d).includes(id))removeFromPlan(d,id);else{if(byId(id))unplanFuture(id);addToPlan(d,id)}save();render();refreshSheet();return}
  case "addmin":addToPlan(today(),id);save();render();toast("Добавлено в план на сегодня.");return;
  case "newtask":openNewTask({s:b.dataset.s!=null?+b.dataset.s:undefined,d:d});return;
  case "ntsave":{const n=val("ntName");if(!n){toast("Как назовём задачу?");$("ntName").focus();return}
    const nid=addCustom(n,$("ntDir").value,+$("ntEst").value,+$("ntStage").value),dt=val("ntDate");if(dt)addToPlan(dt,nid);save();closeSheet();render();toast("Задача добавлена"+(dt?" на "+relDay(dt):"")+".");return}
  case "delcustom":confirmSheet("Удалить свою задачу?","Задача и её место в календаре будут удалены. Записанное время останется в истории.","dodelcustom",{id});return;
  case "dodelcustom":deleteCustom(id);save();closeSheet();render();toast("Задача удалена.");return;
  case "est":return;
  /* утро */
  case "checkin":{const m=+b.dataset.m,day=dayRec(today());day.at=Date.now();day.time=m;delete day.skip;const ids=suggest(m,planOf(today()));day.ids=ids.slice();ids.forEach(x=>addToPlan(today(),x));save();render();
    toast(m===0?"Записали: сегодня без бренда.":"План на сегодня готов: "+ids.length+" "+plural(ids.length,"задача","задачи","задач")+". Любую можно заменить или перенести.");return}
  case "checkinskip":dayRec(today()).skip=1;save();render();return;
  case "recheck":{const day=dayRec(today());delete day.at;delete day.skip;delete day.time;save();render();window.scrollTo({top:0,behavior:"smooth"});return}
  /* записи */
  case "qkind":ui.qkind=b.dataset.v;document.querySelectorAll('[data-act="qkind"]').forEach(x=>x.setAttribute("aria-pressed",x===b));return;
  case "qsave":{const t=val("qnote");if(!t){toast("Сначала пара слов.");return}S.diary.push({id:uid("n"),d:today(),at:Date.now(),k:ui.qkind||"мысль",t});ui.draft.qnote="";save();render();toast("Записано.");return}
  case "nkind":ui.nkind=b.dataset.v;document.querySelectorAll('[data-act="nkind"]').forEach(x=>x.setAttribute("aria-pressed",x===b));return;
  case "nsave":{const t=val("nnote");if(!t){toast("Сначала пара слов.");return}S.diary.push({id:uid("n"),d:today(),at:Date.now(),k:ui.nkind||"мысль",t});ui.draft.nnote="";save();render();toast("Записано.");return}
  case "dsave":{const t=val("dtext");if(!t){toast("Сформулируйте решение.");return}S.diary.push({id:uid("n"),d:today(),at:Date.now(),k:"решение",t,why:val("dwhy"),rev:val("drev")});ui.draft.dtext=ui.draft.dwhy=ui.draft.drev="";save();render();toast("Решение записано.");return}
  case "tnsave":{const t=val("tnote");if(!t){toast("Сначала пара слов.");return}S.diary.push({id:uid("n"),d:today(),at:Date.now(),k:$("tnoteK").value,t,task:id});ui.draft["tnote-"+id]="";save();render();openTask(id);toast("Записано.");return}
  case "editnote":openEditNote(id);return;
  case "ensave":{const n=S.diary.find(x=>x.id===id);if(!n)return;const t=val("enText");if(!t){toast("Текст пустой.");return}n.t=t;if(n.k==="решение"){n.why=val("enWhy");n.rev=val("enRev")}else n.k=$("enKind").value;save();closeSheet();render();return}
  case "endel":confirmSheet("Удалить запись?","Восстановить её будет нельзя.","doendel",{id});return;
  case "doendel":S.diary=S.diary.filter(x=>x.id!==id);save();closeSheet();render();toast("Запись удалена.");return;
  case "msgok":S.msgSeen[id]=today();save();render();return;
  /* материалы */
  case "matdone":{const m=MAT[+b.dataset.i],q=S.mats[m[2]]=S.mats[m[2]]||{};if(q.done)delete q.done;else q.done=today();save();checkAch();render();refreshSheet();return}
  case "matnote":openMatNote(+b.dataset.i);return;
  case "mnsave":{const m=MAT[+b.dataset.i],q=S.mats[m[2]]=S.mats[m[2]]||{};q.note=val("mnText");const dn=$("mnDone").checked;if(dn&&!q.done)q.done=today();if(!dn)delete q.done;save();closeSheet();checkAch();render();return}
  /* деньги */
  case "fsave":{const sum=+(val("fsum").replace(/[^\d]/g,""));if(!sum){toast("Укажите сумму.");return}S.fin.items.push({id:uid("f"),d:val("fdate")||today(),sum,cat:$("fcat").value,what:val("fwhat")});ui.draft.fsum=ui.draft.fwhat="";save();render();toast("Расход добавлен: "+money(sum)+".");return}
  case "fdel":confirmSheet("Удалить расход?","Сумма исчезнет из итогов.","dofdel",{id});return;
  case "dofdel":S.fin.items=S.fin.items.filter(x=>x.id!==id);save();closeSheet();render();return;
  case "budget":openSheet({kind:"budget",title:"Бюджет запуска",html:'<div class="field"><label class="label" for="bIn">Сумма, сум</label><input class="input" id="bIn" inputmode="numeric" value="'+(S.fin.budget||"")+'" placeholder="3 000 000"><div class="hint">По дорожной карте: 2–4 млн сум из личных сбережений, резерв около 20%.</div></div><div class="sheet-foot"><button class="btn" data-act="bsave">Сохранить</button><button class="btn ghost" data-act="close">Отмена</button></div>'});return;
  case "bsave":S.fin.budget=+(val("bIn").replace(/[^\d]/g,""))||0;save();closeSheet();render();return;
  /* итоги */
  case "evening":openEvening();return;
  case "efeel":ui.eve.feel=ui.eve.feel===b.dataset.v?null:b.dataset.v;document.querySelectorAll('[data-act="efeel"]').forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===ui.eve.feel));return;
  case "esave":{const dd=today(),day=dayRec(dd),first=!day.eve;day.eve={feel:ui.eve.feel||undefined,text:val("eText"),q:val("eQ"),at:Date.now()};
    const tm=addD(dd,1);document.querySelectorAll("#modal [data-carry]").forEach(c=>{const x=c.dataset.carry;if(c.checked){addToPlan(tm,x)}else removeFromPlan(tm,x)});
    save();closeSheet();render();toast(first?"Итог дня сохранён.":"Итог дня обновлён.");return}
  case "review":{const k=b.dataset.k,key=b.dataset.key;if(k==="w")openWeek(key);else if(k==="m")openMonth(key);else openDay(key);return}
  case "day":openDay(d||b.dataset.key);return;
  case "score":ui.rv.score=+b.dataset.v;document.querySelectorAll('#modal [data-act="score"]').forEach(x=>x.setAttribute("aria-pressed",+x.dataset.v===ui.rv.score));return;
  case "gres":ui.rv.gres[b.dataset.i]=b.dataset.v;b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));return;
  case "mdec":ui.rv.decision=ui.rv.decision===b.dataset.v?null:b.dataset.v;document.querySelectorAll('#modal [data-act="mdec"]').forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===ui.rv.decision));return;
  case "wsave":{const r=ui.rv,a=grabAnswers();if(r.score)a.score=r.score;const pr=[];document.querySelectorAll("#modal [data-prio]").forEach(c=>{if(c.checked)pr.push(c.dataset.prio)});
    if(pr.length>3){toast("Не больше трёх приоритетов — так неделя остаётся реальной.");return}
    const nk=addD(r.key,7);if(pr.length)S.weekPrio[nk]=pr;else delete S.weekPrio[nk];
    S.reviews.w[r.key]={on:today(),a,at:Date.now()};save();closeSheet();checkAch();render();toast("Итог недели сохранён.");return}
  case "msave":{const r=ui.rv,a=grabAnswers();if(r.score)a.score=r.score;if(r.decision)a.decision=r.decision;a.goalRes=r.gres;
    a.goals=[];document.querySelectorAll("#modal [data-goal]").forEach(i=>{if(i.value.trim())a.goals.push(i.value.trim())});
    document.querySelectorAll("#modal [data-when]").forEach(i=>{const s=+i.dataset.when,v=i.value.trim();if(v&&v!==STAGES[s].when)S.stageWhen[s]=v;else delete S.stageWhen[s]});
    const ld=val("mLaunch");if(ld)S.launch=ld;
    S.reviews.m[r.key]={on:today(),a,at:Date.now()};save();closeSheet();checkAch();render();
    copyText(summaryText("m",r.key),"Разбор сохранён, сводка скопирована — её можно отправить Claude.");return}
  case "copysum":copyText(summaryText(b.dataset.k,ui.rv&&ui.rv.key),"Сводка скопирована — её можно отправить Claude.");return;
  case "copyclaude":copyText(summaryText("w")+"\n\n"+summaryText("m"),"Сводка недели и месяца скопирована.");return;
  /* настройки */
  case "syncset":syncSetup(val("syncIn"));return;
  case "syncnow":syncPull(true);return;
  case "paircopy":copyText(pairCode(),"Код скопирован. Вставьте его на другом устройстве в Настройках.");return;
  case "syncoff":confirmSheet("Отключить таблицу на этом устройстве?","Данные останутся на устройстве и в таблице, но перестанут обмениваться. Подключить снова можно кодом с другого устройства.","dosyncoff",{},"Отключить");return;
  case "dosyncoff":SYNC.url="";SYNC.key="";SYNC.st="off";try{localStorage.removeItem("inward-sync")}catch(x){}closeSheet();render();return;
  case "launchsave":{const v=val("launchIn");if(v){S.launch=v;save();render();toast("Дата запуска: "+fmtDay(v)+".")}return}
  case "export":{try{localStorage.setItem("inward-last-export",today())}catch(x){}download("inward-"+today()+".json",JSON.stringify({app:"INWARD",exported:new Date().toISOString(),state:S},null,1),"application/json");return}
  case "doimport":{if(!ui.importSt)return;try{localStorage.setItem("inward-game-before-import",JSON.stringify(S))}catch(x){}S=merge(ui.importSt);ui.importSt=null;fixState();save();closeSheet();render();toast("Данные восстановлены.");return}
  case "ics":download("inward-napominaniya.ics",icsFile(),"text/calendar");return;
  }
});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&ui.sheet&&ui.sheet.kind!=="celebrate"){closeSheet();render()}});
window.addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(["today","plan","notes","review","settings"].includes(h)&&h!==ui.tab){ui.tab=h;if(ui.sheet)closeSheet();render()}});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&S){syncPull();if(!ui.sheet)render();remindCheck()}});
window.addEventListener("storage",ev=>{if(ev.key==="inward-game"&&ev.newValue){try{const o=JSON.parse(ev.newValue);if(o&&o.v===1){S=merge(o);fixState();if(!ui.sheet)render()}}catch(x){}}});

/* ================= Запуск ================= */
function boot(){
  syncLoad();
  const raw=(function(){try{return localStorage.getItem("inward-game")}catch(x){return null}})();
  S=merge(loadLocal()||fresh());
  if(raw&&!S.m2){try{if(!localStorage.getItem("inward-game-backup-v1"))localStorage.setItem("inward-game-backup-v1",raw)}catch(x){}}
  fixState();
  ui.lastDay=today();
  const h=location.hash.slice(1);if(["today","plan","notes","review","settings"].includes(h))ui.tab=h;
  shell();render();
  save(true);
  setInterval(tick,1000);tick();
  setInterval(remindCheck,60000);setTimeout(remindCheck,4000);
  setInterval(()=>{if(document.visibilityState==="visible")syncPull()},5*60*1000);
  if(SYNC.url)syncPull();
  if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
boot();
})();
