const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
for(const protocol of ['http:','file:']){
 const nodes={},timeouts=[];function element(){return {hidden:true,open:false,src:'about:blank',textContent:'',setAttribute(){},getAttribute(k){return this[k]},appendChild(){},addEventListener(name,fn){this[name]=fn},remove(){this.removed=true},querySelector(){return element()}};}
 let config,played=0;const player={unMute(){},setVolume(){},playVideo(){played++},seekTo(){},pauseVideo(){},getPlayerState(){return 2}};
 const box={document:{createElement:element,getElementById:id=>nodes[id]??=element(),head:element(),querySelector:()=>null},window:{location:{protocol,origin:'http://127.0.0.1:8765'},YT:{Player:function(id,options){config=options;return player}}},hangangEventOverlay:element(),hangangEventStage:'decision',showHangangSuperEvent(){box.hangangEventStage='super'},closeHangangEvent(){box.hangangEventStage=null},maybeShowHangangDecision(){box.hangangEventStage='decision'},chooseHangangBridge(){box.hangangEventStage='blast'},setTimeout:fn=>timeouts.push(fn),encodeURIComponent};
 vm.createContext(box);vm.runInContext(fs.readFileSync('assets/hangang-event-music.js','utf8'),box);
 vm.runInContext('prepareHangangEventMusic()',box);assert.match(nodes.hangangMusicPlayer.src,/enablejsapi=1/);config.events.onReady();assert.equal(played,0);
 vm.runInContext('chooseHangangBridge(true)',box);assert.equal(played,0,'no hidden autoplay during explosion');
 vm.runInContext('showHangangSuperEvent()',box);assert.equal(played,1);assert.equal(vm.runInContext('hangangMusicPanel.open',box),true);
 config.events.onError({data:153});assert.match(nodes.hangangMusicStatus.textContent,/153.*launcher/);
 config.events.onAutoplayBlocked();assert.match(nodes.hangangMusicStatus.textContent,/차단/);nodes.hangangMusicToggle.click();assert.equal(played,2);
 vm.runInContext('closeHangangEvent()',box);assert.equal(vm.runInContext('hangangMusicWanted',box),false);
}
console.log('PASS: visible embed, origin, delayed playback until visible event, manual retry, autoplay/error messages and stop; actual audio requires browser verification');
