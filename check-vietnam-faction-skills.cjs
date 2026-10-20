const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const html=fs.readFileSync('cold-war-tank-game.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const ctx=new Proxy({}, {get(t,k){if(k.includes('Gradient'))return ()=>({addColorStop(){}});if(k==='measureText')return ()=>({width:30});return ()=>{}},set(){return true}});
function node(){return {style:{},dataset:{},value:'',textContent:'',innerHTML:'',classList:{add(){},remove(){},contains(){return false},toggle(){}},children:[],clientWidth:1000,clientHeight:800,width:900,height:900,scrollTop:0,scrollLeft:0,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:900}),closest(){return this},querySelector(){return node()},querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},addEventListener(){},appendChild(){},prepend(){},before(){},after(){},replaceChildren(){},pause(){},load(){},scrollTo(){},focus(){},getAttribute(){return null},canPlayType(){return ''}};}
const nodes={};const env={console,document:{getElementById:id=>nodes[id]??=node(),querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>node(),body:node(),head:node()},window:{innerHeight:1000,addEventListener(){},scrollTo(){},location:{search:'',href:'http://localhost',protocol:'http:'}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},getComputedStyle:()=>({maxHeight:'800px'}),URL,URLSearchParams,Image:class{},Audio:class{pause(){}},navigator:{},performance:{now:()=>0}};vm.createContext(env);
vm.runInContext(fs.readFileSync('assets/unit-models.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/korean-unit-models.js','utf8'),env);
for(const script of scripts)vm.runInContext(script,env);
// 외부 음원과 UI 스크롤은 테스트하지 않고 게임 초기화·모델·편성·구매 UI 경로를 실행한다.
vm.runInContext(fs.readFileSync('assets/korean-campaign.js','utf8'),env); vm.runInContext('organizePurchaseButtons = () => {};',env);

vm.runInContext(fs.readFileSync('assets/tonkin-scene.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/campaign-strategies.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/coalition-expansion.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/river-village-and-air-defense.js','utf8'),env);
for(const mission of [1,2,3,4,5])for(const side of ['nationalist','people'])vm.runInContext(`{
 gameMode='campaign';campaignId='vietnam_war';campaignMission=${mission};campaignSide='${side}';playerFaction=campaignSide==='nationalist'?'nato':'soviet';initCampaignGame();turn='player';gold.player=5000;
 const skills=getCampaignStrategies();if(skills.length!==2)throw Error('Wrong count');
 const fighter=getStrategyLivingUnits('player').find(u=>u.atk>0),target=getStrategyLivingUnits('enemy')[0],base=getEffectiveAtk(fighter,target);
 const attack=skills.find(s=>s.kind==='attack');campaignStrategyChoice.player=attack.id;if(!useCampaignStrategy(attack.id)||getEffectiveAtk(fighter,target)!==base+attack.amount||useCampaignStrategy(attack.id))throw Error('Attack/cooldown failed');
 const other=skills.find(s=>s.kind!=='attack');campaignStrategyChoice.player=other.id;
 if(other.kind==='heal'){fighter.hp=Math.max(1,fighter.maxHp-60);const hp=fighter.hp;if(!useCampaignStrategy(other.id)||fighter.hp!==Math.min(fighter.maxHp,hp+45))throw Error('Medical skill failed '+campaignMission+' '+campaignSide+' '+fighter.type+' '+fighter.hp+'/'+fighter.maxHp+' before '+hp+' ready '+JSON.stringify(campaignStrategyState.player));}
 else{const count=units.filter(u=>u.owner==='player'&&u.hp>0).length;const type=getStrategyReinforcementType(other,'player');if(!getCampaignRoster().includes(type)||!useCampaignStrategy(other.id)||units.filter(u=>u.owner==='player'&&u.hp>0).length!==count+2)throw Error('Reinforcements failed');if(campaignMission===3&&UNITS[type].category!=='infantry')throw Error('Shipboard wrong reinforcements');}

 campaignStrategyChoice.player=attack.id;turnNum=attack.cooldown+1;if(!canUseCampaignStrategy(attack.id))throw Error('Cooldown did not recover');turn='enemy';resetTurnState();executeAI();render();updateUI();
 initCampaignGame();if(Object.keys(campaignStrategyState.player).length)throw Error('Restart retained skill');
 if(campaignMission===3&&getCampaignStrategies().some(s=>/정글/.test(s.name)))throw Error('Shipboard labels incorrect');
}`,env);
console.log('PASS: Vietnam all five missions × both sides, two skills, attack effect, healing, legal reinforcements, cooldowns, AI, restart and shipboard labels');
