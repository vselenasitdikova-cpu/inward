/* INWARD · путь к истокам. Игра-трекер для бренда. */
(function(){
"use strict";
var S=null, ui={f:{per:"week",cat:"all",day:null,mode:"days",more:0},fgo:"end",fgrow:false,tab:"today",sel:null,openT:{},ask:false,toastT:null,uid:null,dbDoc:null,saveT:null,wxDoc:null,wxPick:false,planRev:0,review:null,lv:-1,focusCur:false,ro:null,rr:0,migrated:false,el:null,partsBuilt:false,rit:null,dism:{}};
var CR=2;
function fresh(){return {v:1,done:{},subs:{},est:{},spent:{},log:[],minLog:[],today:null,timer:null,focus:null,diary:[],coins:0,rest:{},coinDay:{},seen:{},wxM:null,cr:CR,sess:[],days:{},xp:0,xpDay:{},custom:[],mats:{},reviews:{w:{},m:{}},plan:{},ach:{},msgSeen:{}};}
var DTF=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tashkent"});
var TF=new Intl.DateTimeFormat("ru-RU",{timeZone:"Asia/Tashkent",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
var DF=new Intl.DateTimeFormat("ru-RU",{timeZone:"Asia/Tashkent",weekday:"long",day:"numeric",month:"long"});
function today(){return DTF.format(new Date(Date.now()-DAY_SHIFT))}
function tk(){var p=TF.formatToParts(new Date()),h=0,m=0;p.forEach(function(x){if(x.type==="hour")h=+x.value;if(x.type==="minute")m=+x.value});return {h:h,m:m,hh:String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")}}
function e(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function byId(id){for(var i=0;i<T.length;i++)if(T[i][1]===id)return T[i];return null}
function minById(id){for(var i=0;i<MIN.length;i++)if(MIN[i][0]===id)return MIN[i];return null}
function estOf(t){return S.est[t[1]]!=null?S.est[t[1]]:t[5]}
function isDone(t){return !!(t[7]||S.done[t[1]])}
function subDone(id,i){return !!S.subs[id+":"+i]}
function stageTasks(s){return T.filter(function(t){return t[0]===s})}
function stageProg(s){var a=stageTasks(s).filter(function(t){return !t[8]}),n=0;a.forEach(function(t){if(isDone(t))n++});return {n:n,all:a.length}}
function curStage(){for(var s=0;s<6;s++){var p=stageProg(s);if(p.n<p.all)return s}return 5}
function fmtMin(m){m=Math.round(m);if(m<60)return m+" мин";var h=Math.floor(m/60),r=m%60;return h+" ч"+(r?" "+r+" мин":"")}
function focusInfo(){if(!S.focus)return null;var m=minById(S.focus);if(m)return {id:m[0],name:m[1],est:m[2],min:true};var t=byId(S.focus);if(t&&!isDone(t))return {id:t[1],name:t[2],est:estOf(t),t:t};return null}

function persist(){
  try{localStorage.setItem("inward-game",JSON.stringify(S));localStorage.setItem("inward-game-at",String(Date.now()))}catch(x){}
  syncSchedule();
}
function loadLocal(){try{var r=localStorage.getItem("inward-game");if(r){var o=JSON.parse(r);if(o&&o.v===1)return o}}catch(x){}return null}
function merge(o){var f=fresh(),oc=o.cr;for(var k in f)if(o[k]===undefined)o[k]=f[k];if(oc!==CR){o.coins=0;o.coinDay={};o.rest={};o.cr=CR;ui.migrated=true}return o}

function $(id){return document.getElementById(id)}
var LV_NAMES=["Хвойный склон","Холмы и берёзы","Каньон и мост"];
function dayN(){var p=today().split("-");return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
function landV(){return Math.floor(dayN()/2)%3}
function bridgeSVG(x){
  var X0=x+58,X1=x+262,W=X1-X0,n=5,a=28,p=(W-a*n)/(n+1),top=92,bot=122,spring=118,r=a/2;
  var d="M"+X0+" "+top+"H"+X1+"V"+bot+"H"+X0+"Z";
  for(var k=0;k<n;k++){var xl=X0+p+k*(a+p);d+="M"+xl.toFixed(1)+" "+bot+"V"+spring+"A"+r+" "+r+" 0 0 1 "+(xl+a).toFixed(1)+" "+spring+"V"+bot+"Z"}
  return '<path d="'+d+'" fill="#A9AEA8" fill-rule="evenodd"/><rect x="'+X0+'" y="'+top+'" width="'+W+'" height="2.2" fill="#C6CBC5"/><rect x="'+X0+'" y="'+(top+2.2)+'" width="'+W+'" height="1" fill="#000" opacity=".14"/>';
}
function farTile(v,x){
  var s="";
  if(v===0){
    s+='<path d="M'+x+' 150V118L'+(x+40)+' 90L'+(x+70)+' 106L'+(x+120)+' 58L'+(x+162)+' 98L'+(x+205)+' 78L'+(x+250)+' 108L'+(x+300)+' 52L'+(x+346)+' 94L'+(x+400)+' 118V150Z" style="fill:var(--m1)"/>';
    s+='<path d="M'+(x+120)+' 58L'+(x+162)+' 98L'+(x+132)+' 104ZM'+(x+300)+' 52L'+(x+346)+' 94L'+(x+312)+' 102ZM'+(x+205)+' 78L'+(x+250)+' 108L'+(x+214)+' 106ZM'+(x+40)+' 90L'+(x+70)+' 106L'+(x+50)+' 106Z" fill="#000" opacity=".13"/>';
    s+='<path d="M'+(x+120)+' 58L'+(x+108)+' 76L'+(x+116)+' 72L'+(x+122)+' 79L'+(x+130)+' 73L'+(x+137)+' 80L'+(x+142)+' 72Z M'+(x+300)+' 52L'+(x+286)+' 74L'+(x+294)+' 69L'+(x+301)+' 77L'+(x+309)+' 70L'+(x+316)+' 78L'+(x+322)+' 70Z M'+(x+205)+' 78L'+(x+196)+' 90L'+(x+202)+' 87L'+(x+207)+' 92L'+(x+214)+' 88Z" fill="#F4F7F5" style="opacity:var(--snow)"/>';
    s+='<path d="M'+x+' 150V122Q'+(x+60)+' 96 '+(x+130)+' 116T'+(x+260)+' 110T'+(x+400)+' 122V150Z" style="fill:var(--m2)"/>';
  }else if(v===1){
    var h1='M'+x+' 150V112Q'+(x+50)+' 90 '+(x+110)+' 106T'+(x+220)+' 98T'+(x+320)+' 108T'+(x+400)+' 112V150Z';
    s+='<path d="'+h1+'" style="fill:var(--m1)"/><path d="'+h1+'" fill="#F4F7F5" style="opacity:calc(var(--snow)*.42)"/>';
    var h2='M'+x+' 150V124Q'+(x+70)+' 104 '+(x+150)+' 120T'+(x+290)+' 114T'+(x+400)+' 124V150Z';
    s+='<path d="'+h2+'" style="fill:var(--m2)"/>';
    [[232,113.6],[242,112.6],[253,113.4]].forEach(function(hp,k){var hx=x+hp[0],hy=hp[1];s+='<g fill="#000" opacity=".24"><rect x="'+hx+'" y="'+hy+'" width="6" height="4"/><path d="M'+(hx-.8)+' '+hy+'L'+(hx+3)+' '+(hy-2.6)+'L'+(hx+6.8)+' '+hy+'Z"/></g>'});
  }else{
    s+='<path d="M'+x+' 150V104L'+(x+16)+' 100V86L'+(x+58)+' 82V92L'+(x+74)+' 96V150Z" style="fill:var(--m1)"/>';
    s+='<path d="M'+(x+252)+' 150V98L'+(x+262)+' 94V72L'+(x+312)+' 68V84L'+(x+332)+' 88V100L'+(x+352)+' 104V150Z" style="fill:var(--m1)"/>';
    s+='<path d="M'+(x+16)+' 100V86L'+(x+30)+' 84.6V100ZM'+(x+262)+' 94V72L'+(x+278)+' 70.4V94Z" fill="#fff" opacity=".12"/>';
    s+='<path d="M'+(x+38)+' 84L'+(x+58)+' 82V92L'+(x+74)+' 96V150H'+(x+46)+'ZM'+(x+296)+' 69L'+(x+312)+' 68V84L'+(x+332)+' 88V100L'+(x+352)+' 104V150H'+(x+300)+'Z" fill="#000" opacity=".1"/>';
    s+='<path d="M'+(x+16)+' 92H'+(x+58)+'M'+(x+16)+' 97H'+(x+74)+'M'+(x+262)+' 78H'+(x+312)+'M'+(x+262)+' 85H'+(x+310)+'M'+(x+262)+' 92H'+(x+336)+'" stroke="#000" stroke-opacity=".13" stroke-width=".8" fill="none"/>';
    s+=bridgeSVG(x);
    s+='<path d="M'+x+' 150V124Q'+(x+80)+' 112 '+(x+170)+' 122T'+(x+300)+' 118T'+(x+400)+' 124V150Z" style="fill:var(--m2)"/>';
  }
  return s;
}
function midTile(v,x){
  var s="";
  if(v===0){
    s+='<path d="M'+x+' 150V128Q'+(x+60)+' 108 '+(x+140)+' 126T'+(x+280)+' 122T'+(x+400)+' 128V150Z" style="fill:var(--hill)"/>';
    [14,46,84,128,172,214,262,300,352,386].forEach(function(px,j){s+='<use href="#pine" transform="translate('+(x+px)+' '+(139+(j%3)*2)+') scale('+(.72+(j%4)*.11).toFixed(2)+')"/>'});
    [66,196,324].forEach(function(px,j){s+='<use href="#rtree" transform="translate('+(x+px)+' '+(141+j)+') scale('+(.9+j*.07).toFixed(2)+')"/>'});
  }else if(v===1){
    s+='<path d="M'+x+' 150V130Q'+(x+80)+' 112 '+(x+170)+' 128T'+(x+330)+' 124T'+(x+400)+' 130V150Z" style="fill:var(--hill)"/>';
    [20,64,106,246,288,342,382].forEach(function(px,j){s+='<use href="#rtree" transform="translate('+(x+px)+' '+(140+(j%3))+') scale('+(.82+(j%4)*.1).toFixed(2)+')"/>'});
    [44,136,264,318,362].forEach(function(px,j){s+='<use href="#birch" transform="translate('+(x+px)+' '+(141+(j%2)*2)+') scale('+(.85+(j%3)*.1).toFixed(2)+')"/>'});
    var hx=x+178,hy=135;
    s+='<g transform="translate('+hx+' '+hy+')"><rect x="0" y="-9" width="17" height="9" fill="#BBA982"/><path d="M-1.6 -9L8.5 -16L18.6 -9Z" fill="#7C4B36"/><rect x="12.4" y="-18" width="2.2" height="5" fill="#6B5A44"/><rect x="2.4" y="-6.4" width="4" height="3.4" style="fill:var(--glow)"/><rect x="10" y="-6.4" width="3.2" height="6.4" fill="#5A4030"/><path d="M-1.6 -9L8.5 -16L18.6 -9Z" fill="#fff" style="opacity:var(--snow)"/></g>';
    s+='<g transform="translate('+(x+206)+' 140)"><ellipse cx="0" cy="-3.4" rx="5" ry="3.8" fill="#C9A85A"/><path d="M-5 -3.4Q0 -10 5 -3.4Z" fill="#D9BC6C"/></g>';
  }else{
    s+='<path d="M'+x+' 150V126Q'+(x+60)+' 100 '+(x+130)+' 122T'+(x+270)+' 116T'+(x+400)+' 126V150Z" style="fill:var(--hill)"/>';
    [34,118,210,300,372].forEach(function(px,j){s+='<use href="#rock" transform="translate('+(x+px)+' '+(142+(j%2)*2)+') scale('+(1+(j%3)*.25).toFixed(2)+')"/>'});
    [16,78,156,236,268,340].forEach(function(px,j){s+='<use href="#pine" transform="translate('+(x+px)+' '+(140+(j%3)*2)+') scale('+(.62+(j%3)*.1).toFixed(2)+')"/>'});
  }
  return s;
}
function nearTile(v,x){
  var s="",j,fx;
  if(v!==2)[30,110,170,250,330,372].forEach(function(bx,k){s+='<ellipse cx="'+(x+bx)+'" cy="148" rx="'+(6+k%3*2)+'" ry="3.2" style="fill:var(--tree)" opacity=".8"/>'});
  for(j=0;j<16;j++){fx=x+8+j*25+(j%3)*4;s+='<circle cx="'+fx+'" cy="'+(147+j%2)+'" r="1.4" style="fill:var(--flower);opacity:var(--flowerop)"/><path d="M'+(fx+4)+' 150l1-3 1 3" stroke="#fff" stroke-opacity=".25" fill="none"/>'}
  if(v===0){for(j=0;j<12;j++){fx=x+12+j*33;s+='<path d="M'+fx+' 150l.8-5 .9 5l1-6 .9 6l.9-4.4 .8 4.4" stroke="var(--tree)" stroke-width=".7" fill="none" opacity=".75"/>'}}
  if(v===1){
    s+='<rect x="'+x+'" y="143.2" width="400" height="1.2" fill="#8A6A45" opacity=".9"/><rect x="'+x+'" y="146.6" width="400" height="1.2" fill="#8A6A45" opacity=".9"/>';
    for(j=0;j<16;j++)s+='<rect x="'+(x+j*25+4)+'" y="140.5" width="1.8" height="11" fill="#7A5C3A"/>';
  }
  if(v===2){
    for(j=0;j<10;j++){var bx2=x+j*40;s+='<path d="M'+(bx2+1)+' 152.4L'+(bx2+4)+' 146.2H'+(bx2+36)+'L'+(bx2+39)+' 152.4Z" fill="#B7BBB4"/><path d="M'+(bx2+4)+' 146.2H'+(bx2+36)+'L'+(bx2+37.4)+' 148.4H'+(bx2+2.6)+'Z" fill="#D2D6CF"/><path d="M'+(bx2+2)+' 150.6H'+(bx2+38)+'" stroke="#000" stroke-opacity=".14" stroke-width=".7"/>'}
    [70,180,290,360].forEach(function(px,k){s+='<use href="#rock" transform="translate('+(x+px)+' 150) scale('+(.7+k%2*.3)+')"/>'});
  }
  [92,296].forEach(function(px){s+='<rect x="'+(x+px)+'" y="124" width="1.8" height="28" fill="#2B3A38"/><rect x="'+(x+px-5)+'" y="124" width="12" height="1.8" fill="#2B3A38"/><circle cx="'+(x+px-4.5)+'" cy="127" r="1.6" style="fill:var(--glow)"/>'});
  return s;
}
function buildScene(){
  var v=landV(),far="",mid="",near="",dash="",i;
  ui.lv=v;
  for(i=0;i<2;i++){var x=i*400;far+=farTile(v,x);mid+=midTile(v,x);near+=nearTile(v,x)}
  for(i=0;i<8;i++)dash+='<rect x="'+(i*100+24)+'" y="171" width="38" height="2.6" rx="1.3" fill="#F3F1E4" opacity=".75"/>';
  $("farT").innerHTML=far;$("midT").innerHTML=mid;$("dashT").innerHTML=dash;$("nearT").innerHTML=near;
  if(!ui.partsBuilt){
    ui.partsBuilt=true;
    var p="",r="",sn="";
    for(i=0;i<16;i++){var cx=(i*29)%400,dur=(6+(i%5)*1.8).toFixed(1),del=(-i*1.2).toFixed(1);
      p+='<ellipse class="pt" cx="'+(cx+70)+'" cy="-30" rx="'+(1.4+(i%3)*0.7)+'" ry="'+(1.1+(i%2)*0.6)+'" style="animation-duration:'+dur+'s;animation-delay:'+del+'s"/>';}
    for(i=0;i<46;i++){var rx=(i*37)%420,rd=(.5+(i%5)*.07).toFixed(2);
      r+='<line class="rainl" x1="'+rx+'" y1="-40" x2="'+(rx-3)+'" y2="-33" style="animation-duration:'+rd+'s;animation-delay:'+(-i*.13).toFixed(2)+'s"/>';}
    for(i=0;i<34;i++){var sx=(i*53)%440;
      sn+='<circle class="snw" cx="'+sx+'" cy="-30" r="'+(1+(i%3)*.5)+'" style="animation-duration:'+(5+(i%6)).toFixed(1)+'s;animation-delay:'+(-i*.7).toFixed(1)+'s"/>';}
    $("parts").innerHTML=p;$("rainL").innerHTML=r;$("snowL").innerHTML=sn;
  }
  applyDrive();
}
function setScene(){
  var s=curStage(),sc=$("scene");
  sc.setAttribute("data-s",Math.min(s,5));
  $("capL").textContent=STAGES[s].place;
  $("capR").textContent=STAGES[s].season+" · "+LV_NAMES[ui.lv<0?landV():ui.lv];
}

/* --- езда: разгон, круиз, торможение у стоянки --- */
var RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
var DW=80,DTB=.9,DTA=4.6,DTD=4.8,DPK=10,DCR=128;
var DR={cam:1,st:"parked",t:0,w:0,v0:0,cb:0,far:0,mid:0,near:0,dash:0,wh:0,pitch:0,camp:0,tm:0,raf:0,last:0,fade:1,init:false};
/* камера: на привале приближаемся к костру, в дороге видно весь путь */
var CAM={x:75,y:65.8,w:216,h:124.2};
function camT(){var D=DR;return D.st==="parked"?1:(D.st==="stop"&&D.camp<80?1:0)}
function applyCam(){var sv=ui.svg||(ui.svg=document.querySelector("#scene>svg"));if(!sv)return;var c=sm(Math.max(0,Math.min(1,DR.cam)));sv.setAttribute("viewBox",(CAM.x*c).toFixed(2)+" "+(-40+(CAM.y+40)*c).toFixed(2)+" "+(400-(400-CAM.w)*c).toFixed(2)+" "+(230-(230-CAM.h)*c).toFixed(2))}
function sm(k){return k*k*(3-2*k)}
function smInv(y){var lo=0,hi=1,m,i;for(i=0;i<20;i++){m=(lo+hi)/2;if(sm(m)<y)lo=m;else hi=m}return (lo+hi)/2}
function setSt(s){DR.st=s;var sc=$("scene");if(sc)sc.setAttribute("data-st",s)}
function driveSync(run){
  var D=DR;
  if(!D.init){D.init=true;D.cam=run?0:1;if(run){D.w=DW;D.camp=-900;setSt("cruise");kick();return}}
  if(run){
    if(D.st==="parked"){setSt("board");D.t=0;D.w=0;D.fade=1;if(RM){setSt("cruise");D.w=DW;D.camp=-900;D.cam=0;applyDrive();return}kick()}
    else if(D.st==="stop"){setSt("accel");D.t=smInv(Math.min(1,D.w/DW))*DTA;kick()}
  }else{
    if(D.st==="board"){setSt("parked");D.t=0;D.w=0;applyDrive()}
    else if(D.st==="accel"||D.st==="cruise"){
      if(RM){setSt("parked");D.w=0;D.camp=0;D.pitch=0;D.fade=1;D.cam=1;applyDrive();return}
      setSt("stop");D.t=0;D.v0=D.w;
      var R0=.5*D.v0*DTD;
      if(D.camp<-40||D.camp>R0+260){D.cb=48;D.fade=0}else{D.cb=D.camp-R0;D.fade=1}
      kick()
    }
  }
}
function kick(){if(DR.raf||RM)return;DR.last=0;DR.raf=requestAnimationFrame(loop)}
function loop(ts){
  DR.raf=0;
  var dt=DR.last?Math.min(.1,(ts-DR.last)/1000):.016;DR.last=ts;
  stepDrive(dt);applyDrive();
  if(DR.st!=="parked"||Math.abs(camT()-DR.cam)>.002)DR.raf=requestAnimationFrame(loop);else{DR.cam=camT();applyDrive();DR.last=0}
}
function stepDrive(dt){
  var D=DR,w0=D.w,k;
  D.tm+=dt;
  if(D.st==="board"){D.t+=dt;D.w=0;if(D.t>=DTB){setSt("accel");D.t=0}}
  else if(D.st==="accel"){D.t+=dt;k=Math.min(1,D.t/DTA);D.w=DW*sm(k);if(k>=1)setSt("cruise")}
  else if(D.st==="cruise"){D.w=DW}
  else if(D.st==="stop"){
    D.t+=dt;k=Math.min(1,D.t/DTD);D.w=D.v0*(1-sm(k));
    var rem=D.v0*DTD*(.5-k+k*k*k-k*k*k*k/2);
    D.camp=rem+D.cb*(1-sm(k));
    D.fade=Math.min(1,D.fade+dt/.7);
    if(k>=1){setSt("parked");D.w=0;D.camp=0;D.pitch=0;D.fade=1}
  }
  if(D.st==="accel"||D.st==="cruise"){D.camp-=D.w*dt;if(D.camp<-900)D.camp=-900}
  D.far+=D.w*.05*dt;D.mid+=D.w*.22*dt;D.near+=D.w*dt;D.dash+=D.w*1.7*dt;
  D.wh+=D.w*1.7/9.5*57.3*dt;
  var acc=(D.w-w0)/Math.max(dt,.001),tg=-Math.max(-1,Math.min(1,acc/26))*1.5;
  D.pitch+=(tg-D.pitch)*Math.min(1,dt*5);
  D.cam+=(camT()-D.cam)*Math.min(1,dt*1.6);
}
function applyDrive(){
  var D=DR,E=ui.el;
  if(!E){E=ui.el={far:$("farG"),mid:$("midG"),near:$("nearG"),dash:$("dashG"),camp:$("campW"),camp2:$("campW2"),vans:document.querySelectorAll(".vanpos"),van:document.querySelector(".van"),wh:document.querySelectorAll(".wheel"),dust:document.querySelector(".dust")}}
  if(!E.far)return;
  E.far.setAttribute("transform","translate("+(-(D.far%400)).toFixed(2)+" 0)");
  E.mid.setAttribute("transform","translate("+(-(D.mid%400)).toFixed(2)+" 0)");
  E.near.setAttribute("transform","translate("+(-(D.near%400)).toFixed(2)+" 0)");
  E.dash.setAttribute("transform","translate("+(-(D.dash%100)).toFixed(2)+" 0)");
  var vis=D.camp>-440&&D.camp<470,tr="translate("+D.camp.toFixed(2)+" -4)";
  E.camp.setAttribute("transform",tr);E.camp2.setAttribute("transform",tr);
  E.camp.style.display=vis?"":"none";E.camp2.style.display=vis?"":"none";
  E.camp.style.opacity=D.st==="stop"?D.fade.toFixed(2):"";
  var vr=Math.min(1,D.w/DW),vx=DPK+(DCR-DPK)*vr;
  var bob=Math.sin(D.tm*8.3)*.5*vr+Math.sin(D.tm*13.1)*.22*vr+(D.st==="board"?Math.sin(D.tm*38)*.14:0);
  for(var i=0;i<E.vans.length;i++)E.vans[i].setAttribute("transform","translate("+vx.toFixed(2)+" 107)");
  E.van.setAttribute("transform","translate(0 "+bob.toFixed(2)+") rotate("+D.pitch.toFixed(2)+" 60 46)");
  var ang=(D.wh%360).toFixed(1);for(i=0;i<E.wh.length;i++)E.wh[i].setAttribute("transform","rotate("+ang+")");
  applyCam();
  E.dust.style.opacity=Math.min(1,vr*1.5+(D.st==="board"?.6:0)).toFixed(2);
}

function wxNow(){
  var now=Date.now();
  if(S.wxM&&now-S.wxM.at<3*3600e3)return {k:S.wxM.k,src:"вручную"};
  if(ui.wxDoc&&now-ui.wxDoc.at<6*3600e3)return {k:ui.wxDoc.k,temp:ui.wxDoc.temp,src:"сводка"};
  return {k:"clear",src:"не задана"};
}
function darkAt(h){if(h>=21||h<5)return 1;if(h<7)return 1-(h-5)/2;if(h<17)return 0;return Math.min(1,(h-17)/3)}
/* костёр меняется с погодой: дождь гасит и дымит, снег ложится шапками, туман размывает свет */
function fireWx(k,d){
  var sc=document.getElementById("scene");sc.setAttribute("data-wx",k);
  var sz={clear:1,cloudy:.95,fog:.9,snow:.78,rain:.5}[k]||1;
  var fl=document.getElementById("fFlames");if(fl)fl.setAttribute("transform","translate(250 160) scale("+sz+" "+(sz*(k==="rain"?.9:1))+") translate(-250 -160)");
  var show=function(id,on){var n=document.getElementById(id);if(n)n.setAttribute("display",on?"inline":"none")};
  show("fRain",k==="rain");show("fSnow",k==="snow");show("fSparks",k!=="rain");
  var sm=document.getElementById("fSmoke");if(sm)sm.setAttribute("transform",k==="rain"?"translate(250 140) scale(1.6) translate(-250 -140)":"");
  if(sm)sm.style.opacity=k==="rain"?"1":(k==="fog"?".6":".8");
  var g=document.getElementById("fireG");if(g){var base=(.25+d*.55)*(k==="rain"?.45:k==="snow"?.8:1);g.style.opacity=base.toFixed(2);g.setAttribute("r",k==="fog"?"62":"44")}
  var g2=document.getElementById("fireG2");if(g2)g2.style.opacity=(d*.45*(k==="rain"?.4:1)).toFixed(2);
  sc.style.setProperty("--fire",((.3+d*.7)*(k==="rain"?.5:1)).toFixed(2));
}
function env(){
  var t=tk(),h=t.h+t.m/60,d=darkAt(h),w=Math.max(0,1-Math.abs(h-6.1)/1.3,1-Math.abs(h-18.4)/1.5);
  var sc=document.getElementById("scene"),wx=wxNow(),k=wx.k;
  document.getElementById("nightT").setAttribute("opacity",(d*.58).toFixed(2));
  document.getElementById("warmT").setAttribute("opacity",(w*.28).toFixed(2));
  var sun=(h>=6&&h<19),p=sun?(h-6)/13:((h>=19?h-19:h+5)/10);p=Math.max(0,Math.min(1,p));
  var cx=30+p*340,cy=96-Math.sin(Math.PI*p)*84;
  ["glowC","bodyC"].forEach(function(id){var n=document.getElementById(id);n.setAttribute("cx",cx.toFixed(1));n.setAttribute("cy",cy.toFixed(1))});
  if(sun)sc.style.removeProperty("--glow");else sc.style.setProperty("--glow","#DDEBE8");
  var cl=k==="clear";
  document.getElementById("glowC").style.opacity=cl?1:(k==="cloudy"?.55:.2);
  document.getElementById("bodyC").style.opacity=cl?1:(k==="cloudy"?.7:.25);
  sc.style.setProperty("--stars",Math.min(1,d*(cl?1.3:(k==="cloudy"?.5:.12))).toFixed(2));
  sc.style.setProperty("--beam",d>.12?Math.min(.9,d*1.2).toFixed(2):"0");
  sc.style.setProperty("--wglow",(d*.9).toFixed(2));
  document.getElementById("fireG").style.opacity=(.35+d*.65).toFixed(2);sc.style.setProperty("--fire",(.3+d*.7).toFixed(2));
  document.getElementById("fireG2").style.opacity=(d*.55).toFixed(2);
  ["Cloudy","Rain","Snow","Fog"].forEach(function(n){var on=(n==="Cloudy"&&(k==="cloudy"||k==="rain"||k==="snow"))||(n==="Rain"&&k==="rain")||(n==="Snow"&&k==="snow")||(n==="Fog"&&k==="fog");document.getElementById("wx"+n).classList.toggle("on",on)});
  document.getElementById("parts").style.opacity=(k==="rain"||k==="fog")?.25:1;
  fireWx(k,d);
  var chip=document.getElementById("wxChip");
  chip.textContent=t.hh+" · Ташкент · "+(wx.src==="не задана"?"погода?":WX[k]+(wx.temp!=null?" "+(wx.temp>0?"+":"")+Math.round(wx.temp)+"°":""));
  chip.title="Время идёт по Ташкенту. Нажми, чтобы выбрать погоду за окном.";
  document.getElementById("wxPick").hidden=!ui.wxPick;
  document.getElementById("hDate").textContent=DF.format(new Date(Date.now()-DAY_SHIFT));
}

function addCoins(n){addXP(n*5)}
function updCoins(){var L=lvlInfo(S.xp||0),c=document.getElementById("coins");c.innerHTML='<span class="lvchip">'+L.n+'</span><span class="lvtxt"><b>'+e(L.name)+'</b><span class="lvbar"><i style="width:'+Math.round(L.into/L.need*100)+'%"></i></span></span>';c.title=(S.xp||0)+" опыта"}
function toast(msg){var t=document.getElementById("toast");t.textContent=msg;t.hidden=false;clearTimeout(ui.toastT);ui.toastT=setTimeout(function(){t.hidden=true},3600)}
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function doneCount(){return T.filter(function(t){return !t[7]&&S.done[t[1]]}).length}
function totalSpentMin(){var s=0;for(var k in S.spent)s+=S.spent[k];return s/60000}
function completeTask(id){
  var t=byId(id);if(!t||isDone(t))return;
  if(S.timer&&S.timer.id===id)stopTimer(true);
  S.done[id]=today();
  t[6].forEach(function(_,i){S.subs[id+":"+i]=1});
  addCoins(10);
  S.log.push({id:id,d:today(),est:estOf(t),act:Math.round((S.spent[id]||0)/60000),l:t[3]});
  if(S.focus===id)S.focus=null;
  if(S.today)S.today.ids=S.today.ids.filter(function(x){return x!==id});
  toast(rnd(DONE_P)+" +50 опыта");
  checkAch();setScene();persist();render();
}
function uncomplete(id){delete S.done[id];var t=byId(id);t[6].forEach(function(_,i){delete S.subs[id+":"+i]});S.log=S.log.filter(function(l){return l.id!==id});addXP(-50);setScene();persist();render()}
function toggleSub(id,i){
  var k=id+":"+i,t=byId(id);
  if(S.subs[k]){delete S.subs[k]}else{S.subs[k]=1;addCoins(2)}
  var all=t[6].every(function(_,j){return S.subs[id+":"+j]});
  if(all&&!isDone(t)){completeTask(id);return}
  persist();render();
}
function pickToday(k){
  var cs=curStage(),ids=[];
  var pool=T.filter(function(t){return t[0]>=cs&&!isDone(t)}).sort(function(a,b){return (a[0]-b[0])||(a[4]-b[4])});
  var stagePool=pool.filter(function(t){return t[0]===cs});if(!stagePool.length)stagePool=pool;
  var small=stagePool.filter(function(t){return estOf(t)<=45});
  if(k===0){ids=shuffle(MIN).slice(0,3).map(function(m){return m[0]})}
  else if(k===1){ids=[(small[0]||stagePool[0]||{})[1]].filter(Boolean);ids.push(shuffle(MIN)[0][0])}
  else if(k===2){ids=stagePool.slice(0,2).map(function(t){return t[1]})}
  else{ids=stagePool.slice(0,3).map(function(t){return t[1]})}
  if(!ids.length)ids=shuffle(MIN).slice(0,2).map(function(m){return m[0]});
  S.today={d:today(),k:k,ids:ids,q:rnd(QUOTES),mdone:[]};persist();render();
}
function swapPick(id){
  var cs=curStage(),have=S.today.ids,nid=null;
  if(minById(id)){var r=shuffle(MIN.filter(function(m){return have.indexOf(m[0])<0&&(S.today.mdone||[]).indexOf(m[0])<0}))[0];nid=r&&r[0]}
  else{var pool=T.filter(function(t){return t[0]>=cs&&!isDone(t)&&have.indexOf(t[1])<0}).sort(function(a,b){return (a[0]-b[0])||(a[4]-b[4])});nid=pool[0]&&pool[0][1]}
  if(!nid){toast("Других подходящих пока нет");return}
  S.today.ids[S.today.ids.indexOf(id)]=nid;
  if(S.focus===id){if(S.timer&&S.timer.id===id)stopTimer(true);S.focus=null}
  persist();render();
}
function minDone(id){
  var m=minById(id);if(S.timer&&S.timer.id===id)stopTimer(true);
  S.minLog.push({id:id,d:today()});addCoins(3);toast(m[3]+" +15 опыта");
  if(S.today){S.today.ids=S.today.ids.filter(function(x){return x!==id});S.today.mdone=(S.today.mdone||[]).concat([id])}
  if(S.focus===id)S.focus=null;
  checkAch();persist();render();
}
function setFocus(id){if(S.timer&&S.timer.id!==id)stopTimer(true);S.focus=id;ui.ask=false;persist();render();toast("Выбрано. Таймер включается кнопкой под сценой.")}

function timerMs(){if(!S.timer)return 0;return S.timer.acc+(S.timer.run?Date.now()-S.timer.t0:0)}
function startTimer(id){
  if(S.timer&&S.timer.id!==id)stopTimer(true);
  if(S.timer&&S.timer.id===id){if(!S.timer.run){S.timer.run=true;S.timer.t0=Date.now()}}
  else S.timer={id:id,acc:0,run:true,t0:Date.now(),rested:false};
  ui.ask=false;persist();render();
}
function pauseTimer(){if(S.timer&&S.timer.run){S.timer.acc+=Date.now()-S.timer.t0;S.timer.run=false;persist();render()}}
function stopTimer(silent){
  if(!S.timer)return;var ms=timerMs(),id=S.timer.id;
  S.spent[id]=(S.spent[id]||0)+ms;recSess(id,ms);
  var mins=ms/60000,d=today(),got=Math.floor(mins/10);
  S.coinDay[d]=S.coinDay[d]||{};var used=S.coinDay[d].time||0,add=Math.max(0,Math.min(got,5-used));
  if(add){S.coinDay[d].time=used+add;addXP(add*5)}
  S.timer=null;
  if(!silent)toast("Записали "+fmtMin(mins)+(add?" · +"+(add*5)+" опыта":""));
  checkAch();persist();if(!silent)render();
}
function restNow(){
  var d=today();S.rest[d]=(S.rest[d]||0)+1;
  if(S.rest[d]<=3){addCoins(2)}
  toast(S.rest[d]<=3?"Отдых тоже путь. +10 опыта":"Отдых тоже путь.");persist();render();
}

function labelChip(t){return '<span class="chip">'+e(t[3])+'</span>'}
function taskHTML(t){
  var id=t[1],dn=isDone(t),open=ui.openT[id],sp=Math.round((S.spent[id]||0)/60000);
  var h='<div class="task'+(dn?' done':'')+'"><div class="row"><button class="chk'+(dn?' on':'')+'" data-a="tk" data-id="'+id+'" aria-label="Отметить: '+e(t[2])+'">'+(dn?'✓':'')+'</button>';
  h+='<div class="grow"><button class="tt" data-a="open" data-id="'+id+'" aria-expanded="'+(!!open)+'">'+e(t[2])+'</button></div>';
  if(!dn)h+='<button class="btn ghost sm" data-a="focus" data-id="'+id+'">'+(S.focus===id?'Выбрана':'В работу')+'</button>';
  h+='</div>';
  if(!t[7]){
    h+='<div class="row small" style="margin:4px 0 0 34px">'+labelChip(t)+(t[4]===1?'<span class="chip p1">блокирует</span>':'')+(t[5]?'<span class="chip">~'+fmtMin(estOf(t))+'</span>':'')+(sp?'<span class="chip">по факту '+fmtMin(sp)+'</span>':'')+'</div>';
    if(open){
      h+='<div class="subs">';
      t[6].forEach(function(s,i){h+='<div class="sub"><button class="chk'+(subDone(id,i)?' on':'')+'" data-a="sub" data-id="'+id+'" data-i="'+i+'" aria-label="Шаг: '+e(s)+'">'+(subDone(id,i)?'✓':'')+'</button><span class="'+(subDone(id,i)?'muted':'')+'">'+e(s)+'</span></div>'});
      h+='<div class="row small muted" style="margin-top:4px">Оценка времени: <button class="btn ghost sm" data-a="est" data-id="'+id+'" data-v="-5" aria-label="Меньше">−5</button><b>'+fmtMin(estOf(t))+'</b><button class="btn ghost sm" data-a="est" data-id="'+id+'" data-v="5" aria-label="Больше">+5</button></div>';
      h+='</div>';
    }
  }
  return h+'</div>';
}
var COMPASS='<svg class="compass" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="32" cy="32" r="27" stroke-dasharray="1.6 3.6" stroke-linecap="round"/><circle cx="32" cy="32" r="21" opacity=".5"/><path d="M32 7L36.4 27.6L57 32L36.4 36.4L32 57L27.6 36.4L7 32L27.6 27.6Z" fill="currentColor" fill-opacity=".16" stroke-linejoin="round"/><path d="M32 12L35.2 29L32 32L28.8 29Z" fill="var(--mustard)" stroke="none"/><circle cx="32" cy="32" r="2.2" fill="currentColor" stroke="none"/><text x="32" y="7" text-anchor="middle" font-size="8" font-style="italic" fill="currentColor" stroke="none" style="font-family:var(--display)">С</text></svg>';
var VANPIN='<svg viewBox="0 0 60 34" aria-hidden="true"><ellipse cx="30" cy="31.5" rx="26" ry="2" fill="#000" opacity=".16"/><path d="M3 9Q3 4 8 4H37Q42 4 45 9L52 17Q57 18 58 21V27H3Z" fill="#6D8C8F"/><rect x="3" y="21" width="55" height="6" fill="#3E5C5C"/><rect x="3" y="20" width="55" height="1.2" fill="#CDBF9C"/><rect x="8" y="8" width="12" height="9" rx="2" fill="#F0DDAA"/><rect x="23" y="8" width="11" height="9" rx="2" fill="#E6CF9C"/><path d="M38 8H43L50 16.5H38Z" fill="#E9D9AE"/><rect x="9" y="0" width="22" height="4" rx="1.6" fill="#8A5F36"/><circle cx="14" cy="27.5" r="4.6" fill="#262B29"/><circle cx="14" cy="27.5" r="2.2" fill="#C4CDCA"/><circle cx="45" cy="27.5" r="4.6" fill="#262B29"/><circle cx="45" cy="27.5" r="2.2" fill="#C4CDCA"/><ellipse cx="57" cy="21" rx="1.6" ry="1.2" fill="#F6EDC0"/></svg>';
function scal(cx,cy,r,n){
  var P=[],i,d;
  for(i=0;i<n;i++){var a=i/n*2*Math.PI-Math.PI/2;P.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}
  var ch=2*r*Math.sin(Math.PI/n),rb=(ch/2*1.03).toFixed(2);
  d="M"+P[0][0].toFixed(2)+" "+P[0][1].toFixed(2);
  for(i=1;i<=n;i++){var q=P[i%n];d+="A"+rb+" "+rb+" 0 0 1 "+q[0].toFixed(2)+" "+q[1].toFixed(2)}
  return d+"Z";
}
function spiralSVG(){
  var d="",th,amax=3.3*Math.PI,a=25/amax,pts=[];
  for(th=amax;th>=0.35;th-=.12){var rr=a*th,ph=th-amax;pts.push([30+rr*Math.sin(ph),30-rr*Math.cos(ph)])}
  d="M"+pts.map(function(p){return p[0].toFixed(1)+" "+p[1].toFixed(1)}).join(" L");
  return '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="'+d+'" fill="none" stroke="var(--mustard)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+pts[pts.length-1][0].toFixed(1)+'" cy="'+pts[pts.length-1][1].toFixed(1)+'" r="2.4" style="fill:var(--forest)"/></svg>';
}
function badgeHTML(i,full,cur){
  var fill=full?"var(--mustard)":cur?"var(--forest)":"var(--paper2)",tx=full?"#2B2810":cur?"var(--paper2)":"var(--ink)";
  return '<svg viewBox="0 0 40 40"><path d="'+scal(20,20,17,12)+'" style="fill:'+fill+'" stroke="var(--forest)" stroke-width="1.2"/>'+(cur&&!full?'<circle cx="20" cy="20" r="12.2" fill="none" stroke="var(--mustard)" stroke-width="1.6"/>':'')+'<text x="20" y="25.2" text-anchor="middle" font-weight="700" font-size="14" style="font-family:var(--body);fill:'+tx+'">'+(full?'✓':(i+1))+'</text></svg>';
}
function mini(i){
  var k=Math.min(i,5),g="mg"+i,c="mc"+i,j,x,h;
  h='<svg class="mini" data-s="'+k+'" viewBox="0 0 96 64" aria-hidden="true"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset=".6" style="stop-color:var(--sky2)"/><stop offset="1" style="stop-color:var(--sky3)"/></linearGradient><clipPath id="'+c+'"><rect x="5" y="5" width="86" height="54" rx="1.5"/></clipPath></defs>';
  h+='<rect width="96" height="64" rx="2" style="fill:var(--stamp)"/><g clip-path="url(#'+c+')"><rect x="5" y="5" width="86" height="54" fill="url(#'+g+')"/><circle cx="72" cy="19" r="6" style="fill:var(--glow)"/>';
  h+='<path d="M5 40L18 26L26 33L40 17L54 34L64 27L74 36L91 30V59H5Z" style="fill:var(--m1)"/><path d="M40 17L36 24L39 22.5L40.5 25L43 22L45 24Z" fill="#F4F7F5" style="opacity:var(--snow)"/>';
  if(k===0)h+='<g fill="#8F9893"><rect x="8" y="34" width="9" height="16"/><rect x="18" y="29" width="8" height="21"/><rect x="27" y="37" width="10" height="13"/></g><g style="fill:var(--glow)" opacity=".8"><rect x="10" y="37" width="2" height="2"/><rect x="13.5" y="41" width="2" height="2"/><rect x="20" y="33" width="2" height="2"/><rect x="22.6" y="38" width="2" height="2"/><rect x="30" y="41" width="2" height="2"/></g>';
  h+='<path d="M5 46Q22 38 42 45T91 43V59H5Z" style="fill:var(--hill)"/>';
  if(k===1)h+='<ellipse cx="46" cy="51" rx="30" ry="5.4" style="fill:var(--water)"/><path d="M30 51h12M50 53h10" stroke="#fff" stroke-opacity=".55" stroke-width=".8"/><path d="M18 52v-7M21 52v-5M74 52v-6M77 52v-8" stroke="#6E8A68" stroke-width="1.2"/>';
  if(k===2)h+='<rect x="56" y="38" width="11" height="7.5" fill="#9A7A52"/><path d="M54.4 38L61.5 32L68.6 38Z" fill="#6B4A36"/><path d="M54.4 38L61.5 32L68.6 38Z" fill="#fff" style="opacity:var(--snow)"/><rect x="60" y="40.4" width="3" height="5" fill="#3E2A1C"/><path d="M65 32q1.6-3 0-6" stroke="#fff" stroke-opacity=".7" fill="none"/>';
  if(k===3)h+='<ellipse cx="48" cy="52" rx="38" ry="7" style="fill:var(--water)"/><path d="M26 51l9 2M50 50l12 3M36 55l8-1" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/>';
  if(k===4)h+='<rect x="64" y="38" width="2.4" height="14" fill="#6B4A2A"/><circle cx="62" cy="36" r="7" style="fill:var(--leaf)"/><circle cx="69" cy="37" r="6" style="fill:var(--leaf)"/><circle cx="66" cy="32" r="5.6" style="fill:var(--leaf)"/><circle cx="64" cy="31" r="3" fill="#fff" opacity=".2"/>';
  if(k===5)h+='<path d="M48 59C38 55 62 51 50 46C44 43.5 54 41 51 37" stroke="#EADFB6" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  if(k!==4&&k!==3)h+='<path d="M20 52L24 40L28 52ZM78 52L81.5 42L85 52Z" style="fill:var(--tree)"/>';
  h+='<rect x="5" y="53" width="86" height="6" style="fill:var(--grass)"/>';
  for(j=0;j<6;j++)h+='<circle cx="'+(12+j*14)+'" cy="'+(55+j%2*2)+'" r="1.2" style="fill:var(--flower);opacity:var(--flowerop)"/>';
  h+='</g><g style="fill:var(--cbg)">';
  for(j=0;j<14;j++){x=3+j*7;h+='<circle cx="'+x+'" cy="0" r="1.9"/><circle cx="'+x+'" cy="64" r="1.9"/>'}
  for(j=0;j<9;j++){x=3+j*7;h+='<circle cx="0" cy="'+x+'" r="1.9"/><circle cx="96" cy="'+x+'" r="1.9"/>'}
  return h+'</g></svg>';
}
function stopHTML(i,cs,sel){
  var st=STAGES[i],p=stageProg(i),full=p.all>0&&p.n===p.all,cur=i===cs,open=i===sel,side=i%2?"b":"a",pc=p.all?Math.round(p.n/p.all*100):0;
  var h='<div class="stop '+side+(full?' done':'')+(cur?' cur':'')+(open?' sel':'')+'" role="listitem"><div class="stop-row">';
  h+='<div class="dot" aria-hidden="true">'+badgeHTML(i,full,cur)+'</div>';
  h+='<button class="stopbtn" data-a="node" data-i="'+i+'" aria-expanded="'+open+'" aria-label="Этап '+(i+1)+': '+e(st.n)+', '+p.n+' из '+p.all+(cur?', мы здесь':'')+'">'+mini(i);
  h+='<span class="stx"><span class="sn">'+e(st.n)+'</span><span class="sw">'+e(st.place)+'</span><span class="sd">'+e(st.when)+' · '+p.n+' из '+p.all+'</span><span class="pm"><i style="width:'+pc+'%"></i></span></span>'+(cur?'<span class="here">мы здесь</span>':'')+'</button></div>';
  if(open)h+=stageBox(i);
  return h+'</div>';
}
function stageBox(i){
  var st=STAGES[i],p=stageProg(i),pc=p.all?Math.round(p.n/p.all*100):0;
  var h='<div class="stagebox"><h3>'+(i+1)+'. '+e(st.n)+'</h3><div class="small muted">'+e(st.place)+' · '+e(st.when)+' · '+p.n+' из '+p.all+'</div><div class="bar" style="margin-top:8px"><i style="width:'+pc+'%"></i></div>';
  h+='<h4>План действий</h4><div class="stack" style="gap:6px">';
  stageTasks(i).forEach(function(t){h+=taskHTML(t)});
  return h+'</div><h4>Материалы для изучения</h4>'+matHTML(i)+'</div>';
}
function viewPut(){
  var cs=curStage(),sel=ui.sel==null?cs:ui.sel;
  var h='<div class="stack"><div class="trail"><div class="tr-head"><div><h2>Дорога к истокам</h2><p>Шесть остановок от осени до лета. Открываем открытку: внутри план действий и материалы.</p></div>'+COMPASS+'</div>';
  h+='<div class="tl" id="tl" role="list"><svg class="tl-path" id="tlp" aria-hidden="true"><path id="tlBed"/><path id="tlRoad"/><path id="tlDone"/></svg>';
  STAGES.forEach(function(_,i){h+=stopHTML(i,cs,sel)});
  h+='<div class="end" id="tlEnd">'+spiralSVG()+'<span>к истокам</span></div><div class="vanpin" id="vanpin" aria-hidden="true">'+VANPIN+'</div></div></div>';
  h+='<details class="card"><summary style="cursor:pointer;font-family:var(--display);font-weight:600">Позже, когда дойдём</summary><ul class="small muted" style="margin:8px 0 0;padding-left:18px">'+LATER.map(function(x){return '<li>'+e(x)+'</li>'}).join("")+'</ul></details>';
  return h+'</div>';
}
function drawTrail(){
  var tl=$("tl");if(!tl)return;
  var svg=$("tlp"),R=tl.getBoundingClientRect();if(!R.width)return;
  var P=[];
  tl.querySelectorAll(".dot").forEach(function(d){var r=d.getBoundingClientRect();P.push([r.left-R.left+r.width/2,r.top-R.top+r.height/2])});
  if(!P.length)return;
  var nd=P.length,es=$("tlEnd")&&$("tlEnd").querySelector("svg");
  if(es){var r2=es.getBoundingClientRect();P.push([r2.left-R.left+r2.width/2,r2.top-R.top+r2.height*(4/60)])}
  svg.setAttribute("viewBox","0 0 "+R.width.toFixed(1)+" "+R.height.toFixed(1));
  function f(n){return n.toFixed(1)}
  function seg(a,b){var dy=(b[1]-a[1])*.55;return "C"+f(a[0])+" "+f(a[1]+dy)+" "+f(b[0])+" "+f(b[1]-dy)+" "+f(b[0])+" "+f(b[1])}
  var start="M"+f(P[0][0])+" "+f(P[0][1]-34)+"L"+f(P[0][0])+" "+f(P[0][1]),full=start,i;
  for(i=0;i<P.length-1;i++)full+=seg(P[i],P[i+1]);
  var cs=Math.min(curStage(),nd-1),dn=start;
  for(i=0;i<cs;i++)dn+=seg(P[i],P[i+1]);
  ["tlBed","tlRoad"].forEach(function(id){$(id).setAttribute("d",full)});
  $("tlDone").setAttribute("d",cs>0?dn:"");
  var pin=$("vanpin");
  if(pin){pin.style.left=f(P[cs][0])+"px";pin.style.top=f(P[cs][1]-17)+"px"}
}
function watchTrail(){
  var tl=$("tl");
  if(ui.ro){ui.ro.disconnect();ui.ro=null}
  if(!tl||!window.ResizeObserver)return;
  ui.ro=new ResizeObserver(function(){cancelAnimationFrame(ui.rr);ui.rr=requestAnimationFrame(drawTrail)});
  ui.ro.observe(tl);
}
function afterPut(){
  drawTrail();watchTrail();
  if(ui.focusCur){ui.focusCur=false;var c=document.querySelector(".stop.cur");if(c&&curStage()>1)requestAnimationFrame(function(){c.scrollIntoView({block:"center",behavior:RM?"auto":"smooth"})})}
}

function pickCard(id){
  var m=minById(id),t=m?null:byId(id);if(!m&&!t)return "";
  var name=m?m[1]:t[2],est=m?m[2]:estOf(t),sel=S.focus===id,st=m?curStage():t[0];
  var h='<div class="card pick'+(sel?' sel':'')+'">'+(sel?'<span class="here">в работе</span>':'')+'<div class="pick-top">'+mini(st)+'<div class="grow"><h3>'+e(name)+'</h3><div class="small muted">'+(m?'минимум дня':'этап «'+e(STAGES[t[0]].n)+'»')+' · ~'+fmtMin(est)+'</div></div></div>';
  if(t){var next=null;t[6].forEach(function(s,i){if(next==null&&!subDone(id,i))next={s:s,i:i}});
    if(next)h+='<div class="row" style="flex-wrap:nowrap"><button class="chk" data-a="sub" data-id="'+id+'" data-i="'+next.i+'" aria-label="Шаг сделан"></button><div class="grow small"><span class="muted">Первый шаг:</span> '+e(next.s)+'</div></div>';}
  h+='<div class="row"><button class="btn'+(sel?' on':'')+'" data-a="focus" data-id="'+id+'">'+(sel?'Выбрана':'Работаем над этой')+'</button><button class="btn ghost" data-a="'+(m?'mdone':'fin')+'" data-id="'+id+'">Готово</button><button class="btn link" data-a="swap" data-id="'+id+'">Другое</button></div></div>';
  return h;
}
function greet(){var h=tk().h;return h<5?"Тихая ночь. Мы у костра.":h<11?"Доброе утро.":h<17?"Добрый день.":h<22?"Добрый вечер.":"Поздний вечер. Костёр ещё горит."}
/* ===== Лес: мягкий журнал деятельности. Ничего не сравнивает и не считает серии. ===== */
var CAT={"цех":{c:"#5E6B32",s:"pine"},"бренд":{c:"#B3632A",s:"round"},"деньги":{c:"#D6A44A",s:"round"},"сообщество":{c:"#C98E86",s:"round"},"продажи":{c:"#7D938E",s:"pine"},"юр":{c:"#9AA36A",s:"birch"},"я":{c:"#9A8AA6",s:"round"},"минимум":{c:"#CDBF9C",s:"round"}};
var CATS=["цех","бренд","деньги","сообщество","продажи","юр","я","минимум"];
var WDS=["вс","пн","вт","ср","чт","пт","сб"],WDL=["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"];
var MONG=["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
var MONS=["янв","фев","мар","апр","мая","июн","июл","авг","сен","окт","ноя","дек"];
var SW=46,FH=122,GY=92;
function catOf(l){return CAT[l]||CAT["минимум"]}
function catName(l){return l==="минимум"?"минимум дня":l}
function f1(n){return n.toFixed(1)}
function d2n(s){var p=s.split("-");return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
function n2d(n){var d=new Date(n*864e5);return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0")}
function pl(n,a,b,c){var m=n%100,k=n%10;return n+" "+((m>10&&m<20)?c:k===1?a:(k>1&&k<5)?b:c)}
function dayName(s){var n=d2n(s),t=d2n(today()),p=s.split("-"),b=(+p[2])+" "+MONG[+p[1]-1];return (n===t?"Сегодня, ":n===t-1?"Вчера, ":WDL[(n+4)%7]+", ")+b}
function shortDay(s){var p=s.split("-");return (+p[2])+" "+MONG[+p[1]-1]}
function recSess(id,ms){
  if(!(ms>=60000))return;
  var m=minById(id),t=m?null:byId(id);
  if(!S.sess)S.sess=[];
  S.sess.push({id:id,d:today(),t:Date.now(),ms:Math.round(ms),l:m?"минимум":(t?t[3]:""),n:m?m[1]:(t?t[2]:id)});
  if(S.sess.length>2000)S.sess=S.sess.slice(-2000);
}
function evAll(){
  var ev=[],k;
  (S.sess||[]).forEach(function(x){ev.push({k:"s",d:x.d,t:x.t,ms:x.ms,id:x.id,n:x.n,l:x.l||"минимум"})});
  for(k in S.done){var t=byId(k);if(!t||t[7])continue;ev.push({k:"d",d:S.done[k],t:0,id:k,n:t[2],l:t[3]})}
  S.minLog.forEach(function(m){var mm=minById(m.id);ev.push({k:"m",d:m.d,t:0,id:m.id,n:mm?mm[1]:m.id,l:"минимум"})});
  for(k in S.rest){if(S.rest[k]>0)ev.push({k:"r",d:k,t:0,id:"rest",n:"Привал",l:"",c:S.rest[k]})}
  return ev;
}
function fRange(ev){
  var tn=d2n(today()),per=ui.f.per,from;
  if(per==="week")from=tn-6;else if(per==="month")from=tn-29;
  else{var mn=tn-6;ev.forEach(function(x){var n=d2n(x.d);if(n<mn)mn=n});from=Math.max(mn,tn-364)}
  return [from,tn];
}
function treeH(min){return 12+62*(1-Math.exp(-min/40))}
function treeShape(cat,h,cx,by){
  var C=catOf(cat),c=C.c,s="",tr=Math.max(2,h*.15),ch=h-tr,w,i;
  if(C.s==="pine"){
    w=h*.46;
    s+='<rect x="'+f1(cx-1.3)+'" y="'+f1(by-tr)+'" width="2.6" height="'+f1(tr)+'" fill="#6B4A2A"/>';
    for(i=0;i<3;i++){var yb=by-tr-i*ch*.27,th=ch*.46,hw=w/2*(1-i*.27);
      s+='<path d="M'+f1(cx)+' '+f1(yb-th)+'L'+f1(cx+hw)+' '+f1(yb)+'L'+f1(cx-hw)+' '+f1(yb)+'Z" fill="'+c+'"/>';
      s+='<path d="M'+f1(cx)+' '+f1(yb-th)+'L'+f1(cx)+' '+f1(yb)+'L'+f1(cx-hw)+' '+f1(yb)+'Z" fill="#fff" opacity=".13"/>'}
  }else if(C.s==="birch"){
    w=h*.42;
    s+='<rect x="'+f1(cx-1.6)+'" y="'+f1(by-h*.72)+'" width="3.2" height="'+f1(h*.72)+'" rx="1" fill="#EDE8D8"/>';
    if(h>20)s+='<path d="M'+f1(cx-1.6)+' '+f1(by-h*.4)+'h1.8M'+f1(cx)+' '+f1(by-h*.22)+'h1.6" stroke="#4A4A3E" stroke-width=".8"/>';
    s+='<ellipse cx="'+f1(cx)+'" cy="'+f1(by-h*.78)+'" rx="'+f1(w*.5)+'" ry="'+f1(h*.24)+'" fill="'+c+'"/>';
    s+='<ellipse cx="'+f1(cx-w*.2)+'" cy="'+f1(by-h*.6)+'" rx="'+f1(w*.3)+'" ry="'+f1(h*.16)+'" fill="'+c+'"/><ellipse cx="'+f1(cx+w*.22)+'" cy="'+f1(by-h*.64)+'" rx="'+f1(w*.3)+'" ry="'+f1(h*.15)+'" fill="'+c+'"/>';
  }else{
    var R=ch*.33;
    s+='<rect x="'+f1(cx-1.4)+'" y="'+f1(by-tr-ch*.3)+'" width="2.8" height="'+f1(tr+ch*.3)+'" fill="#6B4A2A"/>';
    s+='<circle cx="'+f1(cx)+'" cy="'+f1(by-tr-ch*.66)+'" r="'+f1(R)+'" fill="'+c+'"/>';
    s+='<circle cx="'+f1(cx-R*.6)+'" cy="'+f1(by-tr-ch*.4)+'" r="'+f1(R*.7)+'" fill="'+c+'"/>';
    s+='<circle cx="'+f1(cx+R*.62)+'" cy="'+f1(by-tr-ch*.4)+'" r="'+f1(R*.7)+'" fill="'+c+'"/>';
    s+='<circle cx="'+f1(cx-R*.28)+'" cy="'+f1(by-tr-ch*.76)+'" r="'+f1(R*.38)+'" fill="#fff" opacity=".16"/>';
  }
  return s;
}
function flagShape(x,by,h){return '<path d="M'+f1(x)+' '+f1(by)+'V'+f1(by-h)+'" style="stroke:var(--ink)" stroke-width="1.2" stroke-linecap="round" fill="none"/><path d="M'+f1(x)+' '+f1(by-h)+'l9 3.5L'+f1(x)+' '+f1(by-h+7)+'Z" style="fill:var(--mustard);stroke:var(--forest)" stroke-width=".8" stroke-linejoin="round"/>'}
function sproutShape(x,y){return '<path d="M'+f1(x)+' '+f1(y)+'v-5" stroke="#6E9A5C" stroke-width="1.3" stroke-linecap="round" fill="none"/><path d="M'+f1(x)+' '+f1(y-4)+'q-4-1-4.5-4.5q4 0 4.5 4.5ZM'+f1(x)+' '+f1(y-5)+'q4-1 4.5-4.5q-4 0-4.5 4.5Z" fill="#7DA66B"/>'}
function fireShape(x,y){return '<path d="M'+f1(x-4)+' '+f1(y)+'L'+f1(x+4)+' '+f1(y-2)+'M'+f1(x+4)+' '+f1(y)+'L'+f1(x-4)+' '+f1(y-2)+'" stroke="#6B4A2A" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M'+f1(x)+' '+f1(y-1)+'C'+f1(x-4)+' '+f1(y-5)+' '+f1(x-1)+' '+f1(y-9)+' '+f1(x)+' '+f1(y-12)+'C'+f1(x+1)+' '+f1(y-9)+' '+f1(x+4)+' '+f1(y-5)+' '+f1(x)+' '+f1(y-1)+'Z" fill="#E9873A"/><path d="M'+f1(x)+' '+f1(y-1)+'C'+f1(x-1.8)+' '+f1(y-3)+' '+f1(x-.6)+' '+f1(y-5)+' '+f1(x)+' '+f1(y-7)+'C'+f1(x+.6)+' '+f1(y-5)+' '+f1(x+1.8)+' '+f1(y-3)+' '+f1(x)+' '+f1(y-1)+'Z" fill="#F6CF6A"/>'}
function entIcon(x){
  var g;
  if(x.k==="s")g=treeShape(x.l,23,15,27);
  else if(x.k==="d")g=flagShape(11,27,22);
  else if(x.k==="m")g='<g transform="translate(15 27) scale(1.9)">'+sproutShape(0,0)+'</g>';
  else g='<g transform="translate(15 27) scale(1.6)">'+fireShape(0,0)+'</g>';
  return '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M2 28H28" style="stroke:var(--forest)" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/>'+g+'</svg>';
}
function treeGlyph(){return '<svg class="glyph" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M3 35H37" stroke-dasharray="3 3"/>'+treeShape("цех",27,13,35)+treeShape("деньги",19,28,35)+'</svg>'}

function forestSVG(from,to,all){
  var n=to-from+1,W=n*SW,f=ui.f,byD={},i,j,s="",tnow=d2n(today()),tix=0,resp=n<=8;
  all.forEach(function(x){(byD[x.d]=byD[x.d]||[]).push(x)});
  function dim(x){return f.cat!=="all"&&x.l!==f.cat}
  s+='<path d="M0 '+GY+'H'+W+'" fill="none" style="stroke:var(--forest)" stroke-opacity=".5" stroke-width="2" stroke-dasharray="6 8" stroke-linecap="round"/>';
  for(i=0;i<n;i++){
    var dn=from+i,ds=n2d(dn),x0=i*SW,L=byD[ds]||[],sel=f.day===ds,isT=dn===tnow,dw=(dn+4)%7,p=ds.split("-");
    if(dw===1&&i>0)s+='<path d="M'+x0+' 10V'+(FH-26)+'" style="stroke:var(--line)" stroke-width="1.2" stroke-dasharray="2 4" fill="none"/>';
    s+='<g data-a="fday" data-d="'+ds+'" role="button" tabindex="0" aria-pressed="'+sel+'" aria-label="'+e(dayName(ds))+(L.length?'':', без записей')+'">';
    s+='<rect x="'+x0+'" y="0" width="'+SW+'" height="'+FH+'" fill="transparent"/><rect class="hl'+(sel?' on':'')+'" x="'+(x0+2)+'" y="2" width="'+(SW-4)+'" height="'+(FH-4)+'" rx="11"/>';
    s+='<path d="M'+f1(x0+SW*(i%2?.78:.2))+' '+GY+'l-1.6-4M'+f1(x0+SW*(i%2?.78:.2))+' '+GY+'v-5M'+f1(x0+SW*(i%2?.78:.2))+' '+GY+'l1.6-4" style="stroke:var(--forest)" stroke-opacity=".38" stroke-width="1" stroke-linecap="round" fill="none"/>';
    var rest=L.filter(function(x){return x.k==="r"})[0],mm=L.filter(function(x){return x.k==="m"}).slice(0,3),dd=L.filter(function(x){return x.k==="d"}).slice(0,2);
    if(rest)s+='<g'+(dim(rest)?' opacity=".16"':'')+'>'+fireShape(x0+9,GY)+'</g>';
    mm.forEach(function(x,k){s+='<g'+(dim(x)?' opacity=".16"':'')+'>'+sproutShape(x0+9+(rest?11:0)+k*6.5,GY)+'</g>'});
    var ss=L.filter(function(x){return x.k==="s"}),extra=0;
    if(ss.length>6){ss=ss.slice().sort(function(a,b){return b.ms-a.ms}).slice(0,6);extra=L.filter(function(x){return x.k==="s"}).length-6}
    ss=ss.slice().sort(function(a,b){return a.t-b.t});
    var m=ss.length,sp=m>1?Math.min(14,(SW-24)/(m-1)):0,st=x0+SW/2-sp*(m-1)/2-(dd.length?3:0),idx=ss.map(function(_,k){return k}).sort(function(a,b){return ss[b].ms-ss[a].ms});
    for(j=m-1;j>=0;j--){var k=idx[j],x=ss[k],by=GY+(k%2?-3:1);
      s+='<g class="tr" style="--i:'+Math.min(tix++,14)+'"'+(dim(x)?' opacity=".16"':'')+'>'+treeShape(x.l,treeH(x.ms/60000),st+k*sp,by)+'</g>'}
    dd.forEach(function(x,k){s+='<g'+(dim(x)?' opacity=".16"':'')+'>'+flagShape(x0+SW-9-k*8,GY,24)+'</g>'});
    if(extra>0)s+='<text x="'+(x0+SW-5)+'" y="14" text-anchor="end" font-size="9.5" style="fill:var(--muted)">+'+extra+'</text>';
    if(i===0||+p[2]===1)s+='<text x="'+(x0+5)+'" y="12" font-size="9" font-style="italic" style="fill:var(--muted);font-family:var(--display)">'+MONS[+p[1]-1]+'</text>';
    s+='<text x="'+(x0+SW/2)+'" y="'+(FH-20)+'" text-anchor="middle" font-size="9.5" style="fill:var(--muted)">'+WDS[dw]+'</text>';
    if(isT)s+='<circle cx="'+(x0+SW/2)+'" cy="'+(FH-9)+'" r="8.6" style="fill:var(--mustard)"/>';
    s+='<text x="'+(x0+SW/2)+'" y="'+(FH-5.4)+'" text-anchor="middle" font-size="11" font-weight="'+(isT?700:600)+'" style="fill:'+(isT?'#2B2810':'var(--ink)')+'">'+(+p[2])+'</text>';
    s+='</g>';
  }
  return '<svg class="fsvg'+(ui.fgrow?' grow':'')+'" viewBox="0 0 '+W+' '+FH+'" '+(resp?'width="100%" style="max-width:640px"':'width="'+W+'" height="'+FH+'"')+' role="group" aria-label="Лес по дням">'+s+'</svg>';
}

function viewForest(){
  var f=ui.f,all0=evAll(),rg=fRange(all0),from=rg[0],to=rg[1],i;
  var all=all0.filter(function(x){var n=d2n(x.d);return n>=from&&n<=to});
  var ev=all.filter(function(x){return f.cat==="all"||x.l===f.cat});
  var ses=ev.filter(function(x){return x.k==="s"}),mins=0,days={},done=0,steps=0;
  ses.forEach(function(x){mins+=x.ms/60000});
  ev.forEach(function(x){days[x.d]=1;if(x.k==="d")done++;if(x.k==="m")steps++});
  var dcount=Object.keys(days).length,pn={week:"За неделю",month:"За месяц",all:"За всё время"}[f.per],sum;
  if(ses.length)sum=pn+" выросло "+pl(ses.length,"дерево","дерева","деревьев")+". Вместе это "+fmtMin(mins)+" внимания.";
  else if(ev.length)sum="Подходов с таймером пока не было, но шаги и закрытые задачи уже отмечены. Это тоже рост.";
  else sum="Здесь пока тихо. После первого подхода с таймером вырастет первое дерево.";
  if(f.cat!=="all")sum="Направление «"+catName(f.cat)+"». "+sum;
  var h='<div class="stack"><div class="tr-head pg"><div><h2>Лес пути</h2><p>'+e(sum)+'</p></div>'+treeGlyph()+'</div>';
  // фильтры
  var present={};all.forEach(function(x){if(x.k!=="r")present[x.l]=1});if(f.cat!=="all")present[f.cat]=1;
  h+='<div class="fctl"><div class="seg" role="group" aria-label="Период">';
  [["week","Неделя"],["month","Месяц"],["all","Всё"]].forEach(function(p){h+='<button data-a="fper" data-v="'+p[0]+'" aria-pressed="'+(f.per===p[0])+'">'+p[1]+'</button>'});
  h+='</div><div class="fchips" role="group" aria-label="Направление"><button class="fchip" data-a="fcat" data-v="all" aria-pressed="'+(f.cat==="all")+'">Все</button>';
  CATS.forEach(function(c){if(present[c])h+='<button class="fchip" data-a="fcat" data-v="'+c+'" aria-pressed="'+(f.cat===c)+'" style="--c:'+catOf(c).c+'"><i></i>'+e(catName(c))+'</button>'});
  h+='</div></div>';
  // лес
  h+='<div class="card forest"><div class="fscroll" id="fscroll" tabindex="0" aria-label="Лес по дням, можно листать">'+forestSVG(from,to,all)+(all.length?'':'<div class="fempty">Пустые дни остаются пустыми. Лес растёт сам, без счётчиков и серий.</div>')+'</div></div>';
  // цифры
  h+='<div class="row small"><span class="chip">деревьев: '+ses.length+'</span><span class="chip">в пути: '+fmtMin(mins)+'</span><span class="chip">дней с делом: '+dcount+'</span><span class="chip">закрыто задач: '+done+'</span>'+(steps?'<span class="chip">маленьких шагов: '+steps+'</span>':'')+'</div>';
  // куда уходило время
  var tm={},tmax=0;all.forEach(function(x){if(x.k==="s"){tm[x.l]=(tm[x.l]||0)+x.ms/60000}});
  var tk2=CATS.filter(function(c){return tm[c]>0}).sort(function(a,b){return tm[b]-tm[a]});tk2.forEach(function(c){if(tm[c]>tmax)tmax=tm[c]});
  if(tk2.length){h+='<div class="card"><h3>Куда уходило время</h3><div class="bars">';
    tk2.forEach(function(c){h+='<button class="brow'+(f.cat!=="all"&&f.cat!==c?' dim':'')+'" data-a="fcat" data-v="'+c+'" style="--c:'+catOf(c).c+'" aria-pressed="'+(f.cat===c)+'"><span class="bl">'+e(catName(c))+'</span><span class="bt"><i style="width:'+Math.max(4,Math.round(tm[c]/tmax*100))+'%"></i></span><span class="bm">'+fmtMin(tm[c])+'</span></button>'});
    h+='</div></div>'}
  // журнал
  h+='<div class="card"><div class="row" style="justify-content:space-between"><h3>Что происходило</h3><div class="seg sm" role="group" aria-label="Как показать">';
  [["days","По дням"],["tasks","По задачам"]].forEach(function(p){h+='<button data-a="fmode" data-v="'+p[0]+'" aria-pressed="'+(f.mode===p[0])+'">'+p[1]+'</button>'});
  h+='</div></div>';
  var lv=f.day?ev.filter(function(x){return x.d===f.day}):ev;
  if(f.day)h+='<div class="row" style="margin-top:8px"><button class="fchip" data-a="fday" data-d="" aria-pressed="true">'+e(dayName(f.day))+' ✕</button></div>';
  if(!lv.length)h+='<div class="foot" style="margin-top:10px">'+(f.day?'В этот день записей нет. Это нормально.':'Пока ничего не записано. Первая запись появится после подхода с таймером или закрытой задачи.')+'</div>';
  else if(f.mode==="days")h+=logDays(lv);
  else h+=logTasks(lv);
  h+='</div></div>';
  return h;
}
function entRow(x){
  var title,sub,tm="";
  if(x.k==="s"){title=x.n;sub=fmtMin(x.ms/60000)+' <span class="chip">'+e(catName(x.l))+'</span>';tm=TF.format(new Date(x.t))}
  else if(x.k==="d"){title=x.n;sub='задача закрыта <span class="chip">'+e(catName(x.l))+'</span>'}
  else if(x.k==="m"){title=x.n;sub='маленький шаг'}
  else{title="Привал";sub='отдохнули'+(x.c>1?' · '+x.c+' раза':'')}
  return '<div class="ent"><span class="ei">'+entIcon(x)+'</span><div class="grow"><b>'+e(title)+'</b><div class="small muted">'+sub+'</div></div>'+(tm?'<span class="et">'+tm+'</span>':'')+'</div>';
}
function logDays(lv){
  var g={},ks=[],h="",shown=0,lim=7+7*ui.f.more;
  lv.forEach(function(x){if(!g[x.d]){g[x.d]=[];ks.push(x.d)}g[x.d].push(x)});
  ks.sort().reverse();
  var rank={s:0,d:1,m:2,r:3};
  ks.forEach(function(d,i){
    if(!ui.f.day&&i>=lim)return;
    var a=g[d].slice().sort(function(p,q){return (rank[p.k]-rank[q.k])||(q.t-p.t)}),t=0;
    a.forEach(function(x){if(x.k==="s")t+=x.ms/60000});
    h+='<div class="dh"><span class="dn">'+e(dayName(d))+'</span>'+(t?'<span class="chip">'+fmtMin(t)+'</span>':'')+'</div>';
    a.forEach(function(x){h+=entRow(x)});shown++;
  });
  if(!ui.f.day&&ks.length>lim)h+='<div class="row" style="margin-top:12px"><button class="btn ghost sm" data-a="fmore">Показать ещё</button></div>';
  return h;
}
function logTasks(lv){
  var g={},ks=[],h="";
  lv.forEach(function(x){
    if(x.k==="r")return;
    var r=g[x.id];if(!r){r=g[x.id]={id:x.id,n:x.n,l:x.l,min:0,cnt:0,steps:0,done:null,last:"",k:x.k};ks.push(x.id)}
    if(x.k==="s"){r.min+=x.ms/60000;r.cnt++;r.k="s"}
    else if(x.k==="d")r.done=x.d;
    else if(x.k==="m")r.steps++;
    if(x.d>r.last)r.last=x.d;
  });
  ks.sort(function(a,b){return (g[b].min-g[a].min)||(g[b].last>g[a].last?1:-1)});
  if(!ks.length)return '<div class="foot" style="margin-top:10px">Здесь появятся задачи, над которыми ты работала.</div>';
  ks.forEach(function(id){
    var r=g[id],parts=[];
    if(r.cnt)parts.push(pl(r.cnt,"подход","подхода","подходов")+' · '+fmtMin(r.min));
    if(r.steps)parts.push('сделано '+pl(r.steps,"раз","раза","раз"));
    h+='<div class="ent"><span class="ei">'+entIcon({k:r.cnt?"s":(r.done?"d":"m"),l:r.l})+'</span><div class="grow"><b>'+e(r.n)+'</b><div class="small muted">'+parts.join(' · ')+'</div><div class="row" style="gap:6px;margin-top:4px"><span class="chip">'+e(catName(r.l))+'</span>'+(r.done?'<span class="chip ok">закрыта</span>':'')+'<span class="et">'+shortDay(r.last)+'</span></div></div></div>';
  });
  return h;
}

function rays(n,r1,r2){var d="",i,a;for(i=0;i<n;i++){a=i/n*2*Math.PI;d+="M"+(20+r1*Math.cos(a)).toFixed(1)+" "+(20+r1*Math.sin(a)).toFixed(1)+"L"+(20+r2*Math.cos(a)).toFixed(1)+" "+(20+r2*Math.sin(a)).toFixed(1)}return d}
var HEADS=[4,1,3,2];
function headImg(k){return '<img class="headimg" src="img/head'+HEADS[k]+'.webp" alt="" width="118" height="114">'}
function glyph(k){
  var o='<svg class="glyph" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',b;
  if(k===0)b='<path d="M25 6.5a13.5 13.5 0 1 0 9 22.5A11 11 0 0 1 25 6.5Z" style="fill:var(--mustard)"/><path d="M31 8v4M29 10h4"/>';
  else if(k===1)b='<path d="M4 29h32"/><path d="M12 29a8 8 0 0 1 16 0Z" style="fill:var(--mustard)"/><path d="M20 15v3M10.6 18.6l2.1 2.1M29.4 18.6l-2.1 2.1"/><path d="M9 34h22" opacity=".5"/>';
  else if(k===2)b='<circle cx="20" cy="20" r="7" style="fill:var(--mustard)"/><path d="'+rays(8,10.5,14.5)+'"/>';
  else b='<path d="'+scal(20,20,9.5,12)+'" style="fill:var(--mustard)"/><path d="'+rays(12,13,17.5)+'"/>';
  return o+b+'</svg>';
}
function medalHTML(on){
  return '<svg class="medal" viewBox="0 0 40 40" aria-hidden="true"><path d="'+scal(20,20,17,12)+'" style="fill:'+(on?'var(--mustard)':'var(--bg)')+'" stroke="var(--forest)" stroke-width="1.2"'+(on?'':' stroke-dasharray="2.4 2.4"')+'/>'+(on?'<path d="M13.5 20.5l4.5 4.5 8.5-9.5" fill="none" stroke="#2B2810" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="20" cy="20" r="1.8" style="fill:var(--forest)" opacity=".5"/>')+'</svg>';
}
function weekFrom(){return addD(today(),-6)}
function weekWins(){var f=weekFrom(),n=0;for(var k in S.done){if(S.done[k]>=f&&!(byId(k)||[])[7])n++}S.minLog.forEach(function(m){if(m.d>=f)n++});return n}
function weekProduct(){var f=weekFrom();return S.log.filter(function(l){return l.d>=f&&l.l==="цех"}).length}
function viewDiary(){
  var h='<div class="stack">';
  var tot=Math.round(totalSpentMin()),wins=weekWins(),wp=weekProduct();
  h+='<div class="tr-head pg"><div><h2>Дневник пути</h2><p>'+e(wins?"Мы идём. Неделя уже не пустая.":"Пока тихо. Сюда можно записать самое первое наблюдение.")+'</p></div>'+spiralSVG().replace('<svg ','<svg class="glyph" ')+'</div>';
  h+='<div class="row small"><span class="chip">за неделю: '+wins+' шагов</span><span class="chip">действие по продукту на неделе: '+(wp?'есть':'пока нет')+'</span><span class="chip">в делах: '+fmtMin(tot)+'</span><span class="chip">задач закрыто: '+(doneCount()+S.minLog.length)+'</span></div>';
  h+=reviewsCard();
  h+='<div class="card stack postcard"><div class="pchead"><div class="pctitle">POST CARD<small>запись с привала · '+e(shortDay(today()))+'</small></div><span class="pcstamp"><img src="img/fern.webp" alt=""></span></div><textarea id="note" rows="3" placeholder="Что заметили сегодня: ткань, свет, ощущение"></textarea><div class="row"><button class="btn" data-a="note">Сохранить запись</button></div>';
  S.diary.slice().reverse().slice(0,8).forEach(function(n){h+='<div class="entry"><time>'+e(n.d)+'</time>'+e(n.t)+'</div>'});
  h+='</div>';
  h+='<div class="card dark"><h3 style="margin-bottom:6px">Если станет трудно</h3>';
  RISKS.forEach(function(r){h+='<div class="mat"><b>'+e(r[0])+'</b><div class="small">'+e(r[1])+'</div></div>'});
  h+='<div class="mat"><b>Ритм</b><div class="small">Воскресный обзор на 15 минут: что сделано, что мешает, одно следующее. Журнал решений: дата, решение, причина, при каких условиях пересмотрим. Контрольные точки: после образца, после предзаказа, после первого дропа.</div></div></div>';
  h+='<div class="card row"><div class="grow"><h3>Награды и уровень</h3><div class="small muted">'+ACH.filter(function(a){return S.ach[a[0]]}).length+' из '+ACH.length+' наград · уровень '+lvlInfo(S.xp||0).n+'</div></div><button class="btn ghost" data-tab="awards">Открыть</button></div>';
  var L=S.log.slice(-8).reverse();
  if(L.length){h+='<div class="card"><h3 style="margin-bottom:6px">Оценка и факт по времени</h3><div class="scrollx"><table><tr><th>Задача</th><th>Оценка</th><th>Факт</th></tr>';
    L.forEach(function(l){var t=byId(l.id);h+='<tr><td>'+e(t?t[2]:l.id)+'</td><td>'+fmtMin(l.est)+'</td><td>'+(l.act?fmtMin(l.act):'не засекали')+'</td></tr>'});
    h+='</table></div></div>';}
  h+=syncCard();
  h+='<div class="foot">Данные хранятся на устройстве и в твоей Google-таблице. Claude читает таблицу и всегда знает, где мы.</div><div><button class="btn ghost sm" data-a="export">Показать копию прогресса</button><div id="exp"></div></div>';
  return h+'</div>';
}
function clock(ms){var s=Math.floor(ms/1000),m=Math.floor(s/60);s=s%60;return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")}
function hud(){
  var f=focusInfo(),sc=document.getElementById("scene"),run=!!(S.timer&&S.timer.run);
  driveSync(run);
  var hh=tk().h,night=hh<6;
  sc.setAttribute("data-pose",run?"mug":(f?"note":(night?"sleep":"mug")));
  if(!KOT.tmp)sc.setAttribute("data-cat",(night||hh>=23)?"sleep":"front");
  document.getElementById("hTask").textContent=f?f.name:"Задача не выбрана";
  var tm=document.getElementById("hTimer"),sub=document.getElementById("hSub");
  if(f){tm.hidden=false;tm.textContent=clock(S.timer&&S.timer.id===f.id?timerMs():0);
    sub.textContent=run?("В дороге · оценка ~"+fmtMin(f.est)):(S.timer&&S.timer.id===f.id?"Привал · время сохранено":"У костра · оценка ~"+fmtMin(f.est))}
  else{tm.hidden=true;sub.textContent="У костра. Выбираем задачу на вкладке «Сегодня»."}
}
function ctl(){
  var f=focusInfo(),h="",el=document.getElementById("ctl");
  if(!f){h='<div class="card row"><div class="grow small muted">Сначала выберем, над чем работаем.</div><button class="btn" data-tab="today">Выбрать задачу</button></div>'}
  else if(S.timer&&S.timer.id===f.id){
    h='<div class="card row">'+(S.timer.run?'<button class="btn" data-a="pause">Привал</button>':'<button class="btn" data-a="go">Ехать дальше</button>')+'<button class="btn ghost" data-a="stop">Закончить подход</button><button class="btn ghost" data-a="'+(f.min?'mdone':'fin')+'" data-id="'+f.id+'">Задача готова</button></div>';
  }
  else if(ui.ask){h='<div class="card row"><div class="grow"><b>Готова ехать?</b><div class="small muted">Над задачей «'+e(f.name)+'».</div></div><button class="btn" data-a="go">Да, поехали</button><button class="btn ghost" data-a="noask">Ещё нет</button></div>'}
  else{h='<div class="card row"><div class="grow small"><span class="muted">Выбрана:</span> '+e(f.name)+'</div><button class="btn" data-a="ask">Начать</button><button class="btn ghost sm" data-a="unfocus">Снять</button></div>'}
  el.innerHTML=h;
}
function render(){
  document.querySelectorAll("nav button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.tab===ui.tab)});
  var v=document.getElementById("view"),sy=window.scrollY;
  var fo=document.getElementById("fscroll"),fl=fo?fo.scrollLeft:0;
  v.innerHTML=ui.tab==="put"?viewPut():ui.tab==="today"?viewToday():ui.tab==="forest"?viewForest():ui.tab==="awards"?viewAwards():viewDiary();
  if(ui.tab==="forest"){var fn=document.getElementById("fscroll");if(fn)fn.scrollLeft=ui.fgo==="end"?fn.scrollWidth:fl;ui.fgo=null;ui.fgrow=false}
  if(ui.tab==="put")afterPut();
  updCoins();hud();ctl();env();
  window.scrollTo(0,sy);
}

document.addEventListener("keydown",function(ev){if((ev.key==="Enter"||ev.key===" ")&&ev.target&&ev.target.getAttribute&&ev.target.getAttribute("data-a")==="fday"){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
document.addEventListener("click",function(ev){
  if(ev.target.closest("#wxChip")){ui.wxPick=!ui.wxPick;
    document.getElementById("wxPick").innerHTML=Object.keys(WX).map(function(k){return '<button data-wx="'+k+'">'+WX[k]+'</button>'}).join("");env();return}
  var wb=ev.target.closest("[data-wx]");
  if(wb){S.wxM={k:wb.dataset.wx,at:Date.now()};ui.wxPick=false;persist();env();toast("Погода в игре: "+WX[S.wxM.k]);return}
  if(ui.wxPick&&!ev.target.closest("#wxPick")){ui.wxPick=false;env()}
  var b=ev.target.closest("[data-a],[data-tab]");if(!b)return;
  if(b.dataset.tab){ui.tab=b.dataset.tab;ui.focusCur=ui.tab==="put";if(ui.tab==="forest"){ui.fgo="end";ui.fgrow=true}render();return}
  var a=b.dataset.a,id=b.dataset.id;
  if(a==="tk"){var t=byId(id);isDone(t)?(t[7]?0:uncomplete(id)):completeTask(id)}
  else if(a==="open"){ui.openT[id]=!ui.openT[id];render()}
  else if(a==="sub")toggleSub(id,+b.dataset.i);
  else if(a==="est"){var tt=byId(id);S.est[id]=Math.max(5,estOf(tt)+ +b.dataset.v);persist();render()}
  else if(a==="node"){var ii=+b.dataset.i,cur0=ui.sel==null?curStage():ui.sel,top0=b.getBoundingClientRect().top;ui.sel=(cur0===ii)?-1:ii;render();var nb=document.querySelector('.stopbtn[data-i="'+ii+'"]');if(nb){window.scrollBy(0,nb.getBoundingClientRect().top-top0);nb.focus({preventScroll:true})}}
  else if(a==="fper"){ui.f.per=b.dataset.v;ui.f.day=null;ui.f.more=0;ui.fgo="end";ui.fgrow=true;render()}
  else if(a==="fcat"){ui.f.cat=(ui.f.cat===b.dataset.v?"all":b.dataset.v);ui.f.more=0;render()}
  else if(a==="fmode"){ui.f.mode=b.dataset.v;render()}
  else if(a==="fday"){var dd=b.dataset.d;ui.f.day=(dd&&ui.f.day!==dd)?dd:null;ui.f.more=0;render()}
  else if(a==="fmore"){ui.f.more++;render()}
  else if(a==="swap")swapPick(id);
  else if(a==="focus"){setFocus(id)}
  else if(a==="unfocus"){if(S.timer)stopTimer(true);S.focus=null;ui.ask=false;persist();render()}
  else if(a==="ask"){ui.ask=true;render()}
  else if(a==="noask"){ui.ask=false;render()}
  else if(a==="go"){var f=focusInfo();if(f)startTimer(f.id)}
  else if(a==="pause")pauseTimer();
  else if(a==="stop"){stopTimer()}
  else if(a==="fin"){completeTask(id)}
  else if(a==="mdone"){minDone(id)}
  else if(a==="rest")restNow();
  else if(a==="note"){var el=document.getElementById("note"),v=el.value.trim();if(v){S.diary.push({d:today(),t:v});addCoins(1);toast("Запись сохранена. +5 опыта");checkAch();persist();render()}}
  else if(a==="export"){var x=document.getElementById("exp");x.innerHTML='<textarea rows="4" readonly style="margin-top:8px"></textarea>';var ta=x.firstChild;ta.value=JSON.stringify(S);ta.focus();ta.select()}
});

/* глоток из кружки: плечо и локоть поворачиваются как суставы */
var SIP={next:Date.now()+5000,on:false};
/* кот иногда потягивается */
var KOT={next:Date.now()+20000,tmp:false};
function catTick(){
  var sc=$("scene");if(!sc||KOT.tmp||Date.now()<KOT.next||sc.getAttribute("data-cat")!=="front"||DR.st!=="parked"||RM)return;
  KOT.tmp=true;sc.setAttribute("data-cat","stretch");
  setTimeout(function(){KOT.tmp=false;KOT.next=Date.now()+25000+Math.random()*35000;hud()},3800);
}
function sipEase(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
function sipW(p){if(p<.28)return sipEase(p/.28);if(p<.62)return 1;if(p<.92)return 1-sipEase((p-.62)/.3);return 0}
function sipStart(){
  if(SIP.on||RM)return;var sc=$("scene");if(!sc||sc.getAttribute("data-pose")!=="mug"||DR.st!=="parked"||document.visibilityState!=="visible")return;
  SIP.on=true;var t0=performance.now(),U=$("armU"),F=$("armF"),M=$("mugR"),H=$("gHeadSip");
  (function fr(ts){var p=Math.min(1,(ts-t0)/3600),w=sipW(p);
    U.setAttribute("transform","rotate("+(-42*w).toFixed(2)+" 6 -37)");F.setAttribute("transform","rotate("+(-15*w).toFixed(2)+" 19 -19)");
    M.setAttribute("transform","rotate("+(22*w).toFixed(2)+" 31 -31)");H.setAttribute("transform","rotate("+(-6*w).toFixed(2)+" 12 -44)");
    if(p<1)requestAnimationFrame(fr);else{SIP.on=false;SIP.next=Date.now()+11000+Math.random()*15000}})(t0);
}
var _tick=0;
function tick(){
  _tick++;
  var f=focusInfo();
  if(f&&S.timer&&S.timer.id===f.id){
    document.getElementById("hTimer").textContent=clock(timerMs());
    if(S.timer.run&&!S.timer.rested&&timerMs()>=25*60000){S.timer.rested=true;persist();toast("25 минут позади. Можно сделать короткий привал.")}
  }
  if(_tick%20===0){env();if(landV()!==ui.lv){buildScene();setScene()}}
  if(_tick%60===0)autoRit();
  catTick();
}



/* =====================================================================
   ДЕНЬ, РИТУАЛЫ, ОПЫТ, НАГРАДЫ, СИНХРОНИЗАЦИЯ
   Логический день начинается в 4:00 по Ташкенту: если ложишься в час-два ночи,
   то это ещё «сегодня».
   ===================================================================== */
var DAY_SHIFT=4*3600e3;
function nowH(){var t=tk();return t.h+t.m/60}
function addD(s,n){return n2d(d2n(s)+n)}
function wdOf(s){return (d2n(s)+4)%7}
function weekKey(s){var n=d2n(s);return n2d(n-((wdOf(s)+6)%7))}
function monthKey(s){return s.slice(0,7)}
function prevMonthKey(s){var y=+s.slice(0,4),m=+s.slice(5,7)-1;if(m<1){m=12;y--}return y+"-"+String(m).padStart(2,"0")}
function lastDayOfMonth(s){var y=+s.slice(0,4),m=+s.slice(5,7);return new Date(Date.UTC(y,m,0)).getUTCDate()}
var MONN=["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"];
function monthName(k){return MONN[+k.slice(5,7)-1]+" "+k.slice(0,4)}
function dayRec(d){S.days[d]=S.days[d]||{};return S.days[d]}
function isCustom(t){return !!(t&&t[8])}

/* ---------- опыт и уровни ---------- */
var LEVELS=["Путница","Собирательница","Искательница тканей","Знаток фактур","Хранительница костра","Проводница","Мастерица","Голос сообщества","Наставница пути","Хранительница истоков"];
function lvlNeed(n){return 200+100*(n-1)}
function lvlInfo(xp){var n=1,acc=0;while(xp>=acc+lvlNeed(n)){acc+=lvlNeed(n);n++}return {n:n,name:LEVELS[Math.min(n,LEVELS.length)-1]+(n>LEVELS.length?" "+(n-LEVELS.length+1):""),into:xp-acc,need:lvlNeed(n)}}
function addXP(n,why){
  if(!n)return;
  var before=lvlInfo(S.xp||0).n;
  S.xp=Math.max(0,(S.xp||0)+n);
  var d=today();S.xpDay[d]=(S.xpDay[d]||0)+n;
  var after=lvlInfo(S.xp).n;
  if(after>before)celebrate({lvl:after});
  updCoins();
}

/* ---------- статистика для наград и итогов ---------- */
function doneTasks(){return T.filter(function(t){return !t[7]&&S.done[t[1]]})}
function catDone(c){return doneTasks().filter(function(t){return t[3]===c}).length}
function minDays(){var d={};S.minLog.forEach(function(m){d[m.d]=1});return Object.keys(d).length}
function sessMax(){var m=0;(S.sess||[]).forEach(function(x){if(x.ms>m)m=x.ms});return m/60000}
function sessAt(test){return (S.sess||[]).some(function(x){var p=TF.formatToParts(new Date(x.t-x.ms)),h=0;p.forEach(function(q){if(q.type==="hour")h=+q.value});return test(h)})}
function checkinDays(){return Object.keys(S.days).filter(function(d){return S.days[d].at})}
function actionDaySet(){var s={};evAll().forEach(function(x){if(x.k!=="r")s[x.d]=1});return s}
function streakFrom(set){
  var d=today(),n=0;if(!set[d])d=addD(d,-1);
  while(set[d]){n++;d=addD(d,-1)}return n;
}
function bestStreak(set){var ks=Object.keys(set).sort(),b=0,c=0,prev=null;ks.forEach(function(k){c=(prev&&d2n(k)-d2n(prev)===1)?c+1:1;if(c>b)b=c;prev=k});return b}
function onlineSet(){var s={};Object.keys(S.days).forEach(function(d){var r=S.days[d];if(r.at||r.eve)s[d]=1});return s}
function evenings(){return Object.keys(S.days).filter(function(d){return S.days[d].eve&&!S.days[d].eve.late}).length}
function matKey(m){return m[2]}
function matsDone(kind){return MAT.filter(function(m){var r=S.mats[matKey(m)];return r&&r.done&&(!kind||m[1]===kind)}).length}
function matsNoted(){return MAT.filter(function(m){var r=S.mats[matKey(m)];return r&&r.note}).length}
function stageMatsDone(s){var a=MAT.filter(function(m){return m[0]===s});return a.length>0&&a.every(function(m){var r=S.mats[matKey(m)];return r&&r.done})}
function customDone(){return T.filter(function(t){return t[8]&&S.done[t[1]]}).length}
function bestDay(){var c={};S.log.forEach(function(l){c[l.d]=(c[l.d]||0)+1});S.minLog.forEach(function(l){c[l.d]=(c[l.d]||0)+1});var b=0;for(var k in c)if(c[k]>b)b=c[k];return b}
function fasterCount(){return S.log.filter(function(l){return l.act>0&&l.est>0&&l.act<=l.est}).length}
function p1Done(){return doneTasks().filter(function(t){return t[4]===1}).length}
function stageDone(i){var p=stageProg(i);return p.all>0&&p.n===p.all?1:0}
function noDays(){return Object.keys(S.days).filter(function(d){return S.days[d].time===0}).length}
function comeback(){var ks=checkinDays().sort();for(var i=1;i<ks.length;i++)if(d2n(ks[i])-d2n(ks[i-1])>=5)return 1;return 0}
function restTotal(){var n=0;for(var k in S.rest)n+=S.rest[k];return n}
function sundayReview(){return Object.keys(S.reviews.w).some(function(k){var r=S.reviews.w[k];return r.on&&wdOf(r.on)===0})?1:0}

/* Награды: [id, категория, название, описание, цель, функция значения, скрытая]
   Категории: path — этапы, task — задачи, focus — время, learn — учёба,
   init — инициатива, rhythm — регулярность, mind — рефлексия, care — забота */
var ACAT={path:"Этапы пути",task:"Задачи",focus:"Время и фокус",learn:"Учёба",init:"Инициатива",rhythm:"Регулярность",mind:"Рефлексия",care:"Забота о себе",secret:"Скрытые"};
var ACH=[
 ["st0","path","Выезд из города","Закончен этап «Подготовка»",1,function(){return stageDone(0)}],
 ["st1","path","Оазис найден","Закончен этап «Цеха»",1,function(){return stageDone(1)}],
 ["st2","path","Образец в руках","Закончен этап «Образец»",1,function(){return stageDone(2)}],
 ["st3","path","Голос сообщества","Закончен этап «Проверка спроса»",1,function(){return stageDone(3)}],
 ["st4","path","Весенняя долина","Закончен этап «Запуск»",1,function(){return stageDone(4)}],
 ["st5","path","Летний перевал","Закончен «Разбор» и принято решение о втором запуске",1,function(){return stageDone(5)}],
 ["t1","task","Первый шаг","Первая выполненная задача или шаг дня",1,function(){return doneTasks().length+S.minLog.length}],
 ["t5","task","Пять шагов","Пять завершённых задач или шагов",5,function(){return doneTasks().length+S.minLog.length}],
 ["t10","task","Десятка","Десять задач из плана",10,function(){return doneTasks().length}],
 ["t25","task","Четверть пути","25 задач из плана",25,function(){return doneTasks().length}],
 ["t50","task","Всё по плану","50 задач из плана",50,function(){return doneTasks().length}],
 ["tp1","task","Камень с дороги","Закрыта задача, которая блокирует путь",1,function(){return p1Done()}],
 ["tp10","task","Расчищенная дорога","Закрыто 10 блокирующих задач",10,function(){return p1Done()}],
 ["tfast","task","Точная оценка","Задача сделана быстрее или ровно в оценку",1,function(){return fasterCount()}],
 ["t3d","task","Хороший день","Три дела за один день",3,function(){return bestDay()}],
 ["tcech","task","Руки в ткани","Первая задача по цеху",1,function(){return catDone("цех")}],
 ["tmoney","task","Цифры дружат","Первая задача про деньги",1,function(){return catDone("деньги")}],
 ["tcomm","task","Нас слышно","Первая задача для сообщества",1,function(){return catDone("сообщество")}],
 ["tsale","task","Первая витрина","Первая задача по продажам",1,function(){return catDone("продажи")}],
 ["f1","focus","Первый подход","Первый подход с таймером",1,function(){return (S.sess||[]).length}],
 ["f60","focus","Час в пути","Час работы с таймером",60,function(){return Math.floor(totalSpentMin())}],
 ["f300","focus","Пять часов","Пять часов работы с таймером",300,function(){return Math.floor(totalSpentMin())}],
 ["f600","focus","Десять часов","Десять часов работы с таймером",600,function(){return Math.floor(totalSpentMin())}],
 ["f1500","focus","Двадцать пять часов","25 часов работы над брендом",1500,function(){return Math.floor(totalSpentMin())}],
 ["f3000","focus","Пятьдесят часов","50 часов. Это уже ремесло",3000,function(){return Math.floor(totalSpentMin())}],
 ["fdeep","focus","Погружение","Один подход без перерыва 50 минут и больше",50,function(){return Math.floor(sessMax())}],
 ["fearly","focus","Утренний свет","Подход с таймером до 11 утра",1,function(){return sessAt(function(h){return h>=5&&h<11})?1:0}],
 ["l1","learn","Первая страница","Изучен первый материал из списка",1,function(){return matsDone()}],
 ["l3","learn","Любопытство","Изучено три материала",3,function(){return matsDone()}],
 ["l10","learn","Своя библиотека","Изучено десять материалов",10,function(){return matsDone()}],
 ["lbook","learn","Книжная полка","Прочитана первая книга из списка",1,function(){return matsDone("книга")}],
 ["lnote","learn","Конспект","Первая заметка к материалу",1,function(){return matsNoted()}],
 ["lnote5","learn","Записная книжка","Заметки к пяти материалам",5,function(){return matsNoted()}],
 ["lstage","learn","Подготовлена","Изучены все материалы одного этапа",1,function(){for(var i=0;i<6;i++)if(stageMatsDone(i))return 1;return 0}],
 ["i1","init","Своя тропа","Добавлена своя задача вне плана",1,function(){return S.custom.length}],
 ["i1d","init","Сама решила, сама сделала","Выполнена своя задача",1,function(){return customDone()}],
 ["i5d","init","Инициатива","Выполнено пять своих задач",5,function(){return customDone()}],
 ["iidea","init","Искра","Пять записей в дневнике с идеями и наблюдениями",5,function(){return S.diary.length}],
 ["r3","rhythm","Три дня на связи","Три дня подряд отмечаешься в приложении",3,function(){return bestStreak(onlineSet())}],
 ["r7","rhythm","Неделя на связи","Семь дней подряд на связи",7,function(){return bestStreak(onlineSet())}],
 ["r14","rhythm","Две недели","14 дней подряд на связи",14,function(){return bestStreak(onlineSet())}],
 ["r30","rhythm","Месяц на связи","30 дней подряд на связи",30,function(){return bestStreak(onlineSet())}],
 ["r100","rhythm","Сто дней","100 дней подряд на связи",100,function(){return bestStreak(onlineSet())}],
 ["ra7","rhythm","Неделя в деле","Семь разных дней, когда было хотя бы одно дело",7,function(){return Object.keys(actionDaySet()).length}],
 ["ra30","rhythm","Тридцать дней в деле","30 разных дней с делом",30,function(){return Object.keys(actionDaySet()).length}],
 ["ra5row","rhythm","Пять дней подряд","Пять дней подряд с делом",5,function(){return bestStreak(actionDaySet())}],
 ["m1","mind","Вечер у костра","Первый итог дня",1,function(){return evenings()}],
 ["m7","mind","Семь вечеров","Семь итогов дня",7,function(){return evenings()}],
 ["m30","mind","Тридцать вечеров","30 итогов дня",30,function(){return evenings()}],
 ["mw1","mind","Воскресный взгляд","Первый итог недели",1,function(){return Object.keys(S.reviews.w).length}],
 ["mw4","mind","Четыре недели","Четыре итога недели",4,function(){return Object.keys(S.reviews.w).length}],
 ["mm1","mind","Большой разбор","Первый итог месяца",1,function(){return Object.keys(S.reviews.m).length}],
 ["mm3","mind","Сезон осмыслен","Три итога месяца",3,function(){return Object.keys(S.reviews.m).length}],
 ["md1","mind","Привал","Первая запись в дневнике",1,function(){return S.diary.length}],
 ["c3","care","Тихий день тоже день","Три дня с маленькими шагами",3,function(){return minDays()}],
 ["cno","care","Честный ответ","Сказала «сегодня без бренда», и это нормально",1,function(){return noDays()}],
 ["crest","care","Умею отдыхать","Десять привалов",10,function(){return restTotal()}],
 ["s1","secret","С возвращением","Вернулась после паузы в пять дней и больше",1,function(){return comeback()},1],
 ["s2","secret","Полночь у костра","Подход с таймером после полуночи",1,function(){return sessAt(function(h){return h<4})?1:0},1],
 ["s3","secret","Воскресный философ","Итог недели подведён в воскресенье",1,function(){return sundayReview()},1],
 ["s4","secret","Пятый уровень","Достигнут пятый уровень",5,function(){return lvlInfo(S.xp||0).n},1]
];
var ACH_XP={1:40};
function achXP(a){return a[4]>=30?150:a[4]>=10?100:a[4]>=3?70:50}
function achVal(a){try{return a[5]()||0}catch(x){return 0}}
var OLD_ACH={"Первый шаг":"t1","Пять шагов":"t5","Час в пути":"f60","Тихий день тоже день":"c3","Привал":"md1","Выезд из города":"st0","Оазис найден":"st1","Образец в руках":"st2","Голос сообщества":"st3","Весенняя долина":"st4"};
function checkAch(){
  ACH.forEach(function(a){
    if(S.ach[a[0]])return;
    if(achVal(a)>=a[4]){S.ach[a[0]]=today();S.xp=(S.xp||0)+achXP(a);celebrate({a:a})}
  });
  updCoins();
}

/* ---------- праздник: награда или новый уровень ---------- */
var CQ=[],CBUSY=false;
function celebrate(o){CQ.push(o);if(!CBUSY)nextCeleb()}
function nextCeleb(){
  var o=CQ.shift(),box=$("celeb");if(!o){CBUSY=false;box.hidden=true;return}
  CBUSY=true;
  var title,sub,cap,medal;
  if(o.lvl){var L=lvlInfo(S.xp);title="Уровень "+o.lvl;sub=L.name;cap="Новый уровень";medal=bigMedal(o.lvl,"lvl")}
  else{title=o.a[2];sub=o.a[3];cap=(ACAT[o.a[1]]||"Награда")+" · +"+achXP(o.a)+" опыта";medal=bigMedal(o.a,"ach")}
  var sp="";for(var i=0;i<26;i++){var ang=i/26*360,dist=90+(i%5)*22,dl=(i%7)*40;sp+='<i style="--a:'+ang+'deg;--d:'+dist+'px;animation-delay:'+dl+'ms;background:'+["var(--mustard)","#F2B8C2","#9CC7B2","#F4CF90","#fff"][i%5]+'"></i>'}
  box.innerHTML='<div class="cbox" role="dialog" aria-label="'+e(title)+'"><div class="cburst">'+sp+'</div><div class="crays"></div><div class="cmedal">'+medal+'</div><div class="ccap">'+e(cap)+'</div><h2>'+e(title)+'</h2><p>'+e(sub)+'</p><button class="btn" data-b="cnext">Дальше</button></div>';
  box.hidden=false;
  try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(x){}
}
var ICONS={
 path:'<path d="M10 30c6-2 6-8 10-10s8 2 10-6" fill="none" stroke-width="2.2"/><circle cx="30" cy="12" r="2.4"/>',
 task:'<path d="M12 20.5l5 5 11-12" fill="none" stroke-width="2.8"/>',
 focus:'<circle cx="20" cy="21" r="9" fill="none" stroke-width="2.2"/><path d="M20 21v-5M17 9.5h6" fill="none" stroke-width="2.2"/>',
 learn:'<path d="M9 13c4-2 8-2 11 1 3-3 7-3 11-1v15c-4-2-8-2-11 1-3-3-7-3-11-1Z" fill="none" stroke-width="2"/><path d="M20 14v15" stroke-width="2"/>',
 init:'<path d="M20 8l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="none" stroke-width="2"/>',
 rhythm:'<path d="M9 22h5l3-8 5 15 3-7h6" fill="none" stroke-width="2.2"/>',
 mind:'<path d="M14 29c-4-1-5-6-2-9 0-5 5-8 9-6 4-2 9 1 8 6 3 3 1 8-3 9Z" fill="none" stroke-width="2"/><path d="M20 15v14" stroke-width="1.6"/>',
 care:'<path d="M20 29s-9-5.5-9-11.5a5 5 0 0 1 9-3 5 5 0 0 1 9 3C29 23.5 20 29 20 29Z" fill="none" stroke-width="2.2"/>',
 secret:'<path d="M15 16a5 5 0 0 1 10 0c0 4-5 4-5 8M20 28.5v.5" fill="none" stroke-width="2.4"/>'
};
function tierOf(a){return a[4]>=30?3:a[4]>=7?2:1}
function bigMedal(x,kind){
  var tier=kind==="lvl"?3:tierOf(x),cols=[["#C98B4F","#8A5F36"],["#C9D2D4","#6F8388"],["#F1CC5E","#A57A1C"]][tier-1];
  var inner=kind==="lvl"?'<text x="20" y="25.5" text-anchor="middle" font-family="Source Serif 4,Georgia,serif" font-weight="700" font-size="14" fill="#2B2810">'+x+'</text>':'<g stroke="#2B2810" fill="#2B2810">'+(ICONS[x[1]]||ICONS.task)+'</g>';
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="mg'+kind+'" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="'+cols[0]+'"/><stop offset="1" stop-color="'+cols[1]+'"/></radialGradient></defs><path d="M14 30L10 39l5-2 3 3 2-9ZM26 30l4 9-5-2-3 3-2-9Z" fill="#4F8F8C"/><path d="'+scal(20,19,16,14)+'" fill="url(#mg'+kind+')" stroke="#2B2810" stroke-opacity=".35" stroke-width=".8"/><circle cx="20" cy="19" r="11.5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>'+inner+'</svg>';
}
function smallMedal(a,on,prog){
  var tier=tierOf(a),cols=on?[["#C98B4F","#8A5F36"],["#C9D2D4","#6F8388"],["#F1CC5E","#A57A1C"]][tier-1]:["var(--bg)","var(--bg)"],id="sm"+a[0];
  var ring="";if(!on&&prog>0){var r=17.5,c=2*Math.PI*r;ring='<circle cx="20" cy="20" r="'+r+'" fill="none" stroke="var(--mustard)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="'+(c*prog).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 20 20)"/>'}
  var icon=(a[6]&&!on)?ICONS.secret:(ICONS[a[1]]||ICONS.task);
  return '<svg class="medal" viewBox="0 0 40 40" aria-hidden="true">'+(on?'<defs><radialGradient id="'+id+'" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".35" stop-color="'+cols[0]+'"/><stop offset="1" stop-color="'+cols[1]+'"/></radialGradient></defs>':'')+'<path d="'+scal(20,20,15,12)+'" fill="'+(on?'url(#'+id+')':'var(--bg)')+'" stroke="var(--forest)" stroke-width="1.1"'+(on?'':' stroke-dasharray="2.2 2.2"')+'/>'+ring+'<g transform="translate(5 5) scale(.75)" stroke="'+(on?'#2B2810':'var(--muted)')+'" fill="'+(on?'#2B2810':'var(--muted)')+'" opacity="'+(on?1:.7)+'">'+icon+'</g></svg>';
}

/* ---------- вкладка «Награды» ---------- */
function dw(n,a,b,c){var m=n%100,k=n%10;return (m>10&&m<20)?c:k===1?a:(k>1&&k<5)?b:c}
function viewAwards(){
  var L=lvlInfo(S.xp||0),on=onlineSet(),act=actionDaySet(),got=ACH.filter(function(a){return S.ach[a[0]]}).length;
  var h='<div class="stack awards"><div class="card lvlcard"><div class="lvlmedal">'+bigMedal(L.n,"lvl")+'</div><div class="grow"><div class="ccap">Уровень '+L.n+'</div><h2>'+e(L.name)+'</h2><div class="bar" style="margin:8px 0 4px"><i style="width:'+Math.round(L.into/L.need*100)+'%"></i></div><div class="small muted">'+L.into+' из '+L.need+' опыта до следующего уровня · всего '+(S.xp||0)+'</div></div></div>';
  h+='<div class="statgrid"><div class="stat"><b>'+streakFrom(on)+'</b><span>'+dw(streakFrom(on),'день','дня','дней')+' подряд на связи</span></div><div class="stat"><b>'+bestStreak(on)+'</b><span>лучшая серия, '+dw(bestStreak(on),'день','дня','дней')+'</span></div><div class="stat"><b>'+Object.keys(act).length+'</b><span>'+dw(Object.keys(act).length,'день','дня','дней')+' с делом</span></div><div class="stat"><b>'+got+' / '+ACH.length+'</b><span>наград</span></div></div>';
  h+='<div class="foot">Опыт даётся за всё: задачи и шаги, время с таймером, изученные материалы, свои задачи, утренние ответы и итоги. Даже ответ «сегодня без бренда» сохраняет серию: важно оставаться на связи.</div>';
  Object.keys(ACAT).forEach(function(c){
    var list=ACH.filter(function(a){return a[1]===c});if(!list.length)return;
    var n=list.filter(function(a){return S.ach[a[0]]}).length;
    h+='<div class="card"><div class="row" style="justify-content:space-between"><h3>'+e(ACAT[c])+'</h3><span class="chip">'+n+' из '+list.length+'</span></div><div class="medals">';
    list.forEach(function(a){
      var ok=!!S.ach[a[0]],v=achVal(a),pr=Math.min(1,v/a[4]),hid=a[6]&&!ok;
      h+='<div class="badge'+(ok?' on':'')+'">'+smallMedal(a,ok,hid?0:pr)+'<div class="grow"><b>'+(hid?'Скрытая награда':e(a[2]))+'</b><div class="small muted">'+(hid?'Откроется сама, когда придёт время':e(a[3]))+'</div>'+(ok?'<div class="small" style="color:var(--good)">'+e(shortDay(S.ach[a[0]]))+'</div>':(!hid&&a[4]>1?'<div class="small muted">'+Math.min(v,a[4])+' из '+a[4]+'</div>':''))+'</div></div>';
    });
    h+='</div></div>';
  });
  return h+'</div>';
}

/* ---------- план на день ---------- */
var TIMES=[{m:0,t:"Сегодня без бренда",d:"Работа, усталость, другие дела. Это честный ответ, серия сохранится."},{m:15,t:"10–15 минут",d:"Один маленький шаг."},{m:30,t:"Около получаса",d:"Одна задача или её часть."},{m:60,t:"Около часа",d:"Одна-две задачи."},{m:120,t:"Два часа и больше",d:"Можно взять что-то крупное."}];
function remainMin(t){return Math.max(10,estOf(t)-Math.round((S.spent[t[1]]||0)/60000))}
function candTasks(){
  var cs=curStage();
  var a=T.filter(function(t){return !t[7]&&!isDone(t)&&(t[0]===cs||t[8])});
  var b=T.filter(function(t){return !t[7]&&!isDone(t)&&!t[8]&&t[0]===cs+1});
  var srt=function(x,y){return (x[4]-y[4])||(x[0]-y[0])};
  return a.sort(srt).concat(b.sort(srt));
}
function planFor(mood,budget,pre){
  var ids=[],left=budget,maxN=[1,2,3,4][mood]||2;
  (pre||[]).forEach(function(id){var t=byId(id),m=minById(id);if((t&&!isDone(t))||m){ids.push(id);left-=t?remainMin(t):m[2]}});
  if(budget===0)return [];
  if(budget<=15){
    if(!ids.length){
      var small=candTasks().filter(function(t){return remainMin(t)<=15})[0];
      if(small&&mood>=2)ids.push(small[1]);else ids.push(shuffle(MIN)[0][0]);
      if(mood>=1)ids.push(shuffle(MIN.filter(function(m){return ids.indexOf(m[0])<0}))[0][0]);
    }
    return ids.slice(0,3);
  }
  candTasks().forEach(function(t){
    var nT=ids.filter(function(id){return byId(id)}).length;
    if(nT>=maxN||ids.indexOf(t[1])>=0)return;
    var need=remainMin(t);
    if(need<=left||nT===0){ids.push(t[1]);left-=need}
  });
  if(mood<=1||left>=10)ids.push(shuffle(MIN.filter(function(m){return ids.indexOf(m[0])<0}))[0][0]);
  return ids;
}
function commitDay(){
  var r=ui.rit,d=today(),day=dayRec(d),first=!day.at;
  day.at=Date.now();day.mood=r.mood;day.time=r.time;day.ids=r.ids.slice();
  S.today={d:d,k:r.mood,ids:r.ids.slice(),q:rnd(QUOTES),mdone:(S.today&&S.today.d===d?S.today.mdone:[])||[]};
  if(first)addXP(15);
  closeRit();checkAch();persist();render();
  toast(r.time===0?"Записали: сегодня отдыхаем от бренда. Серия на месте.":"План на сегодня готов. +15 опыта за утро.");
}

/* ---------- итоги ---------- */
function daySummary(d){
  var done=T.filter(function(t){return !t[7]&&S.done[t[1]]===d}),mins=S.minLog.filter(function(m){return m.d===d}),sm=0,mats=[];
  (S.sess||[]).forEach(function(x){if(x.d===d)sm+=x.ms/60000});
  MAT.forEach(function(m){var r=S.mats[matKey(m)];if(r&&r.done===d)mats.push(m[2])});
  return {done:done,mins:mins,min:Math.round(sm),mats:mats,notes:S.diary.filter(function(n){return n.d===d}).length,any:done.length+mins.length+mats.length>0||sm>=1};
}
function rangeStats(from,to){
  var r={tasks:[],steps:0,min:0,cat:{},days:{},online:0,mats:[],moods:[],eves:0,est:0,act:0,custom:0};
  T.forEach(function(t){var d=S.done[t[1]];if(!t[7]&&d&&d>=from&&d<=to){r.tasks.push(t);r.days[d]=1;if(t[8])r.custom++}});
  S.minLog.forEach(function(m){if(m.d>=from&&m.d<=to){r.steps++;r.days[m.d]=1}});
  (S.sess||[]).forEach(function(x){if(x.d>=from&&x.d<=to){r.min+=x.ms/60000;r.cat[x.l||"минимум"]=(r.cat[x.l||"минимум"]||0)+x.ms/60000;r.days[x.d]=1}});
  S.log.forEach(function(l){if(l.d>=from&&l.d<=to&&l.act){r.est+=l.est;r.act+=l.act}});
  MAT.forEach(function(m){var q=S.mats[matKey(m)];if(q&&q.done&&q.done>=from&&q.done<=to)r.mats.push(m)});
  Object.keys(S.days).forEach(function(d){if(d<from||d>to)return;var x=S.days[d];if(x.at||x.eve)r.online++;if(x.eve){r.eves++;if(x.eve.feel)r.moods.push(x.eve.feel)}});
  r.min=Math.round(r.min);return r;
}
function statsHTML(r){
  var h='<div class="statgrid"><div class="stat"><b>'+r.online+'</b><span>дней на связи</span></div><div class="stat"><b>'+Object.keys(r.days).length+'</b><span>дней с делом</span></div><div class="stat"><b>'+fmtMin(r.min)+'</b><span>с таймером</span></div><div class="stat"><b>'+(r.tasks.length+r.steps)+'</b><span>задач и шагов</span></div></div>';
  var cats=Object.keys(r.cat).sort(function(a,b){return r.cat[b]-r.cat[a]});
  if(cats.length){var mx=r.cat[cats[0]];h+='<div class="bars">';cats.forEach(function(c){h+='<div class="brow" style="--c:'+catOf(c).c+';cursor:default"><span class="bl">'+e(catName(c))+'</span><span class="bt"><i style="width:'+Math.max(4,Math.round(r.cat[c]/mx*100))+'%"></i></span><span class="bm">'+fmtMin(r.cat[c])+'</span></div>'});h+='</div>'}
  if(r.tasks.length)h+='<div class="small" style="margin-top:8px"><b>Закрыто:</b> '+r.tasks.map(function(t){return e(t[2])}).join("; ")+'</div>';
  if(r.mats.length)h+='<div class="small" style="margin-top:6px"><b>Изучено:</b> '+r.mats.map(function(m){return e(m[2])}).join("; ")+'</div>';
  if(r.act)h+='<div class="small muted" style="margin-top:6px">Оценка и факт по закрытым задачам: '+fmtMin(r.est)+' → '+fmtMin(r.act)+'</div>';
  if(r.moods.length)h+='<div class="small muted" style="margin-top:6px">Самочувствие по вечерам: '+r.moods.map(e).join(", ")+'</div>';
  return h;
}
var FEELS=["Устала","Нормально","Хорошо","Вдохновлена","Тревожно","Работа забрала всё"];
var CLEAR=["Да, всё понятно","Были вопросы","Застряла"];
var WEEKQ=[["best","Что получилось лучше всего?"],["block","Что мешало или тормозило?"],["learn","Что нового я узнала о ткани, людях, цифрах, себе?"],["focus","Главный фокус следующей недели — одно предложение"],["promise","Одно маленькое обещание себе на неделю"]];
var MONTHQ=[["where","Где я сейчас по плану? Впереди, по графику или отстаю, и почему"],["worked","Что в системе работало и помогало?"],["notworked","Что не работало, раздражало или было лишним?"],["change","Что хочу поменять в плане: сроки, задачи, порядок?"],["focus","Фокус следующего месяца"],["claude","Вопросы и мысли для разбора с Claude"]];

/* ---------- окно ритуала ---------- */
function openRit(kind,opt){ui.rit={kind:kind,step:0,mood:null,time:null,ids:[],eve:{},tmr:[],a:{},key:null};if(opt)for(var k in opt)ui.rit[k]=opt[k];
  if(kind==="morning"){var y=addD(today(),-1),yd=S.days[y];ui.rit.step=(yd&&yd.at&&yd.time>0&&!yd.eve)?"y":"mood"}
  if(kind==="evening"){var d=today(),ex=S.days[d]&&S.days[d].eve;ui.rit.step="eve";if(ex){ui.rit.eve=JSON.parse(JSON.stringify(ex));ui.rit.tmr=(S.plan[addD(d,1)]||[]).slice()}}
  if(kind==="week"){ui.rit.step="w";ui.rit.a=(S.reviews.w[ui.rit.key]||{}).a||{}}
  if(kind==="month"){ui.rit.step="m";ui.rit.a=(S.reviews.m[ui.rit.key]||{}).a||{}}
  drawRit();}
function closeRit(){ui.rit=null;var m=$("modal");m.hidden=true;m.innerHTML="";document.body.classList.remove("noscroll")}
function drawRit(){
  var r=ui.rit,m=$("modal");if(!r){closeRit();return}
  document.body.classList.add("noscroll");
  var h='<div class="sheet" role="dialog" aria-modal="true"><button class="x" data-b="rclose" aria-label="Закрыть">×</button>';
  if(r.kind==="morning")h+=ritMorning(r);
  else if(r.kind==="evening")h+=ritEvening(r);
  else if(r.kind==="week")h+=ritWeek(r);
  else h+=ritMonth(r);
  m.innerHTML=h+'</div>';m.hidden=false;
  var s=m.querySelector(".sheet");if(s)s.scrollTop=0;
}
function dots(n,i){var h='<div class="dots">';for(var k=0;k<n;k++)h+='<i class="'+(k===i?'on':'')+'"></i>';return h+'</div>'}
function ritMorning(r){
  var h="";
  if(r.step==="y"){
    var y=addD(today(),-1);
    h+='<div class="ccap">Сначала про вчера</div><h2>Как прошёл вчерашний день?</h2><p class="lead">Вчера мы не подвели итог. Одного слова хватит.</p><div class="chips">';
    FEELS.forEach(function(f){h+='<button class="pchip" data-b="yfeel" data-v="'+e(f)+'">'+e(f)+'</button>'});
    return h+'</div><div class="row" style="margin-top:14px"><button class="btn link" data-b="ystep">Пропустить</button></div>';
  }
  if(r.step==="mood"){
    h+=dots(3,0)+'<div class="ccap">'+e(DF.format(new Date(Date.now()-DAY_SHIFT)))+'</div><h2>'+e(greet())+' Какой сегодня настрой?</h2><p class="lead">От ответа зависит, сколько шагов выпадет на день. Тихий день тоже часть пути.</p><div class="moods">';
    MOODS.forEach(function(m){h+='<button class="mood" data-b="rmood" data-k="'+m.k+'">'+headImg(m.k)+'<b>'+e(m.t)+'</b><span class="small muted">'+e(m.d)+'</span></button>'});
    return h+'</div>';
  }
  if(r.step==="time"){
    h+=dots(3,1)+'<div class="ccap">'+e(MOODS[r.mood].t)+'</div><h2>Сколько времени есть на бренд сегодня?</h2><p class="lead">С двумя работами это честный вопрос. Любой ответ подходит.</p><div class="stack" style="gap:8px">';
    TIMES.forEach(function(t){h+='<button class="mood wide" data-b="rtime" data-m="'+t.m+'"><b>'+e(t.t)+'</b><span class="small muted">'+e(t.d)+'</span></button>'});
    return h+'</div><div class="row" style="margin-top:12px"><button class="btn link" data-b="rback" data-s="mood">Назад</button></div>';
  }
  if(r.step==="tasks"){
    h+=dots(3,2);
    if(r.time===0){
      h+='<div class="ccap">Сегодня без бренда</div><h2>Хорошо, что сказала честно</h2><p class="lead">Серия «на связи» сохранится. Если вдруг появятся пара минут, вот один крошечный шаг. Он необязателен.</p>';
      if(r.ids.length)h+=r.ids.map(ritTask).join("");
      return h+'<div class="row" style="margin-top:14px"><button class="btn" data-b="rgo">Договорились</button>'+(r.ids.length?'':'<button class="btn ghost" data-b="ronemin">Дать один шаг</button>')+'</div>';
    }
    var tot=0;r.ids.forEach(function(id){var t=byId(id),m=minById(id);tot+=t?remainMin(t):(m?m[2]:0)});
    var pre=S.plan[today()]&&S.plan[today()].length;
    h+='<div class="ccap">'+e(MOODS[r.mood].t)+' · '+e(TIMES.filter(function(t){return t.m===r.time})[0].t)+'</div><h2>Задачи на сегодня</h2><p class="lead">'+(pre?'Вчера вечером ты выбрала эти задачи, мы дополнили их под сегодняшний настрой.':'Мы подобрали задачи под настрой и время. Любую можно заменить.')+' Всего около '+fmtMin(tot)+'.</p><div class="stack" style="gap:8px">';
    h+=r.ids.map(ritTask).join("");
    h+='</div><div class="row" style="margin-top:10px"><button class="btn ghost sm" data-b="radd">Добавить ещё одну</button><button class="btn ghost sm" data-b="raddmin">Добавить маленький шаг</button></div>';
    return h+'<div class="row" style="margin-top:16px"><button class="btn" data-b="rgo">Поехали</button><button class="btn link" data-b="rback" data-s="time">Назад</button></div>';
  }
  return h;
}
function ritTask(id){
  var t=byId(id),m=minById(id),name=t?t[2]:m[1],sub=t?('этап «'+STAGES[Math.min(t[0],5)].n+'» · '+t[3]+' · ~'+fmtMin(remainMin(t))):('маленький шаг · ~'+m[2]+' мин');
  return '<div class="task row" style="flex-wrap:nowrap"><div class="grow"><b>'+e(name)+'</b><div class="small muted">'+e(sub)+'</div></div><button class="btn ghost sm" data-b="rswap" data-id="'+id+'" aria-label="Заменить">Другую</button><button class="btn ghost sm" data-b="rdel" data-id="'+id+'" aria-label="Убрать">×</button></div>';
}
function ritEvening(r){
  var d=today(),s=daySummary(d),h="";
  if(r.step==="eve"){
    if(!s.any){
      h+=dots(2,0)+'<div class="ccap">Итог дня · '+e(shortDay(d))+'</div><h2>Сегодня по бренду было тихо. Как ты?</h2><p class="lead">Без оценок. Просто хочется знать, как прошёл твой день.</p><div class="chips">';
      FEELS.forEach(function(f){h+='<button class="pchip'+(r.eve.feel===f?' on':'')+'" data-b="efeel" data-v="'+e(f)+'">'+e(f)+'</button>'});
      h+='</div><label class="lbl">Как провела день? Что было главным?</label><textarea id="eText" rows="3" placeholder="Пара строк, если хочется">'+e(r.eve.text||"")+'</textarea>';
      h+='<label class="lbl">Что могло бы помочь завтра найти 10 минут для бренда?</label><textarea id="eHelp" rows="2" placeholder="Например: выбрать шаг заранее">'+e(r.eve.help||"")+'</textarea>';
    }else{
      h+=dots(2,0)+'<div class="ccap">Итог дня · '+e(shortDay(d))+'</div><h2>Сегодня мы продвинулись</h2><div class="card" style="background:var(--bg)">';
      s.done.forEach(function(t){h+='<div class="small">✓ '+e(t[2])+'</div>'});
      s.mins.forEach(function(m){var mm=minById(m.id);h+='<div class="small">✓ '+e(mm?mm[1]:m.id)+'</div>'});
      s.mats.forEach(function(x){h+='<div class="small">📖 '+e(x)+'</div>'});
      if(s.min)h+='<div class="small muted" style="margin-top:4px">С таймером: '+fmtMin(s.min)+'</div>';
      h+='</div><label class="lbl">Всё было понятно?</label><div class="chips">';
      CLEAR.forEach(function(f){h+='<button class="pchip'+(r.eve.clear===f?' on':'')+'" data-b="eclear" data-v="'+e(f)+'">'+e(f)+'</button>'});
      h+='</div>'+(r.eve.clear&&r.eve.clear!==CLEAR[0]?'<label class="lbl">Что осталось непонятным? Разберём вместе с Claude</label><textarea id="eQ" rows="2">'+e(r.eve.q||"")+'</textarea>':'');
      h+='<label class="lbl">Какие выводы хочется сделать?</label><textarea id="eText" rows="3" placeholder="Что заметила, что поняла, что сделаю иначе">'+e(r.eve.text||"")+'</textarea>';
      h+='<label class="lbl">Как ты себя чувствуешь?</label><div class="chips">';
      FEELS.forEach(function(f){h+='<button class="pchip'+(r.eve.feel===f?' on':'')+'" data-b="efeel" data-v="'+e(f)+'">'+e(f)+'</button>'});
      h+='</div>';
    }
    return h+'<div class="row" style="margin-top:16px"><button class="btn" data-b="enext">Дальше: план на завтра</button></div>';
  }
  if(r.step==="tmr"){
    h+=dots(2,1)+'<div class="ccap">На завтра</div><h2>Что берём завтра?</h2><p class="lead">Отметь до трёх задач. Утром учтём настрой и время. Можно ничего не выбирать и решить утром.</p><div class="stack" style="gap:6px">';
    candTasks().slice(0,8).forEach(function(t){var on=r.tmr.indexOf(t[1])>=0;h+='<button class="task pickrow'+(on?' on':'')+'" data-b="etmr" data-id="'+t[1]+'"><span class="chk'+(on?' on':'')+'">'+(on?'✓':'')+'</span><span class="grow"><b>'+e(t[2])+'</b><span class="small muted"> · '+e(t[3])+' · ~'+fmtMin(remainMin(t))+'</span></span></button>'});
    h+='</div><div class="row" style="margin-top:16px"><button class="btn" data-b="esave">Сохранить итог дня</button><button class="btn link" data-b="eback">Назад</button></div>';
    return h;
  }
  return h;
}
function qaHTML(list,a){var h="";list.forEach(function(q){h+='<label class="lbl">'+e(q[1])+'</label><textarea data-q="'+q[0]+'" rows="2">'+e(a[q[0]]||"")+'</textarea>'});return h}
function ritWeek(r){
  var from=r.key,to=addD(from,6),st=rangeStats(from,to);
  var h='<div class="ccap">Итог недели · '+e(shortDay(from))+' — '+e(shortDay(to))+'</div><h2>Неделя целиком</h2><p class="lead">Сначала цифры, потом пара честных строк. Это займёт минут 10–15.</p>'+statsHTML(st);
  h+='<label class="lbl">Как в целом прошла неделя? От 1 до 5</label><div class="chips">';
  for(var i=1;i<=5;i++)h+='<button class="pchip'+(r.a.score==i?' on':'')+'" data-b="qscore" data-v="'+i+'">'+i+'</button>';
  h+='</div>'+qaHTML(WEEKQ,r.a);
  return h+'<div class="row" style="margin-top:16px"><button class="btn" data-b="wsave">Сохранить итог недели</button><button class="btn ghost" data-b="copysum" data-k="w">Скопировать для Claude</button></div>';
}
function ritMonth(r){
  var k=r.key,from=k+"-01",to=k+"-"+String(lastDayOfMonth(from)).padStart(2,"0"),st=rangeStats(from,to),cs=curStage();
  var h='<div class="ccap">Итог месяца · '+e(monthName(k))+'</div><h2>Большой разбор</h2><p class="lead">Самый важный итог. Смотрим, где мы по плану, что меняем и куда идём дальше. После сохранения скопируй сводку и пришли её Claude: вместе пересоберём план.</p>'+statsHTML(st);
  h+='<div class="card" style="background:var(--bg);margin-top:10px"><b>Этапы</b>';
  STAGES.forEach(function(s,i){var p=stageProg(i);h+='<div class="small'+(i===cs?'':' muted')+'">'+(i+1)+'. '+e(s.n)+' · план: '+e(s.when)+' · сделано '+p.n+' из '+p.all+(i===cs?' ← сейчас здесь':'')+'</div>'});
  h+='</div><label class="lbl">Оценка месяца от 1 до 10</label><div class="chips">';
  for(var i=1;i<=10;i++)h+='<button class="pchip'+(r.a.score==i?' on':'')+'" data-b="qscore" data-v="'+i+'">'+i+'</button>';
  h+='</div>'+qaHTML(MONTHQ,r.a);
  return h+'<div class="row" style="margin-top:16px"><button class="btn" data-b="msave">Сохранить итог месяца</button><button class="btn ghost" data-b="copysum" data-k="m">Скопировать для Claude</button></div>';
}
function grabQA(){document.querySelectorAll("#modal textarea[data-q]").forEach(function(t){ui.rit.a[t.dataset.q]=t.value.trim()})}
function grabEve(){var r=ui.rit;["eText:text","eHelp:help","eQ:q"].forEach(function(p){var x=p.split(":"),el=$(x[0]);if(el)r.eve[x[1]]=el.value.trim()})}

/* сводка текстом — чтобы вставить в чат с Claude */
function summaryText(kind){
  var d=today(),from,to,title,r=ui.rit,a=(r&&r.a)||{};
  if(kind==="m"){var k=(r&&r.key)||monthKey(d);from=k+"-01";to=k+"-"+String(lastDayOfMonth(from)).padStart(2,"0");title="Итог месяца INWARD: "+monthName(k)}
  else{from=(r&&r.key)||weekKey(d);to=addD(from,6);title="Итог недели INWARD: "+shortDay(from)+" — "+shortDay(to)}
  var st=rangeStats(from,to),L=lvlInfo(S.xp||0),cs=curStage(),out=[title,""];
  out.push("Дней на связи: "+st.online+", дней с делом: "+Object.keys(st.days).length+", с таймером: "+fmtMin(st.min)+", задач и шагов: "+(st.tasks.length+st.steps));
  if(st.tasks.length)out.push("Закрыто: "+st.tasks.map(function(t){return t[2]}).join("; "));
  if(st.mats.length)out.push("Изучено: "+st.mats.map(function(m){return m[2]}).join("; "));
  var cats=Object.keys(st.cat);if(cats.length)out.push("Время по направлениям: "+cats.map(function(c){return catName(c)+" "+fmtMin(st.cat[c])}).join(", "));
  if(st.moods.length)out.push("Самочувствие по вечерам: "+st.moods.join(", "));
  out.push("Сейчас этап "+(cs+1)+" «"+STAGES[cs].n+"» (план: "+STAGES[cs].when+"), сделано "+stageProg(cs).n+" из "+stageProg(cs).all+". Уровень "+L.n+", опыт "+(S.xp||0)+".");
  var Q=kind==="m"?MONTHQ:WEEKQ;if(a.score)out.push("Оценка: "+a.score+(kind==="m"?"/10":"/5"));
  Q.forEach(function(q){if(a[q[0]])out.push(q[1]+" — "+a[q[0]])});
  var evs=Object.keys(S.days).filter(function(x){return x>=from&&x<=to&&S.days[x].eve}).sort();
  if(evs.length){out.push("","Вечерние записи:");evs.forEach(function(x){var v=S.days[x].eve;out.push(shortDay(x)+": "+[v.feel,v.clear,v.text,v.q].filter(Boolean).join(" · "))})}
  return out.join("\n");
}
function copyText(t){
  function fb(){var ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy")}catch(x){}ta.remove()}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(fb);else fb();
  toast("Скопировано. Вставь в чат с Claude.");
}

/* ---------- когда что предлагать ---------- */
function dueWeek(){var d=today(),wd=wdOf(d),cur=weekKey(d),prev=addD(cur,-7);
  if(wd===0&&nowH()>=12&&!S.reviews.w[cur])return cur;
  if((wd===1||wd===2)&&!S.reviews.w[prev]&&checkinDays().some(function(x){return x>=prev&&x<cur}))return prev;
  return null}
function dueMonth(){var d=today(),day=+d.slice(8,10),ld=lastDayOfMonth(d),cur=monthKey(d),prev=prevMonthKey(d);
  if(day>=ld-2&&!S.reviews.m[cur])return cur;
  if(day<=5&&!S.reviews.m[prev]&&checkinDays().some(function(x){return monthKey(x)===prev}))return prev;
  return null}
function autoRit(){
  if(ui.rit||!S)return;
  var d=today(),day=S.days[d],h=nowH();
  if(!(day&&day.at)){if(!ui.dism[d+"m"])openRit("morning");return}
  if((h>=21||h<4)&&!day.eve&&!ui.dism[d+"e"]){openRit("evening");return}
}

/* ---------- вкладка «Сегодня» ---------- */
function claudeCard(){
  var m=(SYNC.msgs||[]).filter(function(x){return !S.msgSeen[x.id]}).slice(-1)[0];
  if(!m)return "";
  return '<div class="card claude"><div class="row" style="justify-content:space-between;align-items:flex-start"><div class="ccap">От Claude · '+e(m.date||"")+'</div><button class="btn link" data-b="msgok" data-id="'+e(m.id)+'">Прочитано</button></div><div class="ctext">'+e(m.text).replace(/\n/g,"<br>")+'</div></div>';
}
function viewToday(){
  var d=today(),day=S.days[d],td=S.today&&S.today.d===d?S.today:null,h='<div class="stack">',hr=nowH();
  h+=claudeCard();
  var wk=dueWeek(),mk=dueMonth();
  if(mk)h+='<div class="card dark row"><div class="grow"><h3>Итог месяца: '+e(monthName(mk))+'</h3><div class="small muted">Самый важный разбор. Где мы, что меняем, куда идём.</div></div><button class="btn ghost" data-b="openm" data-k="'+mk+'">Начать</button></div>';
  if(wk)h+='<div class="card dark row"><div class="grow"><h3>Итог недели</h3><div class="small muted">Цифры недели и пара честных строк, 10–15 минут.</div></div><button class="btn ghost" data-b="openw" data-k="'+wk+'">Начать</button></div>';
  if(!(day&&day.at)){
    h+='<div class="tr-head pg"><div><h2>Привет! Как ты сегодня?</h2><p>'+e(greet())+' Начнём день с короткого вопроса: какой настрой и сколько времени есть на бренд.</p><div class="row" style="margin-top:12px"><button class="btn" data-b="openmorning">Ответить</button></div></div>'+'<span class="oval">'+headImg(1)+'</span></div>';
    return h+'</div>';
  }
  if(!td)td=S.today={d:d,k:day.mood||0,ids:(day.ids||[]).slice(),q:rnd(QUOTES),mdone:[]};
  var tl=TIMES.filter(function(t){return t.m===day.time})[0];
  h+='<div class="tr-head pg"><div><h2>'+e(MOODS[td.k].t)+'</h2><div class="qwrap"><div class="qstamp"><p>'+e(td.q)+'</p></div></div><div class="row small" style="margin-top:8px"><span class="chip">'+e(tl?tl.t:"")+'</span><span class="chip">сегодня +'+(S.xpDay[d]||0)+' опыта</span></div><div class="row" style="margin-top:10px"><button class="btn ghost sm" data-b="replan">Изменить настрой или время</button></div></div>'+'<span class="oval">'+headImg(td.k)+'</span></div>';
  if(day.time===0&&!td.ids.length)h+='<div class="card"><h3>Сегодня без бренда</h3><div class="small muted">Отдыхаем. Если вдруг захочется, можно взять один маленький шаг.</div><div class="row" style="margin-top:8px"><button class="btn ghost sm" data-b="todaymin">Дать один шаг</button></div></div>';
  else h+='<div class="lead">Список на сегодня. Выбираем одну задачу, и она появляется на сцене.</div>';
  td.ids.forEach(function(id){h+=pickCard(id)});
  var md=td.mdone||[];if(md.length)h+='<div class="foot">Сегодня уже: '+md.map(function(id){var m=minById(id);return e(m?m[1]:id)}).join("; ")+'</div>';
  if(!td.ids.length&&day.time>0)h+='<div class="card"><h3>На сегодня всё</h3><div class="muted small">Привал. Можно посидеть у костра или подвести итог дня.</div></div>';
  h+='<div class="row"><button class="btn ghost sm" data-b="addtoday">Ещё задачу на сегодня</button><button class="btn ghost sm" data-b="newtask">Своя задача</button></div>';
  var ev=day.eve;
  h+='<div class="card row"><div class="grow"><h3>'+(ev?'Итог дня подведён':'Итог дня')+'</h3><div class="small muted">'+(ev?e([ev.feel,ev.text].filter(Boolean).join(" · ")||"Сохранено"):(hr>=18||hr<4?'Самое время: пара минут на выводы и план на завтра.':'Вечером спросим, как прошёл день, и вместе выберем задачи на завтра.'))+'</div></div><button class="btn'+(ev?' ghost':'')+'" data-b="openevening">'+(ev?'Изменить':'Подвести')+'</button></div>';
  h+='<div class="card dark row"><div class="grow"><h3>Привал</h3><div class="small muted">Отдых тоже даёт опыт. Первые три раза за день.</div></div><button class="btn ghost" data-a="rest">Отдохнули</button></div>';
  return h+'</div>';
}

/* ---------- свои задачи ---------- */
function addCustom(name,cat,est){
  var id="u"+Date.now().toString(36);
  var t=[curStage(),id,name,cat,2,est,[],undefined,1];
  S.custom.push(t);T.push(t);addXP(10);checkAch();persist();return id;
}
function newTaskForm(){
  var cats=["цех","бренд","деньги","сообщество","продажи","юр","я"];
  var h='<div class="ccap">Своя задача</div><h2>Что хочется сделать?</h2><p class="lead">Инициатива тоже часть пути. Своя задача даёт опыт и попадает в этап, где мы сейчас.</p><label class="lbl">Название</label><input id="ntName" class="inp" placeholder="Например: написать цеху на Чиланзаре"><label class="lbl">Направление</label><div class="chips" id="ntCat">';
  cats.forEach(function(c,i){h+='<button class="pchip'+(i===0?' on':'')+'" data-b="ntcat" data-v="'+c+'">'+c+'</button>'});
  h+='</div><label class="lbl">Сколько примерно займёт</label><div class="chips" id="ntEst">';
  [10,20,30,45,60,90].forEach(function(m,i){h+='<button class="pchip'+(i===2?' on':'')+'" data-b="ntest" data-v="'+m+'">'+fmtMin(m)+'</button>'});
  return h+'</div><div class="row" style="margin-top:16px"><button class="btn" data-b="ntsave">Добавить</button><label class="row small"><input type="checkbox" id="ntToday" checked> на сегодня</label></div>';
}

/* ---------- материалы: изучено и заметки ---------- */
function matHTML(i){
  var a=MAT.filter(function(m){return m[0]===i});
  if(!a.length)return '<div class="small muted">Материалов к этому этапу пока нет. Они появятся по ходу.</div>';
  var h="";
  a.forEach(function(m){
    var t=byId(m[3]),rel=t?'к задаче «'+e(t[2])+'»':e(m[3]),k=matKey(m),r=S.mats[k]||{},idx=MAT.indexOf(m);
    h+='<div class="mat"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><button class="chk'+(r.done?' on':'')+'" data-b="matdone" data-i="'+idx+'" aria-label="Изучено">'+(r.done?'✓':'')+'</button><div class="grow"><span class="kind">'+e(m[1])+'</span><div><b>'+e(m[2])+'</b></div><div class="small muted">'+rel+'</div><div class="small">'+e(m[4])+'</div>';
    if(r.note)h+='<div class="small mnote">'+e(r.note)+'</div>';
    h+='<div class="row" style="margin-top:4px"><button class="btn link" style="margin-left:0;padding-left:0" data-b="matnote" data-i="'+idx+'">'+(r.note?'Изменить заметку':'Записать, что узнала')+'</button></div></div></div></div>';
  });
  return h;
}
function matNoteForm(i){var m=MAT[i],r=S.mats[matKey(m)]||{};return '<div class="ccap">'+e(m[1])+'</div><h2>'+e(m[2])+'</h2><label class="lbl">Что я узнала, что запомнилось, что применю</label><textarea id="mnText" rows="6">'+e(r.note||"")+'</textarea><div class="row" style="margin-top:14px"><button class="btn" data-b="mnsave" data-i="'+i+'">Сохранить</button></div>'}

/* ---------- синхронизация с Google-таблицей ---------- */
var SYNC={url:"",key:"",st:"off",msgs:[],t:0,busy:false,last:0,err:""};
function syncLoad(){try{var c=JSON.parse(localStorage.getItem("inward-sync")||"null");if(c&&c.url){SYNC.url=c.url;SYNC.key=c.key;SYNC.st="idle"}var m=JSON.parse(localStorage.getItem("inward-msgs")||"[]");SYNC.msgs=m}catch(x){}}
function syncSave(){try{localStorage.setItem("inward-sync",JSON.stringify({url:SYNC.url,key:SYNC.key}))}catch(x){}}
function pairCode(){return "INWARD-"+btoa(unescape(encodeURIComponent(SYNC.url+"|"+SYNC.key)))}
function syncSetup(v){
  v=(v||"").trim();
  if(/^INWARD-/.test(v)){try{var p=decodeURIComponent(escape(atob(v.slice(7)))).split("|");SYNC.url=p[0];SYNC.key=p[1]}catch(x){toast("Код не подошёл");return}}
  else if(/^https:\/\/script\.google\.com\//.test(v)){SYNC.url=v;var a=new Uint8Array(18);crypto.getRandomValues(a);SYNC.key=Array.from(a,function(b){return b.toString(16).padStart(2,"0")}).join("")}
  else{toast("Нужна ссылка вида https://script.google.com/... или код INWARD-...");return}
  syncSave();SYNC.st="idle";syncPull(true);
}
function localAt(){try{return +localStorage.getItem("inward-game-at")||0}catch(x){return 0}}
function syncPull(force){
  if(!SYNC.url)return Promise.resolve();
  SYNC.st="sync";
  return fetch(SYNC.url+"?key="+encodeURIComponent(SYNC.key)+"&t="+Date.now()).then(function(r){return r.json()}).then(function(o){
    if(!o.ok)throw new Error(o.err||"ошибка");
    if(o.msgs){SYNC.msgs=o.msgs;try{localStorage.setItem("inward-msgs",JSON.stringify(o.msgs))}catch(x){}}
    var changed=false;
    if(o.state){var r=JSON.parse(o.state);if(r&&r.v===1&&(o.at||0)>localAt()){S=merge(r);fixState();try{localStorage.setItem("inward-game",JSON.stringify(S));localStorage.setItem("inward-game-at",String(o.at))}catch(x){}changed=true}}
    if(!o.state||(o.at||0)<localAt())syncPush();
    SYNC.st="ok";SYNC.last=Date.now();SYNC.err="";
    if(changed){setScene()}
    render();autoRit();
  }).catch(function(x){SYNC.st="err";SYNC.err=String(x&&x.message||x);if(force)toast("Не получилось связаться с таблицей: "+SYNC.err)});
}
function syncSchedule(){if(!SYNC.url)return;clearTimeout(SYNC.t);SYNC.t=setTimeout(syncPush,2500)}
function syncPush(){
  if(!SYNC.url||SYNC.busy)return;
  SYNC.busy=true;SYNC.st="sync";
  var body=JSON.stringify({key:SYNC.key,at:localAt()||Date.now(),state:JSON.stringify(S),tables:sheetTables()});
  fetch(SYNC.url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:body}).then(function(r){return r.json()}).then(function(o){
    SYNC.busy=false;if(!o.ok)throw new Error(o.err||"ошибка");SYNC.st="ok";SYNC.last=Date.now();
  }).catch(function(x){SYNC.busy=false;SYNC.st="err";SYNC.err=String(x&&x.message||x)});
}
/* Читаемые листы таблицы. Их читает Claude, их можно смотреть самой. */
function sheetTables(){
  var days=[["Дата","День","Настрой","Время на бренд","План на день","Сделано","Минут с таймером","Опыт за день","Самочувствие вечером","Всё ли понятно","Выводы / как прошёл день","Что непонятно","Что поможет завтра","На завтра"]];
  var ks={};Object.keys(S.days).forEach(function(d){ks[d]=1});evAll().forEach(function(x){ks[x.d]=1});
  Object.keys(ks).sort().reverse().forEach(function(d){
    var r=S.days[d]||{},s=daySummary(d),ev=r.eve||{},tl=TIMES.filter(function(t){return t.m===r.time})[0];
    var nm=function(id){var t=byId(id),m=minById(id);return t?t[2]:(m?m[1]:id)};
    days.push([d,WDL[wdOf(d)],r.mood!=null?MOODS[r.mood].t:"",tl?tl.t:"",(r.ids||[]).map(nm).join("; "),s.done.map(function(t){return t[2]}).concat(s.mins.map(function(m){return nm(m.id)})).concat(s.mats.map(function(x){return "изучено: "+x})).join("; "),s.min,S.xpDay[d]||0,ev.feel||"",ev.clear||"",ev.text||"",ev.q||"",ev.help||"",(S.plan[addD(d,1)]||[]).map(nm).join("; ")]);
  });
  var rev=[["Тип","Период","Сохранено","Оценка","Ответы"]];
  Object.keys(S.reviews.m).sort().reverse().forEach(function(k){var r=S.reviews.m[k];rev.push(["месяц",monthName(k),r.on||"",r.a.score||"",MONTHQ.map(function(q){return r.a[q[0]]?q[1]+" — "+r.a[q[0]]:""}).filter(Boolean).join("\n")])});
  Object.keys(S.reviews.w).sort().reverse().forEach(function(k){var r=S.reviews.w[k];rev.push(["неделя",shortDay(k)+" — "+shortDay(addD(k,6)),r.on||"",r.a.score||"",WEEKQ.map(function(q){return r.a[q[0]]?q[1]+" — "+r.a[q[0]]:""}).filter(Boolean).join("\n")])});
  var tasks=[["Этап","Задача","Направление","Приоритет","Оценка, мин","Факт, мин","Статус","Своя"]];
  T.forEach(function(t){if(t[7])return;tasks.push([STAGES[Math.min(t[0],5)].n,t[2],t[3],t[4],estOf(t),Math.round((S.spent[t[1]]||0)/60000),S.done[t[1]]?"сделано "+S.done[t[1]]:"",t[8]?"да":""])});
  var mats=[["Этап","Тип","Материал","Изучено","Заметка"]];
  MAT.forEach(function(m){var r=S.mats[matKey(m)]||{};mats.push([STAGES[m[0]]?STAGES[m[0]].n:m[0],m[1],m[2],r.done||"",r.note||""])});
  var ach=[["Дата","Награда","Категория","Описание"]];
  ACH.filter(function(a){return S.ach[a[0]]}).sort(function(a,b){return S.ach[b[0]]>S.ach[a[0]]?1:-1}).forEach(function(a){ach.push([S.ach[a[0]],a[2],ACAT[a[1]],a[3]])});
  var diary=[["Дата","Запись"]];S.diary.slice().reverse().forEach(function(n){diary.push([n.d,n.t])});
  var L=lvlInfo(S.xp||0),cs=curStage(),on=onlineSet(),f=focusInfo(),d=today(),day=S.days[d]||{};
  var sum=[["Показатель","Значение"],["Обновлено",new Date().toLocaleString("ru-RU",{timeZone:"Asia/Tashkent"})],["Сегодня (логический день)",d],["Утренний ответ сегодня",day.at?(MOODS[day.mood].t+", "+((TIMES.filter(function(t){return t.m===day.time})[0]||{}).t||"")):"ещё нет"],["Итог дня сегодня",day.eve?"подведён":"нет"],["Текущий этап",(cs+1)+". "+STAGES[cs].n+" ("+STAGES[cs].when+"), сделано "+stageProg(cs).n+" из "+stageProg(cs).all],["Задача в работе",f?f.name:""],["Уровень",L.n+" · "+L.name],["Опыт",S.xp||0],["Серия на связи",streakFrom(on)],["Лучшая серия",bestStreak(on)],["Дней с делом",Object.keys(actionDaySet()).length],["Всего с таймером",fmtMin(totalSpentMin())],["Задач выполнено",doneTasks().length],["Материалов изучено",matsDone()],["Наград",ACH.filter(function(a){return S.ach[a[0]]}).length+" из "+ACH.length]];
  return {"Сводка":sum,"Дни":days,"Итоги":rev,"Задачи":tasks,"Материалы":mats,"Награды":ach,"Дневник":diary};
}
function syncCard(){
  var h='<div class="card stack"><h3>Связь с Google-таблицей</h3>';
  if(!SYNC.url){
    h+='<div class="small muted">Пока данные живут только на этом устройстве. Вставь ссылку на веб-приложение Google (её даст Claude) или код с другого устройства.</div><input id="syncIn" class="inp" placeholder="https://script.google.com/... или INWARD-..."><div class="row"><button class="btn" data-b="syncset">Подключить</button></div>';
  }else{
    var st={ok:"всё сохранено",sync:"сохраняю…",err:"ошибка: "+SYNC.err,idle:"подключено"}[SYNC.st]||SYNC.st;
    h+='<div class="small">Статус: <b>'+e(st)+'</b>'+(SYNC.last?' · '+TF.format(new Date(SYNC.last)):'')+'</div><div class="row"><button class="btn ghost sm" data-b="syncnow">Синхронизировать</button><button class="btn ghost sm" data-b="paircopy">Код для другого устройства</button><button class="btn link" data-b="syncoff">Отключить</button></div><div class="small muted">Код вставляется на телефоне или ноутбуке в это же поле, и данные будут общими.</div>';
  }
  return h+'</div>';
}

/* ---------- погода: Open-Meteo, Ташкент ---------- */
function loadWx(){
  fetch("https://api.open-meteo.com/v1/forecast?latitude=41.31&longitude=69.28&current=temperature_2m,weather_code&timezone=Asia%2FTashkent").then(function(r){return r.json()}).then(function(o){
    var c=o.current&&o.current.weather_code,k="clear";
    if(c==null)return;
    if(c>=71&&c<=77||c===85||c===86)k="snow";else if(c===45||c===48)k="fog";else if(c>=51&&c<=67||c>=80&&c<=82||c>=95)k="rain";else if(c>=2)k="cloudy";
    ui.wxDoc={k:k,temp:o.current.temperature_2m,at:Date.now()};env();
  }).catch(function(){});
}

/* ---------- обработчик новых действий ---------- */
document.addEventListener("click",function(ev){
  var b=ev.target.closest("[data-b]");if(!b)return;
  var a=b.dataset.b,r=ui.rit,id=b.dataset.id;
  if(a==="cnext"){nextCeleb();return}
  if(a==="rclose"){if(r){if(r.kind==="morning")ui.dism[today()+"m"]=1;if(r.kind==="evening")ui.dism[today()+"e"]=1}closeRit();render();return}
  if(a==="openmorning"||a==="replan"){openRit("morning");if(a==="replan"){ui.rit.step="mood"}drawRit();return}
  if(a==="openevening"){openRit("evening");return}
  if(a==="openw"){openRit("week",{key:b.dataset.k});return}
  if(a==="openm"){openRit("month",{key:b.dataset.k});return}
  if(a==="yfeel"){var y=addD(today(),-1);dayRec(y).eve={feel:b.dataset.v,late:true};persist();r.step="mood";drawRit();return}
  if(a==="ystep"){r.step="mood";drawRit();return}
  if(a==="rmood"){r.mood=+b.dataset.k;r.step="time";drawRit();return}
  if(a==="rtime"){r.time=+b.dataset.m;r.ids=planFor(r.mood,r.time,S.plan[today()]);r.step="tasks";drawRit();return}
  if(a==="rback"){r.step=b.dataset.s;drawRit();return}
  if(a==="ronemin"){r.ids=[shuffle(MIN)[0][0]];drawRit();return}
  if(a==="rdel"){r.ids=r.ids.filter(function(x){return x!==id});drawRit();return}
  if(a==="rswap"){
    var isM=!!minById(id),nid=null;
    if(isM){var mm=shuffle(MIN.filter(function(m){return r.ids.indexOf(m[0])<0}))[0];nid=mm&&mm[0]}
    else{var c=candTasks().filter(function(t){return r.ids.indexOf(t[1])<0&&t[1]!==id});r.skip=(r.skip||0)+1;nid=c.length?c[(r.skip-1)%c.length][1]:null}
    if(nid)r.ids[r.ids.indexOf(id)]=nid;else toast("Других подходящих пока нет");drawRit();return}
  if(a==="radd"){var c2=candTasks().filter(function(t){return r.ids.indexOf(t[1])<0})[0];if(c2){r.ids.push(c2[1]);drawRit()}else toast("Все задачи этапа уже в списке");return}
  if(a==="raddmin"){var m2=shuffle(MIN.filter(function(m){return r.ids.indexOf(m[0])<0}))[0];if(m2){r.ids.push(m2[0]);drawRit()}return}
  if(a==="rgo"){commitDay();return}
  if(a==="todaymin"||a==="addtoday"){
    if(!S.today)return;
    var nid2=a==="todaymin"?shuffle(MIN)[0][0]:((candTasks().filter(function(t){return S.today.ids.indexOf(t[1])<0})[0]||[])[1]);
    if(nid2){S.today.ids.push(nid2);dayRec(today()).ids=(dayRec(today()).ids||[]).concat([nid2]);persist();render()}else toast("Все задачи этапа уже в списке");return}
  if(a==="efeel"){grabEve();r.eve.feel=b.dataset.v;drawRit();return}
  if(a==="eclear"){grabEve();r.eve.clear=b.dataset.v;drawRit();return}
  if(a==="enext"){grabEve();r.step="tmr";drawRit();return}
  if(a==="eback"){r.step="eve";drawRit();return}
  if(a==="etmr"){var i=r.tmr.indexOf(id);if(i>=0)r.tmr.splice(i,1);else if(r.tmr.length<3)r.tmr.push(id);else toast("Не больше трёх, чтобы день не перегрузить");drawRit();return}
  if(a==="esave"){
    var d=today(),day=dayRec(d),first=!day.eve;
    day.eve=r.eve;day.eve.at=Date.now();
    S.plan[addD(d,1)]=r.tmr.slice();
    if(first)addXP(30);
    closeRit();checkAch();persist();render();
    toast(daySummary(d).any?"Итог сохранён. Хорошего вечера. +30 опыта":"Спасибо, что заглянула. Это тоже шаг. +30 опыта");return}
  if(a==="qscore"){grabQA();r.a.score=+b.dataset.v;drawRit();return}
  if(a==="wsave"||a==="msave"){
    grabQA();var bag=a==="wsave"?S.reviews.w:S.reviews.m,ex=bag[r.key];
    bag[r.key]={on:today(),a:r.a,at:Date.now()};
    if(!ex)addXP(a==="wsave"?80:200);
    var kind=a==="wsave"?"w":"m";
    checkAch();persist();
    if(kind==="m"){copyText(summaryText("m"))}
    closeRit();render();toast(kind==="w"?"Итог недели сохранён. +80 опыта":"Итог месяца сохранён и скопирован. Пришли его Claude, разберём вместе. +200 опыта");return}
  if(a==="copysum"){grabQA();copyText(summaryText(b.dataset.k));return}
  if(a==="msgok"){S.msgSeen[id]=today();persist();render();return}
  if(a==="newtask"){ui.rit={kind:"form",form:"task",cat:"цех",est:30};$("modal").innerHTML='<div class="sheet" role="dialog" aria-modal="true"><button class="x" data-b="rclose" aria-label="Закрыть">×</button>'+newTaskForm()+'</div>';$("modal").hidden=false;document.body.classList.add("noscroll");return}
  if(a==="ntcat"||a==="ntest"){var p=b.parentNode;p.querySelectorAll(".pchip").forEach(function(x){x.classList.remove("on")});b.classList.add("on");if(a==="ntcat")r.cat=b.dataset.v;else r.est=+b.dataset.v;return}
  if(a==="ntsave"){var nm=$("ntName").value.trim();if(!nm){toast("Как назовём задачу?");return}var tdy=$("ntToday").checked,nid3=addCustom(nm,r.cat,r.est);if(tdy&&S.today&&S.today.d===today()){S.today.ids.push(nid3);dayRec(today()).ids=(dayRec(today()).ids||[]).concat([nid3])}closeRit();persist();render();toast("Своя задача добавлена. +10 опыта");return}
  if(a==="matdone"){var m3=MAT[+b.dataset.i],k=matKey(m3),q=S.mats[k]=S.mats[k]||{};if(q.done){delete q.done;addXP(-40)}else{q.done=today();addXP(40);toast("Изучено. +40 опыта")}checkAch();persist();render();return}
  if(a==="matnote"){ui.rit={kind:"form"};$("modal").innerHTML='<div class="sheet" role="dialog" aria-modal="true"><button class="x" data-b="rclose" aria-label="Закрыть">×</button>'+matNoteForm(+b.dataset.i)+'</div>';$("modal").hidden=false;document.body.classList.add("noscroll");return}
  if(a==="mnsave"){var m4=MAT[+b.dataset.i],k2=matKey(m4),q2=S.mats[k2]=S.mats[k2]||{},had=!!q2.note;q2.note=$("mnText").value.trim();if(q2.note&&!had)addXP(20);closeRit();checkAch();persist();render();return}
  if(a==="syncset"){syncSetup($("syncIn").value);render();return}
  if(a==="syncnow"){syncPull(true);return}
  if(a==="paircopy"){copyText(pairCode());return}
  if(a==="syncoff"){SYNC.url="";SYNC.key="";SYNC.st="off";try{localStorage.removeItem("inward-sync")}catch(x){}render();return}
  if(a==="openrev"){var kk=b.dataset.k,kind2=b.dataset.t;openRit(kind2==="w"?"week":"month",{key:kk});return}
});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&S){syncPull();env();if(!ui.rit)render();autoRit()}});

function fixState(){
  // свои задачи — обратно в общий список
  T=T.filter(function(t){return !t[8]});(S.custom||[]).forEach(function(t){T.push(t)});
  // старые награды → новые
}
function boot(){
  syncLoad();
  S=merge(loadLocal()||fresh());
  fixState();
  if(ui.migrated){ui.migrated=false;persist()}
  buildScene();setScene();render();
  setInterval(tick,1000);setInterval(loadWx,20*60*1000);setInterval(function(){if(document.visibilityState==="visible")syncPull()},5*60*1000);
  loadWx();
  if(SYNC.url)syncPull();else autoRit();
  checkAch();
  if("serviceWorker" in navigator&&location.protocol==="https:"){navigator.serviceWorker.register("sw.js").catch(function(){})}
}

/* ---------- дневник: итоги ---------- */
function reviewsCard(){
  var d=today(),wk=weekKey(d),mk=monthKey(d);
  var h='<div class="card stack"><h3>Итоги</h3><div class="small muted">Вечерние итоги, итоги недели и месяца. Месяц — главный: раз в месяц пересобираем план вместе с Claude.</div><div class="row"><button class="btn ghost sm" data-b="openevening">Итог дня</button><button class="btn ghost sm" data-b="openw" data-k="'+wk+'">Итог этой недели</button><button class="btn ghost sm" data-b="openm" data-k="'+mk+'">Итог месяца</button></div>';
  var items=[];
  Object.keys(S.reviews.m).forEach(function(k){items.push({t:"m",k:k,on:S.reviews.m[k].on,s:S.reviews.m[k].a.score,name:"Месяц: "+monthName(k)})});
  Object.keys(S.reviews.w).forEach(function(k){items.push({t:"w",k:k,on:S.reviews.w[k].on,s:S.reviews.w[k].a.score,name:"Неделя: "+shortDay(k)+" — "+shortDay(addD(k,6))})});
  items.sort(function(a,b){return a.on<b.on?1:-1});
  items.slice(0,8).forEach(function(x){h+='<div class="entry row"><div class="grow"><b>'+e(x.name)+'</b>'+(x.s?' <span class="chip">'+x.s+(x.t==="m"?"/10":"/5")+'</span>':'')+'</div><button class="btn link" data-b="openrev" data-t="'+x.t+'" data-k="'+x.k+'">Открыть</button></div>'});
  var ev=Object.keys(S.days).filter(function(k){return S.days[k].eve}).sort().reverse().slice(0,5);
  ev.forEach(function(k){var v=S.days[k].eve;h+='<div class="entry"><time>'+e(dayName(k))+'</time>'+e([v.feel,v.clear,v.text].filter(Boolean).join(" · ")||"итог сохранён")+'</div>'});
  return h+'</div>';
}

boot();
})();
