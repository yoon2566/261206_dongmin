// Six Europe-only reserve tanks, three per faction. Game-balanced fictional reserve deployment.
(function(){
 const data={
 eu_nato_m47:{side:'nationalist',model:'m47',name:'M47 패튼 예비전차',cost:140,hp:165,atk:80,move:4,role:'저렴한 고기동 예비 전차'},
 eu_nato_m48:{side:'nationalist',model:'m48',name:'M48 패튼 예비전차',cost:175,hp:205,atk:90,move:3,role:'가격·장갑·화력이 균형 잡힌 구형 전차'},
 eu_nato_centurion:{side:'nationalist',model:'centurion',name:'센추리온 Mk 5 예비전차',cost:200,hp:240,atk:100,move:2,role:'느리지만 교차로와 방어선 유지에 적합한 전차'},
 eu_wp_t34:{side:'people',model:'t34',name:'T-34-85 예비전차',cost:110,hp:145,atk:70,move:4,role:'대량 편성이 쉬운 저비용 기동 전차'},
 eu_wp_t54:{side:'people',model:'t54',name:'T-54 예비전차',cost:160,hp:190,atk:90,move:3,role:'둥근 포탑과 낮은 차체의 균형형 예비 전차'},
 eu_wp_is3:{side:'people',model:'is3',name:'IS-3 예비 중전차',cost:195,hp:270,atk:110,move:2,role:'두꺼운 장갑과 강한 주포를 갖춘 저속 중전차'}
 };
 for(const [type,d]of Object.entries(data)){UNITS[type]={name:d.name,category:'tank',purchaseCategory:'tank',cost:d.cost,hp:d.hp,atk:d.atk,move:d.move,range:2,minRange:1,visSize:d.model==='is3'?23:21,sym:d.model.toUpperCase(),description:d.role+'. 유럽 가상전쟁의 예비 편성. 최신 주력전차를 상대할 때는 보병·포병과 함께 운용하세요.',atkNote:'공격'+d.atk+' · 이동'+d.move+' · 사거리1~2'};if(!EXTENDED_ROSTERS.europe_total_war[d.side].includes(type))EXTENDED_ROSTERS.europe_total_war[d.side].push(type);}
 const available=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(type,faction){return data[type]?gameMode==='campaign'&&campaignId==='europe_total_war'&&faction===(data[type].side==='nationalist'?'nato':'soviet'):available(type,faction);};
 function install(){const panel=document.getElementById('purchase-panel-tank')||document.querySelector('.buy-section');if(!panel)return;for(const [type,d]of Object.entries(data)){if(document.querySelector('[data-unit-type="'+type+'"]'))continue;const b=document.createElement('button');b.type='button';b.className='buy-btn campaign-only';b.dataset.unitType=type;b.style.display='none';b.innerHTML='<span class="unit-name">'+d.name+'</span><span class="cost">'+d.cost+'G</span>';b.onclick=()=>buyUnit(type);panel.appendChild(b);}}
 const organize=organizePurchaseButtons;organizePurchaseButtons=function(...args){install();return organize(...args);};install();
 const field=drawRestoredCampaignModel;drawRestoredCampaignModel=function(ctx,cx,cy,size,u){if(data[u.type]){drawEuropeReserveTank(ctx,cx,cy,size,u,data[u.type]);return true;}return field(ctx,cx,cy,size,u);};
 window.europeReserveArmor={data};
})();
function drawEuropeReserveTank(ctx,cx,cy,size,u,d){
 const west=d.side==='nationalist',kind=d.model,heavy=kind==='is3',base=west?'#71856a':'#7f8558',light=west?'#bfccad':'#bec591',dark='#293e2e',shade=west?'#4e684d':'#566b40';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/25,size/25);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const p=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.stroke();};
 const hatch=(x,y,rad=3)=>{e(x,y,rad+.8,rad+.8,dark);e(x-.3,y-.4,rad,rad,base);l(x-rad+1,y-.5,x+rad-1,y-.5,light,.7);};
 e(2,7,22,28,'#0a211a44');const w=heavy?18:kind==='t34'?15:16,len=kind==='centurion'?29:27;
 for(const x of [-w,w-5]){r(x,-len,5,len*2,dark);for(let y=-len+1;y<len;y+=3){l(x+.5,y,x+4.5,y,light,.6);l(x+1,y+1,x+4,y+1,shade,.6);}const wheels=['t34','t54'].includes(kind)?5:6;for(let i=0;i<wheels;i++)e(x+2.5,-len+5+i*(len*2-10)/(wheels-1),1.6,2.6,base);}
 if(heavy){p([[-13,-20],[0,-29],[13,-20],[13,24],[-13,24]],base);p([[-13,-20],[0,-29],[0,-9],[-11,-11]],light);p([[0,-29],[13,-20],[11,-11],[0,-9]],shade);}
 else{p([[-w+5,-len+5],[-8,-len],[8,-len],[w-5,-len+5],[w-5,len-1],[-w+5,len-1]],base);l(-w+6,-len+6,-w+6,len-3,light,.8);}
 r(-9,15,18,9,shade);for(let y=16;y<24;y+=2)l(-8,y,8,y,light,.6);
 if(kind==='centurion'){p([[-11,-10],[-6,-16],[8,-15],[12,-8],[11,8],[5,12],[-11,8]],light);p([[-10,-8],[-5,-13],[7,-12],[10,-7],[9,7],[-9,6]],base);r(-14,-6,4,15,shade);r(10,-5,4,15,shade);l(-13,-4,-13,6,light,.6);l(11,-3,11,7,light,.6);}
 else if(kind==='t34'){p([[-10,-8],[-6,-15],[6,-15],[11,-9],[10,5],[6,10],[-8,8]],light);p([[-8,-7],[-4,-12],[5,-12],[9,-8],[8,5],[-6,6]],base);r(-6,8,13,3,shade);}
 else{e(0,-2,heavy?13:kind==='m48'?12:11,heavy?10:13,dark);e(-.5,-3,heavy?12:kind==='m48'?11:10,heavy?9:12,base);ctx.strokeStyle=light;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(-.5,-4,heavy?10:8,heavy?7:10,0,Math.PI,Math.PI*1.85);ctx.stroke();}
 const length=kind==='m47'?26:kind==='t34'?27:heavy?32:kind==='centurion'?31:29,thick=heavy?4.6:kind==='t34'?3:3.5;
 r(-thick/2,-12-length,thick,length+11,dark);r(-thick/2+.5,-11-length,thick-1,length+9,base);l(-thick/2+.8,-11-length,-thick/2+.8,-3,light,.7);r(-3.5,-14,7,10,shade);r(-2.5,-13,5,7,base);
 if(['m47','m48','t34','is3'].includes(kind)){r(-thick/2-1,-length-13,thick+2,3,shade);l(-thick/2,-length-12,thick/2,-length-12,light,.5);}else{r(-2.5,-length-12,5,2,dark);}
 hatch(-5,-5,kind==='m48'?4:3);hatch(5,1,heavy?2.7:3);if(kind==='m48'){e(-5,-5,1.2,1.2,dark);l(-4,-8,-4,-14,dark,1.1);}if(kind==='m47'){r(7,-13,3,5,shade);l(8,-13,8,-24,dark,.8);}
 if(!west){for(const x of [-11,11]){r(x-1.5,8,3,15,shade);e(x,8,1.6,1.1,light);l(x-.7,9,x-.7,21,light,.6);}r(-11,25,22,2,'#8b7950');for(const x of [-6,6])l(x,24,x,28,dark,1.2);}
 else{for(const [x,y]of [[-11,7],[7,10]]){r(x,y,5,7,shade);l(x+.7,y+1,x+4.3,y+1,light,.6);l(x+2.5,y,x+2.5,y+7,light,.5);}l(9,-3,12,24,dark,.7);}
 for(const [x,y]of [[-9,-20],[9,-20],[-9,23],[9,23]]){e(x,y,.65,.65,light);}r(-10,-len+1,3,1.4,'#d3d6b4');r(7,-len+1,3,1.4,'#d3d6b4');ctx.restore();
}
