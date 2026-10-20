const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nodes={};function node(){return{src:'about:blank',dataset:{},hidden:true,textContent:'',innerHTML:'',before(){},appendChild(){},getAttribute(k){return this[k]},addEventListener(k,f){this[k]=f}};}
let configuration,plays=0,pauses=0,seeks=0;
const player={unMute(){},setVolume(){},playVideo(){plays++},pauseVideo(){pauses++},seekTo(){seeks++},getDuration(){return 132.541},isMuted(){return false}};
const box={document:{getElementById:id=>nodes[id]??=node(),createElement:node,head:node(),querySelector:()=>null},window:{location:{protocol:'http:',origin:'http://127.0.0.1:8765'},YT:{Player:function(id,c){configuration=c;return player}}},gameMode:'campaign',campaignId:'chinese_civil_war',gameOver:false,startFactionMusic(){box.stopFactionMusic()},stopFactionMusic(){},updateUI(){},encodeURIComponent};
vm.createContext(box);vm.runInContext(fs.readFileSync('assets/chinese-campaign-music.js','utf8'),box);
vm.runInContext("startFactionMusic('nato')",box);configuration.events.onReady();assert.equal(plays,1);assert(!('end' in configuration.playerVars));assert(!('endSeconds' in configuration.playerVars));
configuration.events.onStateChange({data:0,target:player});assert.equal(seeks,1);assert.equal(plays,2);
nodes.chineseMusicPause.click();const stopped=plays;configuration.events.onStateChange({data:0,target:player});assert.equal(plays,stopped);
nodes.chineseMusicPlay.click();assert.equal(plays,stopped+1);
box.stopFactionMusic();assert.equal(vm.runInContext('chineseMusicWanted',box),false);assert(vm.runInContext('chineseMusicPanel.hidden',box));
box.campaignId='korean_war';const previous=plays;box.startFactionMusic('nato');assert.equal(plays,previous);
console.log('PASS: whole-video configuration, autoplay, end-to-start loop, manual pause/resume, exit stop and campaign isolation');
