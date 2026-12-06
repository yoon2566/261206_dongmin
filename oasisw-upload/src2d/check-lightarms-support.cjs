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


vm.runInContext(`{
 render=()=>{};updateUI=()=>{};
 for(const mission of [1,2,3,4,5]){
  gameMode='campaign';campaignId='chinese_civil_war';campaignMission=mission;campaignSide='people';playerFaction='soviet';turn='player';turnNum=1;gameOver=false;campaignStrategyState={player:{},enemy:{}};
  const skill=getCampaignStrategies().find(s=>s.id==='soviet_at');
  if(mission<=3){
   if(skill.name!=='소련의 경화기 지원'||skill.kind!=='lightarms'||skill.amount!==15)throw Error('Lightarms scope');
   const troop={id:1,type:'militia',owner:'player',category:'infantry',hp:85,maxHp:85,atk:40,x:0,y:0},opponent={id:2,type:'police',owner:'enemy',category:'infantry',hp:90,maxHp:90,atk:70,x:1,y:0};units=[troop,opponent];
   const previous=getEffectiveAtk(troop,opponent);campaignStrategyChoice.player=skill.id;
   if(!useCampaignStrategy(skill.id)||getEffectiveAtk(troop,opponent)!==previous+15)throw Error('Infantry bonus');
   turnNum++;if(getEffectiveAtk(troop,opponent)!==previous)throw Error('Expiry');
  }else if(skill.name!=='소련의 대전차 지원'||skill.kind!=='antitank')throw Error('Late anti-tank changed');
 }
}`,env);
console.log('PASS: missions 1/2/3 lightarms label and infantry +15 bonus/expiry; 4/5 retain Soviet anti-tank support');
