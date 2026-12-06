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
vm.runInContext(`{
 render=()=>{};updateUI=()=>{};
 for(const side of ['nationalist','people']){
  gameMode='campaign';campaignId='new_order';campaignMission=1;campaignSide=side;turn='player';turnNum=1;gameOver=false;
  const bormann=side==='people'?'player':'enemy',speer=bormann==='player'?'enemy':'player';
  tnoInternalFrictionState={session:gameSessionToken,lastTurn:1,suppressedUntil:{player:0,enemy:0}};gold={player:200,enemy:200};campaignStrategyState={player:{},enemy:{}};
  const a={id:1,type:'shock',owner:speer,category:'infantry',hp:90,maxHp:100,atk:70,x:0,y:0},d={id:2,type:'shock',owner:bormann,category:'infantry',hp:90,maxHp:100,atk:70,x:1,y:0};units=[a,d];
  if(getEffectiveAtk(a,d)!==Math.round(tnoFrictionAttack(a,d)*.9))throw Error('Speer surveillance missing');
  const unchanged=getEffectiveAtk(d,a);if(unchanged!==tnoFrictionAttack(d,a))throw Error('Surveillance leaked into Bormann');
  turnNum=2;resetTurnState();resetTurnState();if(gold[bormann]!==170||gold[speer]!==200)throw Error('Sabotage duplicate/owner');
  suppressStudentSabotage(bormann);for(const n of [3,4]){turnNum=n;resetTurnState();}if(gold[bormann]!==170)throw Error('Suppression too short');turnNum=5;resetTurnState();if(gold[bormann]!==140)throw Error('Suppression never expired');
 }
 campaignSide='people';turn='player';turnNum=1;tnoFactionSkillState={player:{ready:{},mobile:false,hold:false},enemy:{ready:{},mobile:false,hold:false}};campaignStrategyState={player:{},enemy:{}};tnoInternalFrictionState={session:gameSessionToken,lastTurn:1,suppressedUntil:{player:0,enemy:0}};gold.player=200;
 if(TNO_FACTION_SKILLS.people.find(s=>s.id==='bormann_reserve').name!=='당 관료조직 장악'||!useTnoFactionSkill('bormann_reserve')||!isStudentSabotageSuppressed('player'))throw Error('Bormann faction skill rename/effect');
 tnoInternalFrictionState.suppressedUntil.player=0;campaignStrategyChoice.player='war_industry';if(!useCampaignStrategy('war_industry')||!isStudentSabotageSuppressed('player')||getCampaignStrategies().find(s=>s.id==='war_industry').name!=='당 관료조직 장악')throw Error('Chosen strategy rename/effect');
 for(const mission of [3,4]){campaignMission=mission;if(hasTnoInternalFriction()||getCampaignStrategies().find(s=>s.id==='war_industry').name==='당 관료조직 장악')throw Error('Debuff leaked into Asia');}
 campaignId='korean_war';campaignMission=1;if(hasTnoInternalFriction())throw Error('Debuff leaked into Korea');
}`,env);
console.log('PASS: Bormann party apparatus skill, two supply-round sabotage suppression, symmetric faction debuffs, non-duplicated -30G, Speer ground attack -10%, Asian/other campaign isolation');
