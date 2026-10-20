const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const html=fs.readFileSync('cold-war-tank-game.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const ctx=new Proxy({}, {get(t,k){if(k.includes('Gradient'))return ()=>({addColorStop(){}});if(k==='measureText')return ()=>({width:30});return ()=>{}},set(){return true}});
function node(){return {style:{},dataset:{},value:'',textContent:'',innerHTML:'',classList:{add(){},remove(){},contains(){return false},toggle(){}},children:[],clientWidth:1000,clientHeight:800,width:900,height:900,scrollTop:0,scrollLeft:0,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:900}),closest(){return this},querySelector(){return node()},querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},addEventListener(){},appendChild(){},prepend(){},before(){},replaceChildren(){},pause(){},load(){},scrollTo(){},focus(){},getAttribute(){return null},canPlayType(){return ''}};}
const nodes={};const env={console,document:{getElementById:id=>nodes[id]??=node(),querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>node(),body:node(),head:node()},window:{innerHeight:1000,addEventListener(){},scrollTo(){},location:{search:'',href:'http://localhost',protocol:'http:'}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},getComputedStyle:()=>({maxHeight:'800px'}),URL,URLSearchParams,Image:class{},Audio:class{pause(){}},navigator:{},performance:{now:()=>0}};vm.createContext(env);
vm.runInContext(fs.readFileSync('assets/unit-models.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/korean-unit-models.js','utf8'),env);
for(const script of scripts)vm.runInContext(script,env);
vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js','utf8'),env);
// 외부 음원과 UI 스크롤은 테스트하지 않고 게임 초기화·모델·편성·구매 UI 경로를 실행한다.
vm.runInContext(fs.readFileSync('assets/korean-campaign.js','utf8'),env); vm.runInContext('organizePurchaseButtons = () => {};',env);

env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext(fs.readFileSync('assets/campaign-strategies.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/korean-early-skills.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/korean-late-skills.js','utf8'),env);
vm.runInContext(`{
 render=()=>{};updateUI=()=>{};
 for(const mission of [3,4,5])for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='korean_war';campaignMission=mission;campaignSide=side;playerFaction=side==='nationalist'?'nato':'soviet';turn='player';turnNum=1;gameOver=false;selectedMap='';hangangEventStage=null;
  configureBattlefieldSize(15);map=Array.from({length:15},()=>Array.from({length:15},()=>({terrain:0})));Object.assign(DEPLOY_ZONE.player,{x1:0,y1:0,x2:3,y2:3});
  const skills=getCampaignStrategies();if(skills.length!==2||skills.some(s=>!s.image.endsWith('-model.svg')))throw Error('Missing model image or skill pair');
  for(const skill of skills){
   units=[];unitIdCounter=0;campaignStrategyState={player:{},enemy:{}};campaignStrategyChoice.player=skill.id;gold.player=300;
   const patient=spawnUnit(side==='nationalist'?'kr_un_rifle':mission===5?'cp_rifle':'kp_rifle','player',7,7);patient.hp=patient.maxHp-40;
   const artillery=spawnUnit(side==='nationalist'?'kr_howitzer':mission===5?'cp_mortar':'kp_su76','player',6,7);
   const target=spawnUnit(side==='nationalist'?'kp_rifle':'kr_un_rifle','enemy',9,7),before=units.length,damage=getEffectiveAtk(artillery,target),infantryDamage=getEffectiveAtk(patient,target);
   if(!useCampaignStrategy(skill.id)||useCampaignStrategy(skill.id))throw Error('Korean late use/cooldown');
   if(skill.kind==='resupply'&&(gold.player!==520||patient.hp!==patient.maxHp-5))throw Error('US intervention effect');
   if(skill.kind==='summon'){
    const expected=side==='nationalist'?'kr_un_rifle':mission===5?'cp_rifle':'kp_rifle';
    if(units.length!==before+2||units.slice(-2).some(u=>u.type!==expected)||gold.player!==300)throw Error('UN/North reinforcement type');
   }
   if(skill.kind==='korean_artillery'&&(getEffectiveAtk(artillery,target)!==damage+25||getEffectiveAtk(patient,target)!==infantryDamage))throw Error('Artillery-only buff');
   if(useCampaignStrategy(skills.find(s=>s.id!==skill.id).id))throw Error('Unselected late skill available');
   turnNum=2;if(skill.kind==='korean_artillery'&&getEffectiveAtk(artillery,target)!==damage)throw Error('Artillery bonus not expired');turnNum=1;
  }
 }
 for(const mission of [1,2]){campaignMission=mission;campaignSide='nationalist';if(getCampaignStrategies()[0].name!=='반공주의 정서')throw Error('Early Korea skills overwritten');}
}`,env);
console.log('PASS: Korea 3/4/5 both factions, two selectable skills, US aid/healing, correct UN/KPA/PVA reinforcements, artillery-only bonus/expiry, cooldowns and early mission isolation');
