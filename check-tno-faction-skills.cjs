const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const html=fs.readFileSync('cold-war-tank-game.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const ctx=new Proxy({}, {get(t,k){if(k.includes('Gradient'))return ()=>({addColorStop(){}});if(k==='measureText')return ()=>({width:30});return ()=>{}},set(){return true}});
function node(){return {style:{},dataset:{},value:'',textContent:'',innerHTML:'',classList:{add(){},remove(){},contains(){return false},toggle(){}},children:[],clientWidth:1000,clientHeight:800,width:900,height:900,scrollTop:0,scrollLeft:0,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:900}),closest(){return this},querySelector(){return node()},querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},addEventListener(){},appendChild(){},prepend(){},before(){},replaceChildren(){},pause(){},load(){},scrollTo(){},focus(){},getAttribute(){return null},canPlayType(){return ''}};}
const nodes={};const env={console,document:{getElementById:id=>nodes[id]??=node(),querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>node(),body:node(),head:node()},window:{innerHeight:1000,addEventListener(){},scrollTo(){},location:{search:'',href:'http://localhost',protocol:'http:'}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},getComputedStyle:()=>({maxHeight:'800px'}),URL,URLSearchParams,Image:class{},Audio:class{pause(){}},navigator:{},performance:{now:()=>0}};vm.createContext(env);
vm.runInContext(fs.readFileSync('assets/unit-models.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/korean-unit-models.js','utf8'),env);
for(const script of scripts)vm.runInContext(script,env);
// 외부 음원과 UI 스크롤은 테스트하지 않고 게임 초기화·모델·편성·구매 UI 경로를 실행한다.
vm.runInContext(fs.readFileSync('assets/korean-campaign.js','utf8'),env); vm.runInContext('organizePurchaseButtons = () => {};',env);

vm.runInContext(fs.readFileSync('assets/tno-faction-skills.js','utf8'),env);
vm.runInContext(fs.readFileSync('assets/expanded-campaign-maps.js','utf8'),env);
for(const mission of [1,2,5])for(const side of ['nationalist','people'])vm.runInContext(`{
 gameMode='campaign';campaignId='new_order';campaignMission=${mission};campaignSide='${side}';playerFaction=campaignSide==='nationalist'?'nato':'soviet';initCampaignGame();gold.player=1000;turn='player';
 const fighter=units.find(u=>u.owner==='player'&&isTnoSkillGroundUnit(u));const target=units.find(u=>u.owner==='enemy'&&isTnoSkillGroundUnit(u));
 const initial=getEffectiveAtk(fighter,target),movement=getEffectiveMoveRange(fighter),incoming=getNormalAttackDamage(target,fighter);
 fighter.hp=Math.max(1,fighter.maxHp-60);
 const skills=getTnoSkills('player');if(skills.length!==2)throw Error('Wrong skill count');
 const before=gold.player;if(!useTnoFactionSkill(skills[0].id)||gold.player!==before-skills[0].cost||useTnoFactionSkill(skills[0].id))throw Error('Cost/cooldown failed');
 if(campaignSide==='nationalist'&&(getEffectiveAtk(fighter,target)!==Math.round(initial*1.2)||getEffectiveMoveRange(fighter)!==movement+1))throw Error('Mobile buff missing');
 if(campaignSide==='people'&&getNormalAttackDamage(target,fighter)!==Math.max(1,Math.round(incoming*.75)))throw Error('Hold missing');
 const hp=fighter.hp,coins=gold.player;useTnoFactionSkill(skills[1].id);
 if(gold.player!==coins+(campaignSide==='nationalist'?100:160)||fighter.hp>fighter.maxHp)throw Error('Supply invalid');
 if(campaignSide==='nationalist'&&fighter.hp!==Math.min(fighter.maxHp,hp+40))throw Error('Healing failed');
 turn='enemy';resetTurnState();if(campaignSide==='nationalist'&&getEffectiveAtk(fighter,target)!==initial)throw Error('Offturn attack buff persisted');
 if(campaignSide==='people'&&!tnoFactionSkillState.player.hold)throw Error('Defense expired early');executeAI();
 turn='player';turnNum++;resetTurnState();if(tnoFactionSkillState.player.hold||tnoFactionSkillState.player.mobile)throw Error('Buff not expired');
 initCampaignGame();if(Object.keys(tnoFactionSkillState.player.ready).length)throw Error('Restart retained cooldown');
 campaignMission=3;if(canUseTnoFactionSkill(skills[0].id))throw Error('Asia skill leaked');campaignId='korean_war';campaignMission=1;if(isTnoGermanSkillBattle())throw Error('Other campaign leaked');
}`,env);
console.log('PASS: both factions × missions 1/2/5, skill effects/costs/cooldowns, healing caps, turn duration, AI, restart and Asia/other campaign isolation');
