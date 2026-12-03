/* INWARD · иллюстрации: знак-спираль, девушка, котёнок и шесть локаций пути.
   Плоский векторный стиль, только SVG и CSS-анимации (моргание, хвост, дыхание, листья и снег). */
var SCENE=(function(){
"use strict";

/* Знак INWARD: ровная спираль к центру (2,6 витка). badge — кремовая спираль на зелёной плашке. */
function spiralD(cx,cy,r0,turns,shrink){
  var d="",n=160,i;
  for(i=0;i<=n;i++){var t=i/n*turns*2*Math.PI,r=r0-r0*shrink*i/n;d+=(i?"L":"M")+(cx+r*Math.cos(t-Math.PI/2)).toFixed(2)+" "+(cy+r*Math.sin(t-Math.PI/2)).toFixed(2)}
  return d;
}
function mark(color,badge){
  var c=color||"currentColor";
  if(badge)return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7.5" fill="#5B7F52"/><path d="'+spiralD(16,16,10.6,2.6,.86)+'" fill="none" stroke="#F9F6EE" stroke-width="1.9" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+spiralD(16,16,13.3,2.6,.86)+'" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round"/></svg>';
}

/* Девушка: тёмное каре, свободный свитер, зелёные брюки. Начало координат — между ступнями. */
function girl(x,y,s){
  var skin="#E2B18A",hair="#33241D",line="#2A1E18";
  return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
  '<ellipse cx="0" cy="0" rx="17" ry="2.6" fill="#000" opacity=".12"/>'+
  '<path d="M-11.5 -6.5h8.2v5.2q0 1.3-1.3 1.3h-7.4q-1.6 0-1.6-1.6q0-2.6 2.1-4.9Z" fill="#5A3A22"/>'+
  '<path d="M3.3 -6.5h8.2q2.1 2.3 2.1 4.9q0 1.6-1.6 1.6h-7.4q-1.3 0-1.3-1.3Z" fill="#5A3A22"/>'+
  '<path d="M-13 -45h26l2.4 37q.2 2.4-2.2 2.4H2.6L1.2 -31h-2.4L-2.6 -5.6h-10.6q-2.4 0-2.2-2.4Z" fill="#4D6340"/>'+
  '<path d="M-14.6 -27h6.4v8.6q0 1-1 1h-4.6q-1 0-1-1Z" fill="#40543A"/><path d="M-14.6 -27h6.4v2h-6.4Z" fill="#3A4D34"/>'+
  '<path d="M1.2 -31l1.4 25.4M-1.2 -31l-1.4 25.4" stroke="#3E5236" stroke-width=".7" fill="none"/>'+
  '<g class="breathe">'+
  '<path d="M-10.5 -72h21q5.2 1 6 7.4L14.4 -44H-14.4L-16.5 -64.6q.8-6.4 6-7.4Z" fill="#EFE5CC"/>'+
  '<path d="M-15.6 -68.6q-8 5.2-7.4 17.6q.3 6.2 4.2 7.4l3.6-1.4q-2.6-9.6.4-17.8Z" fill="#E4D8BA"/>'+
  '<path d="M15.6 -68.6q8 5.2 7.4 17.6q-.3 6.2-4.2 7.4l-3.6-1.4q2.6-9.6-.4-17.8Z" fill="#E4D8BA"/>'+
  '<circle cx="-18.6" cy="-42.4" r="2.7" fill="'+skin+'"/><circle cx="18.6" cy="-42.4" r="2.7" fill="'+skin+'"/>'+
  '<rect x="-13" y="-47.2" width="26" height="3.2" rx=".8" fill="#5A3A22"/><rect x="-2.2" y="-47.6" width="4.4" height="4" rx=".6" fill="none" stroke="#C8913A" stroke-width="1"/>'+
  '<path d="M9.6 -71.4L-12.6 -45.6" stroke="#6B4527" stroke-width="2.3" stroke-linecap="round"/>'+
  '<rect x="-20.6" y="-47" width="10.4" height="9.4" rx="1.6" fill="#7A5234"/><path d="M-20.6 -45.4q0-1.6 1.6-1.6h7.2q1.6 0 1.6 1.6v2.6h-10.4Z" fill="#6A4529"/>'+
  '<rect x="-3" y="-76" width="6" height="5.4" fill="#D4A27B"/>'+
  '<path d="M-11.8 -86q.4-11.6 11.8-12q11.4.4 11.8 12l.4 12.4q-2.8 2.6-5.6 0h-13.2q-2.8 2.6-5.6 0Z" fill="'+hair+'"/>'+
  '<path d="M-8 -85.4q0 9.6 4.6 12.4h6.8q4.6-2.8 4.6-12.4q0-7.6-8-7.6t-8 7.6Z" fill="'+skin+'"/>'+
  '<path d="M-9 -84q.6-10 9.8-10.2q8.6.4 8.8 9.4q-4.4-5.4-11.4-4.2q-4.2.8-7.2 5Z" fill="'+hair+'"/>'+
  '<path d="M-8.8 -85q-1.2 6.4.4 11.6l-2.6.2q-1.2-6.4.2-12Z" fill="'+hair+'"/><path d="M8.8 -85q1.2 6.4-.4 11.6l2.6.2q1.2-6.4-.2-12Z" fill="'+hair+'"/>'+
  '<path d="M-5.6 -85.6l3.8-.5M2 -86.1l3.6.5" stroke="'+line+'" stroke-width="1.2" stroke-linecap="round"/>'+
  '<ellipse class="blink" cx="-3.4" cy="-82.4" rx=".95" ry="1.15" fill="'+line+'"/><ellipse class="blink" cx="3.4" cy="-82.4" rx=".95" ry="1.15" fill="'+line+'"/>'+
  '<path d="M.2 -81.2l-.9 2.6h1.4" stroke="#A9714F" stroke-width=".7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+
  '<path d="M-1.9 -76.2q1.9.7 3.8 0" stroke="#93533E" stroke-width=".85" fill="none" stroke-linecap="round"/>'+
  '<circle cx="8.6" cy="-78.6" r="1.1" fill="none" stroke="#C8913A" stroke-width=".8"/>'+
  '</g></g>';
}

/* Котёнок: белый с тёмными и коричневыми пятнами, сидит. */
function cat(x,y,s){
  var w="#FCFAF4",o="#D5CCB8",dk="#3E3B31",br="#C27A3A";
  return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
  '<ellipse cx="0" cy="0" rx="12" ry="2" fill="#000" opacity=".12"/>'+
  '<g class="tail"><path d="M7 -2.6q9.6 0 9.4-8.2q-.2-5-4.4-6.8" fill="none" stroke="'+o+'" stroke-width="4.6" stroke-linecap="round"/><path d="M7 -2.6q9.6 0 9.4-8.2q-.2-5-4.4-6.8" fill="none" stroke="'+w+'" stroke-width="3.2" stroke-linecap="round"/><path d="M15.6 -14.2q-1.2-2.6-3.6-3.6" fill="none" stroke="'+dk+'" stroke-width="3.2" stroke-linecap="round"/></g>'+
  '<path d="M-9.4 0q-2-10.4 2.6-17.6q4.4-4.4 9.8-2.6q6.4 2.2 6.8 11.4q.2 5.4-1.6 8.8Z" fill="'+w+'" stroke="'+o+'" stroke-width=".8"/>'+
  '<path d="M3 -19.8q6.6 1.8 6.6 10.4q-3.8-2.4-7-6.6Z" fill="'+br+'"/>'+
  '<path d="M-9.2 -4.2q.4-6.4 4.6-6q1.6 4.8-.4 10.2H-9Z" fill="'+dk+'"/>'+
  '<ellipse cx="-3.4" cy="-1" rx="2.4" ry="1.5" fill="'+w+'" stroke="'+o+'" stroke-width=".7"/><ellipse cx="1.4" cy="-1" rx="2.4" ry="1.5" fill="'+w+'" stroke="'+o+'" stroke-width=".7"/>'+
  '<g class="breathe">'+
  '<path d="M-8.8 -26.6l.8-7.8l4.6 4.2Z" fill="'+dk+'"/><path d="M.4 -30.2l3.8-4.2l1.2 7.6Z" fill="'+br+'"/>'+
  '<ellipse cx="-1.8" cy="-24.2" rx="7.4" ry="6.5" fill="'+w+'" stroke="'+o+'" stroke-width=".8"/>'+
  '<path d="M-1.4 -30.6q6.2-.4 7.4 5.6q-2.6-1.6-4.6-1.2q-2.4-1.4-2.8-4.4Z" fill="'+br+'"/>'+
  '<path d="M-8.6 -26q1.6-4 5-4.4q-.6 2.8-2.6 4.4Z" fill="'+dk+'"/>'+
  '<ellipse class="blink" cx="-4.6" cy="-24.6" rx=".85" ry="1.15" fill="#26231D"/><ellipse class="blink late" cx="1.2" cy="-24.6" rx=".85" ry="1.15" fill="#26231D"/>'+
  '<path d="M-2.4 -22.4h1.6l-.8 .9Z" fill="#8A5A44"/>'+
  '<path d="M-6.4 -21.8l-4.6-.8M-6.4 -21l-4.4.6M2.6 -21.8l4.6-.8M2.6 -21l4.4.6" stroke="#B9AF99" stroke-width=".4"/>'+
  '</g></g>';
}

function pine(x,y,h,c){var w=h*.36;return '<path class="sway" d="M'+x+' '+(y-h)+'L'+(x+w*.62)+' '+(y-h*.62)+'H'+(x+w*.34)+'L'+(x+w)+' '+(y-h*.18)+'H'+(x-w)+'L'+(x-w*.34)+' '+(y-h*.62)+'H'+(x-w*.62)+'Z" fill="'+c+'"/><rect x="'+(x-.9)+'" y="'+(y-h*.18)+'" width="1.8" height="'+(h*.18)+'" fill="#4A3826"/>'}
function snowPine(x,y,h,c){var w=h*.36;return pine(x,y,h,c)+'<path d="M'+x+' '+(y-h)+'L'+(x+w*.42)+' '+(y-h*.75)+'L'+x+' '+(y-h*.8)+'L'+(x-w*.42)+' '+(y-h*.75)+'Z" fill="#FDFCF7"/>'}
function tree(x,y,r,c,c2){return '<g class="sway"><rect x="'+(x-1)+'" y="'+(y-r*1.2)+'" width="2" height="'+(r*1.2)+'" fill="#5A4128"/><circle cx="'+x+'" cy="'+(y-r*1.6)+'" r="'+r+'" fill="'+c+'"/><circle cx="'+(x-r*.55)+'" cy="'+(y-r*1.25)+'" r="'+(r*.72)+'" fill="'+c+'"/><circle cx="'+(x+r*.6)+'" cy="'+(y-r*1.3)+'" r="'+(r*.7)+'" fill="'+(c2||c)+'"/></g>'}
function birch(x,y,h,c){return '<g class="sway"><rect x="'+(x-.9)+'" y="'+(y-h)+'" width="1.8" height="'+h+'" fill="#EDEBE2"/><path d="M'+(x-.9)+' '+(y-h*.3)+'h1M'+(x)+' '+(y-h*.55)+'h.9M'+(x-.9)+' '+(y-h*.75)+'h1" stroke="#3A3630" stroke-width=".8"/><ellipse cx="'+x+'" cy="'+(y-h*.92)+'" rx="'+(h*.22)+'" ry="'+(h*.32)+'" fill="'+c+'"/></g>'}
function rock(x,y,s,c){return '<path d="M'+(x-9*s)+' '+y+'l'+(2*s)+' '+(-6*s)+'l'+(5*s)+' '+(-3*s)+'l'+(7*s)+' '+(1.6*s)+'l'+(5*s)+' '+(6*s)+'l'+(1*s)+' '+(1.4*s)+'Z" fill="'+c+'"/>'}

var PAL=[
 {sky:["#F1DFC0","#FAF4E6"],far:"#CDB894",hill:"#A39159",hill2:"#8B8148",ground:"#B7A66B",path:"#EADDBA",fall:["#C8863E","#AE5230","#B9832F"],kind:"autumn"},
 {sky:["#D9E3E3","#F5F4EE"],far:"#B7C6C5",hill:"#E7EAE3",hill2:"#DCE2DB",ground:"#F1F0E8",path:"#E0DCCF",fall:["#FFFFFF"],kind:"winter"},
 {sky:["#CFDCDF","#F3F3EE"],far:"#879DA0",hill:"#E4E8E1",hill2:"#D7DED6",ground:"#EEEDE5",path:"#DEDACD",fall:["#FFFFFF"],kind:"mount"},
 {sky:["#D6E3E4","#F5F4EE"],far:"#A6BBBC",hill:"#DFE6E0",hill2:"#C9D6D0",ground:"#ECEBE2",path:"#DDD9CB",fall:["#FFFFFF"],kind:"lake"},
 {sky:["#E1ECD6","#F8F6EA"],far:"#B4C49A",hill:"#9AB178",hill2:"#7E9A5C",ground:"#A8BD7C",path:"#E6DDB8",fall:[],kind:"spring"},
 {sky:["#F2E6C2","#FAF6EA"],far:"#8E9E7C",hill:"#7A9358",hill2:"#647E46",ground:"#98AD66",path:"#E5D7A8",fall:[],kind:"summer"}
];

/* Сцена локации. opt: {chars:true|false, id:"уникальный префикс", small:bool} */
function render(stage,opt){
  opt=opt||{};
  var p=PAL[Math.max(0,Math.min(5,stage))],id=(opt.id||"sc")+stage,s="";
  s+='<defs><linearGradient id="'+id+'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+p.sky[0]+'"/><stop offset="1" stop-color="'+p.sky[1]+'"/></linearGradient></defs>';
  s+='<rect width="400" height="170" fill="url(#'+id+'sky)"/>';
  if(p.kind==="summer"||p.kind==="autumn")s+='<circle cx="318" cy="44" r="18" fill="'+(p.kind==="summer"?"#E2B657":"#E7C27E")+'" opacity=".8"/>';
  if(p.kind==="spring")s+='<circle cx="80" cy="40" r="15" fill="#F0D79A" opacity=".75"/>';
  if(!opt.small)s+='<g class="drift" opacity=".75"><ellipse cx="120" cy="34" rx="22" ry="5" fill="#fff"/><ellipse cx="132" cy="30" rx="12" ry="5" fill="#fff"/><ellipse cx="300" cy="22" rx="18" ry="4" fill="#fff"/><ellipse cx="460" cy="30" rx="20" ry="5" fill="#fff"/></g>';
  /* дальний план: горы */
  var mt=p.kind==="mount"||p.kind==="summer"?"M0 120L40 78L70 96L118 46L160 92L204 64L248 100L296 42L340 86L372 66L400 84V170H0Z":"M0 118L50 92L92 104L150 74L204 100L262 80L320 104L370 86L400 96V170H0Z";
  s+='<path d="'+mt+'" fill="'+p.far+'"/>';
  if(p.kind==="mount"||p.kind==="summer")s+='<path d="M118 46L131 61L124 60L118 64L111 59L106 60ZM296 42L309 57L302 56L296 60L289 55L284 57ZM204 64L213 74L204 72L197 74Z" fill="#FBFBF6" opacity="'+(p.kind==="summer"?.7:1)+'"/>';
  /* средний план: холмы и лес */
  s+='<path d="M0 132Q60 108 130 122T270 116T400 124V170H0Z" fill="'+p.hill+'"/>';
  var tc=p.kind==="autumn"?["#C8863E","#9C6B2E","#B4572F"]:p.kind==="spring"?["#7E9A5C","#93AE6B","#6E8B50"]:p.kind==="summer"?["#5E7A44","#6F8A4E","#4E6B3A"]:["#5B7F52","#4C6648","#344B33"];
  var i,xs=[18,44,70,96,350,372,394,330];
  for(i=0;i<xs.length;i++){
    var hh=26+((i*7)%5)*4,yy=126+(i%3)*2;
    if(p.kind==="autumn"&&i%2)s+=tree(xs[i],yy,9+(i%3),tc[i%3],tc[(i+1)%3]);
    else if(p.kind==="spring"&&i%3===1)s+=birch(xs[i],yy,30,tc[1]);
    else if(p.kind==="winter"||p.kind==="mount"||p.kind==="lake")s+=snowPine(xs[i],yy,hh,tc[i%3]);
    else s+=pine(xs[i],yy,hh,tc[i%3]);
  }
  if(p.kind==="lake"||p.kind==="spring"){
    var lc=p.kind==="lake"?"#B4CCCC":"#9DBDBD";
    s+='<path d="M120 138Q200 126 300 136Q310 146 210 148Q120 150 120 138Z" fill="'+lc+'"/>';
    s+='<path class="shim" d="M150 139h30M200 141h44M260 138h22" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>';
  }
  /* передний план: земля и тропинка */
  s+='<path d="M0 146Q100 136 200 142T400 140V170H0Z" fill="'+p.ground+'"/>';
  s+='<path d="M60 170Q120 156 210 152Q270 150 330 146L346 147Q276 156 230 160Q160 166 120 170Z" fill="'+p.path+'"/>';
  s+=rock(110,152,.9,p.kind==="autumn"||p.kind==="summer"||p.kind==="spring"?"#9C9A88":"#A9ADA6")+rock(372,150,.7,"#8F958F");
  if(p.kind==="spring"){for(i=0;i<14;i++)s+='<circle cx="'+(14+i*28+(i%3)*5)+'" cy="'+(150+(i%4)*4)+'" r="1.5" fill="'+(i%2?"#E6C268":"#F7F2E2")+'"/>'}
  if(p.kind==="autumn"||p.kind==="summer"){for(i=0;i<10;i++){var gx=20+i*38+(i%3)*6;s+='<path d="M'+gx+' 156l1-5 1 5l1.2-6 1 6" stroke="'+(p.kind==="autumn"?"#8B7A40":"#5E7A3E")+'" stroke-width=".8" fill="none"/>'}}
  if(p.kind==="winter"||p.kind==="lake"||p.kind==="mount"){s+='<path d="M0 146Q100 136 200 142T400 140" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>'}
  /* герои */
  if(opt.chars!==false){s+=girl(262,153,opt.small?.62:.82)+cat(300,154,opt.small?.62:.86)}
  /* частицы: листья или снег */
  if(!opt.small&&p.fall.length){
    for(i=0;i<9;i++){
      var fx=40+i*44+(i%2)*14,dur=(7+(i%4)*1.6).toFixed(1),del=(-i*1.3).toFixed(1),col=p.fall[i%p.fall.length];
      s+=p.kind==="autumn"?'<g style="animation-duration:'+dur+'s;animation-delay:'+del+'s" class="fall"><path d="M'+fx+' 0q3-3 6 0q-3 3-6 0Z" fill="'+col+'"/></g>'
        :'<g style="animation-duration:'+dur+'s;animation-delay:'+del+'s" class="fall"><circle cx="'+fx+'" cy="0" r="'+(1.2+(i%3)*.5)+'" fill="'+col+'" opacity=".95"/></g>';
    }
  }
  return '<svg class="scene" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" role="img" aria-label="'+(opt.label||"Локация пути")+'">'+s+'</svg>';
}

/* Маленькая иллюстрация для пустых состояний: девушка с котёнком */
function duo(){return '<svg viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="60" cy="102" rx="50" ry="6" fill="#E6EDE2"/>'+girl(48,100,1)+cat(82,101,1)+'</svg>'}

/* Медаль достижения */
function medal(on,kind){
  var ic={stage:'<path d="M12 27c5-2 5-7 8-9s7 2 9-5" fill="none" stroke-width="2.2" stroke-linecap="round"/><circle cx="29" cy="13" r="2.2"/>',
    result:'<path d="M13 21l5 5 10-11" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    time:'<circle cx="20" cy="21" r="8.5" fill="none" stroke-width="2.2"/><path d="M20 21v-5M17 9.5h6" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
    rhythm:'<path d="M9 22h5l3-7 5 13 3-6h6" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    learn:'<path d="M10 13c4-2 7-2 10 1 3-3 6-3 10-1v14c-4-2-7-2-10 1-3-3-6-3-10-1Z" fill="none" stroke-width="2" stroke-linejoin="round"/>'}[kind]||"";
  var bg=on?"#5B7F52":"#F3EFE4",fg=on?"#fff":"#9A9F94";
  return '<svg class="medal" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="'+bg+'"'+(on?'':' stroke="#D2CAB8" stroke-dasharray="3 3"')+'/><g stroke="'+fg+'" fill="'+fg+'">'+ic+'</g></svg>';
}

return {mark:mark,render:render,duo:duo,medal:medal,girl:girl,cat:cat};
})();
