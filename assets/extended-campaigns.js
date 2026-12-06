// Historical setting, composite maps and game balance; Europe is entirely fictional.
const EXTENDED_CAMPAIGNS={
 europe_total_war:{name:'라인 강을 넘어라',sides:['NATO 연합군','바르샤바 조약군'],missions:['국경 경보','교량 쟁탈전','시가지 돌파','보급로 사수','최후의 전선'],note:'1980년대 가상 전쟁 · 실제 발생한 전쟁이 아닙니다.'},
 middle_east_1973:{name:'1973년 중동 전쟁',sides:['이스라엘군','이집트·시리아군'],missions:['수에즈 운하 전선','시나이 보급로','전방 사수','운하 교두보','사막의 마지막 전선'],note:'1973년 전쟁을 배경으로 한 각색 캠페인입니다. 가상 개량 공격헬기·노획 개조 헬기를 포함하며, 당시 실제 장비 편성의 재현은 아닙니다. 지도·승리 조건도 게임용입니다.'}
};
function isExtendedCampaign(){return gameMode==='campaign'&&!!EXTENDED_CAMPAIGNS[campaignId];}
function extendedMap(id,mission){const n=23,d=Array.from({length:n},()=>Array(n).fill(0)),desert=id==='middle_east_1973';
 for(let y=3;y<20;y++)for(let x=0;x<n;x++){
  if(!desert&&((x*7+y*3+mission)%11<3))d[y][x]=1;
  if((desert&&mission===3||!desert&&mission===1)&&((x+2*y)%9<2))d[y][x]=2;
  if((mission===3||mission===5)&&x>=8&&x<=14&&y>=8&&y<=14)d[y][x]=(x+y)%3?3:8;
 }
 for(let y=0;y<n;y++){d[y][5]=8;d[y][17]=8;}
 for(const y of [2,20])for(let x=3;x<20;x++)d[y][x]=8;
 if((desert&&[1,4].includes(mission))||(!desert&&[2,4].includes(mission))){for(let x=0;x<n;x++){d[11][x]=4;if(mission===4)d[10][x]=4;}for(const x of [5,17]){d[11][x]=5;if(mission===4)d[10][x]=5;}}
 else for(let y=2;y<21;y++)d[y][11]=8;
 if(desert&&mission===3){for(let y=5;y<19;y++)for(let x=6;x<=16;x++)d[y][x]=(x===7||x===8||x===14||x===15)?2:(x===11?8:0);}
 return d;
}
for(const [id,c]of Object.entries(EXTENDED_CAMPAIGNS))for(let m=1;m<=5;m++)MAPS[id+'_'+m]={name:c.missions[m-1],data:extendedMap(id,m),...(id==='middle_east_1973'?{terrainRules:[{id:0,name:'사막 평지',color:'#b29c6e',defense:0,shield:0,moveCost:1,passable:true},{id:2,name:'암석 고원',color:'#8c8265',defense:20,shield:5,moveCost:2,passable:true},{id:3,name:'사막 취락',color:'#b6aa8a',defense:25,shield:5,moveCost:2,passable:true},{id:8,name:'사막 보급로',color:'#a39575',defense:0,shield:0,moveCost:1,passable:true}]}:{})};
const EXTENDED_ROSTERS={
 europe_total_war:{nationalist:['shock','recon','trench','medium','mbt','apc','m109','m163','cobra'],people:['shock','recon','trench','medium','mbt','apc','gvozdika','aa_vehicle','hind']},
 middle_east_1973:{nationalist:['shock','recon','trench','medium','m113','mortargun','aa_gun','f4_phantom'],people:['shock','recon','trench','af_su_t62','bmp1_guards','mortargun','aa_gun','mig21']}
};
// Only equipment already supported by the engine is used in this first version.
for(const c of Object.values(EXTENDED_ROSTERS))for(const side of ['nationalist','people'])c[side]=c[side].filter(t=>UNITS[t]);
function setupExtendedCampaignForces(){selectedMap=campaignId+'_'+campaignMission;gold={player:550,enemy:550};const middle=11;
 for(const side of ['nationalist','people']){const owner=campaignSide===side?'player':'enemy',top=side==='people',y=top?1:21,dy=top?1:-1,roster=EXTENDED_ROSTERS[campaignId][side];spawnUnit('hq',owner,middle,y,{hp:650,maxHp:650,purchaseCost:0});
 const infantry=roster.filter(t=>UNITS[t].category==='infantry'),tanks=roster.filter(t=>UNITS[t].category==='tank'),guns=roster.filter(t=>UNITS[t].category==='artillery');
 for(const [type,x,yy]of [[infantry[0],10,y+dy],[infantry[0],12,y+dy],[infantry[1],9,y+dy],[tanks[0],10,y+dy*2],[tanks[1]||tanks[0],12,y+dy*2],[guns[0],13,y]])if(type)spawnUnit(type,owner,x,yy,{purchaseCost:0});}
}
const extendedRoster=getCampaignRoster;getCampaignRoster=function(side=campaignSide,m=campaignMission){return EXTENDED_ROSTERS[campaignId]?[...EXTENDED_ROSTERS[campaignId][side]]:extendedRoster(side,m);};
const extendedSide=getCampaignSideName;getCampaignSideName=function(side){return EXTENDED_CAMPAIGNS[campaignId]?(campaignId==='middle_east_1973'&&campaignMission===3&&side==='people'?'시리아군':EXTENDED_CAMPAIGNS[campaignId].sides[side==='nationalist'?0:1]):extendedSide(side);};
const extendedAvailable=isUnitTypeAvailableToFaction;isUnitTypeAvailableToFaction=function(type,faction){return isExtendedCampaign()?getCampaignRoster(faction==='nato'?'nationalist':'people').includes(type):extendedAvailable(type,faction);};
const extendedZones=configureCampaignDeploymentZones;configureCampaignDeploymentZones=function(){if(!isExtendedCampaign())return extendedZones();for(const side of ['nationalist','people'])Object.assign(DEPLOY_ZONE[campaignSide===side?'player':'enemy'],{x1:7,x2:15,y1:side==='people'?0:20,y2:side==='people'?2:22});};
const extendedSelect=selectCampaignMission;selectCampaignMission=function(m,id=campaignId){if(!EXTENDED_CAMPAIGNS[id])return extendedSelect(m,id);if(!Number.isInteger(m)||m<1||m>5)return;campaignId=id;selectedCampaignMission=m;document.querySelectorAll('.campaign-card').forEach(card=>card.classList.toggle('selected',card.dataset.campaignId===id));document.querySelectorAll('[data-campaign-mission]').forEach(b=>b.classList.toggle('selected',b.dataset.campaignId===id&&Number(b.dataset.campaignMission)===m));document.getElementById('campaignStatus').textContent=EXTENDED_CAMPAIGNS[id].name+' · '+m+' '+EXTENDED_CAMPAIGNS[id].missions[m-1]+' · 23×23 · 상대 본부 파괴 · 30라운드';const b=document.getElementById('campaignStartButton');b.disabled=false;b.style.opacity='1';b.textContent='진영 선택';};
const extendedOpen=openCampaignFactionSelect;openCampaignFactionSelect=function(){if(!EXTENDED_CAMPAIGNS[campaignId])return extendedOpen();document.getElementById('campaignOverlay').classList.remove('show');const c=EXTENDED_CAMPAIGNS[campaignId];document.getElementById('campaignFactionTitle').textContent=c.name+' · '+c.missions[selectedCampaignMission-1];document.getElementById('campaignFactionDetail').textContent=c.note+' 양쪽 모두 30라운드 안에 상대 본부 파괴. 시간 초과 시 무승부.';for(const [i,key]of ['Nationalist','People'].entries()){document.getElementById('campaign'+key+'Name').textContent=c.sides[i];document.getElementById('campaign'+key+'Role').textContent='보병 · 기갑 · 포병 · 방공 · 보급';document.getElementById('campaign'+key+'Desc').textContent='스킬 2개 중 1개 선택 · 본부를 지키며 보급선을 유지하세요.';}document.getElementById('campaignFactionOverlay').classList.add('show');};
for(const [id,c]of Object.entries(EXTENDED_CAMPAIGNS))CAMPAIGN_STRATEGIES[id]={nationalist:[{id:id+'_supply',name:id==='middle_east_1973'?'예비 물자 확보':'후방 군수 동원',kind:'funds',amount:150,cooldown:4},{id:id+'_care',name:'야전 구호 체계',kind:'heal',amount:35,cooldown:4}],people:[{id:id+'_move',name:id==='middle_east_1973'?'교두보 기동 명령':'제병 협동 진격',kind:'move',amount:1,cooldown:4},{id:id+'_supply',name:'전방 보급 확보',kind:'funds',amount:150,cooldown:4}]};
const extendedInit=initCampaignGame;initCampaignGame=function(){const result=extendedInit();if(isExtendedCampaign()){stopFactionMusic();logEntries=[];addLog(EXTENDED_CAMPAIGNS[campaignId].note,'system');addLog('목표: 30라운드 안에 상대 본부 파괴. 본부 중심 3×3칸에서 보급 차량 자동 적재.','system');render();updateUI();}return result;};
const extendedVictory=checkVictory;checkVictory=function(){if(!isExtendedCampaign())return extendedVictory();if(gameOver)return true;const alive=owner=>units.some(u=>u.owner===owner&&u.type==='hq'&&u.hp>0),p=alive('player'),e=alive('enemy');if(p&&e&&campaignTurnsElapsed<30)return false;gameOver=true;document.getElementById('victoryText').textContent=p&&!e?'임무 성공':!p&&e?'임무 실패':'무승부';document.getElementById('victoryDetail').textContent=p&&e?'30라운드 종료 · 양측 본부 생존':'본부 파괴로 전투가 종료되었습니다.';document.getElementById('victoryOverlay').classList.add('show');return true;};
const extendedAI=chooseAIProduction;chooseAIProduction=function(){if(!isExtendedCampaign())return extendedAI();const side=campaignSide==='nationalist'?'people':'nationalist';return getCampaignRoster(side).filter(t=>UNITS[t].cost<=gold.enemy).sort((a,b)=>units.filter(u=>u.owner==='enemy'&&u.hp>0&&u.type===a).length-units.filter(u=>u.owner==='enemy'&&u.hp>0&&u.type===b).length)[0]||null;};
const extendedObjective=getAIObjective;getAIObjective=function(u){return isExtendedCampaign()?units.find(v=>v.owner!==u.owner&&v.type==='hq'&&v.hp>0)||{x:11,y:11}:extendedObjective(u);};
const extendedUI=updateUI;updateUI=function(...args){const result=extendedUI(...args);if(isExtendedCampaign()){document.getElementById('modeDisplay').textContent=EXTENDED_CAMPAIGNS[campaignId].name+' · '+EXTENDED_CAMPAIGNS[campaignId].missions[campaignMission-1]+' · '+campaignTurnsElapsed+'/30라운드';}return result;};
if(typeof ENCYCLOPEDIA_CAMPAIGNS!=='undefined')for(const [id,c]of Object.entries(EXTENDED_CAMPAIGNS))ENCYCLOPEDIA_CAMPAIGNS[id]=c.name;
for(const [id,c]of Object.entries(EXTENDED_CAMPAIGNS)){
 const entry=document.createElement('section');entry.className='extended-campaign-entry';entry.dataset.campaign=id;
 const card=document.createElement('button');card.type='button';card.className='campaign-card';card.dataset.campaignId=id;card.setAttribute('aria-label',c.name+' 캠페인 선택');
 const art=document.createElement('img');art.src='assets/'+(id==='middle_east_1973'?'campaign-israel-cover.png':'campaign-rhine-cover.png');art.alt=id==='middle_east_1973'?'사용자가 제공한 이스라엘 전차 승무원 사진':'사용자가 제공한 유럽 군인과 국기 이미지 · 가상 전쟁 표지';
 const shade=document.createElement('div');shade.className='campaign-card-shade';
 const number=document.createElement('div');number.className='campaign-number';number.textContent=id==='middle_east_1973'?'CAMPAIGN 08 · 1973':'CAMPAIGN 07 · FICTIONAL';
 const title=document.createElement('div');title.className='campaign-name';title.textContent=c.name;
 const note=document.createElement('div');note.className='campaign-desc';note.textContent=c.note;shade.append(number,title,note);card.append(art,shade);card.onclick=()=>selectCampaignMission(1,id);entry.appendChild(card);
 const missions=document.createElement('div');missions.className='campaign-missions';missions.setAttribute('aria-label',c.name+' 임무 목록');
 for(let m=1;m<=5;m++){const b=document.createElement('button');b.type='button';b.className='campaign-mission available';b.dataset.campaignId=id;b.dataset.campaignMission=m;const number=document.createElement('strong');number.textContent=String(m).padStart(2,'0');b.appendChild(number);const label=document.createElement('span');label.textContent=c.missions[m-1];b.appendChild(label);b.onclick=()=>selectCampaignMission(m,id);missions.appendChild(b);}
 entry.appendChild(missions);document.getElementById('campaignStatus').before(entry);
}

