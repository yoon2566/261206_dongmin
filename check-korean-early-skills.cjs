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



vm.runInContext(fs.readFileSync('assets/korean-early-skills.js','utf8'),env);
vm.runInContext(`{
 render=()=>{};updateUI=()=>{};
 for(const mission of [1,2])for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='korean_war';campaignMission=mission;campaignSide=side;turn='player';turnNum=1;gameOver=false;
  const skills=getCampaignStrategies();if(skills.length!==2||getCampaignStrategies('enemy').length!==2||skills.some(s=>!s.image))throw Error('Missing initial Korean skill pair/images');
  for(const skill of skills){
   const troop={id:1,type:'shock',owner:'player',category:'infantry',hp:60,maxHp:100,atk:70,moveRange:3,x:0,y:0},enemy={id:2,type:'shock',owner:'enemy',category:'infantry',hp:95,maxHp:100,atk:70,moveRange:3,x:1,y:0};units=[troop,enemy];gold.player=200;campaignStrategyState={player:{},enemy:{}};campaignStrategyChoice.player=skill.id;
   const attack=getEffectiveAtk(troop,enemy),move=getEffectiveMoveRange(troop);
   if(!useCampaignStrategy(skill.id)||useCampaignStrategy(skill.id))throw Error('Korean use/cooldown');
   if(skill.kind==='infantryattack'&&getEffectiveAtk(troop,enemy)!==attack+20)throw Error('Anti-communist combat effect');
   if(skill.kind==='resupply'&&(gold.player!==300||troop.hp!==80))throw Error('US adviser support');
   if(skill.kind==='infantrymove'&&getEffectiveMoveRange(troop)!==move+1)throw Error('Surprise advance effect');
   if(skill.kind==='funds'&&gold.player!==340)throw Error('Chinese supply effect');
   const other=skills.find(s=>s.id!==skill.id);if(useCampaignStrategy(other.id))throw Error('Unselected Korean skill allowed');
  }
 }
 for(const mission of [3,4,5]){campaignMission=mission;if(getCampaignStrategies().some(s=>s.image?.startsWith('assets/skill-korea-')))throw Error('Early skills leaked into later missions');}
}`,env);
console.log('PASS: Korea missions 1/2 both factions, all four skill effects/images, one-choice/cooldowns and later-mission isolation');
