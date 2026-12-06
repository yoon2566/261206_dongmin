// 국공 내전 전용 YouTube 전체 영상. 샘플 길이 제한 없이 원본을 반복한다.
let chineseMusicPlayer=null,chineseMusicReady=false,chineseMusicWanted=false,chineseMusicApiLoading=false;
const chineseMusicVideo='QZObjyHX9H0';
const chineseMusicPanel=document.createElement('section');chineseMusicPanel.id='chineseMusicPanel';chineseMusicPanel.hidden=true;
chineseMusicPanel.innerHTML='<div style="color:#ead5a0;margin-bottom:7px">♪ 황하를 지켜라 · 국공 내전 배경음</div><iframe id="chineseMusicPlayer" title="황하를 지켜라 전체 영상" src="about:blank" width="300" height="200" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe><div><button id="chineseMusicPlay" type="button">▶ 재생</button><button id="chineseMusicPause" type="button">⏸ 정지</button></div><div id="chineseMusicStatus" role="status">YouTube 전체 영상 연결 중…</div><a href="https://www.youtube.com/watch?v=QZObjyHX9H0" target="_blank" rel="noopener">전체 원본 영상</a>';
document.getElementById('factionMusicLabel').before(chineseMusicPanel);
function isChineseMusicBattle(){return gameMode==='campaign'&&campaignId==='chinese_civil_war'&&!gameOver;}
function setChineseMusicStatus(text){document.getElementById('chineseMusicStatus').textContent=text;}
function playWantedChineseMusic(){
 if(!chineseMusicReady||!chineseMusicWanted||!isChineseMusicBattle())return;
 chineseMusicPlayer.unMute();chineseMusicPlayer.setVolume(45);chineseMusicPlayer.playVideo();
}
function createChineseMusicPlayer(){
 if(chineseMusicPlayer||!window.YT?.Player)return;
 chineseMusicPlayer=new window.YT.Player('chineseMusicPlayer',{
  videoId:chineseMusicVideo,width:300,height:200,
  playerVars:{controls:1,playsinline:1,loop:1,playlist:chineseMusicVideo,rel:0,...(/^https?:$/.test(window.location.protocol)?{origin:window.location.origin}:{})},
  events:{
   onReady:()=>{chineseMusicReady=true;setChineseMusicStatus('전체 영상 준비 완료 · 자동 재생이 막히면 ▶ 재생을 누르세요.');playWantedChineseMusic();},
   onStateChange:event=>{
    const status=document.getElementById('chineseMusicStatus');status.dataset.state=String(event.data);status.dataset.muted=String(event.target.isMuted());status.dataset.duration=String(event.target.getDuration());
    if(event.data===1)setChineseMusicStatus('황하를 지켜라 · 전체 영상 재생 중');
    else if(event.data===2)setChineseMusicStatus('일시정지 · ▶ 재생으로 이어 듣기');
    else if(event.data===0&&chineseMusicWanted&&isChineseMusicBattle()){event.target.seekTo(0,true);playWantedChineseMusic();}
   },
   onAutoplayBlocked:()=>setChineseMusicStatus('브라우저가 자동 재생을 막았습니다. ▶ 재생을 눌러주세요.'),
   onError:event=>setChineseMusicStatus('YouTube 오류 '+event.data+(event.data===153?' · 게임 실행기(.cmd)로 열어주세요.':' · 원본 영상 링크에서 재생할 수 있습니다.'))
  }
 });
}
function prepareChineseMusic(){
 const frame=document.getElementById('chineseMusicPlayer');
 if(frame.getAttribute('src')==='about:blank')frame.src='https://www.youtube.com/embed/'+chineseMusicVideo+'?enablejsapi=1&playsinline=1&controls=1&loop=1&playlist='+chineseMusicVideo+(/^https?:$/.test(window.location.protocol)?'&origin='+encodeURIComponent(window.location.origin):'');
 if(window.YT?.Player){createChineseMusicPlayer();return;}
 if(chineseMusicApiLoading)return;
 chineseMusicApiLoading=true;
 const previous=window.onYouTubeIframeAPIReady;
 window.onYouTubeIframeAPIReady=()=>{if(typeof previous==='function')previous();createChineseMusicPlayer();};
 if(!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')){
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=()=>{chineseMusicApiLoading=false;script.remove();setChineseMusicStatus('연결 실패 · ▶ 재생으로 재시도하거나 원본 영상 링크를 이용하세요.');};document.head.appendChild(script);
 }
}
document.getElementById('chineseMusicPlay').addEventListener('click',()=>{chineseMusicWanted=true;prepareChineseMusic();playWantedChineseMusic();});
document.getElementById('chineseMusicPause').addEventListener('click',()=>{chineseMusicWanted=false;chineseMusicPlayer?.pauseVideo?.();});
const chineseOriginalStartMusic=startFactionMusic,chineseOriginalStopMusic=stopFactionMusic;
startFactionMusic=function(faction){chineseOriginalStartMusic(faction);if(isChineseMusicBattle()){chineseMusicWanted=true;chineseMusicPanel.hidden=false;prepareChineseMusic();if(chineseMusicReady)chineseMusicPlayer.seekTo(0,true);playWantedChineseMusic();}};
stopFactionMusic=function(){chineseMusicWanted=false;chineseMusicPlayer?.pauseVideo?.();chineseMusicPanel.hidden=true;chineseOriginalStopMusic();};
const chineseOriginalMusicUpdate=updateUI;
updateUI=function(){chineseOriginalMusicUpdate();chineseMusicPanel.hidden=!isChineseMusicBattle();if(gameOver){chineseMusicWanted=false;chineseMusicPlayer?.pauseVideo?.();}};
