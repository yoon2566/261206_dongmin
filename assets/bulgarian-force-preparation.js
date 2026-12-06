// Candidate design only: do not add purchase buttons, AI units or free deployments.
const BULGARIAN_FORCE_PREPARATION = {
    country:'bulgaria',coalition:'soviet',army:'general',status:'prepared',
    era:'후기 냉전',
    units:[
        {id:'planned_bg_mountain',name:'불가리아 산악사단',category:'infantry',role:'산악 기동·고지 방어 · 게임용 사단 편성',status:'planned'},
        {id:'planned_bg_bmp23',name:'불가리아군 BMP-23',category:'tank',role:'불가리아군 기계화 전력 · 기관포 보병지원 · 중전차 정면 교전 취약',status:'planned'},
        {id:'planned_bg_t72',name:'불가리아군 T-72',category:'tank',role:'불가리아군 도색·표식의 T-72 · 바르샤바 다목적군 전용 국가별 편성',status:'planned'}
    ]
};
window.bulgarianForcePreparation=BULGARIAN_FORCE_PREPARATION;
for(const candidate of BULGARIAN_FORCE_PREPARATION.units)COALITION_EXPANSION_CANDIDATES.push({
    ...candidate,country:'bulgaria',coalition:'soviet',army:'general'
});
