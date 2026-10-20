const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const html=fs.readFileSync('cold-war-tank-game.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const ctx=new Proxy({}, {get(t,k){if(k.includes('Gradient'))return ()=>({addColorStop(){}});if(k==='measureText')return ()=>({width:30});return ()=>{}},set(){return true}});
function node(){return {style:{},dataset:{},value:'',textContent:'',innerHTML:'',classList:{add(){},remove(){},contains(){return false},toggle(){}},children:[],clientWidth:1000,clientHeight:800,width:900,height:900,scrollTop:0,scrollLeft:0,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:900}),closest(){return this},querySelector(){return node()},querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},addEventListener(){},appendChild(){},prepend(){},replaceChildren(){},pause(){},load(){},scrollTo(){},focus(){},getAttribute(){return null},canPlayType(){return ''}};}
const nodes={};const env={console,document:{getElementById:id=>nodes[id]??=node(),querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>node(),body:node()},window:{innerHeight:1000,addEventListener(){},scrollTo(){},location:{search:'',href:'http://localhost',protocol:'http:'}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},getComputedStyle:()=>({maxHeight:'800px'}),URL,URLSearchParams,Image:class{},Audio:class{pause(){}},navigator:{},performance:{now:()=>0}};vm.createContext(env);
vm.runInContext(fs.readFileSync('assets/unit-models.js','utf8'),env);
for(const script of scripts)vm.runInContext(script,env);

env.Path2D=class {constructor(){return new Proxy({}, {get:()=>()=>{}})}};
vm.runInContext('organizePurchaseButtons=()=>{};',env);
env.document.getElementById('unitInfo').before=()=>{};
env.document.getElementById('skillPanel').after=()=>{};
vm.runInContext(fs.readFileSync('assets/campaign-strategies.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/regional-campaign-balance.js','utf8'),env);



vm.runInContext(fs.readFileSync('assets/tno-faction-skills.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/tno-internal-friction.js','utf8'),env);

vm.runInContext(fs.readFileSync('assets/tno-asia-units.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/tno-mission-unique-skills.js','utf8'),env);
vm.runInContext(`{
 render=()=>{};updateUI=()=>{};
 for(const mission of [3,5])for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='new_order';campaignMission=mission;campaignSide=side;turn='player';turnNum=1;gameOver=false;campaignStrategyState={player:{},enemy:{}};
  const skills=getCampaignStrategies();if(skills.length!==2||getCampaignStrategies('enemy').length!==2)throw Error('Missing mission skill pair');
  for(const skill of skills){
   if(!skill.name||!strategyDescription(skill)||skill.cooldown<4)throw Error('Missing unique skill description');
   if(skill.kind==='summon'&&getStrategyReinforcementType(skill,'player')!==skill.preferredType)throw Error('Wrong mission reinforcement');
  }
 }
 campaignMission=5;campaignSide='nationalist';turn='player';campaignStrategyState={player:{},enemy:{}};campaignStrategyChoice.player='industrial_armor';
 const a={id:1,type:'tno_reform_panzergrenadier',owner:'player',category:'infantry',hp:155,maxHp:155,atk:90,moveRange:4,x:0,y:0},d={id:2,type:'tno_bormann_guard',owner:'enemy',category:'infantry',hp:190,maxHp:190,atk:70,moveRange:2,x:1,y:0};units=[a,d];
 const attack=getEffectiveAtk(a,d),move=getEffectiveMoveRange(a);if(!useCampaignStrategy('industrial_armor')||getEffectiveAtk(a,d)!==Math.round(attack*1.2)||getEffectiveMoveRange(a)!==move+1)throw Error('Military reform effect');
 if(useCampaignStrategy('front_reorganize'))throw Error('Unselected skill available');turnNum=2;if(getEffectiveAtk(a,d)!==attack||getEffectiveMoveRange(a)!==move)throw Error('Reform effect did not expire');
 for(const mission of [1,2,4]){campaignMission=mission;if(getCampaignStrategies().some(s=>s.kind==='tno_reform'))throw Error('Unique skill leaked into another mission');}
 campaignId='chinese_civil_war';if(getCampaignStrategies().some(s=>s.name.includes('트레슈코프')))throw Error('Unique skill leaked into historical campaign');
}`,env);
console.log('PASS: TNO missions 3/5 both factions have two unique choices, fixed reinforcement types, reform attack/move effects and expiry, unselected skill blocked and other missions isolated');