const extendedLimit=getCampaignTurnLimit;getCampaignTurnLimit=function(m=campaignMission){return isExtendedCampaign()?30:extendedLimit(m);};
const extendedNames=getUnitDisplayName;getUnitDisplayName=function(type,owner){if(isExtendedCampaign()&&type==='hq')return getCampaignSideName(owner==='player'?campaignSide:campaignSide==='nationalist'?'people':'nationalist')+' 전선 본부';return extendedNames(type,owner);};
// A 1946 historical recollection inside the third 1973 game mission; no gameplay bridge demolition.
function openNightOfBridgesEvent(preload=false){
 let dialog=document.getElementById('nightOfBridgesEvent');
 if(!dialog){dialog=document.createElement('dialog');dialog.id='nightOfBridgesEvent';dialog.setAttribute('aria-labelledby','nightOfBridgesTitle');
 dialog.innerHTML='<article class="hangang-event-frame"><h2 id="nightOfBridgesTitle" class="hangang-event-title">눈물의 계곡</h2><div class="hangang-event-photo"><img src="assets/valley-bridge-event.png" alt="사용자가 제공한 파괴된 교량 사진"><blockquote class="hangang-event-quote">현실주의자가 되기 위해서,<br>기적을 믿어야 한다.<cite>— 다비드 벤구리온</cite></blockquote></div><div class="hangang-event-actions"><button type="button" id="nightOfBridgesConfirm">이곳에서 물러설 수 없다.</button></div><details id="valleyMusicPanel" class="hangang-event-sources"><summary>♪ Spotify · העיר באפור</summary><div id="valleySpotifyEmbed"></div><div class="valley-music-controls"><button type="button" id="valleySpotifyPlay">▶ 재생</button><button type="button" id="valleySpotifyPause">Ⅱ 정지</button><a href="https://open.spotify.com/track/4FK9sSwoU0yHOamSlpf6kb" target="_blank" rel="noopener">Spotify에서 열기</a></div><p id="valleySpotifyStatus" role="status">Spotify 연결 중…</p></details></article>';
 document.body.appendChild(dialog);dialog.querySelector('#nightOfBridgesConfirm').onclick=()=>{stopValleySpotify();dialog.close();render();updateUI();};dialog.querySelector('#valleySpotifyPlay').onclick=()=>playValleySpotify();dialog.querySelector('#valleySpotifyPause').onclick=()=>stopValleySpotify();dialog.addEventListener('close',stopValleySpotify);}
 dialog.querySelector('#valleyMusicPanel').open=false;
 if(preload){playValleySpotify(false);return dialog;}
 if(!dialog.open){dialog.showModal();if(window.superEventFlow)window.superEventFlow.startMusic(()=>playValleySpotify());else playValleySpotify();}return dialog;
}
function maybeNightOfBridgesEvent(){
 if(!isExtendedCampaign()||campaignId!=='middle_east_1973'||campaignMission!==3||gameOver||turn!=='player'||turnNum<4)return false;
 const hq=units.find(u=>u.type==='hq'&&u.owner==='player'&&u.hp>0);if(!hq||hq.nightOfBridgesSeen)return false;hq.nightOfBridgesSeen=true;const israel=units.find(u=>u.type==='hq'&&u.hp>0&&getFactionKeyForOwner(u.owner)==='nato');if(israel){israel.valleyDebuffStart=turnNum;israel.valleyDebuffEnd=turnNum+3;}addLog('눈물의 계곡: 이스라엘 지상 전투부대 공격 −20%·이동 −1 · 3라운드 지속','system');openNightOfBridgesEvent();return true;
}
const extendedEventCheck=checkVictory;checkVictory=function(){const result=extendedEventCheck();if(!result)maybeNightOfBridgesEvent();return result;};
const extendedEventTurn=endTurn;endTurn=function(...args){if(document.getElementById('nightOfBridgesEvent')?.open)return;return extendedEventTurn(...args);};
const extendedEventReset=resetTurnState;resetTurnState=function(...args){const result=extendedEventReset(...args);maybeNightOfBridgesEvent();return result;};
const extendedEventInit=initCampaignGame;initCampaignGame=function(...args){const dialog=document.getElementById('nightOfBridgesEvent');if(dialog?.open)dialog.close();return extendedEventInit(...args);};
const extendedCardStyle=document.createElement('style');extendedCardStyle.textContent=`
.extended-campaign-entry .campaign-card{display:block;padding:0;text-align:left;font-family:inherit}
.extended-campaign-entry[data-campaign="europe_total_war"] .campaign-card img{object-position:center 28%}
.extended-campaign-entry[data-campaign="middle_east_1973"] .campaign-card img{object-position:center 38%}
.extended-campaign-entry .campaign-mission{font-family:inherit}
#nightOfBridgesEvent{width:min(820px,94vw);max-height:94vh;overflow:auto;padding:12px;background:linear-gradient(#454b46,#252d29);border:3px solid #717a70;border-radius:4px;color:#eff0e1;box-shadow:0 0 0 3px #111b18,0 20px 70px #000;font-family:'Malgun Gothic',sans-serif;text-align:center}
#nightOfBridgesEvent::backdrop{background:rgba(0,0,0,.94)}
#nightOfBridgesEvent h2{margin:0 0 10px;background:#071511;border:1px solid #798474;padding:12px;font-size:23px;color:#e6eddf}
.bridges-event-photo{position:relative;border:2px solid #788676;background:#14241d;overflow:hidden}
.bridges-event-photo img{display:block;width:100%;height:clamp(260px,48vw,450px);object-fit:cover;filter:grayscale(1) sepia(.15) contrast(1.05)}
.bridges-event-photo:after{content:'';pointer-events:none;position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 2px,#15362b22 2px 3px)}
.bridges-event-photo blockquote{position:absolute;bottom:0;left:0;right:0;margin:0;padding:24px 18px;text-align:right;background:linear-gradient(transparent,#09231dee);font-size:clamp(17px,3vw,24px);line-height:1.65;font-weight:700;text-shadow:1px 2px 2px #000;color:#fff}
.bridges-event-photo cite{display:block;font-style:normal;font-size:14px;margin-top:5px}
#nightOfBridgesEvent .bridges-event-context{font-size:11px;color:#bac6b4;line-height:1.6;margin:10px}
#nightOfBridgesConfirm{padding:10px 42px;border:2px solid #89937d;background:linear-gradient(#66735d,#374631);color:#faf7e8;font:700 17px 'Malgun Gothic',sans-serif;cursor:pointer;box-shadow:inset 0 0 0 1px #293523}
@media(max-width:580px){.bridges-event-photo blockquote{padding:30px 12px 12px}}
`;document.head.appendChild(extendedCardStyle);
const extendedRegionalNames=getUnitDisplayName;getUnitDisplayName=function(type,owner){
 if(isExtendedCampaign()&&campaignId==='middle_east_1973'){
 const west=getFactionKeyForOwner(owner)==='nato';
 const names=west?{shock:'이스라엘 소총보병대',recon:'이스라엘 정찰분대',trench:'이스라엘 기관총반',medium:'마가흐 전차중대',mortargun:'이스라엘 박격포반',aa_gun:'이스라엘 견인 대공포',f4_phantom:'F-4 팬텀 II'}:{shock:'이집트·시리아 소총보병대',recon:'이집트·시리아 정찰분대',trench:'이집트·시리아 기관총반',af_su_t62:'T-62 전차중대',bmp1_guards:'BMP-1 보병전투차',mortargun:'이집트·시리아 박격포반',aa_gun:'이집트·시리아 견인 대공포',mig21:'MiG-21 전투기'};
 if(names[type])return names[type];}
 return extendedRegionalNames(type,owner);
};



