// スキル画像のみの対応表。戦闘効果・数値は変更しない。
const CORRECTED_SKILL_ART={
  "대륙군 기갑 증원": {
    "image": "assets/skill-japan-armored-expansion-v2.svg",
    "reason": "일본 전차와 궤도 장갑차의 기갑 증원 행렬로 재구성"
  },
  "일본 대륙군 기갑 증원": {
    "image": "assets/skill-japan-armored-expansion-v2.svg",
    "reason": "장갑수송차와 전차가 함께 진입하는 기갑 증원 장면으로 재구성"
  },
  "일본 병참망 동원": {
    "image": "assets/skill-audit-japan-logistics-model.svg",
    "reason": "단순 상자 아이콘을 병참 수송차·보급 장부 장면으로 교체"
  },
  "대륙 병참 의료 지원": {
    "image": "assets/skill-audit-japan-medical-model.svg",
    "reason": "기본 구급상자 아이콘을 야전 의료소와 환자 침상으로 교체"
  },
  "중국 해방군 총동원": {
    "image": "assets/skill-audit-china-mobilization-model.svg",
    "reason": "일반 보병 얼굴 아이콘을 두 개 보병 편성으로 교체"
  },
  "중국 후방 군수 지원": {
    "image": "assets/skill-audit-china-logistics-model.svg",
    "reason": "단순 상자 아이콘을 후방 보급·장부·자금으로 교체"
  },
  "국가안전부 군 현대화": {
    "image": "assets/skill-china-dp28-model.svg",
    "reason": "보병 얼굴 대신 효과에 명시된 DP-28 지원 그림으로 연결"
  },
  "트레슈코프의 군제개혁": {
    "image": "assets/skill-audit-military-reform-model.svg",
    "reason": "전차 정비 그림에만 의존하던 구도를 지상군 작전 계획으로 교체"
  },
  "에르하르트의 경제개혁": {
    "image": "assets/skill-audit-economic-reform-model.svg",
    "reason": "경제개혁에 잘못 사용된 참호 보병 그림을 공장·회계 장부·자금으로 교체"
  },
  "야전 의무 지원": {
    "image": "assets/skill-audit-vietnam-field-medicine-model.svg",
    "reason": "단순 구급상자 아이콘을 야전 의료소와 치료 장면으로 교체"
  },
  "중공군 포위 예비대": {
    "image": "assets/skill-audit-china-winter-reserves-model.svg",
    "reason": "일반 철모 보병을 방한복과 겨울 모자를 갖춘 두 편성으로 교체"
  },
  "대한민국 특전사 파견": {
    "image": "assets/skill-audit-rok-special-detachment-model.svg",
    "reason": "대규모 증원과 같은 그림을 쓰던 한 개 부대 파견을 단일 특전사 중심으로 구분"
  },
  "영국 야전병원": {
    "image": "assets/skill-audit-british-field-hospital-model.svg",
    "reason": "노획 의약품 상자 그림을 영국 야전병원으로 교체"
  },
  "프랑스 기동정찰 지원": {
    "image": "assets/skill-audit-french-recon-model.svg",
    "reason": "전투기·전차 그림을 실제 증원 유닛인 정찰보병 두 편성으로 교체"
  },
  "서독 기갑 정비대": {
    "image": "assets/skill-audit-west-german-repair-model.svg",
    "reason": "슈페어 세계관 전차 그림을 서독 기갑 정비와 회수 장면으로 분리"
  },
  "연합군 포병 증원": {
    "image": "assets/skill-allied-barrage-v2.svg",
    "reason": "복좌기·조준 장치·포다리·준비탄을 갖춘 견인포의 동시 사격 장면으로 재구성"
  },
  "스페츠나츠 침투조": {
    "image": "assets/skill-audit-spetsnaz-team-model.svg",
    "reason": "북한 예비대와 같은 그림을 소련 특수부대 두 편성으로 구분"
  },
  "전선 의무지원": {
    "image": "assets/skill-audit-warsaw-field-medicine-model.svg",
    "reason": "노획 의약품 그림을 조약군 전선 의료소로 구분"
  },
  "전방 탄약 수송": {
    "image": "assets/skill-warsaw-ammo-convoy-v2-model.svg",
    "reason": "3축 군용 트럭의 운전실·적재함·탄약 상자와 고정 끈을 상세하게 재구성"
  },
  "폴란드 동원 예비대": {
    "image": "assets/skill-audit-polish-reserves-model.svg",
    "reason": "북한 예비대 그림을 폴란드 표식의 세 개 보병 편성으로 구분"
  },
  "기갑 회수·재투입": {
    "image": "assets/skill-audit-light-tank-recovery-model.svg",
    "reason": "중형전차 두 대 그림을 경전차 한 대와 회수 장비로 교체"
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
