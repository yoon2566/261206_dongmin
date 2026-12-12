// Cathedral bombing event. Saved on the map cell so loading never repeats the event.
(function(){
 let blast=null;
 const cells=new Set(['12,12','13,12','12,13','13,13']);
 const active=()=>gameMode==='campaign'&&campaignId==='europe_total_war'&&campaignMission===1;
 const state=()=>active()?map?.[12]?.[12]?.fuldaTragedy:null;
 const contains=(x,y)=>cells.has(x+','+y);
 function airborne(u){return u&&u.hp>0&&!u.transportId&&u.category==='air'&&u.atk>0&&UNITS[u.type]?.purchaseCategory!=='supply';}
 function combatant(u){return u&&u.hp>0&&!u.transportId&&u.atk>0&&['infantry','tank','artillery','air'].includes(u.category)&&UNITS[u.type]?.purchaseCategory!=='supply';}
 function hit(x,y,owner){if(!active()||!contains(x,y)||state()?.seen)return false;map[12][12].fuldaTragedy={seen:true,destroyed:true,turn:turnNum,owner};addLog('폴다의 비극 · 대성당이 폭발하며 무너졌습니다.','system');blast={started:Date.now()};render();requestAnimationFrame(blastFrame);const blastToken=blast;setTimeout(()=>{if(blast===blastToken){blast=null;render();}},700);updateUI();setTimeout(()=>{if(active()&&state()?.seen&&!document.getElementById('fuldaTragedyEvent')?.open)open();},750);return true;}
 function canBomb(u){if(!active()||gameOver||turn!=='player'||u?.owner!=='player'||!combatant(u)||!canUnitAttack(u)||state()?.seen)return false;const range=getEffectiveAttackRange(u),min=u.minRange??UNITS[u.type]?.minRange??1;return [...cells].some(k=>{const [x,y]=k.split(',').map(Number),d=getDistance(u.x,u.y,x,y);return d>=min&&d<=range;});}
 function bomb(id){const u=getUnitById(id);if(!canBomb(u))return false;consumeAttack(u);return hit(12,12,u.owner);}
 const attack=attackUnit;attackUnit=function(a,d,...args){const before=d?.hp,used=a?.attacksUsed||0,x=d?.x,y=d?.y;const result=attack(a,d,...args);if(combatant(a)&&(d?.hp<before||(a.attacksUsed||0)>used))hit(x,y,a.owner);return result;};
 const aiAttack=performAIAttack;performAIAttack=function(a,d,...args){const before=d?.hp,used=a?.attacksUsed||0,x=d?.x,y=d?.y;const result=aiAttack(a,d,...args);if(airborne(a)&&(d?.hp<before||(a.attacksUsed||0)>used))hit(x,y,a.owner);return result;};
 const support=performCloseAirSupport;performCloseAirSupport=function(x,y,...args){const valid=active()&&selectedStrategicSkill==='close_air_support'&&actionMode==='closeAirSupport'&&isValidAirstrikeTile(x,y);const result=support(x,y,...args);if(valid)for(const k of cells){const [cx,cy]=k.split(',').map(Number);if(Math.max(Math.abs(cx-x),Math.abs(cy-y))<=1){hit(cx,cy,'player');break;}}return result;};
 const update=updateUI;updateUI=function(...args){const result=update(...args);if(!active())return result;const box=document.getElementById('unitInfo'),u=getUnitById(selectedUnitId);if(!box||!combatant(u)||u.owner!=='player')return result;const b=document.createElement('button');b.type='button';b.className='unit-action-btn';b.textContent=state()?.seen?'대성당 · 파괴됨':'대성당 공격 · 1회 타격으로 파괴';b.disabled=!canBomb(u);b.title='대성당 2×2칸 중 사거리 안의 위치를 타격합니다. 공격 행동 1회 사용.';b.onclick=()=>bomb(u.id);box.appendChild(b);return result;};
 function open(preload=false){let dialog=document.getElementById('fuldaTragedyEvent');if(!dialog){dialog=document.createElement('dialog');dialog.id='fuldaTragedyEvent';dialog.setAttribute('aria-labelledby','fuldaTragedyTitle');dialog.innerHTML='<article class="fulda-event-frame"><h2 id="fuldaTragedyTitle">폴다의 비극</h2><div class="fulda-event-photo"><img src="assets/fulda-tragedy-event.jpg" alt="폭격으로 폐허가 된 독일 도시, 부러진 나무와 무너진 건물"><blockquote>성당의 종소리는 끝났다.<br>이제부터는 포성의 시간이다.</blockquote></div><div class="fulda-event-actions"><button type="button">이날을 잊지 않으리라.</button></div></article>';dialog.querySelector('button').onclick=()=>{dialog.close();render();updateUI();};document.body.appendChild(dialog);}dialog.querySelector('button').textContent=getFactionKeyForOwner('player')==='soviet'?'반혁명 기지 파괴 성공':'인류의 패배군';if(!preload&&!dialog.open)dialog.showModal();}
 const turnEnd=endTurn;endTurn=function(...args){if(blast||document.getElementById('fuldaTragedyEvent')?.open)return;return turnEnd(...args);};
 const init=initCampaignGame;initCampaignGame=function(...args){blast=null;const d=document.getElementById('fuldaTragedyEvent');if(d?.open)d.close();const before=gameSessionToken;const result=init(...args);if(gameSessionToken!==before&&active())open(true);return result;};
 const terrain=drawExtendedTerrainTile;drawExtendedTerrainTile=function(ctx,x,y,c,t,tiles){const col=Math.round(x/c),row=Math.round(y/c);if(!active()||!state()?.destroyed||!contains(col,row))return terrain(ctx,x,y,c,t,tiles);ctx.save();ctx.beginPath();ctx.rect(x,y,c,c);ctx.clip();drawFuldaCathedralRuins(ctx,12*c,12*c,2*c);ctx.restore();};

 function blastFrame(){if(!blast)return;if(!active()||Date.now()-blast.started>700){blast=null;render();return;}render();requestAnimationFrame(blastFrame);}
 const renderBase=render;render=function(...args){const result=renderBase(...args);if(!blast||!active())return result;const p=Math.min(1,(Date.now()-blast.started)/700),x=13*CELL,y=13*CELL;ctx.save();for(let i=0;i<7;i++){const a=i*2.399,r=CELL*(.2+p*1.15);ctx.globalAlpha=(1-p)*.65;ctx.fillStyle=i%2?'#e6a54a':'#5b5c4f';ctx.beginPath();ctx.ellipse(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.45-p*CELL*.4,r*.45,r*.4,0,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=(1-p)*.9;ctx.fillStyle=p<.25?'#fff1bd':'#d97d36';ctx.beginPath();ctx.arc(x,y,CELL*(.18+p*.5),0,Math.PI*2);ctx.fill();ctx.restore();return result;};
 const style=document.createElement('style');style.textContent=`
 #fuldaTragedyEvent[open]{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(746px,calc(100vw - 20px));max-height:calc(100dvh - 20px);padding:45px 3px 3px;border:0;background:transparent;color:#e2e6da;overflow-x:hidden;overflow-y:auto;font-family:'Malgun Gothic',sans-serif}
 #fuldaTragedyEvent::backdrop{background:#000d;backdrop-filter:blur(3px)}
 #fuldaTragedyEvent *{box-sizing:border-box;min-width:0}
 #fuldaTragedyEvent .fulda-event-frame{position:relative;padding:7px 7px 11px;border:3px solid #535c54;background:#303432;box-shadow:inset 0 1px 2px #9ca696;border-radius:3px;text-align:center}
 #fuldaTragedyTitle{position:absolute;top:-44px;left:8px;right:8px;margin:0;min-height:43px;padding:9px 12px;border:4px solid #505a52;border-bottom:0;border-radius:4px 4px 0 0;background:linear-gradient(#102020,#041112);box-shadow:inset 0 1px 2px #869387;font-size:22px;font-weight:500;line-height:1.3}
 #fuldaTragedyEvent .fulda-event-photo{position:relative;border:2px solid #8a978a;border-radius:3px;background:#0c2421;overflow:hidden;isolation:isolate}
 #fuldaTragedyEvent img{display:block;width:100%;height:clamp(270px,57dvh,530px);object-fit:contain;object-position:center;filter:grayscale(1) contrast(1.08);opacity:.88}
 #fuldaTragedyEvent .fulda-event-photo:after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:repeating-linear-gradient(0deg,#c5e1d312 0,#c5e1d312 1px,#03100a18 2px,transparent 4px)}
 #fuldaTragedyEvent blockquote{position:absolute;inset:auto 0 12% auto;z-index:3;width:85%;margin:0;padding:14px 18px;background:linear-gradient(90deg,transparent,#0a1915bb);text-align:right;color:#ecefe2;font-size:clamp(15px,2.5vw,22px);font-weight:700;line-height:1.65;text-shadow:1px 2px 3px #000}
 #fuldaTragedyEvent .fulda-event-actions{padding-top:11px}
 #fuldaTragedyEvent button{max-width:100%;min-height:36px;padding:7px 28px;border:3px solid #475044;border-top-color:#9ba58e;border-radius:2px;background:linear-gradient(#7a8573,#424f41);box-shadow:inset 0 0 0 1px #7a8770;color:#f0f1e4;font:700 15px 'Malgun Gothic',sans-serif;cursor:pointer}
 #fuldaTragedyEvent button:focus-visible{outline:2px solid #dfd2a5;outline-offset:2px}
 @media(max-width:540px){#fuldaTragedyEvent[open]{width:calc(100vw - 12px);max-height:calc(100dvh - 12px);padding-top:41px}#fuldaTragedyTitle{top:-40px;min-height:39px;font-size:18px;padding:8px}#fuldaTragedyEvent img{height:clamp(230px,53dvh,430px)}#fuldaTragedyEvent blockquote{width:96%;padding:10px;font-size:15px}}
 `;document.head.appendChild(style);
 window.fuldaTragedy={canBomb,bomb,hit,open,state};
})();
function drawFuldaCathedralRuins(ctx,x,y,width){ctx.save();ctx.translate(x,y);ctx.scale(width/128,width/128);ctx.fillStyle='#686c5c';ctx.fillRect(0,0,128,128);ctx.fillStyle='#24382e';ctx.beginPath();ctx.ellipse(65,69,44,39,0,0,Math.PI*2);ctx.fill();for(let i=0;i<35;i++){const a=15+(i*29)%99,b=20+(i*17)%96,w=5+(i%4)*3,h=3+(i%3)*3;ctx.fillStyle=i%3===0?'#b2b49a':i%2?'#87927a':'#4b6152';ctx.fillRect(a,b,w,h);ctx.strokeStyle='#c2c2a6';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+w,b);ctx.stroke();}ctx.fillStyle='#a0a98d';ctx.fillRect(31,72,8,36);ctx.fillRect(86,82,9,28);ctx.fillRect(45,27,6,22);ctx.strokeStyle='#445d50';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(40,102);ctx.lineTo(85,54);ctx.moveTo(53,89);ctx.lineTo(83,107);ctx.stroke();ctx.restore();}

// Keep the tragedy dialog and its confirmation button inside short and narrow viewports.
(function(){const style=document.createElement('style');style.textContent=`
#fuldaTragedyEvent[open]{box-sizing:border-box;width:min(746px,calc(100vw - 20px));max-width:calc(100vw - 20px);max-height:calc(100dvh - 20px);padding:45px 3px 3px;overflow-x:hidden;overflow-y:auto}
#fuldaTragedyEvent .fulda-event-frame{width:100%;max-width:100%;margin:0}
#fuldaTragedyEvent .fulda-event-photo{width:100%;min-height:0;line-height:0}
#fuldaTragedyEvent img{width:100%;height:min(58dvh,calc(100dvh - 150px),530px);min-height:0;max-height:none;object-fit:contain}
#fuldaTragedyEvent blockquote{line-height:1.55;font-size:clamp(13px,2.2vw,21px);padding:10px 15px;bottom:8%;overflow-wrap:anywhere}
#fuldaTragedyEvent button{white-space:normal;overflow-wrap:anywhere;line-height:1.4;max-width:100%}
@media(max-width:540px){#fuldaTragedyEvent[open]{width:calc(100vw - 12px);max-width:calc(100vw - 12px);max-height:calc(100dvh - 12px);padding:41px 2px 2px}#fuldaTragedyEvent .fulda-event-frame{padding:5px 5px 9px}#fuldaTragedyEvent img{height:min(56dvh,calc(100dvh - 144px),480px)}#fuldaTragedyEvent button{padding:7px 16px;font-size:13px}#fuldaTragedyEvent blockquote{font-size:14px;padding:8px 10px}}
@media(max-height:440px){#fuldaTragedyTitle{font-size:16px;min-height:34px;padding:6px;top:-36px}#fuldaTragedyEvent[open]{padding-top:37px}#fuldaTragedyEvent img{height:calc(100dvh - 132px)}#fuldaTragedyEvent .fulda-event-actions{padding-top:7px}#fuldaTragedyEvent button{min-height:30px;padding:5px 15px;font-size:12px}#fuldaTragedyEvent blockquote{font-size:12px;padding:6px 10px}}
`;document.head.appendChild(style);})();
