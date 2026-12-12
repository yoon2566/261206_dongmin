// スキル画像のみの対応表。戦闘効果・数値は変更しない。
const CORRECTED_SKILL_ART={
  "야전 의무 지원": {
    "image": "assets/skill-plate-vn-field-care.svg",
    "reason": "단순 구급상자 아이콘을 야전 의료소와 치료 장면으로 교체"
  },
  "중공군 포위 예비대": {
    "image": "assets/skill-remodel-chosin-encirclement.svg",
    "reason": "일반 철모 보병을 방한복과 겨울 모자를 갖춘 두 편성으로 교체"
  },
  "한국 특전사 파견(가상)": {
    "image": "assets/skill-rok-special-airlift-v3.svg",
    "reason": "대규모 증원과 같은 그림을 쓰던 한 개 부대 파견을 단일 특전사 중심으로 구분"
  },
  "미국의 개입": {
    "image": "assets/skill-us-aid-credit-v4.svg",
    "reason": "미국 국기와 워싱턴의 의사당, 240G 지원 증서"
  },
  "미 해병대 증원": {
    "image": "assets/skill-marines-landing-v4.svg",
    "reason": "상륙정과 해병대원 두 명"
  },
  "근접항공지원": {
    "image": "assets/skill-close-air-flight-v4.svg",
    "reason": "구름 아래로 선회하는 항공기와 게임의 피해 범위 표시"
  },
  "공지전 교리": {
    "image": "assets/skill-airland-joint-v4.svg",
    "reason": "항공 편대와 기갑 부대의 합동 기동"
  },
  "한국 특전사 방어 증원(가상)": {
    "image": "assets/skill-rok-defence-post-v4.svg",
    "reason": "방어전 전용 한국 특전사 한 부대와 태극기"
  },
  "견고한 무쇠덩어리": {
    "image": "assets/skill-iron-reserve-v4.svg",
    "reason": "철도 하역장에 도착한 중형전차 한 대"
  },
  "우라 돌격": {
    "image": "assets/skill-ura-charge-v4.svg",
    "reason": "붉은 깃발을 따라 달리는 보병대"
  },
  "영국 야전병원": {
    "image": "assets/skill-british-field-ward-v4.svg",
    "reason": "영국 야전병원 병동에서 환자를 돌보는 의료진"
  },
  "프랑스 기동정찰 지원": {
    "image": "assets/skill-french-recon-patrol-v3.svg",
    "reason": "전투기·전차 그림을 실제 증원 유닛인 정찰보병 두 편성으로 교체"
  },
  "서독 기갑 정비대": {
    "image": "assets/skill-west-german-depot-v4.svg",
    "reason": "독일 국기와 차량 정비대원"
  },
  "연합군 포병 증원": {
    "image": "assets/skill-allied-arrival-v4.svg",
    "reason": "차량과 함께 도착하는 포병 증원 한 문"
  },
  "스페츠나츠 침투조": {
    "image": "assets/skill-audit-spetsnaz-team-model.svg",
    "reason": "북한 예비대와 같은 그림을 소련 특수부대 두 편성으로 구분"
  },
  "전선 의무지원": {
    "image": "assets/skill-warsaw-medic-transport-v2.svg",
    "reason": "들것을 옮기는 의무병과 후송 차량으로 영국 야전병원과 구분"
  },
  "전선 군수자금 지원": {
    "image": "assets/skill-warsaw-ammo-convoy-v2-model.svg",
    "reason": "3축 군용 트럭의 운전실·적재함·탄약 상자와 고정 끈을 상세하게 재구성"
  },
  "폴란드 동원 예비대": {
    "image": "assets/skill-polish-muster-rail-v3.svg",
    "reason": "북한 예비대 그림을 폴란드 표식의 세 개 보병 편성으로 구분"
  },
  "예비 경전차 투입": {
    "image": "assets/skill-armor-return-tow-v2.svg",
    "reason": "회수 차량의 귀환 장면으로 서독 기갑 정비대와 구분"
  },
  "공중 보급": {
    "image": "assets/skill-airdrop-v7-reference.svg",
    "reason": "수송기와 낙하산 보급 상자로 공중 보급을 표현"
  }
};
const correctedArtworkStrategies=getCampaignStrategies;
getCampaignStrategies=function(owner='player'){return correctedArtworkStrategies(owner).map(skill=>{const art=CORRECTED_SKILL_ART[skill.name];return art?{...skill,image:art.image,imageSize:'detailed'}:skill;});};
if(typeof SKIRMISH_EXTRA_SKILLS!=='undefined')for(const s of Object.values(SKIRMISH_EXTRA_SKILLS)){const art=CORRECTED_SKILL_ART[s.name];if(art)s.image=art.image.replace(/^assets\//,'');if(s.name==='프랑스 기동정찰 지원')s.description=s.description.replace('정찰차 2대','정찰대 2개');}
for(const card of document.querySelectorAll('#skillOverlay .skill-card, #sovietSkillOverlay .skill-card')){const name=card.querySelector('.fname')?.textContent?.trim(),art=CORRECTED_SKILL_ART[name];if(art){const img=card.querySelector('img');if(img){img.src=art.image;img.alt=name+' 스킬 그림';}}if(name==='프랑스 기동정찰 지원'){const text=card.querySelector('.skill-desc');if(text)text.textContent=text.textContent.replace('정찰차 2대','정찰대 2개');}}
