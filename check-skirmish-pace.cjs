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
vm.runInContext(fs.readFileSync('assets/skirmish-pace.js','utf8'),env);
for(const faction of ['nato','soviet'])for(const mode of ['headquarters','defense'])for(const difficulty of ['very_easy','very_hard','impossible'])vm.runInContext(`{
 gameMode='${mode}';playerFaction='${faction}';defenseDifficulty='${difficulty}';selectedStrategicSkill='intervention';selectedMap=Object.keys(MAPS)[0];initGame();
 if(!isPacedSkirmish()||gameOver)throw Error('No paced battle');
 if(new Set(units.map(u=>u.x+','+u.y)).size!==units.length||units.some(u=>u.category!=='air'&&!TERRAIN[map[u.y][u.x].terrain].passable))throw Error('Invalid start positions');
 if(gameMode==='headquarters'){
  const infantry=units.find(u=>u.type==='shock'&&u.owner==='player');const boosted=getEffectiveMoveRange(infantry);turnNum=4;if(getEffectiveMoveRange(infantry)!==boosted-1)throw Error('Opening movement bonus failed');
  for(const p of strongpoints)p.owner=null;for(const p of strongpoints.slice(0,3))p.owner='player';
  skirmishPace.lastTurn=4;for(let round=5;round<=7;round++){turn='player';turnNum=round;resetTurnState();resetTurnState();if(skirmishPace.held.player!==round-4)throw Error('Double dominance tick');}
  if(!checkVictory()||!gameOver||!document.getElementById('victoryText').textContent.includes('승리'))throw Error('Dominance victory');
  initGame();for(const p of strongpoints.slice(0,3))p.owner='enemy';turnNum=2;resetTurnState();strongpoints[0].owner='player';turnNum=3;resetTurnState();if(skirmishPace.held.enemy)throw Error('Dominance failed to reset');
  const attacker=units.find(u=>u.type==='mbt'),hq=units.find(u=>u.type==='hq'&&u.owner!==attacker.owner);turnNum=11;const normal=getNormalAttackDamage(attacker,hq);turnNum=12;if(getNormalAttackDamage(attacker,hq)!==Math.round(normal*1.5))throw Error('HQ damage escalation');
 }else{
  if(getDefenseTurnLimit()!==pacedDefenseLimits[defenseDifficulty])throw Error('Wrong defense length');
  const cache=skirmishPace.caches[0],troop=units.find(u=>u.type==='shock'&&u.owner==='player');troop.x=cache.x;troop.y=cache.y;const funds=gold.player,hq=units.find(u=>u.type==='hq'&&u.owner==='player');hq.hp-=60;
  captureStrongpoints(troop);captureStrongpoints(troop);if(gold.player!==funds+160||hq.hp!==hq.maxHp-25)throw Error('Cache duplicate/reward');
  turn='enemy';turnNum=3;const count=units.length;processPaceDefenseWave();processPaceDefenseWave();if(units.length!==count+2||skirmishPace.waves.length!==1)throw Error('Wave duplicate/count');
 }
 turn='enemy';executeAI();render();updateUI();initGame();if(skirmishPace.held.player||skirmishPace.waves.length||skirmishPace.caches.some(c=>c.claimed))throw Error('Restart leak');
}`,env);
vm.runInContext(`{gameMode='campaign';if(isPacedSkirmish())throw Error('Campaign leak');gameMode='multiplayer';if(isPacedSkirmish())throw Error('Multiplayer leak');}`,env);
console.log('PASS: both factions × HQ/defense × all difficulties; faster opening, passable unique deployments, dominance ticks/reset/victory, late HQ damage, cache rewards once, waves once, AI and mode isolation');

vm.runInContext(`{
 gameMode='headquarters';playerFaction='nato';selectedStrategicSkill='intervention';selectedMap=Object.keys(MAPS)[0];initGame();
 for(const p of strongpoints.slice(0,3))p.owner='enemy';for(let n=2;n<=4;n++){turnNum=n;turn='player';resetTurnState();}
 if(!checkVictory()||!document.getElementById('victoryText').textContent.includes('패배'))throw Error('Enemy dominance not symmetric');
 initGame();skirmishPace.held.player=3;units.find(u=>u.type==='hq'&&u.owner==='player').hp=0;checkVictory();if(document.getElementById('victoryText').textContent==='거점 장악 승리!')throw Error('Destroyed HQ overruled');
 gameMode='defense';defenseDifficulty='very_easy';initGame();turn='enemy';turnNum=3;
 while(units.filter(u=>u.hp>0&&u.owner==='enemy'&&u.category!=='structure').length<18){const tile=findPaceTile(15,15);if(!tile)break;spawnUnit('shock','enemy',tile.x,tile.y);}
 const count=units.length;processPaceDefenseWave();if(units.length!==count)throw Error('Wave cap ignored');
}`,env);
console.log('PASS: symmetric enemy dominance, destroyed-HQ precedence and defense wave cap');
