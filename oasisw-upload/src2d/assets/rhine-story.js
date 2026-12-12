// The two briefings are fiction. Keep them outside the news archive and save data.
(() => {
  const opening = {
    date: '1973년 10월 25일', place: '독일', heading: '전쟁의 불씨', subtitle: '무너진 데탕트',
    body: `
      <p>1968년 프라하. “두 번째 뮌헨은 없다. 우리 운명은 우리가 결정한다.” 체코슬로바키아의 군 장성들과 개혁파 정치인들은 소련의 간섭을 거부하고 독자 노선을 선언했다. 모스크바는 다른 동맹국들도 그 뒤를 따를까 두려워했다.</p>
      <p>1971년, 서베를린의 지위를 둘러싼 네 나라의 협상이 결렬됐다. 동독은 서독의 정치 활동을 주권 침해로 규정하고 서베를린으로 통하는 육로를 봉쇄했다. 동서 간 긴장 완화, 이른바 데탕트가 흔들리기 시작했다.</p>
      <p>1973년 10월, 제4차 중동전쟁으로 미국과 소련의 관계가 얼어붙었다. 25일에는 동서독 국경에서 총성이 울렸다. 양측 모두 상대가 먼저 쐈다고 주장했다.</p>
      <p>동독은 서독이 무력 통일에 나섰다며 소련에 지원을 요청했다. 바르샤바 조약군이 서독 국경을 넘자 북대서양조약기구(NATO)는 회원국 방어를 선언했다.</p>
      <strong>그날 밤, 풀다에서도 전투가 시작됐다.</strong>`,
    history: '실제로는 1971년 베를린 4개국 협정이 체결됐다. 체코슬로바키아의 독자 노선 선언과 협상 결렬, 1973년 유럽 전쟁은 게임의 가상 설정이다.',
    action: '진영 선택'
  };
  const geneva = {
    date: '1973년 10월 28일', place: '스위스 제네바', heading: '제네바 비밀 협정', subtitle: '인류의 마지막 약속',
    body: `
      <p>유럽에서 전쟁이 발발한 지 사흘이 지났다. 미국에서는 워터게이트 사건으로 닉슨 대통령의 입지가 흔들렸고, 소련에서는 강경파가 브레즈네프의 긴장 완화 정책을 실패로 몰아붙였다.</p>
      <p>프랑스에서는 반핵 시위가 전국으로 번졌다. 영국 의회에서는 미국의 결정에 영국 국민의 운명을 맡길 수 없다는 목소리가 커졌다.</p>
      <p>미국과 소련은 지난 6월 체결한 핵전쟁 방지 협정에 따라 긴급 협의에 나섰다. 제네바에 모인 미국·소련·영국·프랑스 대표들은 휴전에는 합의하지 못했다. 네 나라가 서명한 문서에는 세 조항이 남았다.</p>
      <dl>
        <dt>제1조</dt><dd>서명국은 이번 유럽 전쟁에서 핵무기를 사용하지 않는다.</dd>
        <dt>제2조</dt><dd>전쟁 중에도 외교 연락과 평화 협상을 계속한다.</dd>
        <dt>제3조</dt><dd>협정의 존재와 내용은 종전까지 비밀로 한다.</dd>
      </dl>
      <strong>제네바의 회담은 끝났다. 독일 전선에 휴전 명령은 오지 않았다.</strong>`,
    history: '실제 1973년 6월 미소 핵전쟁 방지 협정은 핵 충돌 위험이 있을 때 긴급 협의를 규정했다. 10월의 4개국 비밀 협정과 핵무기 불사용 약속은 창작이다.',
    action: '전투 결과 보기'
  };

  function showStory(story) {
    const dialog = document.createElement('dialog');
    dialog.id = 'rhineStory';
    dialog.setAttribute('aria-labelledby', 'rhineStoryTitle');
    dialog.innerHTML = `
      <style>
        #rhineStory{box-sizing:border-box;margin:auto;width:min(680px,94vw);max-width:none;max-height:92vh;max-height:92dvh;padding:0;
          background:#1a211f;color:#eeeadd;border:1px solid #9e8a60;box-shadow:0 20px 75px #000a;
          text-align:left;word-break:keep-all;overflow-wrap:anywhere;overflow:hidden;font-family:"Malgun Gothic",sans-serif}
        #rhineStory[open]{display:flex;flex-direction:column}
        #rhineStory::backdrop{background:rgba(5,10,12,.83)}
        #rhineStory article{padding:clamp(16px,4vw,32px);overflow-y:auto;overscroll-behavior:contain;line-height:1.72;
          font-size:clamp(14px,2.1vw,16px);scrollbar-color:#897c5e #19211e;outline-offset:-3px}
        #rhineStory header{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 14px;color:#d9c28c;
          border-bottom:1px solid #71674e;padding-bottom:10px;font-size:13px;font-weight:700}
        #rhineStory h2{display:flex;flex-wrap:wrap;gap:3px 14px;align-items:baseline;margin:18px 0 14px;
          font:700 clamp(24px,5vw,34px)/1.35 Batang,serif;color:#f8edce}
        #rhineStory small{font:600 15px/1.45 "Malgun Gothic",sans-serif;color:#c4b18a}
        #rhineStory p{margin:0 0 .85em}
        #rhineStory strong{color:#efd294}
        #rhineStory dl{display:grid;grid-template-columns:auto 1fr;gap:6px 13px;background:#e8dec6;
          margin:14px 0;padding:14px;color:#27281e;font-size:.96em}
        #rhineStory dt{color:#773e2e;font-weight:bold}
        #rhineStory dd{margin:0}
        #rhineStory aside{font-size:13px;line-height:1.6;border-top:1px solid #50594c;margin-top:18px;padding-top:12px;color:#bdc7bd}
        #rhineStory aside b{color:#e6d3a8;margin-right:8px}
        #rhineStory form{display:flex;flex:none;justify-content:space-between;align-items:center;gap:10px;padding:10px 5%;
          background:#111715;border-top:1px solid #524e3e;color:#c4c7b9;font-size:13px}
        #rhineStory button{background:#e0c48c;color:#211e16;min-height:44px;padding:8px 16px;
          border:1px solid #f5dfae;border-radius:4px;font:bold 15px "Malgun Gothic",sans-serif;cursor:pointer}
        #rhineStory button:hover{background:#f6dfae}
        #rhineStory button:focus-visible{outline:2px solid white;outline-offset:3px}
      </style>
      <article tabindex="0" aria-label="사건 기록">
        <header><span>라인 강을 넘어라 · 대체역사</span><span>${story.date} · ${story.place}</span></header>
        <h2 id="rhineStoryTitle">${story.heading}<small>${story.subtitle}</small></h2>
        ${story.body}
        <aside><b>실제 역사와의 차이</b>${story.history}</aside>
      </article>
      <form method="dialog"><span>제1장 · 풀다 방어선</span><button autofocus>${story.action}</button></form>`;
    document.body.appendChild(dialog);
    dialog.showModal();
    const article = dialog.querySelector('article');
    const hint = dialog.querySelector('form span');
    function updateHint() {
      const more = article.scrollHeight - article.scrollTop > article.clientHeight + 2;
      hint.textContent = more ? '아래로 더 읽기 ↓' : '제1장 · 풀다 방어선';
    }
    article.addEventListener('scroll', updateHint, {passive:true});
    window.addEventListener('resize', updateHint);
    updateHint();
    dialog.addEventListener('close', () => {
      window.removeEventListener('resize', updateHint);
      dialog.remove();
    }, {once:true});
  }

  // Leave the game's usual screens underneath, including campaign progress on defeat/victory.
  const selectFaction = openCampaignFactionSelect;
  openCampaignFactionSelect = function (...args) {
    const result = selectFaction(...args);
    if (campaignId === 'europe_total_war' && selectedCampaignMission === 1 &&
        document.getElementById('campaignFactionOverlay').classList.contains('show')) showStory(opening);
    return result;
  };
  const check = checkVictory;
  checkVictory = function (...args) {
    const wasOver = gameOver;
    const result = check(...args);
    if (!wasOver && gameOver && gameMode === 'campaign' && campaignId === 'europe_total_war' &&
        campaignMission === 1) showStory(geneva);
    return result;
  };
})();
