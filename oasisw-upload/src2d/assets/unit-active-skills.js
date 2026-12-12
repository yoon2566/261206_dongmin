// Manually indexed player actions, checked against unit action buttons and handlers.
// Passive bonuses, faction strategies and ordinary move/attack commands are omitted.
window.unitActiveSkills=[
 {name:'호위 대형',units:'루마니아 근위대',category:'support',cooldown:3,description:'본부전·방어전. 인접한 아군 보병 한 부대를 지정합니다. 다음 자기 턴 전까지 서로 붙어 있으면 한 번에 한해 피해의 절반을 대신 받습니다. 최대 35이며 근위대의 남은 체력을 넘지 않습니다. 공격 행동을 소모합니다.'},
 {name:'전선 교대',units:'헝가리 수도 방위대',category:'support',cooldown:3,description:'본부전·방어전. 아직 이동하지 않은 인접 아군 보병과 자리를 바꿉니다. 두 부대 모두 이동할 수 있어야 합니다. 양쪽의 이동을 소모하고 남은 공격은 유지합니다.'},
 {name:'통신 교란',units:'프랑스 제1해병공수연대 특수전조',category:'recon',cooldown:3,description:'본부전·방어전. 주변 3칸 안에 보이는 적 정찰 부대의 정찰 행동을 다음 자기 턴 시작까지 막습니다. 공격 행동을 소모합니다.'},
 {name:'유령 분대',units:'영국 SAS 특수전조',category:'recon',cooldown:3,description:'본부전·방어전. 주변 3칸 안의 빈 지상 칸에 가짜 표적을 자동 배치합니다. 2턴이 지나거나 공격을 한 번 받으면 사라집니다. 점령과 보급을 할 수 없고 이동을 막지 않습니다. 공격 행동을 소모합니다.'},
 {name:'수류탄',units:'제10충격보병사단',category:'combat',cooldown:3,description:'본부전·방어전. 인접한 적 보병 한 부대를 선택합니다. 게임 내 기본 피해는 45이며 엄폐 보정을 무시합니다. 호위 대형의 피해 분담은 적용됩니다. 공격 행동을 소모합니다.'},
 {name:'건물 층 이동',units:'시가지의 보병',category:'recon',description:'본부전·방어전. 이동과 공격이 가능한 보병에게 층 이동 버튼이 표시됩니다. 2층으로 올라가기와 1층으로 내려가기는 이동 행동을 소모합니다. 2층에서는 시야가 1칸 늘어납니다.'},
 {name:'도로 건설',units:'제12전투공병대대·제16전투공병대대 등 공병',category:'engineer',cost:15,description:'본부전·방어전의 싱글플레이 전용입니다. 이동이나 공격 전에 현재 칸 또는 인접한 평야·숲·언덕 중 한 칸을 도로로 바꿉니다. 첫 전투 튜토리얼에서는 사용할 수 없습니다.'},
 {name:'임시 벙커 설치',units:'베트남 인민군 특공공병대·베트콩 함정 공병',category:'engineer',cost:40,cooldown:4,description:'베트남 전쟁 1·2·4·5장. 현재 칸에 3턴 동안 요새 방어 효과를 부여합니다. 설치 가능한 지형에서 이동과 공격 전에 사용하며 해당 턴의 행동을 마칩니다.'},
 {name:'함정 탐지',units:'베트남 정부군 전투공병대',category:'engineer',description:'베트남 전쟁 4·5장. 주변 2칸 안의 적 함정을 다음 턴까지 표시합니다. 이동과 공격을 소모합니다. 함정 제거는 별도 행동입니다.'},
 {name:'대전차 돌격',units:'충격보병',category:'combat',cooldown:3,description:'2칸 안의 전차로 돌격. 공격 +30, 방어 20 무시. 이동·공격을 사용하기 전에 실행하며 행동을 소모합니다.'},
 {name:'기동 / 대전차 전환',units:'산악사단 기본형',category:'combat',description:'기동 모드와 대전차 모드를 전환합니다. 대전차 모드는 전차 공격 155·그 외 20·이동 1. 불가리아 산악사단의 상시 산악 특성과는 다른 스킬입니다.'},
 {name:'진지 변환 / 진지 해제',units:'구축전차',category:'combat',description:'진지를 전개하면 현재·최대 체력이 2배가 되고 이동할 수 없습니다. 다음 턴부터 진지를 해제해 기동 상태로 돌아갈 수 있습니다.'},
 {name:'기계화 돌격',units:'기계화 돌격 능력을 가진 소련 기계화부대',category:'combat',cooldown:3,description:'이번 턴 이동력 +2, 최대 2회 공격. 이동·공격 전에 발동합니다.'},
 {name:'헌터 킬러 기동',units:'M41A3',category:'combat',cooldown:3,description:'캠페인 전용 전투 스킬. 이번 턴 이동 +2, 전차 상대 공격 +45.'},
 {name:'경사장갑 방진',units:'59식 전차',category:'combat',cooldown:3,description:'캠페인 전용 전투 스킬. 이동할 수 없으며 다음 자기 턴까지 받는 피해가 50%로 줄어듭니다.'},
 {name:'고속 추적사격',units:'M42A1 더스터',category:'combat',cooldown:3,description:'캠페인 전용. 이번 턴 이동 +1, 대공 사거리 +1, 대공 공격 +50. 범위 안 항공 표적이 필요합니다.'},
 {name:'57mm 탄막사격',units:'ZSU-57-2',category:'combat',cooldown:3,description:'캠페인 전용. 이동 불가, 항공기만 2회 공격, 대공 공격 +60.'},
 {name:'사이드와인더 요격',units:'F-86F',category:'combat',cooldown:3,description:'캠페인 전용. 대공 사거리 +1, 대공 공격 +100.'},
 {name:'편대 급습',units:'J-5',category:'combat',cooldown:3,description:'캠페인 전용. 이번 턴 이동 +2, 항공기만 2회 공격.'},
 {name:'대전차 유도미사일 발사',units:'대전차 미사일 분대·M901 등 유도미사일 보유 부대',category:'combat',description:'사거리 안 전차를 지정해 방어를 무시하는 미사일을 발사합니다. 피해량·사거리·재장전은 장비별로 다릅니다. 이동·공격 전에 사용합니다.'},
 {name:'위장 / 위장 해제',units:'해병대·한국군 특수부대·베트콩 게릴라·공병',category:'recon',cooldown:3,description:'직접 해제할 때까지 위장 상태를 유지합니다. 정찰과 접근 탐지 등 전역별 탐지 규칙을 따릅니다.'},
 {name:'지속 위장 전개',units:'스페츠나츠',category:'recon',cooldown:4,description:'이동·공격 후에도 위장을 유지합니다. 적 정찰에는 일시적으로 탐지될 수 있습니다. 이동·공격 전에 전개합니다.'},
 {name:'전장 정찰',units:'정찰대·SAS·시시 정찰보병·마리네예거·제68 공수정찰대 등',category:'recon',cooldown:4,description:'숨겨진 적을 탐지해 위치를 2턴 동안 공개합니다. 이동·공격 행동을 소모합니다. 정찰로 공개되지 않는 전역별 예외는 유지됩니다.'},
 {name:'국경 정찰',units:'동독 국경정찰대',category:'recon',cooldown:4,description:'주변 2칸의 적 위치를 공개합니다. 행동을 소모하는 유닛 전용 정찰입니다.'},
 {name:'참호 설치',units:'참호보병',category:'engineer',description:'주변 1칸의 설치 가능한 지형에 야전 참호를 만듭니다. 이동·공격 전에 실행합니다.'},
 {name:'주변 3×3 평지화',units:'소련 공병대',category:'engineer',description:'주변의 제거 가능한 지형을 평지로 바꿉니다. 제거 대상이 있어야 하며 이동·공격 전에 사용합니다.'},
 {name:'긴급 야전수리',units:'소련 공병대',category:'support',cooldown:3,description:'수리 가능한 손상 차량을 선택해 체력 60을 회복합니다. 이동·공격 전에 사용합니다.'},
 {name:'교량 폭파',units:'캠페인 교량 폭파 공병',category:'engineer',description:'인접한 교량을 제거해 강으로 바꿉니다. 우회로와 보급 연결에도 영향을 줍니다.'},
 {name:'장애물 제거',units:'M32B1 공병제거차량',category:'engineer',description:'인접 교량·야전 참호 등 제거 가능한 장애물을 지정합니다.'},
 {name:'교량 설치',units:'인민 공병·MTU-12 교량전차',category:'engineer',description:'인접한 강에 교량을 설치해 지상부대가 통과할 길을 엽니다.'},
 {name:'교량 복구',units:'한국전쟁 공병대',category:'engineer',cost:35,description:'폭파된 한강 교량의 인접 구간 1칸을 복구합니다. 1구간당 35G가 필요합니다.'},
 {name:'무기고 폭약 설치',units:'인민 파괴공작대',category:'engineer',description:'인접 무기고에 폭약을 설치합니다. 다음 인민군 턴에 무기고에 고정 피해 20. 행동을 소모합니다.'},
 {name:'무기고 폭약 해체',units:'경찰대대',category:'engineer',description:'국공내전 첫 임무에서 인접 무기고의 폭약을 해체합니다. 공격 행동을 사용합니다.'},
 {name:'잔해 제거',units:'잔해 제거가 가능한 공병부대',category:'engineer',description:'인접한 전장 잔해를 선택해 제거합니다. 부대별 작업 가능 조건을 따릅니다.'},
 {name:'야전 보급',units:'군수지원대',category:'support',cooldown:2,description:'주변 3×3 범위의 손상 아군 체력을 50 회복합니다. 행동을 종료하며 최대 체력을 넘지 않습니다. 보급 고립 시 회복 제한을 받습니다.'},
 {name:'야전 치료',units:'미국 전투의무병·루마니아 야전의무병',category:'support',description:'인접한 부상 아군 보병 1개를 선택해 30HP 회복합니다. 차량 수리와 구별되는 의무병 행동입니다.'},
 {name:'베트남 야전 치료',units:'베트남 야전 의무대',category:'support',description:'인접 아군 보병의 체력을 50 회복하고, 인접 아군의 함정으로 인한 이동 불가를 해제합니다. 이동 후 치료 가능, 턴당 1회.'},
 {name:'주변 부대 보급',units:'보급 트럭·보급 헬기 등 이동 보급차량',category:'support',description:'적재된 보급품 1회분으로 범위 안 아군을 보급합니다. 적재량을 소진하면 본부 주변에서 재적재해야 합니다.'},
 {name:'용기를 북돋으라',units:'미국·영국·소련·동독 군악대',category:'support',cooldown:3,description:'주변 2칸 아군 보병이 다음 아군 턴 시작까지 받는 피해 15% 감소. 군악대의 이동·행동 소모. 효과 중첩 불가, 진영당 군악대 1개.'},
 {name:'특공(수류탄)',units:'한국전쟁 국군 대전차 특공대',category:'combat',cooldown:4,description:'한국전쟁 전용. 체력이 20 이상이고 공격 전이면 이동한 뒤에도 쓸 수 있습니다. 인접한 적 전차 중 체력이 가장 높은 유닛 하나에 130 피해를 주고 자신의 현재 체력 절반을 올림해 잃습니다. 사용 후 행동을 마칩니다.'},
 {name:'엄호 태세',units:'한국전쟁 국군 구형 장갑부대',category:'combat',cooldown:4,description:'한국전쟁 전용 방어 능력. 활성 중 일반 공격 피해를 65%로 줄여 받습니다. 이동·공격 행동을 소모합니다.'},
 {name:'산악 요새화',units:'무자헤딘 산악공병대',category:'engineer',cost:35,description:'산악·바위 엄폐호의 현재 칸을 요새화합니다. 지상 아군 방어 +20, 공병의 이동·공격 행동 소모.'},
 {name:'대전차 지뢰 설치',units:'무자헤딘 산악공병대',category:'engineer',cost:25,description:'인접한 빈 지상 칸에 대전차 지뢰를 설치합니다. 차량에 140피해, 해당 턴 행동 종료. 진영당 최대 8개.'},
 {name:'대전차 지뢰 제거',units:'무자헤딘 산악공병대',category:'engineer',description:'인접한 대전차 지뢰를 제거합니다. 공병의 이동·공격 행동을 소모합니다.'},
 {name:'돌다리 설치',units:'무자헤딘 산악공병대',category:'engineer',cost:60,description:'인접 강 칸에 보병·차량이 통과할 수 있는 돌다리를 놓습니다. 이동·공격 행동을 소모합니다.'},
 {name:'함정 설치 / 제거',units:'베트콩 함정 공병·베트남 정부군 전투공병대',category:'engineer',description:'베트남 전쟁 4·5장. 베트콩 공병은 전방 함정·나무 철퇴·대전차 지뢰 중 설치할 종류를 선택합니다. 정부군 전투공병대는 주변 함정 제거를 사용할 수 있습니다.'},
 {name:'자폭 실행',units:'자폭 민병대',category:'combat',description:'자신과 주변 3×3 범위의 지상 전투 유닛을 즉시 파괴합니다. 아군도 피해 대상이며 핵심 시설과 항공기는 제외됩니다. 이동 후 사용 가능합니다.'},
 {name:'사격 후 재이동',units:'재이동 가능한 자주포',category:'combat',description:'사격 후 재이동 가능한 상태에서 위치를 변경합니다. 일반 이동과 별도인 자주포의 진지 이탈 행동입니다.'},
 {name:'공중강하 투입',units:'공수대대·공수전차·불가리아 제68 공수정찰대',category:'deploy',description:'구매 시 빈 지상 칸을 선택해 강하합니다. 강하한 턴에는 이동 불가, 공격 가능. 현장 부대를 재강하시키는 기능이 아니라 신규 부대 투입입니다.'}
];

// 게임 안 백과사전과 별도 도감이 같은 검색 규칙과 표기를 쓴다.
window.unitSkillCatalog = {
    categories: {combat:'전투·전투 태세', recon:'정찰·위장', engineer:'공병·공작', support:'회복·지원', deploy:'병력 투입'},
    find(query, category = 'all') {
        const normalize = text => text.toLocaleLowerCase().replace(/\s+/g, '');
        const needle = normalize(query);
        return window.unitActiveSkills.filter(skill =>
            (category === 'all' || skill.category === category) &&
            [skill.name, skill.units, skill.description].some(text => normalize(text).includes(needle))
        );
    },
    tags(skill) {
        const tags = [];
        if (skill.cooldown) tags.push('재사용 ' + skill.cooldown + '턴');
        if (Number.isFinite(skill.cost)) tags.push('비용 ' + skill.cost + 'G');
        return tags;
    }
};