extendedCardStyle.textContent+=`.bridges-event-music{margin:12px auto 0;max-width:420px;border-top:1px solid #69745f;padding-top:8px}.bridges-event-music p{font-size:12px;color:#cdd6be}.bridges-event-music button{padding:8px 16px;background:#364733;color:#eef0df;border:1px solid #879378;border-radius:4px;cursor:pointer;margin-bottom:10px}.bridges-event-music iframe{display:block;min-width:200px;border:0;width:100%;height:200px}`;

// Syrian advantage and Israeli disruption belong only to mission 3, independent of the human side.
const valleySetup=setupExtendedCampaignForces;
setupExtendedCampaignForces=function(){valleySetup();if(campaignId!=='middle_east_1973'||campaignMission!==3)return;
 const syrian=campaignSide==='people'?'player':'enemy';gold[syrian]+=150;
 const roster=EXTENDED_ROSTERS.middle_east_1973.people;
 const tank=roster.find(t=>UNITS[t].category==='tank'),infantry=roster.find(t=>UNITS[t].category==='infantry');
 if(tank)spawnUnit(tank,syrian,9,4,{purchaseCost:0});if(infantry)spawnUnit(infantry,syrian,13,4,{purchaseCost:0});
};
function isValleyDisrupted(u){if(!isExtendedCampaign()||campaignId!=='middle_east_1973'||campaignMission!==3||!u||!['infantry','tank','artillery'].includes(u.category)||getFactionKeyForOwner(u.owner)!=='nato')return false;
 const hq=units.find(v=>v.type==='hq'&&v.hp>0&&getFactionKeyForOwner(v.owner)==='nato');return !!hq&&Number.isFinite(hq.valleyDebuffStart)&&turnNum>=hq.valleyDebuffStart&&turnNum<hq.valleyDebuffEnd;
}
const valleyAttack=getRawAttack;getRawAttack=function(a,d){const value=valleyAttack(a,d);return isValleyDisrupted(a)?value*.8:value;};
const valleyMovement=getEffectiveMoveRange;getEffectiveMoveRange=function(u){const value=valleyMovement(u);return isValleyDisrupted(u)&&value>0?Math.max(1,value-1):value;};
const valleyUI=updateUI;updateUI=function(...args){const result=valleyUI(...args);if(isExtendedCampaign()&&campaignId==='middle_east_1973'&&campaignMission===3){const hq=units.find(u=>u.type==='hq'&&getFactionKeyForOwner(u.owner)==='nato'),left=hq?Math.max(0,(hq.valleyDebuffEnd||0)-turnNum):0;
 document.getElementById('modeDisplay').textContent+=' · 시리아 시작 자금 +150G·전차/보병 각 1개 추가'+(left?' · 눈물의 계곡: 이스라엘 공격 −20%·이동 −1 ('+left+'라운드)':' · 3라운드 경과 후 눈물의 계곡');}
 return result;};
