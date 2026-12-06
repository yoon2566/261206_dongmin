// Reference portraits: front-facing Canadian vehicle and photo-led Romanian guard dress.
function drawCanadianFrontPortrait(ctx,cx,cy,size,u){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/29,size/29);const {r,l,e,p,g}=skirmishModelTools(ctx),ink='#293c33',base='#96957f',hi='#d0cbb0',shade='#636f5b';
 e(1,27,34,6,'#152d2355');l(-24,-7,-26,-44,ink,.65);l(-25,-30,-26,-44,'#9aab8c',.35);
 for(const x of [-30,22]){p([[x,0],[x+7,-1],[x+9,5],[x+9,26],[x+6,29],[x,27]],ink);r(x+1,4,6,22,'#4e5c4b');for(let y=5;y<27;y+=3){r(x,y,8,1.4,'#92947b');l(x+1,y,x+6,y,hi,.45);}e(x+4,7,3.1,5,shade);e(x+4,7,1.3,2,hi);}
 p([[-23,-12],[22,-12],[28,2],[24,22],[-25,22],[-29,2]],g(-28,0,27,0,[shade,base,hi,base,shade]));
 p([[-23,-12],[22,-12],[27,-3],[-27,-3]],'#a6a68d');l(-22,-11,21,-11,hi,.7);
 // Open hatch and crew are behind the glacis; the hull occludes the lower body.
 e(-8,-12,7.5,2.5,ink);p([[-13,-12],[-12,-21],[-4,-21],[-2,-12]],'#697f5b');l(-12,-19,-11,-13,'#b1b88c',.7);e(-8,-25,3.2,4,'#c8af89');p([[-12,-26],[-11,-30],[-8,-31],[-5,-30],[-4,-26]],'#6f865f');l(-12,-26,-4,-26,'#bec29e',.6);l(-10,-24,-9,-24,ink,.5);l(-7,-24,-6,-24,ink,.5);r(-10,-22,4,1,'#9d8360');
 r(-3,-20,6,9,ink);r(-4,-20,8,4,shade);r(-2,-19,4,3,base);l(0,-16,0,-9,ink,2.1);e(0,-9,2.1,1.9,hi);e(0,-9,1.4,1.3,ink);r(5,-19,6,4,shade);for(let x=6;x<11;x+=1.4)r(x,-20,.7,3,'#c3ad7b');l(-3,-16,-6,-14,ink,.8);
 p([[-27,-3],[27,-3],[25,17],[-25,17]],g(0,-3,0,17,[hi,base,shade]));
 p([[-25,-1],[-14,-2],[-7,7],[-13,17],[-25,17]],'#79866c');p([[8,-2],[20,-2],[25,6],[19,10],[7,5]],'#b8ad90');p([[-7,12],[4,7],[15,17],[-4,17]],'#7c896e');
 for(const x of [-20,13]){r(x,-5,7,3,ink);r(x+.7,-4.5,5.6,1.1,'#688e83');l(x,-5,x+7,-5,hi,.6);}for(const x of [-24,20]){e(x,4,3,3,ink);e(x-.3,3.6,2.2,2.2,'#d6d0ac');l(x-3.6,1,x-3.6,7,shade,.8);l(x+3.6,1,x+3.6,7,shade,.8);l(x-3.6,1,x+3.6,1,shade,.8);}
 r(-23,18,46,6,shade);l(-22,18,22,18,hi,.7);for(const x of [-18,17]){ctx.beginPath();ctx.ellipse(x,20,2,1.4,0,0,Math.PI*2);ctx.strokeStyle=hi;ctx.lineWidth=.8;ctx.stroke();}
 r(-4,8,8,5,'#dfd8b8');r(-4,8,1.5,5,'#ad6552');r(2.5,8,1.5,5,'#ad6552');p([[0,8.7],[.6,10],[1.8,9.5],[1.2,11],[2,11.4],[.3,12],[-.3,12],[-2,11.4],[-1.2,11],[-1.8,9.5],[-.6,10]],'#aa6150');
 for(const x of [-24,23])for(const y of [0,9,16])e(x,y,.65,.65,hi);l(-17,14,-10,14,shade,.6);l(10,14,17,14,shade,.6);ctx.restore();
}
function drawRomanianPhotoGuards(ctx,cx,cy,size,u){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);const {r,l,e,p,g}=skirmishModelTools(ctx);
 function guard(x,y,k,lead){ctx.save();ctx.translate(x,y);ctx.scale(k,k);const ink='#202c31',navy='#293641',lit='#52606a',gold='#c7ad57',goldHi='#e5d58b',red='#9b4f43',white='#e1dfcb';
  e(0,32,12,2.4,'#0d241c66');
  for(const [xx,shift]of [[-5,-.7],[1,.7]]){p([[xx,10],[xx+4,10],[xx+4+shift,22],[xx+shift,22]],'#c0bca5');l(xx+1,15,xx+1,21,'#e3dcc2',.5);p([[xx+shift,20],[xx+4+shift,20],[xx+4.5+shift,29],[xx+6+shift,31],[xx-1+shift,31]],g(xx,0,xx+5,0,['#17282c','#485453','#17282c']));l(xx+1+shift,22,xx+1+shift,28,'#65716a',.5);l(xx-1+shift,31,xx+5+shift,31,'#9a9d85',.45);}
  p([[-7,-11],[-4,-14],[4,-14],[8,-10],[9,5],[9,19],[5,23],[-8,22],[-9,17],[-8,2]],g(-9,0,9,0,[ink,navy,lit,navy,ink]));
  p([[-4,-14],[-1,-11],[-3,-8],[-6,-11]],red);p([[3,-14],[6,-12],[3,-8],[0,-11]],red);l(-4,-13,-1,-11,gold,.7);l(1,-11,4,-13,gold,.7);
  l(0,-8,.5,20,'#69717a',.45);for(const xx of [-3,3])for(const yy of [-7,-2,3]){e(xx,yy,.65,.7,goldHi);e(xx+.2,yy+.15,.3,.35,'#9c843e');}
  r(-8,6,16,2.8,gold);l(-8,6,8,6,goldHi,.6);r(-1.3,5.8,2.6,3,'#ead89a');r(-.6,6.6,1.2,1.4,'#968343');l(-7,11,-6,19,lit,.6);l(5,11,7,20,lit,.6);l(-7,22,5,23,'#69727a',.6);
  // Red epaulettes, gold edging and braided aiguillette follow the shoulder.
  for(const xx of [-8,4]){p([[xx,-12],[xx+5,-12],[xx+5,-10],[xx,-10]],red);l(xx,-12,xx+5,-12,gold,.8);for(let i=0;i<4;i++)l(xx+i,-11.7,xx+i,-10.4,goldHi,.4);}
  for(const dx of [0,1.2]){ctx.beginPath();ctx.moveTo(-7+dx,-11);ctx.bezierCurveTo(-14+dx,-5,-7+dx,4,-3+dx,-4);ctx.strokeStyle=dx?goldHi:gold;ctx.lineWidth=.7;ctx.stroke();}l(-5,-3,-4,2,gold,.7);e(-4,2,.65,1.1,goldHi);
  // Exactly two bent sleeves, with gloves actually meeting the rifle and chest.
  p([[-7,-10],[-10,-7],[-12,4],[-11,8],[-8,8],[-8,2],[-6,-5]],navy);p([[7,-10],[10,-6],[9,3],[3,1],[2,-2],[6,-3]],navy);l(-9,-4,-8,3,lit,.65);l(8,-5,7,-1,lit,.65);
  for(const [xx,yy]of [[-8,5],[5,-2]]){r(xx,yy,4,3.5,red);l(xx,yy,xx+4,yy,gold,.7);r(xx+.8,yy+.7,2.4,1.8,navy);l(xx+1,yy+1,xx+3,yy+1,goldHi,.4);}
  e(3,-.5,2.5,1.8,white);l(2,-1,4,-1,'#a5ac9e',.4);
  r(-1.6,-16,3.2,3,'#ad9271');e(0,-21,4.4,5.7,'#c7ac86');e(-4.2,-21,.8,1.3,'#b69974');e(4.2,-21,.8,1.3,'#b69974');l(-2.7,-22,-1,-22,ink,.6);l(1,-22,2.6,-22,ink,.6);p([[-3.8,-20],[3.8,-20],[3,-16],[0,-15],[-3,-16]],'#26343a');l(-3.5,-18.7,3.5,-18.7,'#46565b',.4);
  // Cylindrical dark shako, brass band, chin chain, badge and small red pompon.
  p([[-5.5,-26],[-5,-34],[4.5,-34],[6,-26]],navy);e(-.2,-34,4.8,1.3,ink);r(-5.3,-29,10.8,2.2,gold);l(-5,-28.5,5,-28.5,goldHi,.5);e(-.1,-31,1.5,1.8,gold);l(-1,-31,1,-31,goldHi,.5);r(-.6,-37,1.2,3,red);e(0,-37,1.2,1.7,'#ba5b4b');p([[-6,-26],[6,-26],[4,-24],[-5,-24]],ink);l(-4,-25,0,-23,gold,.6);l(0,-23,4,-25,gold,.6);
  // Upright ceremonial rifle: wood stock, barrel bands and slim bayonet.
  const xx=-10.5;r(xx-1,5,2.4,17,'#8c704c');p([[xx-1,18],[xx+2,18],[xx+3,27],[xx-2,27]],'#a68654');r(xx-.8,-21,1.6,28,'#2b3f3c');r(xx-1.4,-10,2.8,11,'#99794e');for(const yy of [-10,-3,6])r(xx-1.7,yy,3.3,1,'#b7b7a0');l(xx,-33,xx,-21,'#bec3b1',.8);p([[xx,-38],[xx-.6,-33],[xx+.6,-33]],'#cbd0bd');l(xx+1,-16,xx+1,-11,'#c4c6b2',.45);e(-9.5,8,1.6,2.2,white);
  ctx.restore();}
 guard(-12,5,.86,false);guard(13,9,.76,false);guard(0,2,1,true);ctx.restore();return true;
}
(function(){
 // Keep the Canadian vehicle's overhead renderer; this layer only routes Romanian guards.
 const renderInfantry=drawSkirmishDetailedInfantry;drawSkirmishDetailedInfantry=function(ctx,cx,cy,size,u,faction){return u?.type==='wp_ro_guard'?drawRomanianPhotoGuards(ctx,cx,cy,size,u):renderInfantry(ctx,cx,cy,size,u,faction);};
 function draw(ctx,cx,cy,size,u){if(u?.type!=='wp_ro_guard')return false;return drawSkirmishDetailedInfantry(ctx,cx,cy,size,u,getFactionKeyForOwner(u.owner));}
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('romanian-photo-guards',600,draw);else{const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
 UNITS.wp_ro_guard.description='사용자 참고 사진의 의장 복장: 짙은 남색 긴 제복·금색 단추와 견장·장식끈·흰 장갑·회색 바지·검정 장화·원통형 모자·의장 소총. 게임용 외형이며 기존 능력치를 유지합니다.';
})();
