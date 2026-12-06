// 한강대교 폭발 슈퍼 이벤트 전용 음악. 일반 전투 음악과 분리한다.
let hangangMusicPlayer=null,hangangMusicReady=false,hangangMusicWanted=false;
const hangangMusicPanel=document.createElement('details');
hangangMusicPanel.className='hangang-event-music';hangangMusicPanel.hidden=true;
hangangMusicPanel.innerHTML='<summary>♪ 목포의 눈물 · 이난영</summary><iframe id="hangangMusicPlayer" title="목포의 눈물 · 이난영" width="260" height="200" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="about:blank"></iframe><button type="button" id="hangangMusicToggle">▶ 노래 재생</button><span id="hangangMusicStatus" role="status">음악 연결 중…</span> · <a href="https://www.youtube.com/watch?v=vyBFNsxThts" target="_blank" rel="noopener">KTV 아카이브에서 듣기</a>';
hangangEventOverlay.querySelector('.hangang-event-frame').appendChild(hangangMusicPanel);
function playHangangMusic(){
 if(!hangangMusicWanted||hangangEventStage!=='super'||!hangangMusicReady)return;
 hangangMusicPlayer.unMute();hangangMusicPlayer.setVolume(45);hangangMusicPlayer.playVideo();
}
function createHangangMusicPlayer(){
 if(hangangMusicPlayer||!window.YT?.Player)return;
 hangangMusicPlayer=new window.YT.Player('hangangMusicPlayer',{
  width:200,height:200,videoId:'vyBFNsxThts',
  playerVars:{playsinline:1,controls:1,loop:1,playlist:'vyBFNsxThts',rel:0,...(/^https?:$/.test(window.location.protocol)?{origin:window.location.origin}:{})},
  events:{onReady:()=>{hangangMusicReady=true;playHangangMusic();},
   onStateChange:event=>{document.getElementById('hangangMusicStatus').textContent=event.data===1?'재생 중 · 음소거 해제':'재생 버튼을 눌러 음악을 들을 수 있습니다.';document.getElementById('hangangMusicToggle').textContent=event.data===1?'⏸ 노래 정지':'▶ 노래 재생';},
   onAutoplayBlocked:()=>{hangangMusicPanel.open=false;document.getElementById('hangangMusicStatus').textContent='자동 재생이 차단되었습니다. 재생 버튼을 눌러주세요.';},
   onError:event=>{hangangMusicPanel.open=false;document.getElementById('hangangMusicStatus').textContent='YouTube 재생 오류 '+event.data+(event.data===153?' · HTML 직접 실행 대신 cold-war-tank-game-launcher.cmd로 열어주세요.':' · 아래 KTV 링크로 재생할 수 있습니다.');}}
 });
}
let hangangMusicApiRequested=false;
function prepareHangangEventMusic(){
 hangangMusicPanel.hidden=false;hangangMusicPanel.open=false;
 const frame=document.getElementById('hangangMusicPlayer');
 if(frame&&frame.getAttribute('src')==='about:blank'){
  const origin=/^https?:$/.test(window.location.protocol)?'&origin='+encodeURIComponent(window.location.origin):'';
  frame.src='https://www.youtube.com/embed/vyBFNsxThts?enablejsapi=1&playsinline=1&controls=1&rel=0'+origin;
 }
 if(window.location.protocol==='file:')document.getElementById('hangangMusicStatus').textContent='음악은 cold-war-tank-game-launcher.cmd로 실행하세요. HTML 직접 실행에서는 YouTube가 차단될 수 있습니다.';
 if(window.YT?.Player){createHangangMusicPlayer();return;}
 if(hangangMusicApiRequested)return;
 hangangMusicApiRequested=true;
 const previous=window.onYouTubeIframeAPIReady;
 window.onYouTubeIframeAPIReady=()=>{if(typeof previous==='function')previous();createHangangMusicPlayer();};
 if(!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')){
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=()=>{hangangMusicApiRequested=false;script.remove();document.getElementById('hangangMusicStatus').textContent='음악 연결 실패 · 다시 재생 버튼을 누르거나 영상의 ▶ 버튼을 이용하세요.';};document.head.appendChild(script);
  setTimeout(()=>{if(!hangangMusicReady&&hangangMusicPanel.hidden===false)document.getElementById('hangangMusicStatus').textContent=window.location.protocol==='file:'?'cold-war-tank-game-launcher.cmd로 실행하면 음악 연결을 재시도할 수 있습니다.':'연결이 지연되고 있습니다. 영상의 ▶ 버튼 또는 KTV 링크로 재생하세요.';},10000);
 }
}
function startHangangEventMusic(){
 const wasWanted=hangangMusicWanted;
 hangangMusicWanted=true;hangangMusicPanel.hidden=false;hangangMusicPanel.open=false;
 if(hangangMusicReady){if(!wasWanted)hangangMusicPlayer.seekTo(0,true);playHangangMusic();return;}
 prepareHangangEventMusic();
}
function stopHangangEventMusic(){
 hangangMusicWanted=false;hangangMusicPanel.hidden=true;
 if(hangangMusicReady){hangangMusicPlayer.pauseVideo();hangangMusicPlayer.seekTo(0,true);}
}
document.getElementById('hangangMusicToggle').addEventListener('click',()=>{
 if(!hangangMusicReady){startHangangEventMusic();document.getElementById('hangangMusicStatus').textContent='플레이어 연결 중입니다. 연결 후 재생 버튼을 눌러주세요.';return;}
 if(hangangMusicPlayer.getPlayerState()===1){hangangMusicWanted=false;hangangMusicPlayer.pauseVideo();}
 else{hangangMusicWanted=true;playHangangMusic();}
});
const hangangMusicOriginalShow=showHangangSuperEvent;
showHangangSuperEvent=function(){hangangMusicOriginalShow();if(hangangEventStage==='super')startHangangEventMusic();};
const hangangMusicOriginalClose=closeHangangEvent;
closeHangangEvent=function(reset=false){stopHangangEventMusic();return hangangMusicOriginalClose(reset);};

// 질문을 띄울 때 준비하고, 폭파 선택의 실제 클릭 안에서 재생을 시작한다.
const hangangMusicOriginalDecision=maybeShowHangangDecision;
maybeShowHangangDecision=function(){hangangMusicOriginalDecision();if(hangangEventStage==='decision')prepareHangangEventMusic();};
const hangangMusicOriginalChoose=chooseHangangBridge;
chooseHangangBridge=function(demolish){
 hangangMusicOriginalChoose(demolish);
 if(demolish&&hangangEventStage==='blast')startHangangEventMusic();
};