const campaignPhotoStyle=document.createElement('style');campaignPhotoStyle.textContent='#newOrderCampaign>img{object-fit:contain!important;background:#101718}#koreanWarCampaign>img{object-position:center 42%}#vietnamWarCampaign>img{object-position:center 48%}#chineseCivilWarCampaign>img{object-position:center 55%}';document.head.appendChild(campaignPhotoStyle);
const valleyFactionMenu=openCampaignFactionSelect;openCampaignFactionSelect=function(){const result=valleyFactionMenu();if(campaignId==='middle_east_1973'&&selectedCampaignMission===3){document.getElementById('campaignPeopleName').textContent='시리아군';document.getElementById('campaignFactionDetail').textContent='골란 고원 전선 · 시리아 시작 자금 +150G·전차/보병 각 1개 추가. 3라운드 경과 후 눈물의 계곡: 이스라엘 지상부대 공격 −20%·이동 −1, 3라운드 지속.';}return result;};
const valleyUnitNames=getUnitDisplayName;getUnitDisplayName=function(type,owner){const name=valleyUnitNames(type,owner);return isExtendedCampaign()&&campaignId==='middle_east_1973'&&campaignMission===3?name.replace('이집트·시리아','시리아'):name;};

const extendedTerrainArtwork=drawTerrain;drawTerrain=function(ctx){extendedTerrainArtwork(ctx);if(!isExtendedCampaign())return;for(let y=0;y<GRID_HEIGHT;y++)for(let x=0;x<GRID_WIDTH;x++)drawExtendedTerrainTile(ctx,x*CELL,y*CELL,CELL,map[y][x].terrain,map);};
for(const [id,sides]of Object.entries(CAMPAIGN_STRATEGIES))if(EXTENDED_CAMPAIGNS[id])for(const [side,skills]of Object.entries(sides))for(const [i,skill]of skills.entries()){skill.image='assets/extended-skill-'+id+'-'+side+'-'+i+'.svg';skill.imageSize='detailed';}

