// Regional beta artwork: localized uniforms, terrain and eight effect-specific skill illustrations.
(function(){
 const active=()=>gameMode==='campaign'&&['middle_east_1973','europe_total_war'].includes(campaignId);
 const style=document.createElement('style');style.textContent=`
 #nightOfBridgesEvent[open]{position:fixed!important;inset:0!important;margin:auto!important;width:min(760px,calc(100vw - 32px))!important;height:fit-content!important;max-height:calc(100dvh - 32px)!important;padding:0!important;border:0!important;background:transparent!important;overflow:visible!important}
 #nightOfBridgesEvent::backdrop{background:#000c;backdrop-filter:blur(3px)}
 #nightOfBridgesEvent .hangang-event-frame{width:100%;box-sizing:border-box;max-height:calc(100dvh - 32px);overflow:auto}
 #nightOfBridgesEvent .hangang-event-photo{position:relative!important;display:block!important;aspect-ratio:16/11!important;max-height:54dvh!important;background:#13211f;padding:0!important}
 #nightOfBridgesEvent .hangang-event-photo img{position:static!important;display:block!important;width:100%!important;height:100%!important;max-height:none!important;margin:0!important;object-fit:contain!important;object-position:center!important;filter:grayscale(1) contrast(1.12) brightness(.96)}
 #nightOfBridgesEvent .hangang-event-photo .hangang-event-quote{position:absolute!important;inset:auto 0 12% auto!important;transform:none!important;box-sizing:border-box;width:70%!important;margin:0!important;padding:14px 18px!important;background:linear-gradient(90deg,#0007,#000d);text-align:right;border:0;border-left:2px solid #a3a68d;font-size:clamp(12px,2vw,18px);line-height:1.7}
 @media(max-width:540px){#nightOfBridgesEvent[open]{width:calc(100vw - 20px)!important;max-height:calc(100dvh - 20px)!important}#nightOfBridgesEvent .hangang-event-frame{max-height:calc(100dvh - 20px)}#nightOfBridgesEvent .hangang-event-photo .hangang-event-quote{width:90%!important;bottom:10%!important;padding:10px 12px!important;font-size:12px}}
 `;document.head.appendChild(style);
 const palettes={israel:{'#74835a':'#8e9273','#748768':'#8e9273','#7d9166':'#959578','#a79c73':'#959578','#b7c69a':'#c9c7a2','#d7c99a':'#c9c7a2'},arab:{'#74835a':'#a39c6c','#748768':'#a39c6c','#7d9166':'#a39c6c','#a79c73':'#aa9d70','#b7c69a':'#d4c59a'}};
 function pen(ctx,colors){return new Proxy(ctx,{get(t,k){const value=t[k];return typeof value==='function'?value.bind(t):value;},set(t,k,v){t[k]=['fillStyle','strokeStyle'].includes(k)?colors[v]||v:v;return true;}});}
 const field=drawRestoredCampaignModel;drawRestoredCampaignModel=function(ctx,cx,cy,size,u){if(!active())return field(ctx,cx,cy,size,u);if(u.category==='infantry')return drawRegionalBetaInfantry(ctx,cx,cy,size,u);const desert=campaignId==='middle_east_1973';return field(desert?pen(ctx,getFactionKeyForOwner(u.owner)==='nato'?palettes.israel:palettes.arab):ctx,cx,cy,size,u);};
 const supplies=drawFieldSupplyVehicle;drawFieldSupplyVehicle=function(ctx,cx,cy,size,u){return supplies(active()&&campaignId==='middle_east_1973'?pen(ctx,getFactionKeyForOwner(u.owner)==='nato'?palettes.israel:palettes.arab):ctx,cx,cy,size,u);};
 const terrain=drawExtendedTerrainTile;drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){if(!active()||campaignId!=='middle_east_1973'||campaignMission!==3||![0,1,2,3,8].includes(t))return terrain(ctx,x,y,c,t,tiles);
  if(t===3||t===8)return terrain(ctx,x,y,c,t,tiles);
  ctx.save();ctx.translate(x,y);ctx.scale(c/64,c/64);ctx.fillStyle='#7f8060';ctx.fillRect(0,0,64,64);const line=(a,b,d,e,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.stroke();};
  if(t===2){for(const [a,b,w,h]of [[7,33,27,12],[27,20,28,11],[16,47,34,9]]){ctx.fillStyle='#555e50';ctx.fillRect(a+2,b+3,w,h);ctx.fillStyle='#92937a';ctx.fillRect(a,b,w,h);line(a,b,a+w,b,'#b4b395');line(a+w,b,a+w,b+h,'#424f43');}}
  for(let i=0;i<6;i++){const a=(i*17+x)%57+3,b=(i*13+y)%55+4;ctx.fillStyle=i%2?'#555f45':'#a2a083';ctx.fillRect(a,b,3,2);line(a-1,b+2,a,b-3,'#62714e');line(a,b+1,a+3,b-2,'#62714e');}ctx.restore();
 };
 window.betaRegionalArtwork={active};
})();
function drawRegionalBetaInfantry(ctx,cx,cy,size,u){
 const middle=campaignId==='middle_east_1973',west=getFactionKeyForOwner(u.owner)==='nato',base=middle?(west?'#858b6c':'#a29b71'):(west?'#677b57':'#7e875d'),hi=middle?'#c9c5a0':'#b4c29b',ink='#283e30',type=u.type;
 const medic=/medic/.test(type),engineer=/engineer|sapper/.test(type),recon=/recon|sniper/.test(type),at=/bazooka|rpg|at_|_at$/.test(type),mg=/trench|heavy|marine/.test(type);
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.id===-999?'up':u.facing]||0);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const person=(x,y,angle,role)=>{ctx.save();ctx.translate(x,y);ctx.rotate(angle);e(1,4,7,10,'#142a1f44');l(-2.5,5,-4,13,ink,3.3);l(2.5,5,4,11,ink,3.3);r(-5.5,12,3.5,2.5,'#1c2d22');r(2.5,10,3.5,2.5,'#1c2d22');r(-5.5,-5,11,12,ink);r(-4.8,-4.5,9.6,10.8,base);r(-3,-3,6,7,middle?'#9b9871':'#7d8b5d');l(-4,-4,-3,5,hi,.8);l(4,-4,3,5,hi,.8);
 if(!middle&&west){for(const [a,b]of [[-3,-3],[1,-1],[-2,3]])r(a,b,2,2,'#394e35');}
 l(-5,-3,-7,-7,base,3);l(-7,-7,-1,-10,base,2.4);l(5,-3,7,-6,base,3);l(7,-6,7,-11,base,2.4);e(-1,-10,1.3,1.3,'#c3ad83');e(7,-11,1.3,1.3,'#c3ad83');
 e(0,-9,west?4.8:4.3,west?4:4.6,ink);e(-.4,-9.5,west?4:3.6,west?3.2:3.8,base);l(-3,-11,2,-12,hi,.7);if(!middle&&west){l(-3,-11,-1,-8,ink,.7);l(1,-12,3,-9,ink,.7);}l(-3.5,-6,3.5,-6,ink,.7);
 if(role==='radio'){r(-4,2,8,7,'#506946');r(-3,3,6,1,hi);l(-3,3,-5,-15,hi,.6);}
 if(role==='medic'){r(-2,-11,4,4,'#e0dfc9');r(-1.5,-9.5,3,1,'#9e574a');r(-.5,-10.5,1,3,'#9e574a');r(5,3,5,6,'#dedac0');}
 else if(role==='tool'){l(7,7,7,-20,'#a68c60',1.4);r(5,-22,4,6,'#8c9c87');r(-8,1,4,6,'#847452');}
 else if(role==='at'){l(7,6,7,-18,ink,3);r(5,-20,4,5,'#a5a977');r(4,-8,3,2,ink);}
 else {const gun=role==='mg';l(7,7,7,-10,west?ink:'#8b7951',gun?3:2);l(7,-10,7,-21,ink,gun?2:1.4);l(6.5,-10,6.5,-19,hi,.4);if(gun){r(3,-3,4,4,'#a69862');l(7,-18,3,-22,ink,.7);l(7,-18,11,-22,ink,.7);}else if(!west)l(6,-4,3,1,ink,1.7);}
 ctx.restore();};
 const role=medic?'medic':engineer?'tool':at?'at':mg?'mg':'rifle';person(-11,7,-.12,role);person(11,7,.12,recon?'radio':role);person(0,-12,0,recon?'radio':role);if(medic){r(-3,1,6,17,'#bdbb94');l(-5,-2,-5,21,'#8d7750',1);l(5,-2,5,21,'#8d7750',1);}ctx.restore();return true;
}
(function(){
 const get=getCampaignStrategies;
 const supported=new Set(['me_sky_spear','me_reserve_call','me_low_fire','me_golan_airdefense','rhine_joint_fire','rhine_field_repair','rhine_mass_advance','rhine_artillery']);
 getCampaignStrategies=function(...args){const skills=get(...args);if(!isExtendedCampaign())return skills;return skills.map(s=>supported.has(s.id)?{...s,image:'assets/beta-skill-reference-'+s.id+'.svg',imageSize:'detailed'}:s);};
})();
