// 공식 Spotify Embed로 재생한다. 로그인/계정에 따라 미리듣기가 제공될 수 있다.
let hangangSpotifyController=null,hangangSpotifyApi=null,hangangSpotifyLoading=false;
let hangangSpotifyPaused=true,hangangSpotifyReady=false;
let hangangSpotifyWanted=false,hangangSpotifyGeneration=0;
let hangangMusicSource='spotify';
const hangangSourcePicker=document.createElement('label');
hangangSourcePicker.innerHTML='음악 서비스 <select id="hangangMusicSource" aria-label="음악 서비스"><option value="spotify">Spotify · 목포의 눈물</option><option value="youtube">KTV YouTube · 전체 곡</option></select>';
const hangangSpotifyPanel=document.createElement('div');hangangSpotifyPanel.id='hangangSpotifyPanel';
hangangSpotifyPanel.innerHTML='<div id="hangangSpotifyEmbed"></div><button type="button" id="hangangSpotifyPlay">▶ Spotify 재생</button><button type="button" id="hangangSpotifyPause">⏸ 정지</button><div id="hangangSpotifyStatus" role="status">재생 버튼을 눌러주세요. 로그인 상태에 따라 미리듣기로 재생됩니다.</div><a href="https://open.spotify.com/track/2yfIh4F94P8fwFoOJ2LKEf" target="_blank" rel="noopener">Spotify 앱에서 전체 곡 듣기</a>';
hangangMusicPanel.appendChild(hangangSourcePicker);hangangMusicPanel.appendChild(hangangSpotifyPanel);
function showHangangMusicSource(){
 const spotify=hangangMusicSource==='spotify';hangangSpotifyPanel.hidden=!spotify;
 document.getElementById('hangangMusicPlayer').hidden=spotify;
 document.getElementById('hangangMusicToggle').hidden=spotify;
 document.getElementById('hangangMusicStatus').hidden=spotify;
}
function setHangangSpotifyStatus(text){document.getElementById('hangangSpotifyStatus').textContent=text;}
function createHangangSpotifyController(){
 if(!hangangSpotifyApi||hangangSpotifyController)return;
 const generation=hangangSpotifyGeneration;
 hangangSpotifyApi.createController(document.getElementById('hangangSpotifyEmbed'),{uri:'spotify:track:2yfIh4F94P8fwFoOJ2LKEf',width:'100%',height:152},controller=>{
  if(generation!==hangangSpotifyGeneration){controller.destroy();return;}
  hangangSpotifyController=controller;
  controller.addListener('ready',()=>{if(generation!==hangangSpotifyGeneration)return;hangangSpotifyReady=true;setHangangSpotifyStatus('Spotify 연결 완료 · 자동 재생이 막히면 재생 버튼을 눌러주세요.');playWantedHangangSpotify();});
  controller.addListener('playback_update',event=>{
   hangangSpotifyPaused=event.data.isPaused;
   if(hangangMusicSource!=='spotify')return;
   const seconds=Math.floor((event.data.position||0)/1000);
   document.getElementById('hangangSpotifyStatus').dataset.position=String(event.data.position||0);
   document.getElementById('hangangSpotifyStatus').dataset.paused=String(event.data.isPaused);
   setHangangSpotifyStatus(event.data.isBuffering?'Spotify 불러오는 중…':`${hangangSpotifyPaused?'정지':'재생 중'} · ${seconds}초 · 계정에 따라 미리듣기`);
  });
 });
}
function playWantedHangangSpotify(){
 if(hangangSpotifyWanted&&hangangMusicSource==='spotify'&&hangangEventStage==='super'&&hangangSpotifyReady&&hangangSpotifyController)hangangSpotifyController.resume();
}
function prepareHangangSpotify(){
 hangangMusicPanel.hidden=false;hangangMusicPanel.open=false;showHangangMusicSource();
 if(!hangangSpotifyApi&&window.eventSpotifyApi)hangangSpotifyApi=window.eventSpotifyApi;
 if(hangangSpotifyApi){createHangangSpotifyController();return;}
 if(hangangSpotifyLoading)return;
 hangangSpotifyLoading=true;setHangangSpotifyStatus('Spotify 연결 중…');
 const previous=window.onSpotifyIframeApiReady;
 window.onSpotifyIframeApiReady=api=>{if(typeof previous==='function')previous(api);hangangSpotifyApi=api;if(!hangangMusicPanel.hidden)createHangangSpotifyController();};
 const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;
 script.onerror=()=>{hangangSpotifyLoading=false;script.remove();setHangangSpotifyStatus('Spotify 연결 실패 · 재생 버튼으로 다시 시도하거나 KTV를 선택하세요.');};
 document.head.appendChild(script);
 setTimeout(()=>{if(!hangangSpotifyReady&&hangangMusicSource==='spotify'&&!hangangMusicPanel.hidden)setHangangSpotifyStatus('Spotify 연결이 지연됩니다. 플레이어의 재생 버튼 또는 KTV를 이용하세요.');},10000);
}
document.getElementById('hangangSpotifyPlay').addEventListener('click',()=>{
 hangangSpotifyWanted=true;
 if(!hangangSpotifyController||!hangangSpotifyReady){prepareHangangSpotify();setHangangSpotifyStatus('연결을 준비하고 있습니다. 플레이어가 나타나면 다시 재생을 눌러주세요.');return;}
 hangangSpotifyController.resume();
});
document.getElementById('hangangSpotifyPause').addEventListener('click',()=>{hangangSpotifyWanted=false;hangangSpotifyController?.pause();});
const hangangYouTubePrepare=prepareHangangEventMusic,hangangYouTubeStart=startHangangEventMusic,hangangYouTubeStop=stopHangangEventMusic;
prepareHangangEventMusic=function(){if(hangangMusicSource==='spotify')prepareHangangSpotify();else{hangangYouTubePrepare();showHangangMusicSource();}};
startHangangEventMusic=function(){
 if(hangangMusicSource==='spotify'){hangangSpotifyWanted=true;prepareHangangSpotify();playWantedHangangSpotify();return;}
 hangangYouTubeStart();showHangangMusicSource();
};
stopHangangEventMusic=function(){
 hangangSpotifyWanted=false;hangangSpotifyGeneration++;
 if(hangangSpotifyController){hangangSpotifyController.pause();hangangSpotifyController.destroy();hangangSpotifyController=null;}
 hangangSpotifyReady=false;hangangSpotifyPaused=true;
 if(!document.getElementById('hangangSpotifyEmbed')){const placeholder=document.createElement('div');placeholder.id='hangangSpotifyEmbed';hangangSpotifyPanel.prepend(placeholder);}
 hangangYouTubeStop();
};
document.getElementById('hangangMusicSource').addEventListener('change',event=>{
 hangangSpotifyController?.pause();hangangYouTubeStop();hangangMusicSource=event.target.value;
 prepareHangangEventMusic();
 if(hangangEventStage==='super')startHangangEventMusic();
});
showHangangMusicSource();
