// Requested category conversion keeps the existing unit ID and combat values.
(function(){
 const type='nato_ca_mechanized',changes={name:'캐나다 기계화보병 여단',category:'tank',visSize:24,sym:'CA-APC',model:'canadian_tracked',role:'궤도 장갑차 · 아군 차량 인접 시 공격+10 · 방어+10',description:'첨부 사진을 참고한 궤도 장갑차 편성. 게임 내 전차 병과로 분류하며 보병 탑승 대상이 아닙니다. 기존 공격·체력·가격·이동과 차량 협동 보너스를 유지합니다.'};
 Object.assign(UNITS[type],changes,{atkNote:changes.role});if(typeof NATO_INFANTRY_ADDITIONS!=='undefined')Object.assign(NATO_INFANTRY_ADDITIONS[type],changes);
 FACTION_UNIT_NAMES.nato[type]=changes.name;for(const d of COALITION_EXPANSION_CANDIDATES)if(d.id===type)Object.assign(d,changes);
 Object.assign(UNITS.eu_ddr_rifle,{country:'east_germany',coalition:'soviet',army:'general',atkNote:'동독 소총병 · 위장 군복과 개인 화기'});FACTION_UNIT_NAMES.soviet.eu_ddr_rifle=UNITS.eu_ddr_rifle.name;
 if(!COALITION_EXPANSION_CANDIDATES.some(d=>d.id==='eu_ddr_rifle'))COALITION_EXPANSION_CANDIDATES.push({id:'eu_ddr_rifle',...UNITS.eu_ddr_rifle,status:'available'});
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(t,faction){if(t==='eu_ddr_rifle'&&['headquarters','defense','multiplayer'].includes(gameMode))return faction==='soviet';return available(t,faction);};
 const encyclopedia=isEncyclopediaFactionUnit;isEncyclopediaFactionUnit=function(t,faction){if(t==='eu_ddr_rifle')return faction==='soviet';return encyclopedia(t,faction);};
 const caButton=document.querySelector('[data-unit-type="nato_ca_mechanized"]');if(caButton){caButton.innerHTML='<span><span class="unit-name">'+changes.name+'</span><span class="tag">'+changes.role+'</span></span><span class="cost">'+UNITS[type].cost+'G</span>';document.querySelector('.buy-category[data-category="tank"]')?.appendChild(caButton);}
 if(!document.querySelector('[data-unit-type="eu_ddr_rifle"]')){const b=document.createElement('button');b.type='button';b.className='buy-btn soviet-only';b.dataset.unitType='eu_ddr_rifle';b.style.display='none';b.innerHTML='<span><span class="unit-name">동독 소총병 사단</span><span class="tag">동독 소총병 · 위장 군복</span></span><span class="cost">'+UNITS.eu_ddr_rifle.cost+'G</span>';b.onclick=()=>buyUnit('eu_ddr_rifle');document.querySelector('.buy-category[data-category="infantry"]')?.appendChild(b);}
 function draw(ctx,cx,cy,size,u){if(u?.type===type){drawCanadianTrackedModel(ctx,cx,cy,size,u);return true;}return false;}
 if(typeof unitModelRegistry!=='undefined')unitModelRegistry.register('canadian-tracked-ddr-roster',590,draw);else{const previous=drawRestoredCampaignModel;drawRestoredCampaignModel=function(...args){return draw(...args)||previous(...args);};}
 organizePurchaseButtons();
})();
function drawCanadianTrackedModel(ctx,cx,cy,size,u){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/27,size/27);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing||'up']||0);
 const {r,l,e,p,g}=skirmishModelTools(ctx),ink='#2b3e35',base='#96957e',hi='#c6c4a7',dark='#656e5a';e(3,9,24,34,'#10271e55');
 for(const x of [-23,16]){r(x,-28,7,57,ink);for(let y=-27;y<28;y+=3){r(x,y,7,1.7,'#777d68');l(x,y,x+6,y,'#a0a58c',.55);}for(let i=0;i<5;i++){e(x+3.5,-20+i*10,3,4.2,'#4c5a47');e(x+3.3,-20+i*10,2.3,3.3,'#a5a589');e(x+3.5,-20+i*10,1,1.4,dark);}}
 p([[-18,-29],[15,-29],[20,-18],[20,24],[15,29],[-18,29],[-20,20],[-20,-18]],g(-20,0,20,0,[dark,base,hi,base,dark]));
 // Broad slab sides and sloping nose are the reference's main silhouette.
 for(const x of [-20,16]){r(x,-21,4,46,base);l(x,-20,x,25,hi,.8);for(let yy=-15;yy<23;yy+=12){r(x+.5,yy,3,2,dark);l(x+.5,yy,x+3,yy,hi,.5);}}
 p([[-17,-28],[-4,-28],[-9,-17],[-18,-11]],'#737f69');p([[7,-27],[16,-27],[19,-15],[11,-10],[6,-16]],'#b0a78b');p([[-17,7],[-6,2],[0,10],[-3,25],[-17,25]],'#76816a');p([[5,5],[17,-1],[17,17],[11,22],[3,16]],'#7e8870');
 p([[-16,-23],[14,-23],[17,-16],[14,-11],[-15,-11]],base);l(-15,-22,13,-22,hi,.7);for(const x of [-11,7]){r(x,-25,5,2,ink);r(x+.5,-25,4,1,'#7b9e95');}
 r(-13,1,26,23,dark);r(-12,2,24,21,base);l(0,2,0,23,dark,.7);l(-11,22,11,22,hi,.7);for(const x of [-9,7])r(x,11,2,5,dark);
 // Closed driver hatch, engine grille and central cupola read directly from above.
 e(-9,-16,4.8,5,ink);e(-9,-16,4.2,4.4,base);l(-11,-18,-7,-18,hi,.65);r(-10,-15,2.5,1,dark);
 r(1,-22,13,12,dark);for(let y=-21;y<-10;y+=1.5)l(2,y,13,y,'#a8aa8d',.65);l(7,-22,7,-10,ink,.5);
 e(-1,-2,8.3,8.3,ink);e(-1,-2,7.6,7.6,dark);e(-1,-2,6.4,6.4,base);e(-1,-2,4.6,4.6,'#a3a38a');l(-6,2,4,2,hi,.6);r(-3,1,4,1,dark);
 // Slim forward-pointing roof machine gun, with a compact two-panel shield.
 r(-2,-16,2,17,ink);r(-2.6,-12,3.2,7,'#48564a');l(-1,-26,-1,-14,ink,1.2);r(-2,-25,2,1.5,dark);
 p([[-6,-14],[-2,-14],[-2,-9],[-6,-9]],dark);p([[0,-14],[4,-14],[4,-9],[0,-9]],dark);l(-6,-14,-2,-14,hi,.6);l(0,-14,4,-14,hi,.6);
 // Rear roof access panels, hinges, tools and stowed towing cable.
 for(const x of [-10,3]){r(x,7,8,11,dark);r(x+.7,7.7,6.6,9.6,base);l(x+1,8,x+6,8,hi,.6);r(x+2.5,13,2.5,.8,ink);}
 l(-13,20,9,20,ink,.8);l(-13,21,9,21,hi,.45);r(11,9,1.2,14,'#786b4e');r(10.2,8,2.8,4,dark);
 l(14,10,19,33,ink,.65);e(14,10,1,1,dark);
 r(-7,25,14,3,dark);l(-6,25,6,25,hi,.6);for(const x of [-17,14]){r(x,25,3,2,'#a46b51');r(x,-22,3,2,'#ddd0a7');}
 r(7,5,8,5,'#dbd6ba');r(7,5,1.5,5,'#ac6252');r(13.5,5,1.5,5,'#ac6252');p([[11,5.7],[11.6,7],[12.8,6.5],[12.3,8],[13,8.4],[11.3,9],[11.3,9.8],[10.7,9.8],[10.7,9],[9,8.4],[9.7,8],[9.2,6.5],[10.4,7]],'#ad6252');
 ctx.restore();
}
