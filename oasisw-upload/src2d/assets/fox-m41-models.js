// Keep saved-game type IDs while replacing the vehicles presented to the player.
(function(){
 const type='aux_uk_ferret',fox={name:'영국 FV721 폭스 정찰장갑차',model:'fox',sym:'FOX',role:'4륜 정찰장갑차 · 기관포 · 빠른 기동'};
 Object.assign(AUXILIARY_UNITS[type],fox);Object.assign(UNITS[type],fox,{atkNote:fox.role,description:'첨부 사진을 참고한 4륜 차체와 각진 기관포 포탑의 FV721 폭스. 기존 정찰차의 게임 능력치를 유지합니다.'});
 for(const d of COALITION_EXPANSION_CANDIDATES)if(d.id===type)Object.assign(d,fox);
 FACTION_UNIT_NAMES.nato[type]=fox.name;FACTION_UNIT_NAMES.nato.light='M41 워커 불독';
 const b=document.querySelector('[data-unit-type="'+type+'"]');if(b)b.innerHTML='<span><span class="unit-name">'+fox.name+'</span><span class="tag">'+fox.role+'</span></span><span class="cost">'+UNITS[type].cost+'G</span>';
 unitModelRegistry.register('fox-m41-reference',700,function(ctx,x,y,s,u){
  if(u?.type===type){drawFoxM41Reference(ctx,x,y,s,u,true);return true;}
  if(u?.type==='light'&&getFactionKeyForOwner(u.owner)==='nato'){drawFoxM41Reference(ctx,x,y,s,u,false);return true;}return false;
 });
})();
function drawFoxM41Reference(ctx,cx,cy,size,u,fox){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing||'up']||0);
 const {r,l,e,p,g}=skirmishModelTools(ctx),ink='#26382f',dark='#4b5944',base='#7e8966',hi='#adb491';
 e(2,6,23,29,'#10251e55');
 if(fox){
  for(const x of [-21,15])for(const y of [-17,12]){r(x,y,6,13,'#26322d');for(let yy=y+1;yy<y+12;yy+=2)l(x,yy,x+6,yy,'#647063',.7);l(x+1,y,x+1,y+13,'#86917a',.5);}
  p([[-10,-27],[10,-27],[17,-15],[17,22],[11,26],[-11,26],[-17,22],[-17,-15]],g(-17,0,17,0,[dark,base,hi,base,dark]));
  p([[-10,-26],[10,-26],[15,-16],[-15,-16]],hi);r(-5,-24,10,3,ink);r(-4,-23.5,8,1.3,'#779489');
  p([[-15,-12],[-8,-8],[-9,8],[-15,12]],dark);p([[9,9],[16,5],[16,20],[7,22]],dark);
  for(const x of [-19,13]){r(x,-18,6,6,base);r(x,9,6,12,base);l(x,-17,x+5,-17,hi,.7);}
  for(const x of [-14,11]){e(x,-19,2,2,ink);e(x,-19,1.3,1.3,'#ded7af');}
  r(-11,14,22,8,dark);for(let x=-10;x<10;x+=2)l(x,15,x,21,hi,.6);
  p([[-10,-11],[5,-13],[12,-6],[11,6],[4,11],[-10,7],[-13,-1]],g(-12,0,12,0,[dark,base,hi,base]));
  p([[-9,-9],[4,-11],[9,-5],[7,5],[-8,5]],base);e(2,-1,3.8,4,ink);e(2,-1,3.1,3.3,dark);l(-7,-7,-3,-7,hi,.7);
  r(-2,-17,4,10,dark);r(-1.2,-31,2.4,18,ink);l(-.5,-30,-.5,-17,hi,.65);r(-1.8,-33,3.6,3,ink);
  for(const x of [-15,10]){r(x,0,5,7,dark);l(x,0,x+5,0,hi,.7);r(x+1,2,3,1,ink);}
  r(-14,24,28,2,ink);r(7,23,6,2,'#c9c7ae');l(7,23,13,25,'#a9695e',.65);l(13,23,7,25,'#a9695e',.65);
 }else{
  for(const x of [-23,16]){r(x,-26,7,54,ink);for(let y=-25;y<28;y+=2.6){r(x,y,7,1.5,'#7a806a');l(x,y,x+7,y,'#adb094',.4);}for(let y=-20;y<24;y+=10){e(x+3.5,y,2.7,4,dark);e(x+3.5,y,1.2,2,base);}}
  p([[-14,-28],[14,-28],[19,-19],[19,24],[13,29],[-13,29],[-19,24],[-19,-19]],g(-19,0,19,0,[dark,base,hi,base,dark]));
  p([[-14,-27],[14,-27],[17,-17],[-17,-17]],hi);l(-13,-23,13,-23,dark,.8);for(const x of [-14,11]){r(x,-24,3,3,ink);r(x+.5,-23.5,2,1,'#ddd8b6');}
  for(const x of [-19,15]){r(x,-19,4,44,base);l(x,-18,x,24,hi,.7);}
  r(-13,12,26,12,dark);for(let y=13;y<24;y+=1.8)l(-12,y,12,y,hi,.65);l(0,12,0,24,ink,.8);
  e(0,-2,13,13,ink);p([[-10,-12],[7,-13],[13,-6],[11,8],[7,13],[7,18],[-8,18],[-9,11],[-13,6],[-14,-4]],g(-14,0,13,0,[dark,base,hi,base,dark]));
  p([[-8,-10],[6,-11],[10,-5],[7,7],[-8,8],[-11,1]],base);r(-7,9,13,7,dark);l(-6,10,5,10,hi,.6);
  e(5,1,4.2,4.4,ink);e(5,1,3.4,3.6,hi);e(5,1,2.5,2.7,base);e(-7,-1,3.2,3.4,dark);l(-9,-1,-5,-1,hi,.6);
  r(-3,-19,6,10,dark);r(-2,-34,4,18,base);r(-1.3,-43,2.6,11,dark);l(-.6,-42,-.6,-20,hi,.7);r(-3,-45,6,4,ink);r(-2,-44,4,2,base);
  r(7,-7,1.3,10,ink);r(6,-8,3,4,dark);l(8,-14,8,-6,ink,.8);
  p([[-6,1],[-5,4],[-2,4],[-4.5,6],[-3.5,9],[-6,7],[-8.5,9],[-7.5,6],[-10,4],[-7,4]],'#dddcc4');
  l(11,11,17,32,ink,.6);for(const x of [-15,12]){r(x,25,3,2,'#ae7059');e(x+1,28,1,1,ink);}
 }
 ctx.restore();
}
