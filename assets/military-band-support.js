// Shared, non-stacking infantry protection. All four bands use identical game rules.
(function () {
    const bands=new Set(militaryBandConcepts.map(b=>b.type));
    const allowed=()=>['headquarters','defense'].includes(gameMode);
    const aliveBand=owner=>units.some(u=>u.owner===owner&&u.hp>0&&bands.has(u.type));
    const protectedNow=u=>u?.hp>0&&u.category==='infantry'&&!bands.has(u.type)&&Number.isFinite(u.bandEncouragedRound)&&(
        u.owner==='player'?u.bandEncouragedRound===turnNum:
        (turn==='enemy'&&u.bandEncouragedRound===turnNum)||(turn==='player'&&u.bandEncouragedRound+1===turnNum)
    );
    for(const band of militaryBandConcepts){
        const d={name:band.name,country:band.country,category:'infantry',cost:150,hp:80,atk:0,move:3,range:1,minRange:1,visSize:21,sym:'♪',
            atkNote:'용기를 북돋으라 · 주변2칸 보병 피해 -15% · 3턴 재사용 · 진영당1개',
            description:'비전투 군악대 · 150G · 주변 2칸 아군 보병을 격려해 다음 아군 턴 시작 전까지 받는 피해 15% 감소. 사용 시 이동·행동 소모. 효과 중첩 불가. 진영당 군악대 1개.'};
        UNITS[band.type]=d;FACTION_UNIT_NAMES[band.faction][band.type]=band.name;
        if(band.faction==='nato')NATO_COALITION_UNITS[band.type]=d;else WARSAW_ADDED_UNITS[band.type]=d;
        Object.assign(band.skill,{status:'available',range:2,reduction:.15,cooldown:3});
        band.status='available';
        const candidate=COALITION_EXPANSION_CANDIDATES.find(c=>c.id===band.type);if(candidate)Object.assign(candidate,{status:'available',role:d.atkNote});
        const button=document.createElement('button');button.type='button';button.className='buy-btn';button.dataset.unitType=band.type;button.style.display='none';
        button.innerHTML='<span><span class="unit-name">'+band.name+'</span><span class="tag">용기를 북돋으라 · 진영당1개</span></span><span class="cost">150G</span>';
        button.onclick=()=>buyUnit(band.type);const panel=document.querySelector('.buy-section');(panel.querySelector('.buy-category[data-category="infantry"]')||panel).append(button);
    }
    const available=isUnitTypeAvailableToFaction;
    isUnitTypeAvailableToFaction=function(type,faction){
        const band=militaryBandConcepts.find(b=>b.type===type);
        if(!band)return available(type,faction);
        const group=faction===playerFaction?selectedBattleArmy:enemyBattleArmy;
        return allowed()&&band.faction===faction&&(!group||band.army===group);
    };
    const buy=buyUnit;
    buyUnit=function(type,...args){
        if(bands.has(type)&&(!isUnitTypeAvailableToFaction(type,playerFaction)||aliveBand('player'))){addLog('군악대는 선택한 편성에서 진영당 1개만 배치할 수 있습니다.','system');return;}
        return buy.call(this,type,...args);
    };
    // Preserve the progression/supply HP accessor and reduce every incoming HP loss
    // once, rather than multiplying reductions across different attack paths.
    function attach(unit){
        if(!unit||unit.category!=='infantry'||bands.has(unit.type)||unit.bandProtectionAttached)return unit;
        const descriptor=Object.getOwnPropertyDescriptor(unit,'hp');
        if(descriptor&&!descriptor.configurable)return unit;
        let stored=unit.hp;
        const read=()=>descriptor?.get?descriptor.get.call(unit):stored;
        const write=value=>{if(descriptor?.set)descriptor.set.call(unit,value);else stored=value;};
        Object.defineProperty(unit,'hp',{enumerable:true,configurable:true,get:read,set(value){
            const before=read();
            if(Number.isFinite(value)&&Number.isFinite(before)&&value<before&&allowed()&&protectedNow(unit)){
                value=before-Math.max(1,Math.round((before-value)*.85));
            }
            write(value);
        }});
        Object.defineProperty(unit,'bandProtectionAttached',{value:true,configurable:true});return unit;
    }
    const spawn=spawnUnit;spawnUnit=function(...args){return attach(spawn.apply(this,args));};
    units.forEach(attach);
    function targets(band){return units.filter(u=>u.owner===band.owner&&u.hp>0&&u.category==='infantry'&&!u.transportId&&!bands.has(u.type)&&Math.max(Math.abs(u.x-band.x),Math.abs(u.y-band.y))<=2);}
    function canUse(band){return !!band&&allowed()&&!gameOver&&!window.superEventFlow?.paused()&&bands.has(band.type)&&band.hp>0&&!band.transportId&&band.owner===turn&&(band.attacksUsed||0)===0&&turnNum>=(band.bandReadyRound||1)&&targets(band).length>0;}
    window.useBandEncouragement=function(id){
        const band=getUnitById(id);if(!canUse(band))return false;
        const recipients=targets(band);for(const unit of recipients){attach(unit);unit.bandEncouragedRound=turnNum;}
        band.bandReadyRound=turnNum+3;band.hasMoved=true;consumeAttack(band,true);
        addLog(getUnitDisplayName(band.type,band.owner)+' · 용기를 북돋으라! 보병 '+recipients.length+'개가 다음 아군 턴까지 받는 피해 15% 감소.',band.owner);
        render();updateUI();return true;
    };
    const update=updateUI;updateUI=function(...args){
        const result=update.apply(this,args),unit=getUnitById(selectedUnitId);
        for(const type of bands){const button=document.querySelector('[data-unit-type="'+type+'"]');if(button&&aliveBand('player')){button.disabled=true;button.title='진영당 군악대 1개 제한';}}
        if(unit?.owner==='player'&&unit.hp>0){const panel=document.getElementById('unitInfo');
            if(bands.has(unit.type)){
                const button=document.createElement('button');button.className='unit-action-btn';
                const wait=Math.max(0,(unit.bandReadyRound||1)-turnNum);
                button.textContent='♪ 용기를 북돋으라'+(wait?' · '+wait+'턴 대기':' · 주변 보병 '+targets(unit).length+'개');
                button.disabled=!canUse(unit);button.title='주변 2칸 · 피해 15% 감소 · 다음 아군 턴 시작까지 · 3턴 재사용 · 이동·행동 소모';button.onclick=()=>useBandEncouragement(unit.id);panel.append(button);
            }else if(protectedNow(unit)){const status=document.createElement('p');status.textContent='♪ 격려: 받는 피해 15% 감소 · 다음 아군 턴 시작까지';status.style.cssText='color:#d3c48b;font-size:12px';panel.append(status);}
        }
        return result;
    };
    const execute=executeAI;executeAI=function(...args){if(allowed()&&turn==='enemy'&&!gameOver)for(const band of units.filter(u=>u.owner==='enemy'&&bands.has(u.type)))if(canUse(band))useBandEncouragement(band.id);return execute.apply(this,args);};
    const production=chooseAIProduction;chooseAIProduction=function(...args){
        const choice=production.apply(this,args);if(!bands.has(choice))return choice;
        const faction=getFactionKeyForOwner('enemy');
        if(!aliveBand('enemy')&&isUnitTypeAvailableToFaction(choice,faction))return choice;
        return Object.keys(UNITS).find(type=>!bands.has(type)&&UNITS[type].category==='infantry'&&isUnitTypeAvailableToFaction(type,faction)&&gold.enemy>=getUnitPurchaseCost(type,'enemy'))||null;
    };
    organizePurchaseButtons();
})();
