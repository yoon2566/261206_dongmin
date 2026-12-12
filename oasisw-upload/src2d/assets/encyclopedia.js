// Keep encyclopedia filtering separate from live battle state.
let encyclopediaSelectedSection='units';
const encyclopediaFactionAvailability=isEncyclopediaFactionUnit;
isEncyclopediaFactionUnit=function(type,faction){
 if(typeof AFGHAN_UNITS!=='undefined'&&AFGHAN_UNITS[type])return (faction==='nato'&&type.startsWith('af_mj_'))||(faction==='soviet'&&type.startsWith('af_su_'));
 return encyclopediaFactionAvailability(type,faction);
};
const ENCYCLOPEDIA_CAMPAIGNS={chinese_civil_war:'국공 내전',slovak_spring:'체코슬로바키아의 봄',vietnam_war:'베트남 전쟁',korean_war:'한국전쟁',skirmish:'본부전·방어전'};
function selectEncyclopediaSection(section){
 if(!['units','skills','active'].includes(section))return;
 if(encyclopediaSelectedSection!==section)document.getElementById('encyclopediaSearch').value='';
 encyclopediaSelectedSection=section;
 renderUnitEncyclopedia();
}
function renderActiveSkillEncyclopedia(search,category){
 const catalog=window.unitSkillCatalog;
 const grid=document.getElementById('encyclopediaEntries');
 const count=document.getElementById('encyclopediaCount');
 grid.replaceChildren();
 if(!catalog){count.textContent='유닛 스킬 목록을 불러오지 못했습니다.';return;}
 if(category.options.length===1){
  for(const [key,label] of Object.entries(catalog.categories))category.add(new Option(label,key));
 }
 const entries=catalog.find(search.value,category.value);
 count.textContent=entries.length
  ? '유닛 스킬 '+entries.length+'개 표시 / 전체 '+window.unitActiveSkills.length+'종'
  : '조건에 맞는 유닛 스킬이 없습니다.';
 for(const skill of entries){
  const card=document.createElement('article');
  card.className='encyclopedia-card unit-skill-card';
  const add=(tag,cls,text)=>{
   const el=document.createElement(tag);
   el.className=cls;
   el.textContent=text;
   card.appendChild(el);
  };
  add('div','encyclopedia-stats',catalog.categories[skill.category]);
  add('h3','',skill.name);
  add('p','','사용 유닛 · '+skill.units);
  add('p','',skill.description);
  const tags=catalog.tags(skill);
  if(tags.length)add('p','skill-terms',tags.join(' · '));
  grid.appendChild(card);
 }
}
function encyclopediaSkillImage(skill){
 if(skill.image)return skill.image.startsWith('assets/')?skill.image:'assets/'+skill.image;
 const art=skill.id==='civil_supplies'?'civil-supply-network':skill.id==='free_broadcast'?'skill-broadcast':skill.kind==='summon'?(skill.category==='tank'?'skill-armor':'skill-infantry'):['heal','fieldcare'].includes(skill.kind)?'skill-heal':['funds','resupply'].includes(skill.kind)?'skill-funds':skill.kind==='move'?'skill-move':'skill-infantry';
 return 'assets/'+art+'.svg';
}
function collectEncyclopediaSkills(){
 const saved={gameMode,campaignId,campaignMission,campaignSide,playerFaction},entries=[];
 try{
  gameMode='campaign';
  for(const id of Object.keys(ENCYCLOPEDIA_CAMPAIGNS).filter(id=>id!=='skirmish'))for(let mission=1;mission<=5;mission++)for(const side of ['nationalist','people']){
   campaignId=id;campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';
   for(const skill of getCampaignStrategies('player')){
    const description=strategyDescription(skill,'player'),image=encyclopediaSkillImage(skill),sideName=getCampaignSideName(side),key=JSON.stringify([id,side,skill.id,skill.name,description,skill.cooldown,image]);
    const old=entries.find(e=>e.key===key);if(old)old.missions.push(mission);else entries.push({...skill,key,campaign:id,side,sideName,missions:[mission],description,image});
   }
  }
 }finally{gameMode=saved.gameMode;campaignId=saved.campaignId;campaignMission=saved.campaignMission;campaignSide=saved.campaignSide;playerFaction=saved.playerFaction;}
 for(const [faction,overlay] of [['nato','skillOverlay'],['soviet','sovietSkillOverlay']]){
  const root=document.getElementById(overlay);if(!root)continue;
  for(const card of root.querySelectorAll('.faction-card')){
   const name=card.querySelector('.fname')?.textContent?.trim();if(!name)continue;
   const descriptionNode=card.querySelector('.skill-desc')||card.querySelector('.fdesc');
   const description=descriptionNode?[...descriptionNode.childNodes].map(n=>n.nodeName==='BR'?' · ':n.textContent).join('').trim():'';
   entries.push({key:'skirmish:'+faction+':'+name,id:card.dataset.skillId||name,name,campaign:'skirmish',side:faction==='nato'?'nationalist':'people',sideName:faction==='nato'?'NATO':'바르샤바 조약군',missions:[],description,image:card.querySelector('img')?.getAttribute('src')||''});
  }
 }
 if(typeof SKIRMISH_EXTRA_SKILLS!=='undefined')for(const [id,s] of Object.entries(SKIRMISH_EXTRA_SKILLS)){
  if(entries.some(e=>e.campaign==='skirmish'&&(e.id===id||e.name===s.name)))continue;
  entries.push({...s,id,key:'skirmish:'+id,campaign:'skirmish',side:s.faction==='nato'?'nationalist':'people',sideName:s.faction==='nato'?'NATO':'바르샤바 조약군',missions:[],image:s.image?'assets/'+s.image:'',description:s.description});
 }
 return entries;
}
function filterEncyclopediaSkills(entries,{campaign='all',mission='all',side='all',query=''}={}){
 const needle=query.trim().toLocaleLowerCase();
 return entries.filter(e=>(campaign==='all'||e.campaign===campaign)&&(mission==='all'||e.missions.includes(Number(mission)))&&(side==='all'||e.side===side)&&(!needle||[e.name,e.description,e.sideName,ENCYCLOPEDIA_CAMPAIGNS[e.campaign]].join(' ').toLocaleLowerCase().includes(needle)));
}
const encyclopediaUnitRenderer=renderUnitEncyclopedia;
renderUnitEncyclopedia=function(){
 const skills=encyclopediaSelectedSection==='skills',unitControls=document.getElementById('encyclopediaUnitControls'),skillControls=document.getElementById('encyclopediaSkillControls');
 const active=encyclopediaSelectedSection==='active';
 const category=document.getElementById('encyclopediaActiveCategory'),search=document.getElementById('encyclopediaSearch');
 if(category)category.hidden=!active;
 search.placeholder=active?'스킬·사용 유닛·효과 검색':skills?'전략 스킬·효과 검색':'이름 또는 장비명 검색';
 unitControls.hidden=skills||active;skillControls.hidden=!skills;unitControls.style.display=skills||active?'none':'';skillControls.style.display=skills?'flex':'none';
 document.querySelectorAll('#encyclopediaSectionTabs [data-section]').forEach(b=>{const on=b.dataset.section===encyclopediaSelectedSection;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-selected',String(on));});
 if(active)return renderActiveSkillEncyclopedia(search,category);
 if(!skills)return encyclopediaUnitRenderer();
 const campaign=document.getElementById('encyclopediaSkillCampaign'),mission=document.getElementById('encyclopediaSkillMission'),side=document.getElementById('encyclopediaSkillSide');
 if(campaign.value==='skirmish'){mission.value='all';mission.disabled=true;}else mission.disabled=false;
 const entries=filterEncyclopediaSkills(collectEncyclopediaSkills(),{campaign:campaign.value||'all',mission:mission.value||'all',side:side.value||'all',query:document.getElementById('encyclopediaSearch').value});
 const grid=document.getElementById('encyclopediaEntries');grid.replaceChildren();
 for(const skill of entries){
  const card=document.createElement('article');card.className='encyclopedia-card';card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',skill.name+' 스킬 상세 설명');card.style.cursor='pointer';card.onclick=()=>openEncyclopediaSkillDescription(skill);card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openEncyclopediaSkillDescription(skill);}};
  if(skill.image){const img=document.createElement('img');img.src=skill.image;img.alt=skill.name;img.loading='lazy';img.style.cssText='display:block;width:100%;height:150px;object-fit:contain;margin-bottom:8px';card.appendChild(img);}
  const title=document.createElement('h3');title.textContent=skill.name;card.appendChild(title);
  const context=document.createElement('div');context.className='encyclopedia-stats';context.textContent=ENCYCLOPEDIA_CAMPAIGNS[skill.campaign]+' · '+skill.sideName+(skill.missions.length?' · '+skill.missions.join('·')+'번 임무':'');card.appendChild(context);
  const effect=document.createElement('p');effect.textContent=skill.description;card.appendChild(effect);
  const usage=document.createElement('p');usage.textContent='전투 시작 전 하나를 선택'+(skill.cooldown?' · '+skill.cooldown+'턴마다 사용':'');card.appendChild(usage);grid.appendChild(card);
 }
 document.getElementById('encyclopediaCount').textContent=entries.length?entries.length+'개 스킬 · 선택한 전역·임무·진영 기준':'선택한 조건에 맞는 스킬이 없습니다.';
};
const encyclopediaOpen=openUnitEncyclopedia;
openUnitEncyclopedia=function(){
 if(encyclopediaSelectedSection==='active'){
  document.getElementById('encyclopediaSearch').value='';
  document.getElementById('encyclopediaActiveCategory').value='all';
 }
 encyclopediaSelectedSection='units';
 return encyclopediaOpen();
};
function openEncyclopediaSkillDescription(skill){
 let overlay=document.getElementById('encyclopediaSkillDescription');
 if(!overlay){overlay=document.createElement('div');overlay.id='encyclopediaSkillDescription';overlay.className='overlay';overlay.style.zIndex='1100';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','스킬 상세 설명');document.body.appendChild(overlay);}
 overlay.replaceChildren();const box=document.createElement('div');box.className='overlay-box';box.style.cssText='max-width:640px;max-height:90vh;overflow:auto';
 const title=document.createElement('h2');title.textContent=skill.name;box.appendChild(title);
 if(skill.image){const img=document.createElement('img');img.src=skill.image;img.alt=skill.name;img.style.cssText='width:100%;height:260px;object-fit:contain';box.appendChild(img);}
 for(const text of [ENCYCLOPEDIA_CAMPAIGNS[skill.campaign]+' · '+skill.sideName+(skill.missions.length?' · '+skill.missions.join('·')+'번 임무':''),skill.description||'전투 전 선택 화면에서 사용 조건을 확인하세요.','전투 시작 전 스킬 하나를 선택합니다. 증원은 후방 빈칸이 필요하며, 회복은 최대 체력을 넘지 않습니다.']){const p=document.createElement('p');p.textContent=text;p.style.whiteSpace='pre-line';box.appendChild(p);}
 const close=document.createElement('button');close.className='home-back-btn';close.textContent='백과사전으로 돌아가기';close.onclick=()=>{overlay.classList.remove('show');};box.appendChild(close);overlay.appendChild(box);overlay.classList.add('show');close.focus();
}

const CAMPAIGN_ARCHIVE_NAMES={chinese_civil_war:'국공 내전',korean_war:'한국전쟁',vietnam_war:'베트남전',slovak_spring:'체코슬로바키아의 봄',soviet_afghan:'소련·아프가니스탄 전쟁',europe_total_war:'라인 강을 넘어라',middle_east_1973:'1973년 중동 전쟁'};
function withCampaignArchiveContext(entry,work){
 const saved={gameMode,campaignId,campaignMission,campaignSide,playerFaction};
 try{gameMode='campaign';campaignId=entry.campaign;campaignMission=entry.mission||entry.missions?.[0]||1;campaignSide=entry.side;
  playerFaction=campaignId==='soviet_afghan'?(campaignSide==='nationalist'?'soviet':'nato'):(campaignSide==='nationalist'?'nato':'soviet');
  return work();
 }finally{gameMode=saved.gameMode;campaignId=saved.campaignId;campaignMission=saved.campaignMission;campaignSide=saved.campaignSide;playerFaction=saved.playerFaction;}
}
function collectCampaignArchiveUnits(){
 const entries=new Map();
 for(const campaign of Object.keys(CAMPAIGN_ARCHIVE_NAMES)){
  const missions=campaign==='soviet_afghan'?[1,...(typeof AFGHAN_MISSIONS_23==='undefined'?[]:Object.keys(AFGHAN_MISSIONS_23).map(Number))]:[1,2,3,4,5];
  if(campaign==='soviet_afghan'&&typeof AFGHAN_UNITS==='undefined')continue;
  for(const mission of missions)for(const side of ['nationalist','people'])withCampaignArchiveContext({campaign,mission,side},()=>{
   const roster=[...getCampaignRoster(side,mission)];
   // Include this reward only in the archive. It must never enter the shop or normal AI roster.
   const captured=campaign==='chinese_civil_war'&&mission===5&&side==='people'
    ? getCampaignStrategies('player').find(s=>s.kind==='summon'&&s.unitType==='ccw_captured_m4') : null;
   if(captured)roster.push(captured.unitType);
   const startingOnly=campaign==='europe_total_war'&&mission===2?(side==='nationalist'?['eu_nato_police','eu_nato_citizen','eu_nato_flak88','eu_weser_post']:['eu_ddr_rifle','eu_hu_mechanized']):[];
   if(campaign==='europe_total_war'&&mission===3)startingOnly.push('eu_objective_hq','eu_objective_camp');
   roster.push(...startingOnly);
   for(const type of new Set(roster)){
    const def=UNITS[type];if(!def||type==='dux'||def.purchaseCategory==='supply')continue;
    const name=getUnitDisplayName(type,'player'),sideName=getCampaignSideName(side),eventOnly=!!def.eventOnly||startingOnly.includes(type);
    const key=[campaign,side,type,name,sideName,eventOnly].join('|'),old=entries.get(key);
    if(old){old.missions.push(mission);continue;}
    const settingNote=({me_israel_attack_heli:'[가상 개량 장비] 1973년 실제 편성을 재현한 장비가 아닙니다.',me_syria_gunship:'[가상 노획·개조 장비] 이 캠페인을 위한 창작 설정입니다.',eu_nato_t57:'[시제 장비의 가상 실전 배치] 유럽 가상전쟁 편성입니다.',eu_wp_object279:'[시제 장비의 가상 실전 배치] 유럽 가상전쟁 편성입니다.'})[type]||'';
    const chineseNote=campaign==='chinese_civil_war'&&def.category==='infantry'&&typeof getChineseCivilWarModelDescription==='function'?getChineseCivilWarModelDescription(type):'';
    const czechNote=campaign==='slovak_spring'&&['infantry','tank'].includes(def.category)&&typeof getCzechCampaignModelDescription==='function'?getCzechCampaignModelDescription(type,side):'';
    const aaProfile=typeof getCampaignAirDefenseProfile==='function'?getCampaignAirDefenseProfile({type,owner:'player'}):null;
    const aaNote=aaProfile?aaProfile.role+' · '+aaProfile.trait:'';
    entries.set(key,{campaign,side,sideName,type,name,missions:[mission],category:def.purchaseCategory||def.category,eventOnly,startingOnly:startingOnly.includes(type),description:[settingNote,aaNote||czechNote||chineseNote||def.description||def.atkNote||'지형과 다른 병과의 지원을 활용하는 전역 편성입니다.'].filter(Boolean).join(' ')});
    if(captured?.unitType===type)entries.get(key).skillOnly=true;
   }
  });
 }
 return [...entries.values()];
}
function filterCampaignArchiveUnits(entries,filters={}){
 const needle=(filters.query||'').trim().toLocaleLowerCase();
 return entries.filter(e=>(!filters.campaign||filters.campaign==='all'||e.campaign===filters.campaign)&&(!filters.mission||filters.mission==='all'||e.missions.includes(Number(filters.mission)))&&(!filters.side||filters.side==='all'||e.side===filters.side)&&(!filters.category||filters.category==='all'||e.category===filters.category)&&(!needle||[e.name,e.type,e.sideName,e.description,UNITS[e.type]?.atkNote,CAMPAIGN_ARCHIVE_NAMES[e.campaign]].join(' ').toLocaleLowerCase().includes(needle)));
}
function drawCampaignArchiveModel(canvas,entry){
 const ctx=canvas.getContext('2d'),def=UNITS[entry.type];if(!ctx||!def)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#13252a';ctx.fillRect(0,0,canvas.width,canvas.height);
 withCampaignArchiveContext(entry,()=>{
  // In the collection show the reward art without the in-battle HP counter.
  if(entry.skillOnly&&typeof drawChineseRewardModel==='function'&&
     drawChineseRewardModel(ctx,canvas.width/2,canvas.height*.53,Math.min(canvas.width,canvas.height)*.34,{type:entry.type,id:-999,owner:'player'},entry.side))return;
  ctx.save();try{const scale=Math.min(canvas.width,canvas.height)*.31/((def.visSize||24)+12);ctx.translate(canvas.width/2,canvas.height*.46);ctx.scale(scale,scale);ctx.translate(-CELL/2,-CELL/2);
   drawUnit(ctx,{...def,type:entry.type,id:-999,owner:'player',x:0,y:0,facing:'up',hp:def.hp,maxHp:def.hp,moveRange:def.move,attacksUsed:0,hasMoved:false,cargo:[]});
  }finally{ctx.restore();}
 });
}
function openCampaignArchiveDetail(entry){
 const def=UNITS[entry.type];
 document.getElementById('unitDetailTitle').textContent=entry.name;
 document.getElementById('unitDetailDescription').textContent=[CAMPAIGN_ARCHIVE_NAMES[entry.campaign]+' · '+entry.sideName+' · '+entry.missions.join('·')+'번 임무',entry.skillOnly?'전략 스킬 전용 · 일반 구매 불가':entry.startingOnly?'초기 배치 전용 · 일반 구매 불가':entry.eventOnly?'이벤트 전용 · 일반 구매 불가':def.cost+'G · HP '+def.hp+' · 공격 '+def.atk+' · 이동 '+def.move+' · 사거리 '+(def.minRange||1)+'~'+(def.range||1),entry.description,def.atkNote].filter(Boolean).join('\n\n');
 drawCampaignArchiveModel(document.getElementById('unitDetailCanvas'),entry);document.getElementById('unitDetailOverlay').classList.add('show');
}
function openCampaignUnitEncyclopedia(){
 const control=document.getElementById('campaignUnitCampaign');control.replaceChildren();
 const campaigns=Object.entries(CAMPAIGN_ARCHIVE_NAMES).filter(([id])=>!window.campaignEdition||window.campaignEdition.allows(id));
 for(const [value,name]of [['all','모든 전역'],...campaigns]){const option=document.createElement('option');option.value=value;option.textContent=name;control.appendChild(option);}
 control.value=campaigns.some(([id])=>id===campaignId)?campaignId:campaigns[0]?.[0]||'all';
 for(const id of ['campaignUnitMission','campaignUnitSide','campaignUnitCategory'])document.getElementById(id).value='all';
 document.getElementById('campaignUnitSearch').value='';renderCampaignUnitEncyclopedia();document.getElementById('campaignUnitEncyclopediaOverlay').classList.add('show');document.getElementById('campaignUnitSearch').focus();
}
function renderCampaignUnitEncyclopedia(){
 const entries=collectCampaignArchiveUnits(),filters={campaign:document.getElementById('campaignUnitCampaign').value||'all',mission:document.getElementById('campaignUnitMission').value||'all',side:document.getElementById('campaignUnitSide').value||'all',category:document.getElementById('campaignUnitCategory').value||'all',query:document.getElementById('campaignUnitSearch').value||''};
 const sideControl=document.getElementById('campaignUnitSide'),selectedSide=sideControl.value||'all';sideControl.replaceChildren();
 for(const [value,fallback]of [['all','양측 진영'],['nationalist','제1 진영'],['people','제2 진영']]){const option=document.createElement('option');option.value=value;
  const names=[...new Set(entries.filter(e=>e.side===value&&(filters.campaign==='all'||e.campaign===filters.campaign)&&(filters.mission==='all'||e.missions.includes(Number(filters.mission)))).map(e=>e.sideName))];
  option.textContent=value==='all'||filters.campaign==='all'?fallback:names.join(' / ')||fallback;sideControl.appendChild(option);
 }sideControl.value=selectedSide;
 const filtered=filterCampaignArchiveUnits(entries,filters),grid=document.getElementById('campaignUnitEntries');grid.replaceChildren();
 for(const entry of filtered){const def=UNITS[entry.type],card=document.createElement('article');card.className='encyclopedia-card';card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',entry.name+' 모델과 설명');card.onclick=()=>openCampaignArchiveDetail(entry);card.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openCampaignArchiveDetail(entry);}};
  const model=document.createElement('canvas');model.width=320;model.height=220;model.style.cssText='width:100%;height:160px;object-fit:contain;display:block;border-radius:5px';model.setAttribute('aria-label',entry.name+' 모델');drawCampaignArchiveModel(model,entry);card.appendChild(model);
  const title=document.createElement('h3');title.textContent=entry.name;card.appendChild(title);
  for(const text of [CAMPAIGN_ARCHIVE_NAMES[entry.campaign]+' · '+entry.sideName+' · '+entry.missions.join('·')+'번',entry.skillOnly?'전략 스킬 전용 · 일반 구매 불가':entry.startingOnly?'초기 배치 전용 · 일반 구매 불가':entry.eventOnly?'이벤트 전용 · 일반 구매 불가':def.cost+'G · HP '+def.hp+' · 공격 '+def.atk+' · 이동 '+def.move,entry.description]){const p=document.createElement('p');p.textContent=text;card.appendChild(p);}grid.appendChild(card);
 }
 document.getElementById('campaignUnitCount').textContent=filtered.length?filtered.length+'개 전역 편성 · 현재 임무 목록 기준':'조건에 맞는 캠페인 유닛이 없습니다.';
}
