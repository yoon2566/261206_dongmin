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
vm.runInContext(fs.readFileSync('assets/unit-passive-traits.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/coalition-expansion.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/nato-coalition-units.js','utf8'),env);
vm.runInContext(`{
 const types=Object.keys(NATO_COALITION_UNITS);
 if(types.length!==12)throw Error('Expected 12 additions');
 for(const country of ['west_germany','france','uk']){
  const roster=types.filter(t=>UNITS[t].country===country);
  if(roster.filter(t=>UNITS[t].category==='tank').length!==3||roster.filter(t=>UNITS[t].category==='infantry').length!==1)throw Error('Country composition wrong');
 }
 for(const mode of ['headquarters','defense','multiplayer']){
  gameMode=mode;
  for(const type of types)if(!isUnitTypeAvailableToFaction(type,'nato')||isUnitTypeAvailableToFaction(type,'soviet'))throw Error('Availability '+type);
 }
 for(const id of ['chinese_civil_war','korean_war','slovak_spring','new_order','vietnam_war'])for(let mission=1;mission<=5;mission++){
  gameMode='campaign';campaignId=id;campaignMission=mission;
  if(types.some(t=>isUnitTypeAvailableToFaction(t,'nato')))throw Error('Campaign leak');
 }
 gameMode='defense';playerFaction='nato';defenseDifficulty='very_easy';selectedStrategicSkill='intervention';selectedMap=Object.keys(MAPS)[0];initGame();turn='player';gameOver=false;gold.player=10000;
 for(const type of types){
  const before=units.length,funds=gold.player;buyUnit(type);
  const added=units.at(-1);if(units.length!==before+1||added.type!==type||gold.player!==funds-UNITS[type].cost)throw Error('Purchase or cost '+type);
  drawUnit(document.getElementById('gameCanvas').getContext('2d'),added);
  const zone=DEPLOY_ZONE.player,tile=getAllEmptyTiles().find(p=>TERRAIN[map[p.y][p.x].terrain].passable&&(p.x<zone.x1||p.x>zone.x2||p.y<zone.y1||p.y>zone.y2));if(!tile)throw Error('No staging tile');added.x=tile.x;added.y=tile.y;
 }
 if(new Set(units.filter(u=>u.hp>0).map(u=>u.x+','+u.y)).size!==units.filter(u=>u.hp>0).length)throw Error('Overlapping deployment');
 const count=units.length,funds=gold.player;playerFaction='soviet';for(const type of types)buyUnit(type);if(units.length!==count||gold.player!==funds)throw Error('Unauthorized faction bought additions');
 playerFaction='nato';gold.player=0;buyUnit(types[0]);if(units.length!==count||gold.player!==0)throw Error('Zero funds purchase');
 gold.player=1000;turn='enemy';buyUnit(types[0]);if(units.length!==count)throw Error('Purchased out of turn');
 turn='player';gameMode='campaign';buyUnit(types[0]);if(units.length!==count)throw Error('Bought in campaign');
 gameMode='headquarters';encyclopediaSelectedFaction='nato';
 for(const type of types){if(!isEncyclopediaFactionUnit(type,'nato')||isEncyclopediaFactionUnit(type,'soviet'))throw Error('Encyclopedia faction');openUnitDetail(type,UNITS[type].description);}
 const fr=units.find(u=>u.type==='nato_fr_special'),sas=units.find(u=>u.type==='nato_uk_sas'),rifle=units.find(u=>u.type==='nato_de_rifle');
 map[fr.y][fr.x].terrain=1;if(getTileDefenseBonus(fr,fr.x,fr.y)!==coalitionDefense(fr,fr.x,fr.y)+12)throw Error('Forest bonus');
 map[fr.y][fr.x].terrain=0;if(getTileDefenseBonus(fr,fr.x,fr.y)!==coalitionDefense(fr,fr.x,fr.y))throw Error('Forest bonus outside forest');
 if(!isReconUnit(sas)||isReconUnit(rifle))throw Error('Special/normal differentiation');
 if(!isLightArmoredTarget(units.find(u=>u.type==='nato_fr_amx13')))throw Error('Light armor classification');
 for(const unit of [fr,sas,rifle])if(canAttackTarget(unit,{category:'air'}))throw Error('Infantry attacks aircraft');
 gameMode='headquarters';playerFaction='soviet';initGame();gold.enemy=1000;
 for(let i=0;i<types.length;i++){turnNum=i;const pick=chooseAIProduction();if(pick!==types[i])throw Error('AI country rotation '+pick+' expected '+types[i]);}
 playerFaction='nato';if(NATO_COALITION_UNITS[chooseAIProduction()])throw Error('Warsaw AI buys NATO');
}`,env);
console.log('PASS: 12 additions, three tanks + infantry per country; modes/factions/campaign isolation, cost/deployment/buy guards, all models and encyclopedia details, forest/recon/AA rules and NATO AI rotation');
for(const faction of ['nato','soviet'])for(const mode of ['headquarters','defense'])vm.runInContext(`{
 gameMode='${mode}';playerFaction='${faction}';defenseDifficulty='very_easy';selectedStrategicSkill='intervention';selectedMap=Object.keys(MAPS)[0];initGame();gold.enemy=1000;
 for(let round=0;round<3&&!gameOver;round++){turn='enemy';executeAI();turnNum++;resetTurnState();render();updateUI();}
 if(units.some(u=>u.hp>0&&(!Number.isFinite(u.hp)||!inBounds(u.x,u.y))))throw Error('AI state invalid');
}`,env);
console.log('PASS: headquarters/defense both factions, three AI turns with normal combat paths');