let valleySpotifyController=null,valleySpotifyApi=null,valleySpotifyLoading=false,valleySpotifyWanted=false,valleySpotifyCreating=false;
function valleySpotifyStatus(message){const e=document.getElementById('valleySpotifyStatus');if(e)e.textContent=message;}
function stopValleySpotify(){valleySpotifyWanted=false;if(valleySpotifyController)valleySpotifyController.pause();}
function createValleySpotifyController(){
 if(!valleySpotifyApi||valleySpotifyController||valleySpotifyCreating)return;valleySpotifyCreating=true;
 valleySpotifyApi.createController(document.getElementById('valleySpotifyEmbed'),{uri:'spotify:track:4FK9sSwoU0yHOamSlpf6kb',width:'100%',height:152},controller=>{
 valleySpotifyController=controller;valleySpotifyCreating=false;
 controller.addListener('ready',()=>{valleySpotifyStatus('연결 완료 · 자동 재생이 막히면 재생을 누르세요. 계정에 따라 미리듣기만 제공될 수 있습니다.');if(valleySpotifyWanted&&document.getElementById('nightOfBridgesEvent')?.open)controller.play();else controller.pause();});
 controller.addListener('playback_update',event=>{const d=event.data;if(!valleySpotifyWanted){if(!d.isPaused)controller.pause();return;}valleySpotifyStatus(d.isBuffering?'불러오는 중…':d.isPaused?'정지 · 재생 버튼을 누르세요.':'재생 중 · '+Math.floor((d.position||0)/1000)+'초');});
 });
}
function playValleySpotify(wanted=true){
 valleySpotifyWanted=wanted;if(valleySpotifyController){if(wanted)valleySpotifyController.play();return;}
 if(!valleySpotifyApi&&window.eventSpotifyApi)valleySpotifyApi=window.eventSpotifyApi;
 if(!valleySpotifyApi&&typeof hangangSpotifyApi!=='undefined'&&hangangSpotifyApi)valleySpotifyApi=hangangSpotifyApi;
 if(valleySpotifyApi){createValleySpotifyController();return;}if(valleySpotifyLoading)return;valleySpotifyLoading=true;
 const previous=window.onSpotifyIframeApiReady;window.onSpotifyIframeApiReady=api=>{if(typeof previous==='function')previous(api);valleySpotifyApi=api;valleySpotifyLoading=false;createValleySpotifyController();};
 if(!document.querySelector('script[src="https://open.spotify.com/embed/iframe-api/v1"]')){const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;script.onerror=()=>{valleySpotifyLoading=false;script.remove();valleySpotifyStatus('연결 실패 · 재생 버튼으로 다시 시도하거나 Spotify에서 열어 주세요.');};document.head.appendChild(script);}
 setTimeout(()=>{if(!valleySpotifyController&&valleySpotifyWanted)valleySpotifyStatus('연결이 지연됩니다. 음악 영역을 열어 재생 버튼을 누르거나 Spotify에서 열어 주세요.');},10000);
}
extendedCardStyle.textContent+=`
#nightOfBridgesEvent{padding:0;border:0;background:transparent;box-shadow:none;width:min(760px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto}
#nightOfBridgesEvent .hangang-event-frame{width:100%;max-height:none;box-sizing:border-box}
#nightOfBridgesEvent #nightOfBridgesTitle{width:76%;margin:0 auto 9px;padding:9px 14px;font-size:clamp(16px,2.4vw,22px);line-height:1.3;letter-spacing:2px;background:#06100c;border:2px solid #111b14}
#nightOfBridgesEvent .hangang-event-photo{aspect-ratio:16/10;max-height:54dvh}
#nightOfBridgesEvent .hangang-event-quote{font-size:clamp(13px,2vw,18px);line-height:1.7;bottom:12%;width:75%;padding:12px 16px}
#nightOfBridgesEvent #nightOfBridgesConfirm{min-height:34px;padding:7px 24px;font-size:14px;border:2px solid #111b14;background:linear-gradient(#64715a,#354430)}
#valleyMusicPanel summary{text-align:right;cursor:pointer}#valleySpotifyEmbed{margin:8px 0;min-height:0}.valley-music-controls{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}.valley-music-controls button{background:#30432f;color:#e8ebda;border:1px solid #7e8d70;border-radius:4px;padding:7px 12px;cursor:pointer}
@media(max-width:540px){#nightOfBridgesEvent .hangang-event-quote{width:90%;padding:9px;font-size:13px}#nightOfBridgesEvent #nightOfBridgesTitle{width:90%}}
`;

// Prepare the third-mission music during setup so the event can start it immediately.
const valleyPreloadInit=initCampaignGame;
initCampaignGame=function(...args){
 const before=gameSessionToken;
 const result=valleyPreloadInit(...args);
 if(gameSessionToken!==before&&gameMode==='campaign'&&campaignId==='middle_east_1973'&&campaignMission===3)openNightOfBridgesEvent(true);
 return result;
};
