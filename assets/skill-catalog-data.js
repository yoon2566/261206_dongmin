window.skillCatalogData={
  "generated": "2026-11-22",
  "campaigns": {
    "chinese_civil_war": "국공 내전",
    "slovak_spring": "체코슬로바키아의 봄",
    "new_order": "신질서",
    "vietnam_war": "베트남 전쟁",
    "korean_war": "한국전쟁",
    "skirmish": "본부전·방어전",
    "soviet_afghan": "소련–아프가니스탄 전쟁",
    "europe_total_war": "라인 강을 넘어라",
    "middle_east_1973": "1973년 중동 전쟁",
    "unit": "군악대 유닛 스킬"
  },
  "entries": [
    {
      "id": "us_aid",
      "name": "후방 보급 분배",
      "kind": "resupply",
      "amount": 60,
      "cooldown": 4,
      "healing": 15,
      "image": "assets/skill-china-rear-supply-model.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"nationalist\",\"us_aid\",\"후방 보급 분배\",\"즉시 60G · 부상 보병 1개 +15HP\",4,\"assets/skill-china-rear-supply-model.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "nationalist",
      "sideName": "중화 정규군",
      "missions": [
        1,
        2,
        3
      ],
      "description": "즉시 60G · 부상 보병 1개 +15HP",
      "group": "strategy"
    },
    {
      "id": "national_rally",
      "name": "임시 방어진지",
      "kind": "defense",
      "amount": 8,
      "cooldown": 4,
      "image": "assets/skill-china-field-defense-model.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"nationalist\",\"national_rally\",\"임시 방어진지\",\"다음 자기 턴 시작까지 보병 방어 +8\",4,\"assets/skill-china-field-defense-model.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "nationalist",
      "sideName": "중화 정규군",
      "missions": [
        1,
        2,
        3
      ],
      "description": "다음 자기 턴 시작까지 보병 방어 +8",
      "group": "strategy"
    },
    {
      "id": "people_mobilize",
      "name": "소련의 경화기 지원",
      "kind": "infantryattack",
      "category": "infantry",
      "count": 3,
      "cooldown": 4,
      "amount": 10,
      "image": "assets/skill-china-dp28-model.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"people\",\"people_mobilize\",\"소련의 경화기 지원\",\"DP-28 경기관총 지원 · 이번 턴 보병 공격 +10\",4,\"assets/skill-china-dp28-model.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "people",
      "sideName": "인민군",
      "missions": [
        1,
        2,
        3
      ],
      "description": "DP-28 경기관총 지원 · 이번 턴 보병 공격 +10",
      "group": "strategy"
    },
    {
      "id": "soviet_at",
      "name": "노획 의약품",
      "kind": "fieldcare",
      "amount": 20,
      "cooldown": 4,
      "image": "assets/skill-china-captured-medicine-model.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"people\",\"soviet_at\",\"노획 의약품\",\"부상 보병 1개 +20HP · 본부·차량 제외\",4,\"assets/skill-china-captured-medicine-model.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "people",
      "sideName": "인민군",
      "missions": [
        1,
        2,
        3
      ],
      "description": "부상 보병 1개 +20HP · 본부·차량 제외",
      "group": "strategy"
    },
    {
      "id": "us_aid",
      "name": "미국의 군수 지원",
      "kind": "funds",
      "amount": 180,
      "cooldown": 4,
      "image": "assets/skill-china-us-logistics-model-v2.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"nationalist\",\"us_aid\",\"미국의 군수 지원\",\"즉시 180G 지원\",4,\"assets/skill-china-us-logistics-model-v2.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "nationalist",
      "sideName": "국민당군",
      "missions": [
        4,
        5
      ],
      "description": "즉시 180G 지원",
      "group": "strategy"
    },
    {
      "id": "national_rally",
      "name": "국민정부 총동원령",
      "kind": "attack",
      "amount": 25,
      "cooldown": 3,
      "image": "assets/skill-china-national-mobilization-model-v6.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"nationalist\",\"national_rally\",\"국민정부 총동원령\",\"이번 턴 전투 부대 공격 +25 · 대공 가능 여부 유지\",3,\"assets/skill-china-national-mobilization-model-v6.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "nationalist",
      "sideName": "국민당군",
      "missions": [
        4,
        5
      ],
      "description": "이번 턴 전투 부대 공격 +25 · 대공 가능 여부 유지",
      "group": "strategy"
    },
    {
      "id": "people_mobilize",
      "name": "해방구 병력 동원",
      "kind": "summon",
      "category": "infantry",
      "count": 3,
      "cooldown": 4,
      "image": "assets/skill-china-liberated-reinforcements-m4-v5-model.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"people\",\"people_mobilize\",\"해방구 병력 동원\",\"시위대 3개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-china-liberated-reinforcements-m4-v5-model.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "people",
      "sideName": "인민군",
      "missions": [
        4
      ],
      "description": "시위대 3개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "soviet_at",
      "name": "소련의 대전차 지원",
      "kind": "antitank",
      "amount": 35,
      "cooldown": 3,
      "image": "assets/skill-china-antitank-support-model-v2.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"people\",\"soviet_at\",\"소련의 대전차 지원\",\"이번 턴 보병의 전차 상대 공격 +35\",3,\"assets/skill-china-antitank-support-model-v2.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "people",
      "sideName": "인민군",
      "missions": [
        4,
        5
      ],
      "description": "이번 턴 보병의 전차 상대 공격 +35",
      "group": "strategy"
    },
    {
      "id": "people_mobilize",
      "name": "소련 전차대대 지원",
      "kind": "summon",
      "category": "tank",
      "count": 1,
      "cooldown": 5,
      "unitType": "ccw_soviet_t34",
      "image": "assets/skill-soviet-tank-battalion-v3-model.svg",
      "imageSize": "detailed",
      "key": "[\"chinese_civil_war\",\"people\",\"people_mobilize\",\"소련 전차대대 지원\",\"소련 지원 T-34-85 전차대대 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",5,\"assets/skill-soviet-tank-battalion-v3-model.svg\"]",
      "campaign": "chinese_civil_war",
      "side": "people",
      "sideName": "인민군",
      "missions": [
        5
      ],
      "description": "소련 지원 T-34-85 전차대대 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "free_broadcast",
      "name": "자유 방송의 격려",
      "kind": "heal",
      "amount": 40,
      "cooldown": 3,
      "image": "assets/skill-free-broadcast-model-v2.svg",
      "imageSize": "detailed",
      "key": "[\"slovak_spring\",\"nationalist\",\"free_broadcast\",\"자유 방송의 격려\",\"부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외\",3,\"assets/skill-free-broadcast-model-v2.svg\"]",
      "campaign": "slovak_spring",
      "side": "nationalist",
      "sideName": "체코슬로바키아 연방 개혁군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외",
      "group": "strategy"
    },
    {
      "id": "civil_supplies",
      "name": "공중 보급",
      "kind": "funds",
      "amount": 160,
      "cooldown": 4,
      "image": "assets/skill-airdrop-v7-reference.svg",
      "imageSize": "detailed",
      "key": "[\"slovak_spring\",\"nationalist\",\"civil_supplies\",\"공중 보급\",\"즉시 160G 지원\",4,\"assets/skill-airdrop-v7-reference.svg\"]",
      "campaign": "slovak_spring",
      "side": "nationalist",
      "sideName": "체코슬로바키아 연방 개혁군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "즉시 160G 지원",
      "group": "strategy"
    },
    {
      "id": "warsaw_armor",
      "name": "바르샤바 기갑 증원",
      "kind": "summon",
      "category": "tank",
      "count": 1,
      "cooldown": 5,
      "image": "assets/skill-warsaw-reinforcements-model.svg",
      "imageSize": "detailed",
      "key": "[\"slovak_spring\",\"people\",\"warsaw_armor\",\"바르샤바 기갑 증원\",\"PT-76 수륙전차 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",5,\"assets/skill-warsaw-reinforcements-model.svg\"]",
      "campaign": "slovak_spring",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "PT-76 수륙전차 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "coordinated_advance",
      "name": "합동 진격 명령",
      "kind": "move",
      "amount": 1,
      "cooldown": 3,
      "image": "assets/skill-warsaw-coordinated-advance-model.svg",
      "imageSize": "detailed",
      "key": "[\"slovak_spring\",\"people\",\"coordinated_advance\",\"합동 진격 명령\",\"이번 턴 지상군 이동 +1 · 이동 완료 부대는 행동 회복 없음\",3,\"assets/skill-warsaw-coordinated-advance-model.svg\"]",
      "campaign": "slovak_spring",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "이번 턴 지상군 이동 +1 · 이동 완료 부대는 행동 회복 없음",
      "group": "strategy"
    },
    {
      "id": "industrial_armor",
      "name": "슈페어파 기갑 재편",
      "kind": "summon",
      "category": "tank",
      "count": 1,
      "cooldown": 4,
      "key": "[\"new_order\",\"nationalist\",\"industrial_armor\",\"슈페어파 기갑 재편\",\"무장 보급차량 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-speer-armor-reform.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "슈페어 개혁파",
      "missions": [
        1,
        2
      ],
      "description": "무장 보급차량 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "image": "assets/skill-speer-armor-reform.svg",
      "group": "strategy"
    },
    {
      "id": "front_reorganize",
      "name": "개혁군 전선 재편",
      "kind": "heal",
      "amount": 40,
      "cooldown": 3,
      "key": "[\"new_order\",\"nationalist\",\"front_reorganize\",\"개혁군 전선 재편\",\"부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외\",3,\"assets/skill-front-reorganization.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "슈페어 개혁파",
      "missions": [
        1,
        2
      ],
      "description": "부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외",
      "image": "assets/skill-front-reorganization.svg",
      "group": "strategy"
    },
    {
      "id": "reserve_mobilize",
      "name": "보어만파 예비대 투입",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "cooldown": 4,
      "key": "[\"new_order\",\"people\",\"reserve_mobilize\",\"보어만파 예비대 투입\",\"보어만 당근위대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-bormann-reserves.svg\"]",
      "campaign": "new_order",
      "side": "people",
      "sideName": "보어만 보수파",
      "missions": [
        1,
        2
      ],
      "description": "보어만 당근위대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "image": "assets/skill-bormann-reserves.svg",
      "group": "strategy"
    },
    {
      "id": "war_industry",
      "name": "당 관료조직 장악",
      "kind": "funds",
      "amount": 180,
      "cooldown": 4,
      "key": "[\"new_order\",\"people\",\"war_industry\",\"당 관료조직 장악\",\"즉시 180G 지원 · 다음 2회 보급의 학생 사보타주 억제\",4,\"assets/skill-bormann-party-control.svg\"]",
      "campaign": "new_order",
      "side": "people",
      "sideName": "보어만 보수파",
      "missions": [
        1,
        2,
        5
      ],
      "description": "즉시 180G 지원 · 다음 2회 보급의 학생 사보타주 억제",
      "image": "assets/skill-bormann-party-control.svg",
      "group": "strategy"
    },
    {
      "id": "industrial_armor",
      "name": "대륙군 기갑 증원",
      "kind": "summon",
      "category": "tank",
      "count": 1,
      "preferredType": "tno_jp_61kai",
      "cooldown": 5,
      "image": "assets/skill-japan-armored-expansion-v2.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"nationalist\",\"industrial_armor\",\"대륙군 기갑 증원\",\"일본 61식 개량 전차 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",5,\"assets/skill-japan-armored-expansion-v2.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "일본제국 대륙주둔군",
      "missions": [
        3
      ],
      "description": "일본 61식 개량 전차 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "front_reorganize",
      "name": "일본 병참망 동원",
      "kind": "funds",
      "amount": 220,
      "cooldown": 5,
      "image": "assets/skill-audit-japan-logistics-model.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"nationalist\",\"front_reorganize\",\"일본 병참망 동원\",\"즉시 220G 지원\",5,\"assets/skill-audit-japan-logistics-model.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "일본제국 대륙주둔군",
      "missions": [
        3
      ],
      "description": "즉시 220G 지원",
      "group": "strategy"
    },
    {
      "id": "reserve_mobilize",
      "name": "국가안전부 군 현대화",
      "kind": "infantryattack",
      "amount": 25,
      "cooldown": 4,
      "image": "assets/skill-china-dp28-model.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"people\",\"reserve_mobilize\",\"국가안전부 군 현대화\",\"DP-28 경기관총 지원 · 이번 턴 보병 공격 +25\",4,\"assets/skill-china-dp28-model.svg\"]",
      "campaign": "new_order",
      "side": "people",
      "sideName": "중국 국민해방전선",
      "missions": [
        3
      ],
      "description": "DP-28 경기관총 지원 · 이번 턴 보병 공격 +25",
      "group": "strategy"
    },
    {
      "id": "war_industry",
      "name": "민족주의 고취",
      "image": "assets/skill-chiang-national-spirit-badge.svg",
      "kind": "infantrymove",
      "amount": 1,
      "cooldown": 4,
      "key": "[\"new_order\",\"people\",\"war_industry\",\"민족주의 고취\",\"이번 턴 보병 이동 +1 · 이동 완료 부대의 행동은 회복하지 않음\",4,\"assets/skill-chiang-national-spirit-badge.svg\"]",
      "campaign": "new_order",
      "side": "people",
      "sideName": "중국 국민해방전선",
      "missions": [
        3
      ],
      "description": "이번 턴 보병 이동 +1 · 이동 완료 부대의 행동은 회복하지 않음",
      "group": "strategy"
    },
    {
      "id": "industrial_armor",
      "name": "일본 대륙군 기갑 증원",
      "kind": "summon",
      "category": "tank",
      "count": 1,
      "cooldown": 4,
      "image": "assets/skill-japan-armored-expansion-v2.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"nationalist\",\"industrial_armor\",\"일본 대륙군 기갑 증원\",\"60식 장갑수송대 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-japan-armored-expansion-v2.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "일본제국 대륙주둔군",
      "missions": [
        4
      ],
      "description": "60식 장갑수송대 1개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "front_reorganize",
      "name": "대륙 병참 의료 지원",
      "kind": "heal",
      "amount": 40,
      "cooldown": 3,
      "image": "assets/skill-audit-japan-medical-model.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"nationalist\",\"front_reorganize\",\"대륙 병참 의료 지원\",\"부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외\",3,\"assets/skill-audit-japan-medical-model.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "일본제국 대륙주둔군",
      "missions": [
        4
      ],
      "description": "부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외",
      "group": "strategy"
    },
    {
      "id": "reserve_mobilize",
      "name": "중국 해방군 총동원",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "cooldown": 4,
      "image": "assets/skill-audit-china-mobilization-model.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"people\",\"reserve_mobilize\",\"중국 해방군 총동원\",\"중국 향토 보병대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-audit-china-mobilization-model.svg\"]",
      "campaign": "new_order",
      "side": "people",
      "sideName": "중국 국민해방전선",
      "missions": [
        4
      ],
      "description": "중국 향토 보병대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "war_industry",
      "name": "중국 후방 군수 지원",
      "kind": "funds",
      "amount": 180,
      "cooldown": 4,
      "image": "assets/skill-audit-china-logistics-model.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"people\",\"war_industry\",\"중국 후방 군수 지원\",\"즉시 180G 지원\",4,\"assets/skill-audit-china-logistics-model.svg\"]",
      "campaign": "new_order",
      "side": "people",
      "sideName": "중국 국민해방전선",
      "missions": [
        4
      ],
      "description": "즉시 180G 지원",
      "group": "strategy"
    },
    {
      "id": "industrial_armor",
      "name": "트레슈코프의 군제개혁",
      "kind": "tno_reform",
      "amount": 20,
      "cooldown": 4,
      "image": "assets/skill-audit-military-reform-model.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"nationalist\",\"industrial_armor\",\"트레슈코프의 군제개혁\",\"이번 턴 지상군 공격 +20% · 이동 +1 · 이동 완료 행동은 회복하지 않음\",4,\"assets/skill-audit-military-reform-model.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "슈페어 개혁파",
      "missions": [
        5
      ],
      "description": "이번 턴 지상군 공격 +20% · 이동 +1 · 이동 완료 행동은 회복하지 않음",
      "group": "strategy"
    },
    {
      "id": "front_reorganize",
      "name": "에르하르트의 경제개혁",
      "kind": "funds",
      "amount": 200,
      "cooldown": 4,
      "image": "assets/skill-audit-economic-reform-model.svg",
      "imageSize": "detailed",
      "key": "[\"new_order\",\"nationalist\",\"front_reorganize\",\"에르하르트의 경제개혁\",\"즉시 200G 지원\",4,\"assets/skill-audit-economic-reform-model.svg\"]",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "슈페어 개혁파",
      "missions": [
        5
      ],
      "description": "즉시 200G 지원",
      "group": "strategy"
    },
    {
      "id": "reserve_mobilize",
      "name": "클로퍼의 당 조직 동원",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "preferredType": "tno_bormann_guard",
      "cooldown": 5,
      "key": "[\"new_order\",\"people\",\"reserve_mobilize\",\"클로퍼의 당 조직 동원\",\"보어만 당근위대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",5,\"assets/skill-bormann-reserves.svg\"]",
      "campaign": "new_order",
      "side": "people",
      "sideName": "보어만 보수파",
      "missions": [
        5
      ],
      "description": "보어만 당근위대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "image": "assets/skill-bormann-reserves.svg",
      "group": "strategy"
    },
    {
      "id": "allied_fire",
      "name": "정부군 화력 강화",
      "kind": "attack",
      "amount": 15,
      "cooldown": 4,
      "image": "assets/skill-vn-government-fire-v2.svg",
      "imageSize": "detailed",
      "key": "[\"vietnam_war\",\"nationalist\",\"allied_fire\",\"정부군 화력 강화\",\"이번 턴 전투 부대 공격 +15 · 대공 가능 여부 유지\",4,\"assets/skill-vn-government-fire-v2.svg\"]",
      "campaign": "vietnam_war",
      "side": "nationalist",
      "sideName": "베트남 정부군",
      "missions": [
        1,
        2
      ],
      "description": "이번 턴 전투 부대 공격 +15 · 대공 가능 여부 유지",
      "group": "strategy"
    },
    {
      "id": "field_evacuation",
      "name": "프랑스제 무기 재활용",
      "kind": "infantryattack",
      "amount": 20,
      "cooldown": 4,
      "weaponName": "프랑스제 소총·기관단총 재보급",
      "image": "assets/skill-vn-french-arms-v2.svg",
      "imageSize": "detailed",
      "key": "[\"vietnam_war\",\"nationalist\",\"field_evacuation\",\"프랑스제 무기 재활용\",\"프랑스제 소총·기관단총 재보급 지원 · 이번 턴 보병 공격 +20\",4,\"assets/skill-vn-french-arms-v2.svg\"]",
      "campaign": "vietnam_war",
      "side": "nationalist",
      "sideName": "베트남 정부군",
      "missions": [
        1,
        2
      ],
      "description": "프랑스제 소총·기관단총 재보급 지원 · 이번 턴 보병 공격 +20",
      "group": "strategy"
    },
    {
      "id": "jungle_reinforce",
      "name": "소련의 중화기 지원",
      "kind": "infantryattack",
      "category": "infantry",
      "count": 2,
      "cooldown": 4,
      "amount": 20,
      "weaponName": "DShK 중기관총",
      "image": "assets/skill-vn-dshk-support-v2-model.svg",
      "imageSize": "detailed",
      "key": "[\"vietnam_war\",\"people\",\"jungle_reinforce\",\"소련의 중화기 지원\",\"DShK 중기관총 지원 · 이번 턴 보병 공격 +20\",4,\"assets/skill-vn-dshk-support-v2-model.svg\"]",
      "campaign": "vietnam_war",
      "side": "people",
      "sideName": "베트남 인민군·민족해방전선",
      "missions": [
        1,
        2
      ],
      "description": "DShK 중기관총 지원 · 이번 턴 보병 공격 +20",
      "group": "strategy"
    },
    {
      "id": "ambush_command",
      "name": "지주 타도",
      "kind": "funds",
      "amount": 100,
      "cooldown": 4,
      "image": "assets/skill-vn-land-reform-v2.svg",
      "imageSize": "detailed",
      "key": "[\"vietnam_war\",\"people\",\"ambush_command\",\"지주 타도\",\"즉시 100G 지원\",4,\"assets/skill-vn-land-reform-v2.svg\"]",
      "campaign": "vietnam_war",
      "side": "people",
      "sideName": "베트남 인민군·민족해방전선",
      "missions": [
        1,
        2,
        3
      ],
      "description": "즉시 100G 지원",
      "group": "strategy"
    },
    {
      "id": "allied_fire",
      "name": "미합중국의 강력한 지원",
      "kind": "resupply",
      "amount": 200,
      "cooldown": 4,
      "healing": 25,
      "image": "assets/skill-us-eagle-model.svg",
      "key": "[\"vietnam_war\",\"nationalist\",\"allied_fire\",\"미합중국의 강력한 지원\",\"즉시 200G · 부상 보병 1개 +25HP\",4,\"assets/skill-us-eagle-model.svg\"]",
      "campaign": "vietnam_war",
      "side": "nationalist",
      "sideName": "미 해군 강변기지 수비대",
      "missions": [
        3,
        4,
        5
      ],
      "description": "즉시 200G · 부상 보병 1개 +25HP",
      "group": "strategy"
    },
    {
      "id": "field_evacuation",
      "name": "강변기지 무기고 개방",
      "kind": "infantryattack",
      "amount": 25,
      "cooldown": 4,
      "weaponName": "기지 소총·기관총 재보급",
      "image": "assets/skill-vn-ship-armory-v2.svg",
      "imageSize": "detailed",
      "key": "[\"vietnam_war\",\"nationalist\",\"field_evacuation\",\"강변기지 무기고 개방\",\"기지 소총·기관총 재보급 지원 · 이번 턴 보병 공격 +25\",4,\"assets/skill-vn-ship-armory-v2.svg\"]",
      "campaign": "vietnam_war",
      "side": "nationalist",
      "sideName": "미 해군 강변기지 수비대",
      "missions": [
        3
      ],
      "description": "기지 소총·기관총 재보급 지원 · 이번 턴 보병 공격 +25",
      "group": "strategy"
    },
    {
      "id": "jungle_reinforce",
      "name": "기습 공격",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "cooldown": 4,
      "unitType": "vn_boarding_raider",
      "image": "assets/skill-vn-ambush-v2-model.svg",
      "imageSize": "detailed",
      "key": "[\"vietnam_war\",\"people\",\"jungle_reinforce\",\"기습 공격\",\"인민군 강변 기습대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-vn-ambush-v2-model.svg\"]",
      "campaign": "vietnam_war",
      "side": "people",
      "sideName": "베트남 인민군",
      "missions": [
        3
      ],
      "description": "인민군 강변 기습대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "field_evacuation",
      "name": "야전 의무 지원",
      "kind": "heal",
      "amount": 40,
      "cooldown": 4,
      "image": "assets/skill-audit-vietnam-field-medicine-model.svg",
      "imageSize": "detailed",
      "key": "[\"vietnam_war\",\"nationalist\",\"field_evacuation\",\"야전 의무 지원\",\"부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외\",4,\"assets/skill-audit-vietnam-field-medicine-model.svg\"]",
      "campaign": "vietnam_war",
      "side": "nationalist",
      "sideName": "미군·대한민국 파병군",
      "missions": [
        4,
        5
      ],
      "description": "부상 아군 최대 4개 +40HP · 체력 비율이 낮은 부대 우선 · 본부 제외",
      "group": "strategy"
    },
    {
      "id": "jungle_reinforce",
      "name": "미 제국주의 타도",
      "kind": "infantryattack",
      "category": "infantry",
      "count": 2,
      "cooldown": 4,
      "amount": 25,
      "weaponName": "보병 공세",
      "image": "assets/skill-vietnam-offensive.svg",
      "key": "[\"vietnam_war\",\"people\",\"jungle_reinforce\",\"미 제국주의 타도\",\"보병 공세 지원 · 이번 턴 보병 공격 +25\",4,\"assets/skill-vietnam-offensive.svg\"]",
      "campaign": "vietnam_war",
      "side": "people",
      "sideName": "베트콩·베트남 인민군",
      "missions": [
        4,
        5
      ],
      "description": "보병 공세 지원 · 이번 턴 보병 공격 +25",
      "group": "strategy"
    },
    {
      "id": "ambush_command",
      "name": "소비에트 연방의 '농기구' 지원",
      "kind": "equipment",
      "amount": 15,
      "cooldown": 4,
      "healing": 20,
      "image": "assets/skill-soviet-equipment.svg",
      "key": "[\"vietnam_war\",\"people\",\"ambush_command\",\"소비에트 연방의 '농기구' 지원\",\"AKM·RPK·RPG-7 장비 지원 · 이번 턴 보병 공격 +15 / 전차 상대 추가 +15 · 부상 보병 최대 4개 +20HP\",4,\"assets/skill-soviet-equipment.svg\"]",
      "campaign": "vietnam_war",
      "side": "people",
      "sideName": "베트콩·베트남 인민군",
      "missions": [
        4,
        5
      ],
      "description": "AKM·RPK·RPG-7 장비 지원 · 이번 턴 보병 공격 +15 / 전차 상대 추가 +15 · 부상 보병 최대 4개 +20HP",
      "group": "strategy"
    },
    {
      "id": "korean_allied_reinforce",
      "name": "반공주의 정서",
      "kind": "infantryattack",
      "amount": 20,
      "cooldown": 4,
      "image": "assets/skill-korea-anticommunist-model.svg",
      "key": "[\"korean_war\",\"nationalist\",\"korean_allied_reinforce\",\"반공주의 정서\",\"이번 턴 보병 공격 +20 · 전투 의지 고취\",4,\"assets/skill-korea-anticommunist-model.svg\"]",
      "campaign": "korean_war",
      "side": "nationalist",
      "sideName": "대한민국 국군",
      "missions": [
        1,
        2
      ],
      "description": "이번 턴 보병 공격 +20 · 전투 의지 고취",
      "group": "strategy"
    },
    {
      "id": "korean_field_support",
      "name": "미국의 주재무관",
      "kind": "resupply",
      "amount": 100,
      "healing": 20,
      "cooldown": 4,
      "image": "assets/skill-korea-us-adviser-jeep-v2-model.svg",
      "key": "[\"korean_war\",\"nationalist\",\"korean_field_support\",\"미국의 주재무관\",\"주재무관의 군수 조정 · +100G / 부상 보병 1개 +20HP\",4,\"assets/skill-korea-us-adviser-jeep-v2-model.svg\"]",
      "campaign": "korean_war",
      "side": "nationalist",
      "sideName": "대한민국 국군",
      "missions": [
        1,
        2
      ],
      "description": "주재무관의 군수 조정 · +100G / 부상 보병 1개 +20HP",
      "group": "strategy"
    },
    {
      "id": "northern_wave",
      "name": "기습 남침",
      "kind": "infantrymove",
      "amount": 1,
      "cooldown": 4,
      "image": "assets/skill-korea-surprise-invasion-v5.svg",
      "imageSize": "detailed",
      "key": "[\"korean_war\",\"people\",\"northern_wave\",\"기습 남침\",\"이번 턴 보병 이동 +1 · 이동 완료 부대는 행동 회복 없음\",4,\"assets/skill-korea-surprise-invasion-v5.svg\"]",
      "campaign": "korean_war",
      "side": "people",
      "sideName": "북한 인민군",
      "missions": [
        1,
        2
      ],
      "description": "이번 턴 보병 이동 +1 · 이동 완료 부대는 행동 회복 없음",
      "group": "strategy"
    },
    {
      "id": "mountain_march",
      "name": "중화의 지원",
      "kind": "infantryattack",
      "amount": 20,
      "cooldown": 4,
      "image": "assets/skill-korea-china-aid-model.svg",
      "key": "[\"korean_war\",\"people\",\"mountain_march\",\"중화의 지원\",\"경화기 상자 보급 · 이번 턴 보병 공격 +20 · 소총·기관단총·탄약 지원\",4,\"assets/skill-korea-china-aid-model.svg\"]",
      "campaign": "korean_war",
      "side": "people",
      "sideName": "북한 인민군",
      "missions": [
        1,
        2
      ],
      "description": "경화기 상자 보급 · 이번 턴 보병 공격 +20 · 소총·기관단총·탄약 지원",
      "group": "strategy"
    },
    {
      "id": "korean_allied_reinforce",
      "name": "미합중국의 개입",
      "kind": "resupply",
      "amount": 220,
      "healing": 35,
      "cooldown": 4,
      "image": "assets/skill-korea-us-intervention-model.svg",
      "key": "[\"korean_war\",\"nationalist\",\"korean_allied_reinforce\",\"미합중국의 개입\",\"군수 지원 +220G · 부상 보병 1개 +35HP\",4,\"assets/skill-korea-us-intervention-model.svg\"]",
      "campaign": "korean_war",
      "side": "nationalist",
      "sideName": "대한민국 국군",
      "missions": [
        3,
        4,
        5
      ],
      "description": "군수 지원 +220G · 부상 보병 1개 +35HP",
      "group": "strategy"
    },
    {
      "id": "korean_field_support",
      "name": "UN 연합군 결성",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "cooldown": 5,
      "image": "assets/skill-korea-un-formation-model.svg",
      "key": "[\"korean_war\",\"nationalist\",\"korean_field_support\",\"UN 연합군 결성\",\"UN 미군 소총분대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",5,\"assets/skill-korea-un-formation-model.svg\"]",
      "campaign": "korean_war",
      "side": "nationalist",
      "sideName": "대한민국 국군",
      "missions": [
        3,
        4,
        5
      ],
      "description": "UN 미군 소총분대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "northern_wave",
      "name": "전선 예비대 투입",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "cooldown": 4,
      "image": "assets/skill-korea-frontline-reserves-v2-model.svg",
      "imageSize": "detailed",
      "key": "[\"korean_war\",\"people\",\"northern_wave\",\"전선 예비대 투입\",\"인민군 보병중대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-korea-frontline-reserves-v2-model.svg\"]",
      "campaign": "korean_war",
      "side": "people",
      "sideName": "북한 인민군",
      "missions": [
        3,
        4
      ],
      "description": "인민군 보병중대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "mountain_march",
      "name": "포병 집중사격",
      "kind": "korean_artillery",
      "amount": 25,
      "cooldown": 4,
      "image": "assets/skill-korea-artillery-concentration-model.svg",
      "key": "[\"korean_war\",\"people\",\"mountain_march\",\"포병 집중사격\",\"이번 턴 포병 공격 +25 · 최소 사거리 유지\",4,\"assets/skill-korea-artillery-concentration-model.svg\"]",
      "campaign": "korean_war",
      "side": "people",
      "sideName": "북한 인민군",
      "missions": [
        3,
        4,
        5
      ],
      "description": "이번 턴 포병 공격 +25 · 최소 사거리 유지",
      "group": "strategy"
    },
    {
      "id": "northern_wave",
      "name": "중공군 포위 예비대",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "cooldown": 4,
      "image": "assets/skill-audit-china-winter-reserves-model.svg",
      "imageSize": "detailed",
      "key": "[\"korean_war\",\"people\",\"northern_wave\",\"중공군 포위 예비대\",\"중공군 동계 보병중대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",4,\"assets/skill-audit-china-winter-reserves-model.svg\"]",
      "campaign": "korean_war",
      "side": "people",
      "sideName": "중국 인민지원군",
      "missions": [
        5
      ],
      "description": "중공군 동계 보병중대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "af_partial_mobilization",
      "name": "부분 동원령 시작",
      "kind": "af_mobilize",
      "cooldown": 5,
      "image": "assets/skill-afghan-partial-mobilization.svg",
      "imageSize": "detailed",
      "key": "[\"soviet_afghan\",\"nationalist\",\"af_partial_mobilization\",\"부분 동원령 시작\",\"후방에 징집병 3개 무료 증원 · 빈 배치칸 3개 필요 · 도착 턴 행동 불가 · 생존 동원 병력 최대 6개\",5,\"assets/skill-afghan-partial-mobilization.svg\"]",
      "campaign": "soviet_afghan",
      "side": "nationalist",
      "sideName": "소련군 진격부대",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "후방에 징집병 3개 무료 증원 · 빈 배치칸 3개 필요 · 도착 턴 행동 불가 · 생존 동원 병력 최대 6개",
      "group": "strategy"
    },
    {
      "id": "af_second_great_game",
      "name": "제2차 그레이트 게임 시작",
      "kind": "af_great_game",
      "cooldown": 0,
      "once": true,
      "image": "assets/skill-afghan-second-great-game.svg",
      "imageSize": "detailed",
      "key": "[\"soviet_afghan\",\"nationalist\",\"af_second_great_game\",\"제2차 그레이트 게임 시작\",\"전투당 1회 · 즉시 200G · 2라운드 지상군 공격 +20% / 받는 피해 -20% · 공군·본부 제외\",0,\"assets/skill-afghan-second-great-game.svg\"]",
      "campaign": "soviet_afghan",
      "side": "nationalist",
      "sideName": "소련군 진격부대",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "전투당 1회 · 즉시 200G · 2라운드 지상군 공격 +20% / 받는 피해 -20% · 공군·본부 제외",
      "group": "strategy"
    },
    {
      "id": "af_covert_us_aid",
      "name": "미국의 비밀스러운 지원",
      "kind": "af_covert",
      "cooldown": 5,
      "image": "assets/skill-afghan-covert-aid-model.svg",
      "imageSize": "detailed",
      "key": "[\"soviet_afghan\",\"people\",\"af_covert_us_aid\",\"미국의 비밀스러운 지원\",\"200G + RPG반·DShK 방공반 각1개 · 1986년 이후 DShK 대신 스팅어 · 도착 턴 행동 불가 · 생존 지원 병력 최대4개\",5,\"assets/skill-afghan-covert-aid-model.svg\"]",
      "campaign": "soviet_afghan",
      "side": "people",
      "sideName": "무자헤딘 저항세력",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "200G + RPG반·DShK 방공반 각1개 · 1986년 이후 DShK 대신 스팅어 · 도착 턴 행동 불가 · 생존 지원 병력 최대4개",
      "group": "strategy"
    },
    {
      "id": "af_graveyard_of_empires",
      "name": "제국의 무덤",
      "kind": "af_graveyard",
      "cooldown": 6,
      "image": "assets/skill-afghan-graveyard-model.svg",
      "imageSize": "detailed",
      "key": "[\"soviet_afghan\",\"people\",\"af_graveyard_of_empires\",\"제국의 무덤\",\"6턴마다 재사용 · 발동 당시 숲·능선·바위 엄폐호의 보병만 2라운드 강화 · 이동+2 / 피해-40% · 각자 첫 지상 공격+70%(차량 상대 대신+100%) · 평지에서 효과 없음 · 항공·본부 공격 강화 없음 · 사격 시 은신 노출은 유지\",6,\"assets/skill-afghan-graveyard-model.svg\"]",
      "campaign": "soviet_afghan",
      "side": "people",
      "sideName": "무자헤딘 저항세력",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "6턴마다 재사용 · 발동 당시 숲·능선·바위 엄폐호의 보병만 2라운드 강화 · 이동+2 / 피해-40% · 각자 첫 지상 공격+70%(차량 상대 대신+100%) · 평지에서 효과 없음 · 항공·본부 공격 강화 없음 · 사격 시 은신 노출은 유지",
      "group": "strategy"
    },
    {
      "id": "rhine_joint_fire",
      "name": "연합 화력 조정",
      "kind": "extended_joint",
      "cooldown": 5,
      "description": "현재 턴 포병 공격 +20%·공격 항공기 공격 +10%",
      "image": "assets/beta-skill-reference-rhine_joint_fire.svg?v=20261031-depth-3",
      "imageSize": "detailed",
      "key": "[\"europe_total_war\",\"nationalist\",\"rhine_joint_fire\",\"연합 화력 조정\",\"현재 턴 포병 공격 +20%·공격 항공기 공격 +10%\",5,\"assets/beta-skill-reference-rhine_joint_fire.svg?v=20261031-depth-3\"]",
      "campaign": "europe_total_war",
      "side": "nationalist",
      "sideName": "NATO 연합군",
      "missions": [
        1,
        2,
        3,
        5
      ],
      "group": "strategy"
    },
    {
      "id": "rhine_field_repair",
      "name": "기갑 긴급 정비",
      "kind": "extended_repair",
      "cooldown": 5,
      "description": "부상 차량 최대 2개 체력 40 회복·탄약 1 보충 · 보급 단절 회복 제한 적용",
      "image": "assets/beta-skill-reference-rhine_field_repair.svg?v=20261031-photo-reference-2",
      "imageSize": "detailed",
      "key": "[\"europe_total_war\",\"nationalist\",\"rhine_field_repair\",\"기갑 긴급 정비\",\"부상 차량 최대 2개 체력 40 회복·탄약 1 보충 · 보급 단절 회복 제한 적용\",5,\"assets/beta-skill-reference-rhine_field_repair.svg?v=20261031-photo-reference-2\"]",
      "campaign": "europe_total_war",
      "side": "nationalist",
      "sideName": "NATO 연합군",
      "missions": [
        1,
        2,
        3,
        5
      ],
      "group": "strategy"
    },
    {
      "id": "rhine_mass_advance",
      "name": "기갑 제대 돌파",
      "kind": "extended_armor",
      "cooldown": 5,
      "description": "현재 턴 전투 차량 공격 +10%·이동 +1 · 이미 이동한 부대 행동 회복 없음",
      "image": "assets/beta-skill-reference-rhine_mass_advance.svg?v=20261101-tank-riders-2",
      "imageSize": "detailed",
      "key": "[\"europe_total_war\",\"people\",\"rhine_mass_advance\",\"기갑 제대 돌파\",\"현재 턴 전투 차량 공격 +10%·이동 +1 · 이미 이동한 부대 행동 회복 없음\",5,\"assets/beta-skill-reference-rhine_mass_advance.svg?v=20261101-tank-riders-2\"]",
      "campaign": "europe_total_war",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "group": "strategy"
    },
    {
      "id": "rhine_artillery",
      "name": "돌파 준비 사격",
      "kind": "extended_barrage",
      "cooldown": 5,
      "description": "현재 턴 대공부대를 제외한 포병 공격 +25%",
      "image": "assets/beta-skill-reference-rhine_artillery.svg?v=20261101-battery-reference-2",
      "imageSize": "detailed",
      "key": "[\"europe_total_war\",\"people\",\"rhine_artillery\",\"돌파 준비 사격\",\"현재 턴 대공부대를 제외한 포병 공격 +25%\",5,\"assets/beta-skill-reference-rhine_artillery.svg?v=20261101-battery-reference-2\"]",
      "campaign": "europe_total_war",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "group": "strategy"
    },
    {
      "id": "rhine_joint_fire",
      "name": "집중 공습",
      "kind": "extended_air",
      "cooldown": 5,
      "description": "현재 턴 공격 항공기 공격력 +20%",
      "image": "assets/beta-skill-reference-rhine_joint_fire.svg?v=20261031-depth-3",
      "imageSize": "detailed",
      "key": "[\"europe_total_war\",\"nationalist\",\"rhine_joint_fire\",\"집중 공습\",\"현재 턴 공격 항공기 공격력 +20%\",5,\"assets/beta-skill-reference-rhine_joint_fire.svg?v=20261031-depth-3\"]",
      "campaign": "europe_total_war",
      "side": "nationalist",
      "sideName": "NATO 연합군",
      "missions": [
        4
      ],
      "group": "strategy"
    },
    {
      "id": "rhine_field_repair",
      "name": "공군 예비 예산",
      "kind": "funds",
      "cooldown": 5,
      "description": "즉시 180G 지원",
      "image": "assets/beta-skill-reference-rhine_field_repair.svg?v=20261031-photo-reference-2",
      "imageSize": "detailed",
      "amount": 180,
      "key": "[\"europe_total_war\",\"nationalist\",\"rhine_field_repair\",\"공군 예비 예산\",\"즉시 180G 지원\",5,\"assets/beta-skill-reference-rhine_field_repair.svg?v=20261031-photo-reference-2\"]",
      "campaign": "europe_total_war",
      "side": "nationalist",
      "sideName": "NATO 연합군",
      "missions": [
        4
      ],
      "group": "strategy"
    },
    {
      "id": "me_sky_spear",
      "name": "하늘의 창끝",
      "kind": "extended_air",
      "cooldown": 5,
      "description": "현재 턴 공격 항공기 공격력 +20% · 보급 헬기 제외",
      "image": "assets/extended-skill-middle_east_1973-nationalist-0.svg?v=20261028-reserve-9",
      "imageSize": "detailed",
      "key": "[\"middle_east_1973\",\"nationalist\",\"me_sky_spear\",\"하늘의 창끝\",\"현재 턴 공격 항공기 공격력 +20% · 보급 헬기 제외\",5,\"assets/extended-skill-middle_east_1973-nationalist-0.svg?v=20261028-reserve-9\"]",
      "campaign": "middle_east_1973",
      "side": "nationalist",
      "sideName": "이스라엘군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "group": "strategy"
    },
    {
      "id": "me_reserve_call",
      "name": "예비군 소집",
      "kind": "summon",
      "category": "infantry",
      "count": 2,
      "cooldown": 5,
      "image": "assets/extended-skill-middle_east_1973-nationalist-1.svg?v=20261028-reserve-9",
      "imageSize": "detailed",
      "key": "[\"middle_east_1973\",\"nationalist\",\"me_reserve_call\",\"예비군 소집\",\"이스라엘 소총보병대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개\",5,\"assets/extended-skill-middle_east_1973-nationalist-1.svg?v=20261028-reserve-9\"]",
      "campaign": "middle_east_1973",
      "side": "nationalist",
      "sideName": "이스라엘군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "description": "이스라엘 소총보병대 2개 무료 증원 · 후방 빈칸 필요 · 도착 턴 행동 불가 · 같은 스킬 생존 증원 최대 6개",
      "group": "strategy"
    },
    {
      "id": "me_low_fire",
      "name": "저공 화력 집중",
      "kind": "extended_low",
      "cooldown": 4,
      "description": "현재 턴 구형 기관포 헬기 대보병 공격 +30%·이동 +1 · 이동 완료 상태 유지",
      "image": "assets/extended-skill-middle_east_1973-people-0.svg?v=20261028-reserve-9",
      "imageSize": "detailed",
      "key": "[\"middle_east_1973\",\"people\",\"me_low_fire\",\"저공 화력 집중\",\"현재 턴 구형 기관포 헬기 대보병 공격 +30%·이동 +1 · 이동 완료 상태 유지\",4,\"assets/extended-skill-middle_east_1973-people-0.svg?v=20261028-reserve-9\"]",
      "campaign": "middle_east_1973",
      "side": "people",
      "sideName": "이집트·시리아군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "group": "strategy"
    },
    {
      "id": "me_golan_airdefense",
      "name": "골란의 방공망",
      "kind": "extended_aa",
      "cooldown": 5,
      "description": "현재 턴 대공부대 대항공 공격 +25% · 해당 부대 체력 20 회복",
      "image": "assets/extended-skill-middle_east_1973-people-1.svg?v=20261028-reserve-9",
      "imageSize": "detailed",
      "key": "[\"middle_east_1973\",\"people\",\"me_golan_airdefense\",\"골란의 방공망\",\"현재 턴 대공부대 대항공 공격 +25% · 해당 부대 체력 20 회복\",5,\"assets/extended-skill-middle_east_1973-people-1.svg?v=20261028-reserve-9\"]",
      "campaign": "middle_east_1973",
      "side": "people",
      "sideName": "이집트·시리아군",
      "missions": [
        1,
        2,
        3,
        4,
        5
      ],
      "group": "strategy"
    },
    {
      "key": "skirmish:nato:미국의 개입",
      "id": "intervention",
      "name": "미국의 개입",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "즉시 240G 지원 · 4턴마다 사용",
      "image": "assets/skill-nato-intervention-model.svg",
      "group": "strategy",
      "cooldown": 4
    },
    {
      "key": "skirmish:nato:미 해병대 증원",
      "id": "marines",
      "name": "미 해병대 증원",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "해병대 2개 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 5턴마다 사용",
      "image": "assets/skill-nato-marines-model.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:nato:근접항공지원",
      "id": "close_air_support",
      "name": "근접항공지원",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "4턴마다 사용 가능 · 중심 80 · 주변 40 방어 무시 피해 · 아군 전투부대 3칸 내 조준",
      "image": "assets/skill-nato-close-air-model.svg",
      "group": "strategy"
    },
    {
      "key": "skirmish:nato:공지전 교리",
      "id": "airland_battle",
      "name": "공지전 교리",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "4턴마다 사용 · 현재 턴 지속 · 항공기 공격력 +30% · 전차 이동력 +1 · 항공 타격 후 지상군 연계 공격 강화",
      "image": "assets/skill-nato-airland-model.svg",
      "group": "strategy"
    },
    {
      "key": "skirmish:nato:대한민국의 개입",
      "id": "rok_intervention",
      "name": "대한민국의 개입",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "특전사 1개 · 방어전 전용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 5턴마다 사용",
      "image": "assets/skill-rok-intervention-model.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:nato:대한민국 특전사 파견",
      "id": "rok_special_deployment",
      "name": "대한민국 특전사 파견",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "대한민국 특전사 1개 증원 · 5턴마다 사용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 후방 빈칸 필요",
      "image": "assets/skill-audit-rok-special-detachment-model.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:nato:영국 야전병원",
      "id": "british_medical",
      "name": "영국 야전병원",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "부상 보병 최대 4개 · 각각 45HP 회복 · 4턴마다 사용",
      "image": "assets/skill-audit-british-field-hospital-model.svg",
      "group": "strategy",
      "cooldown": 4
    },
    {
      "key": "skirmish:nato:프랑스 기동정찰 지원",
      "id": "french_recon",
      "name": "프랑스 기동정찰 지원",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "정찰대 2개 증원 · 5턴마다 사용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 후방 빈칸 필요",
      "image": "assets/skill-audit-french-recon-model.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:nato:서독 기갑 정비대",
      "id": "german_repair",
      "name": "서독 기갑 정비대",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "부상 차량 최대 3개 · 각각 60HP 회복 · 4턴마다 사용",
      "image": "assets/skill-audit-west-german-repair-model.svg",
      "group": "strategy",
      "cooldown": 4
    },
    {
      "key": "skirmish:nato:연합군 포병 증원",
      "id": "allied_artillery",
      "name": "연합군 포병 증원",
      "campaign": "skirmish",
      "side": "nationalist",
      "sideName": "NATO",
      "missions": [],
      "description": "후방에 견인포 1문 증원 · 빈칸 1개 필요 · 5턴마다 사용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 후방 빈칸 필요",
      "image": "assets/skill-allied-barrage-v2.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:soviet:플로이에슈티의 석유",
      "id": "ploiesti_oil",
      "name": "플로이에슈티의 석유",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "즉시 260G 지원 · 4턴마다 사용",
      "image": "assets/skill-soviet-ploiesti-oil.svg",
      "group": "strategy",
      "cooldown": 4
    },
    {
      "key": "skirmish:soviet:견고한 무쇠덩어리",
      "id": "iron_mass",
      "name": "견고한 무쇠덩어리",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "중형전차 1대 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 5턴마다 사용",
      "image": "assets/skill-soviet-iron-mass.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:soviet:우라 돌격",
      "id": "ura_assault",
      "name": "우라 돌격",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "3턴마다 사용 가능 · 현재 턴 모든 보병 공격력 +30 · 이동력 +1 · 비전투 공병은 공격 불가 유지",
      "image": "assets/skill-soviet-ura-assault.svg",
      "group": "strategy"
    },
    {
      "key": "skirmish:soviet:중화 대륙의 개입",
      "id": "china_intervention",
      "name": "중화 대륙의 개입",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "즉시 300G 지원 · 5턴마다 사용",
      "image": "assets/skill-soviet-china-intervention.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:soviet:스페츠나츠 침투조",
      "id": "spetsnaz_deployment",
      "name": "스페츠나츠 침투조",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "스페츠나츠 1개 증원 · 4턴마다 사용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 후방 빈칸 필요",
      "image": "assets/skill-audit-spetsnaz-team-model.svg",
      "group": "strategy",
      "cooldown": 4
    },
    {
      "key": "skirmish:soviet:전선 의무지원",
      "id": "warsaw_medical",
      "name": "전선 의무지원",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "부상 보병 최대 4개 · 각각 45HP 회복 · 4턴마다 사용",
      "image": "assets/skill-audit-warsaw-field-medicine-model.svg",
      "group": "strategy",
      "cooldown": 4
    },
    {
      "key": "skirmish:soviet:전방 탄약 수송",
      "id": "warsaw_supply",
      "name": "전방 탄약 수송",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "즉시 보급 자금 250G 확보 · 5턴마다 사용",
      "image": "assets/skill-warsaw-ammo-convoy-v2-model.svg",
      "group": "strategy",
      "cooldown": 5
    },
    {
      "key": "skirmish:soviet:폴란드 동원 예비대",
      "id": "polish_reserves",
      "name": "폴란드 동원 예비대",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "후방에 폴란드 동원소총중대 3개 증원 · 빈칸 3개 필요 · 4턴마다 사용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 후방 빈칸 필요",
      "image": "assets/skill-audit-polish-reserves-model.svg",
      "group": "strategy",
      "cooldown": 4
    },
    {
      "key": "skirmish:soviet:기갑 회수·재투입",
      "id": "warsaw_recovery",
      "name": "기갑 회수·재투입",
      "campaign": "skirmish",
      "side": "people",
      "sideName": "바르샤바 조약군",
      "missions": [],
      "description": "후방에 경전차 1대 증원 · 빈칸 1개 필요 · 3턴마다 사용 · 도착 턴 행동 불가 · 생존 증원 최대 6개 · 후방 빈칸 필요",
      "image": "assets/skill-audit-light-tank-recovery-model.svg",
      "group": "strategy",
      "cooldown": 3
    },
    {
      "id": "speer_mobile",
      "name": "기동 공세",
      "cost": 90,
      "cooldown": 4,
      "description": "이번 자기 턴 지상 전투부대 공격 +20% · 이동 +1",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "슈페어 개혁파",
      "missions": [
        1,
        2,
        5
      ],
      "group": "strategy",
      "image": ""
    },
    {
      "id": "speer_supply",
      "name": "군수 개혁",
      "cost": 0,
      "cooldown": 5,
      "description": "부상 지상 전투부대 최대 4개 +40HP · 보급 +100G",
      "campaign": "new_order",
      "side": "nationalist",
      "sideName": "슈페어 개혁파",
      "missions": [
        1,
        2,
        5
      ],
      "group": "strategy",
      "image": ""
    },
    {
      "id": "bormann_hold",
      "name": "방어선 고착",
      "cost": 80,
      "cooldown": 4,
      "description": "다음 자기 턴 시작까지 지상 전투부대 일반 공격 피해 -25%",
      "campaign": "new_order",
      "side": "people",
      "sideName": "보어만 보수파",
      "missions": [
        1,
        2,
        5
      ],
      "group": "strategy",
      "image": ""
    },
    {
      "id": "bormann_reserve",
      "name": "당 관료조직 장악",
      "cost": 0,
      "cooldown": 5,
      "description": "보급 +160G · 보병 +25HP · 다음 2회 보급의 학생 사보타주 억제",
      "campaign": "new_order",
      "side": "people",
      "sideName": "보어만 보수파",
      "missions": [
        1,
        2,
        5
      ],
      "group": "strategy",
      "image": ""
    },
    {
      "id": "encourage:band_us_pershing",
      "name": "용기를 북돋으라",
      "campaign": "unit",
      "sideName": "미 육군 군악대 「퍼싱스 오운」",
      "group": "strategy",
      "missions": [],
      "cooldown": 3,
      "cost": 0,
      "image": "",
      "description": "군악대 주변 2칸 아군 보병의 받는 피해 15% 감소 · 다음 아군 턴 시작까지 · 사용 시 이동·행동 소모 · 중첩 불가 · 군악대 구매 150G · 진영당1개"
    },
    {
      "id": "encourage:band_uk_coldstream",
      "name": "용기를 북돋으라",
      "campaign": "unit",
      "sideName": "영국 콜드스트림 근위군악대",
      "group": "strategy",
      "missions": [],
      "cooldown": 3,
      "cost": 0,
      "image": "",
      "description": "군악대 주변 2칸 아군 보병의 받는 피해 15% 감소 · 다음 아군 턴 시작까지 · 사용 시 이동·행동 소모 · 중첩 불가 · 군악대 구매 150G · 진영당1개"
    },
    {
      "id": "encourage:band_su_central",
      "name": "용기를 북돋으라",
      "campaign": "unit",
      "sideName": "소련 국방부 중앙군악대",
      "group": "strategy",
      "missions": [],
      "cooldown": 3,
      "cost": 0,
      "image": "",
      "description": "군악대 주변 2칸 아군 보병의 받는 피해 15% 감소 · 다음 아군 턴 시작까지 · 사용 시 이동·행동 소모 · 중첩 불가 · 군악대 구매 150G · 진영당1개"
    },
    {
      "id": "encourage:band_ddr_central",
      "name": "용기를 북돋으라",
      "campaign": "unit",
      "sideName": "동독 NVA 중앙군악대",
      "group": "strategy",
      "missions": [],
      "cooldown": 3,
      "cost": 0,
      "image": "",
      "description": "군악대 주변 2칸 아군 보병의 받는 피해 15% 감소 · 다음 아군 턴 시작까지 · 사용 시 이동·행동 소모 · 중첩 불가 · 군악대 구매 150G · 진영당1개"
    }
  ],
  "unitAbilities": [
    {
      "id": "ox_cart",
      "name": "북베트남 소달구지",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "비전투 / 이동4 / 포병 1개 수송 · 탑승·하차 후 포병 행동 종료 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "비전투 / 이동4 / 포병 1개 수송 · 탑승·하차 후 포병 행동 종료 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 70,
      "range": 1
    },
    {
      "id": "us_aircav",
      "name": "미 공중기병 보병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 150,
      "range": 2
    },
    {
      "id": "rok_tiger",
      "name": "맹호부대 보병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 160,
      "range": 2
    },
    {
      "id": "rok_whitehorse",
      "name": "백마부대 보병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 140,
      "range": 2
    },
    {
      "id": "rok_bluedragon",
      "name": "청룡부대 해병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "보병 전선 지원 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 180,
      "range": 2
    },
    {
      "id": "vc_guerrilla",
      "name": "베트콩 은신 유격대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "지속 은신 · 정찰에 탐지됨 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "지속 은신 · 정찰에 탐지됨 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 85,
      "range": 2
    },
    {
      "id": "vc_sapper",
      "name": "베트콩 함정 공병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "바닥 함정15G / 숲 철퇴25G / 도로 지뢰25G · 전방 최대3칸 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "바닥 함정15G / 숲 철퇴25G / 도로 지뢰25G · 전방 최대3칸 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 110,
      "range": 1
    },
    {
      "id": "uh1c",
      "name": "UH-1C 무장 휴이",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "고기동 지상 지원 · 수송 기능 없음",
      "summary": "고기동 지상 지원 · 수송 기능 없음",
      "passive": [],
      "cost": 260,
      "range": 2
    },
    {
      "id": "ah1g",
      "name": "AH-1G 코브라",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "고기동 지상 지원 · 수송 기능 없음",
      "summary": "고기동 지상 지원 · 수송 기능 없음",
      "passive": [],
      "cost": 310,
      "range": 3
    },
    {
      "id": "police",
      "name": "경찰대대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "vs전차85 / vs보병55 · 전장 정찰 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "vs전차85 / vs보병55 · 전장 정찰 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 60,
      "range": 1
    },
    {
      "id": "militia",
      "name": "민병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격40 / 대중 동원 보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격40 / 대중 동원 보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 40,
      "range": 1
    },
    {
      "id": "protester",
      "name": "시위대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격10 / 정찰 면역·3칸 접근 탐지 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격10 / 정찰 면역·3칸 접근 탐지 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 10,
      "range": 1
    },
    {
      "id": "people_saboteur",
      "name": "인민 파괴공작대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격25 / 무기고 폭약 20 고정 피해 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격25 / 무기고 폭약 20 고정 피해 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 70,
      "range": 1
    },
    {
      "id": "national_assault",
      "name": "국민 돌격대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격55 / 사거리1~2 / 참호보병급 체력 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격55 / 사거리1~2 / 참호보병급 체력 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 100,
      "range": 2
    },
    {
      "id": "campaign_engineer",
      "name": "공병중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격10 / 인접 교량 1칸 파괴 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격10 / 인접 교량 1칸 파괴 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 40,
      "range": 1
    },
    {
      "id": "deck_sailors",
      "name": "함상 수병 전투조",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "함상소총·기관총48 / 사거리1~2 / 갑판 방어 특화 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "함상소총·기관총48 / 사거리1~2 / 갑판 방어 특화 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 80,
      "range": 2
    },
    {
      "id": "m3_scout",
      "name": "M3A1 장갑수색대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격45 / 이동5 / 전장 정찰·모든 지형 이동비용1 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격45 / 이동5 / 전장 정찰·모든 지형 이동비용1 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 140,
      "range": 1
    },
    {
      "id": "people_elite",
      "name": "인민 정예중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격55 / 유일한 강 도하 부대 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격55 / 유일한 강 도하 부대 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 90,
      "range": 1
    },
    {
      "id": "people_engineer",
      "name": "인민 공병분대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격10 / 강 도하·인접 강에 교량 설치 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격10 / 강 도하·인접 강에 교량 설치 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 60,
      "range": 1
    },
    {
      "id": "people_at",
      "name": "인민 대전차유격대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기본35 / 전차150 / 사거리1~2 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기본35 / 전차150 / 사거리1~2 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 120,
      "range": 2
    },
    {
      "id": "suicide_militia",
      "name": "자폭 민병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격0 / 이동 후 자폭 · 주변 3×3 전투 유닛 즉시 파괴 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격0 / 이동 후 자폭 · 주변 3×3 전투 유닛 즉시 파괴 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 300,
      "range": 1
    },
    {
      "id": "chi_ha",
      "name": "97식 치하",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격65 / HP120 / 경기관총 개조형 · 보병지원 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격65 / HP120 / 경기관총 개조형 · 보병지원 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 90,
      "range": 1
    },
    {
      "id": "t38",
      "name": "T-38 수륙전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격60 / HP110 / 강 이동비용1 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격60 / HP110 / 강 이동비용1 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 100,
      "range": 1
    },
    {
      "id": "m41a3",
      "name": "M41A3 워커 불독",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "76mm포115 / 헌터 킬러 기동: 이동+2·vs전차+45 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "76mm포115 / 헌터 킬러 기동: 이동+2·vs전차+45 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 240,
      "range": 2
    },
    {
      "id": "type59",
      "name": "59식 중형전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "100mm포120 / 경사장갑 방진: 이동0·받는 피해50% · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "100mm포120 / 경사장갑 방진: 이동0·받는 피해50% · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 300,
      "range": 2
    },
    {
      "id": "f86f",
      "name": "F-86F 세이버",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "vs항공220 / 사이드와인더: 사거리+1·대공+100",
      "summary": "vs항공220 / 사이드와인더: 사거리+1·대공+100",
      "passive": [],
      "cost": 300,
      "range": 3
    },
    {
      "id": "j5",
      "name": "J-5 전투기",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "vs항공200 / 편대 급습: 이동+2·항공 2회 공격",
      "summary": "vs항공200 / 편대 급습: 이동+2·항공 2회 공격",
      "passive": [],
      "cost": 300,
      "range": 3
    },
    {
      "id": "f4_phantom",
      "name": "F-4D 팬텀 II",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "기본115 / 항공240",
      "summary": "기본115 / 항공240",
      "passive": [],
      "cost": 350,
      "range": 3
    },
    {
      "id": "mig21",
      "name": "MiG-21PFM",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "기본115 / 항공245",
      "summary": "기본115 / 항공245",
      "passive": [],
      "cost": 340,
      "range": 3
    },
    {
      "id": "b52",
      "name": "B-52D 스트래토포트리스",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "전략폭격기 / 사거리2~5 / 지형 방어무시",
      "summary": "전략폭격기 / 사거리2~5 / 지형 방어무시",
      "passive": [],
      "cost": 500,
      "range": 5
    },
    {
      "id": "il28",
      "name": "Il-28 비글",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "전술폭격기 / 사거리2~4 / 지형 방어무시",
      "summary": "전술폭격기 / 사거리2~4 / 지형 방어무시",
      "passive": [],
      "cost": 410,
      "range": 4
    },
    {
      "id": "m42a1",
      "name": "M42A1 더스터",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본65 / 보병·경장갑100 / 항공205 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본65 / 보병·경장갑100 / 항공205 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 230,
      "range": 3
    },
    {
      "id": "zsu57",
      "name": "ZSU-57-2",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본75 / 보병·경장갑110 / 항공210 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본75 / 보병·경장갑110 / 항공210 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 245,
      "range": 3
    },
    {
      "id": "m32cev",
      "name": "M32B1 공병제거차량",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격25 / 인접 교량·야전 참호 제거 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격25 / 인접 교량·야전 참호 제거 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 180,
      "range": 1
    },
    {
      "id": "mtu12",
      "name": "MTU-12 교량전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격20 / 인접 빈 강에 교량 설치 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격20 / 인접 빈 강에 교량 설치 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 200,
      "range": 1
    },
    {
      "id": "shock",
      "name": "제10충격보병사단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "vs전차85 / vs보병55 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "vs전차85 / vs보병55 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 60,
      "range": 1
    },
    {
      "id": "trench",
      "name": "제21방어보병사단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "방어 특화 / 공격40 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "방어 특화 / 공격40 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 80,
      "range": 1
    },
    {
      "id": "recon",
      "name": "제7정찰대대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격40 / 모든 지형 이동비용1 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격40 / 모든 지형 이동비용1 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 120,
      "range": 1
    },
    {
      "id": "mountain",
      "name": "산악사단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기동65 / 대전차 전환: 전차155·그 외20 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기동65 / 대전차 전환: 전차155·그 외20 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 190,
      "range": 1
    },
    {
      "id": "flamethrower",
      "name": "제9화염방사중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기본55 / 지형지물 위 적120 / 사거리1~2 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기본55 / 지형지물 위 적120 / 사거리1~2 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 130,
      "range": 2
    },
    {
      "id": "m67",
      "name": "M67 Zippo 화염방사전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "화염75 / 지형지물 위 적160 / 사거리1~2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "화염75 / 지형지물 위 적160 / 사거리1~2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 250,
      "range": 2
    },
    {
      "id": "to55",
      "name": "TO-55 화염방사전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "화염75 / 지형지물 위 적170 / 사거리1~2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "화염75 / 지형지물 위 적170 / 사거리1~2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 260,
      "range": 2
    },
    {
      "id": "engineer",
      "name": "제12전투공병대대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "비전투 / 평지화·긴급 야전수리 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "비전투 / 평지화·긴급 야전수리 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 80,
      "range": 1
    },
    {
      "id": "spetsnaz",
      "name": "제3스페츠나츠여단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공격85 / HP150 / 정예 침투보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공격85 / HP150 / 정예 침투보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 180,
      "range": 1
    },
    {
      "id": "atgm",
      "name": "대전차 미사일 분대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기본50 / 사거리1~2 / 유도탄 전차120 방어무시 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기본50 / 사거리1~2 / 유도탄 전차120 방어무시 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 150,
      "range": 2
    },
    {
      "id": "logistics",
      "name": "제5군수지원대대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "비전투 / 야전 보급: 주변 아군 +50HP · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "비전투 / 야전 보급: 주변 아군 +50HP · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 110,
      "range": 1
    },
    {
      "id": "vietnam_medic",
      "name": "야전 의무대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "인접 아군 50HP 치료 · 함정 이동 불가 해제 · 이동 후 치료 가능 · 턴당1회 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "인접 아군 50HP 치료 · 함정 이동 불가 해제 · 이동 후 치료 가능 · 턴당1회 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 90,
      "range": 1
    },
    {
      "id": "us_supply_truck",
      "name": "미군 M35 보급 트럭",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "보급 수송 · 도로 북쪽 검문소 도착 +90G · 남쪽 기지에서 재적재 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "보급 수송 · 도로 북쪽 검문소 도착 +90G · 남쪽 기지에서 재적재 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 100,
      "range": 1
    },
    {
      "id": "nva_bofors",
      "name": "북베트남 보포스 40mm 대공포",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "지상35 / 항공180 / 이동3 · 게임용 노획 장비",
      "summary": "지상35 / 항공180 / 이동3 · 게임용 노획 장비",
      "passive": [],
      "cost": 170,
      "range": 3
    },
    {
      "id": "aa_gun",
      "name": "견인 대공포",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "지상35 / 항공180 / 사거리1~3",
      "summary": "지상35 / 항공180 / 사거리1~3",
      "passive": [],
      "cost": 170,
      "range": 3
    },
    {
      "id": "tno_studentenbund",
      "name": "슈페어 학생동맹",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "가벼운 야전모·천 가방·소총을 갖춘 민병. 저렴한 비용과 빠른 이동으로 빈 전선을 메웁니다.",
      "summary": "TNO 개혁파 민병 · 저가 고기동 보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 70,
      "range": 1
    },
    {
      "id": "tno_reform_panzergrenadier",
      "name": "개혁군 장갑척탄병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "철모·탄약 주머니·소총과 기관총을 갖춘 장갑척탄병. 기갑과 함께 이동하는 균형형 보병입니다.",
      "summary": "TNO 개혁군 · 사거리1~2 · 균형형 기계화보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 170,
      "range": 2
    },
    {
      "id": "tno_leopard_proto",
      "name": "레오파르트 시제전차대대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "낮고 작은 포탑·긴 포신·얇은 외부 적재함을 가진 시제 기동전차. 장갑보다 기동을 중시합니다.",
      "summary": "TNO 개혁정부 · 고속 주력전차 · 사거리1~2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 360,
      "range": 2
    },
    {
      "id": "tno_luchs_recon",
      "name": "룩스 장갑정찰대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "8개 바퀴·작은 포탑·긴 무전 안테나가 특징인 고속 장갑정찰차입니다.",
      "summary": "TNO 개혁정부 · 초고속 정찰장갑차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 2
    },
    {
      "id": "tno_bormann_guard",
      "name": "보어만 당근위대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "긴 야전 군복·무거운 군장·모래주머니가 특징인 거점 방어 보병. 높은 체력 대신 이동이 느립니다.",
      "summary": "TNO 보수파 · 높은 생존력의 거점방어 보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 120,
      "range": 1
    },
    {
      "id": "tno_goring_panzer",
      "name": "괴링 국방군 기갑여단",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "넓은 궤도·두꺼운 용접 철판·대형 포탑과 장포신을 가진 중돌파 전차입니다.",
      "summary": "TNO 군국파 · 중장갑 돌파전차 · 사거리1~2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 450,
      "range": 2
    },
    {
      "id": "tno_fallschirmjager",
      "name": "괴링 공군강하엽병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "낮은 철모·낙하산 배낭·가슴의 낙하산 끈을 갖춘 정예 기동보병입니다.",
      "summary": "TNO 군국파 · 정예 고기동보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 190,
      "range": 1
    },
    {
      "id": "tno_ss_sturmgruppe",
      "name": "하이드리히 SS 돌격단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "짙은 회녹색 야전복·기관총·탄약 주머니를 갖춘 고화력 돌격단. 정면 화력을 집중하는 보병입니다.",
      "summary": "TNO SS파 · 고위험 고화력 돌격보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 230,
      "range": 1
    },
    {
      "id": "tno_ordenspanzer",
      "name": "부르군트 기사단 기갑대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "거대한 각형 전투실·측면 장갑판·차체 밖으로 길게 뻗는 굵은 주포와 대형 포구가 특징인 느린 초중장갑 전차. TNO 가상 편제입니다.",
      "summary": "TNO SS파 · 초중장갑 돌격전차 · 사거리1~2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 480,
      "range": 2
    },
    {
      "id": "tno_speer_ho229",
      "name": "슈페어 Ho 229 개혁전투비행단",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "전익 형상을 유지하되 철판 이음새·보강선·흡입구를 드러낸 시험기 느낌의 제공전투기입니다.",
      "summary": "TNO 개혁파 제공전투기 · vs항공225 · 사거리1~3",
      "passive": [],
      "cost": 360,
      "range": 3
    },
    {
      "id": "tno_speer_ar234",
      "name": "슈페어 Ar 234 전술폭격비행단",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "좁은 동체·유리창 틀·두 개의 외장 제트 엔진을 갖춘 전술폭격기입니다.",
      "summary": "TNO 개혁파 전술폭격기 · 사거리2~4 · 지형 방어무시",
      "passive": [],
      "cost": 410,
      "range": 4
    },
    {
      "id": "tno_bormann_me262",
      "name": "보어만 Me 262 요격비행단",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "후퇴익·쌍발 엔진·기수 기관포가 드러나는 중무장 요격전투기입니다.",
      "summary": "TNO 보수파 요격전투기 · vs항공235 · 사거리1~3",
      "passive": [],
      "cost": 350,
      "range": 3
    },
    {
      "id": "tno_bormann_me264",
      "name": "보어만 Me 264 중폭격비행단",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "넓은 날개·네 개의 프로펠러 엔진·방어 포탑을 가진 장거리 중폭격기입니다.",
      "summary": "TNO 보수파 중폭격기 · 사거리2~5 · 지형 방어무시",
      "passive": [],
      "cost": 500,
      "range": 5
    },
    {
      "id": "airborne",
      "name": "제82공수보병사단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "공중강습 / 공격70 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "공중강습 / 공격70 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 170,
      "range": 1
    },
    {
      "id": "airborne_tank",
      "name": "공수전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공수강습 / 경장갑 고화력 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공수강습 / 경장갑 고화력 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 250,
      "range": 1
    },
    {
      "id": "howitzer",
      "name": "곡사포",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "사거리2~4 / 방어무시",
      "summary": "사거리2~4 / 방어무시",
      "passive": [],
      "cost": 170,
      "range": 4
    },
    {
      "id": "m109",
      "name": "M109A2",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "공격95 / 사거리2~4 / 중장갑 자주포",
      "summary": "공격95 / 사거리2~4 / 중장갑 자주포",
      "passive": [],
      "cost": 230,
      "range": 4
    },
    {
      "id": "gvozdika",
      "name": "2S1 그보즈디카",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "공격85 / 사거리2~4 / 고기동 자주포",
      "summary": "공격85 / 사거리2~4 / 고기동 자주포",
      "passive": [],
      "cost": 210,
      "range": 4
    },
    {
      "id": "m270",
      "name": "M270 MLRS",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "공격105 / 사거리2~5 / 방어무시 / 보병·시설에 +40 탄막 피해",
      "summary": "공격105 / 사거리2~5 / 방어무시 / 보병·시설에 +40 탄막 피해",
      "passive": [],
      "cost": 360,
      "range": 5
    },
    {
      "id": "bm27",
      "name": "BM-27 우라간",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "공격100 / 사거리2~5 / 방어무시 / 보병에 +45 탄막 피해",
      "summary": "공격100 / 사거리2~5 / 방어무시 / 보병에 +45 탄막 피해",
      "passive": [],
      "cost": 340,
      "range": 5
    },
    {
      "id": "mortargun",
      "name": "박격포대",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "사거리1~3",
      "summary": "사거리1~3",
      "passive": [],
      "cost": 100,
      "range": 3
    },
    {
      "id": "apc",
      "name": "병력수송장갑차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "진영별 M113·BTR-80 병력수송장갑차 · 보병·포병 3개 수송",
      "summary": "기관포35 / 보병·포병 3개 수송 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 120,
      "range": 1
    },
    {
      "id": "m901",
      "name": "M901 ITV 대전차중대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본80 / TOW170 / 대전차 반격100 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본80 / TOW170 / 대전차 반격100 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 260,
      "range": 2
    },
    {
      "id": "bmp2",
      "name": "BMP-2 근위기계화연대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본80 / 보병·경장갑130 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본80 / 보병·경장갑130 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 260,
      "range": 2
    },
    {
      "id": "m3_bradley",
      "name": "M3 브래들리 기병전투차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본80 / 보병·경장갑125 / 전장 정찰 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본80 / 보병·경장갑125 / 전장 정찰 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 280,
      "range": 2
    },
    {
      "id": "brm1k",
      "name": "BRM-1K 정찰장갑차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본75 / 보병·경장갑120 / 전장 정찰 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본75 / 보병·경장갑120 / 전장 정찰 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 260,
      "range": 2
    },
    {
      "id": "bmp1_guards",
      "name": "BMP-1 근위연대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본65 / vs보병·경장갑125 / 기계화 돌격 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본65 / vs보병·경장갑125 / 기계화 돌격 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 2
    },
    {
      "id": "polish_motor_rifle",
      "name": "폴란드 Star 660 차량화소총대대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본80 / vs보병·경장갑120 / 두돈반 적재함 거치기관총 탑승사격 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본80 / vs보병·경장갑120 / 두돈반 적재함 거치기관총 탑승사격 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 2
    },
    {
      "id": "soviet_motor_rifle",
      "name": "소련 BMP-1 차량화소총대대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본75 / vs보병·경장갑130 / 선두 BMP-1 뒤를 보병이 후속 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본75 / vs보병·경장갑130 / 선두 BMP-1 뒤를 보병이 후속 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 230,
      "range": 2
    },
    {
      "id": "czech_t55_command",
      "name": "연방 개혁근위 T-55 지휘대대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격165 / HP370 / 이동4 / 사거리1~2 / 제2임무 최대 1개 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격165 / HP370 / 이동4 / 사거리1~2 / 제2임무 최대 1개 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 480,
      "range": 2
    },
    {
      "id": "soviet_t62_guards",
      "name": "소련 T-62 근위돌파대대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격180 / HP395 / 이동4 / 사거리1~2 / 제2임무 최대 1개 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격180 / HP395 / 이동4 / 사거리1~2 / 제2임무 최대 1개 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 500,
      "range": 2
    },
    {
      "id": "czech_at_infantry",
      "name": "체코 vz.59 무반동포 대전차보병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기본55 / vs전차180 / 사거리1~2 / 체코군 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기본55 / vs전차180 / 사거리1~2 / 체코군 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 160,
      "range": 2
    },
    {
      "id": "m163",
      "name": "M163 VADS",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본65 / 보병·경장갑110 / 항공165 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본65 / 보병·경장갑110 / 항공165 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 2
    },
    {
      "id": "shilka",
      "name": "ZSU-23-4 쉴카",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기본65 / 보병·경장갑110 / 항공165 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기본65 / 보병·경장갑110 / 항공165 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 2
    },
    {
      "id": "cobra",
      "name": "AH-1S 코브라",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "기본90 / 대전차 미사일140 방어무시",
      "summary": "기본90 / 대전차 미사일140 방어무시",
      "passive": [],
      "cost": 280,
      "range": 2
    },
    {
      "id": "hind",
      "name": "Mi-24D 하인드",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "기본90 / 대전차 미사일140 방어무시",
      "summary": "기본90 / 대전차 미사일140 방어무시",
      "passive": [],
      "cost": 300,
      "range": 2
    },
    {
      "id": "tank_destroyer",
      "name": "구축전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "공격100 / 사거리1~2 / 정면만 사격 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "공격100 / 사거리1~2 / 정면만 사격 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 140,
      "range": 2
    },
    {
      "id": "light",
      "name": "경전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "고기동 정찰전차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "고기동 정찰전차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 110,
      "range": 1
    },
    {
      "id": "medium",
      "name": "중형전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "균형형 전차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "균형형 전차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 210,
      "range": 1
    },
    {
      "id": "mbt",
      "name": "주력전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "중장갑 돌파전차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "중장갑 돌파전차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 340,
      "range": 1
    },
    {
      "id": "marine",
      "name": "미 해병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기본75 / 보병105·전차83 / 증원 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기본75 / 보병105·전차83 / 증원 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 0,
      "range": 1
    },
    {
      "id": "coastal_boat",
      "name": "연안 전투정",
      "category": "naval",
      "country": "",
      "group": "unit",
      "description": "기관총45 / 사거리1~2 / 물에서만 이동",
      "summary": "기관총45 / 사거리1~2 / 물에서만 이동",
      "passive": [],
      "cost": 120,
      "range": 2
    },
    {
      "id": "river_battleship",
      "name": "함상 수병대 탑승 연안전함",
      "category": "naval",
      "country": "",
      "group": "unit",
      "description": "함상 수병대 운용 / 주·부포75 / 사거리2~5 / 교량 옆 고정 배치",
      "summary": "함상 수병대 운용 / 주·부포75 / 사거리2~5 / 교량 옆 고정 배치",
      "passive": [],
      "cost": 0,
      "range": 5
    },
    {
      "id": "rok_sf",
      "name": "대한민국 특전사",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기본100 / 보병140·전차110 / 공격헬기 피해 2배 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기본100 / 보병140·전차110 / 공격헬기 피해 2배 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 0,
      "range": 1
    },
    {
      "id": "kr_rifle",
      "name": "국군 소총분대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "동지를 위해서: 2칸 내 동료가 있으면 공격 +55% · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "동지를 위해서: 2칸 내 동료가 있으면 공격 +55% · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 60,
      "range": 2
    },
    {
      "id": "kr_at",
      "name": "국군 대전차 보병",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "전차 상대 공격 +35 · 지휘 혼선 적용 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "전차 상대 공격 +35 · 지휘 혼선 적용 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 100,
      "range": 2
    },
    {
      "id": "kr_legacy_special",
      "name": "국군 구형장비 특수연대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "일본제 구형 소총·기관총 활용 · 가상 편성 · 결사 결속: 이번 턴 지휘 혼선 무시·공격 +30% · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "일본제 구형 소총·기관총 활용 · 가상 편성 · 결사 결속: 이번 턴 지휘 혼선 무시·공격 +30% · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 130,
      "range": 2
    },
    {
      "id": "kr_legacy_armor",
      "name": "국군 M8 그레이하운드",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "M8 그레이하운드 · 6륜 경장갑차 · 37mm포 · 엄호 태세: 다음 자기 턴까지 일반 공격 피해 -35% · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "M8 그레이하운드 · 6륜 경장갑차 · 37mm포 · 엄호 태세: 다음 자기 턴까지 일반 공격 피해 -35% · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 155,
      "range": 2
    },
    {
      "id": "kr_recon",
      "name": "국군 정찰대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "전장 정찰: 숨은 적 2턴 공개 · 재사용 4턴 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "전장 정찰: 숨은 적 2턴 공개 · 재사용 4턴 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 75,
      "range": 2
    },
    {
      "id": "kr_medic",
      "name": "국군 야전 의무대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "비무장 · 자기 턴 시작에 인접 부상 아군 1개 +40HP · 자신·본부 치료 불가 · 최대 2개 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "비무장 · 자기 턴 시작에 인접 부상 아군 1개 +40HP · 자신·본부 치료 불가 · 최대 2개 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 90,
      "range": 1
    },
    {
      "id": "kr_mortar",
      "name": "국군 81mm 박격포",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "120G · 보급과 배치 공간이 있으면 추가 소환 가능",
      "summary": "120G · 보급과 배치 공간이 있으면 추가 소환 가능",
      "passive": [],
      "cost": 120,
      "range": 4
    },
    {
      "id": "kr_howitzer",
      "name": "국군 105mm 곡사포",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "180G · 보급과 배치 공간이 있으면 추가 소환 가능",
      "summary": "180G · 보급과 배치 공간이 있으면 추가 소환 가능",
      "passive": [],
      "cost": 180,
      "range": 5
    },
    {
      "id": "kr_un_jeep",
      "name": "미군 지프 정찰대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "대구·평양 전용 · 비장갑 지프 · 고속 이동·전장 정찰 · 국군 지휘 혼선 미적용",
      "summary": "대구·평양 전용 · 비장갑 지프 · 고속 이동·전장 정찰 · 국군 지휘 혼선 미적용",
      "passive": [],
      "cost": 95,
      "range": 2
    },
    {
      "id": "kr_un_rifle",
      "name": "UN 미군 소총분대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "1950년 미군 보병 · 국군 지휘 혼선 미적용 · 대구·평양·장진호 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "1950년 미군 보병 · 국군 지휘 혼선 미적용 · 대구·평양·장진호 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 110,
      "range": 2
    },
    {
      "id": "kr_un_bazooka",
      "name": "UN M20 바주카 대전차반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "3.5인치 M20 · 전차 상대 공격 +50 · 대구·평양·장진호 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "3.5인치 M20 · 전차 상대 공격 +50 · 대구·평양·장진호 전용 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 140,
      "range": 2
    },
    {
      "id": "kr_un_sherman",
      "name": "UN M4A3E2 점보 셔먼",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "가상 증원 · 두꺼운 장갑·75mm포 · 높은 생존력 / 낮은 기동·화력 · 대구·평양·장진호 전용 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "가상 증원 · 두꺼운 장갑·75mm포 · 높은 생존력 / 낮은 기동·화력 · 대구·평양·장진호 전용 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 290,
      "range": 3
    },
    {
      "id": "kr_un_pershing",
      "name": "UN M26 퍼싱",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "90mm포 · 강한 기갑 대응 · 대구·평양·장진호 전용 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "90mm포 · 강한 기갑 대응 · 대구·평양·장진호 전용 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 320,
      "range": 3
    },
    {
      "id": "kr_un_howitzer",
      "name": "UN 105mm 곡사포대",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "1950년 미군 견인포 · 최소 사거리 2 · 대구·평양·장진호 전용",
      "summary": "1950년 미군 견인포 · 최소 사거리 2 · 대구·평양·장진호 전용",
      "passive": [],
      "cost": 190,
      "range": 5
    },
    {
      "id": "cp_rifle",
      "name": "중공군 동계 보병중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "장진호 전용 · 저가·높은 체력 · 동계복 보병 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "장진호 전용 · 저가·높은 체력 · 동계복 보병 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 55,
      "range": 2
    },
    {
      "id": "cp_assault",
      "name": "중공군 돌격중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "장진호 전용 · 근거리 돌격 · 체력이 높은 대규모 편성 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "장진호 전용 · 근거리 돌격 · 체력이 높은 대규모 편성 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 70,
      "range": 1
    },
    {
      "id": "cp_captured_at",
      "name": "인민군 대전차 화기반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "장진호 전용 · 노획 미군 바주카 · 전차 상대 공격 +85 · 보병 상대 낮은 화력 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "장진호 전용 · 노획 미군 바주카 · 전차 상대 공격 +85 · 보병 상대 낮은 화력 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 95,
      "range": 2
    },
    {
      "id": "cp_mortar",
      "name": "중공군 60mm 박격포반",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "장진호 전용 · 최소 사거리 2 · 저가 화력 지원",
      "summary": "장진호 전용 · 최소 사거리 2 · 저가 화력 지원",
      "passive": [],
      "cost": 100,
      "range": 4
    },
    {
      "id": "kp_engineer",
      "name": "인민군 도하 공병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "파괴된 중앙 교량 복구: 인접 1칸 · 35G · 턴당 1구간 · 최대 2개 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "파괴된 중앙 교량 복구: 인접 1칸 · 35G · 턴당 1구간 · 최대 2개 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 120,
      "range": 1
    },
    {
      "id": "kp_rifle",
      "name": "인민군 보병중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "기갑부대와 함께 전선 압박 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "기갑부대와 함께 전선 압박 · 산악 기동: 언덕 이동비용 1 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 70,
      "range": 2
    },
    {
      "id": "kp_t34",
      "name": "T-34-85 전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기갑 돌파 · 보병에게 강함 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "기갑 돌파 · 보병에게 강함 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 3
    },
    {
      "id": "kp_su76",
      "name": "SU-76M 자주포",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "개방형 전투실 · 최소 사거리 2",
      "summary": "개방형 전투실 · 최소 사거리 2",
      "passive": [],
      "cost": 170,
      "range": 5
    },
    {
      "id": "kp_is1",
      "name": "IS-1 중전차 (가상 편성)",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "요청에 따른 가상 편성 · 전장 최대 1개 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "요청에 따른 가상 편성 · 전장 최대 1개 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 330,
      "range": 3
    },
    {
      "id": "kp_motorcycle",
      "name": "인민군 오토바이 연대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "빠른 우회 · 낮은 생존력 · 산악 기동: 언덕 이동비용 1",
      "summary": "빠른 우회 · 낮은 생존력 · 산악 기동: 언덕 이동비용 1",
      "passive": [],
      "cost": 100,
      "range": 2
    },
    {
      "id": "tno_nanjing_61kai",
      "name": "중화민국 노획 61식 개량 전차대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "난징 국민정부군이 일본을 배신하며 확보한 일본제 61식 개량 전차. 중국 측에 합류하는 TNO 가상 노획 편제입니다.",
      "summary": "배신 이벤트 · 일본제 최신형 노획 기갑 · 중국 측 합류 · 등장 턴 행동 불가 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 310,
      "range": 3
    },
    {
      "id": "tno_nanjing_guard",
      "name": "중화민국 난징 귀순 보병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "배신 이벤트 병력 · 중국 측 합류 · 등장 턴 행동 불가 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "배신 이벤트 병력 · 중국 측 합류 · 등장 턴 행동 불가 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 65,
      "range": 2
    },
    {
      "id": "tno_nanjing_chiha",
      "name": "난징 국민정부 치하 보병지원 개조형",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "TNO 가상 야전 개조형. 추가 장갑판과 경기관총으로 보병을 지원합니다. 일반 소총·기관총 보병 피해 55% 감소, 보병 상대 공격 +45. 대전차반·공병·전차·포병·항공기에는 추가 방호가 없습니다.",
      "summary": "대보병 공격 100 · 일반 소총병 피해 -55% · 대전차반에는 취약 · 등장 턴 행동 불가 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 190,
      "range": 2
    },
    {
      "id": "tno_nanjing_t38",
      "name": "난징 국민정부 T-38 수륙정찰 개조형",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "TNO 가상 수륙정찰 개조형. 기관총으로 보병을 견제하고 강을 건넙니다. 일반 소총·기관총 보병 피해 30% 감소, 보병 상대 공격 +20. 대전차반·공병·전차·포병·항공기에는 추가 방호가 없습니다.",
      "summary": "수륙정찰 · 이동4 · 대보병 공격55 · 일반 소총병 피해 -30% · 등장 턴 행동 불가 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 110,
      "range": 2
    },
    {
      "id": "tno_jp_61kai",
      "name": "일본 61식 개량 전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "TNO 가상 개량형 · 기동전차 · 90mm 장포신 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "TNO 가상 개량형 · 기동전차 · 90mm 장포신 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 310,
      "range": 3
    },
    {
      "id": "tno_jp_chiri",
      "name": "일본 치리 개량 중전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "TNO 가상 개량형 · 중장갑 돌파 · 낮은 기동력 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "summary": "TNO 가상 개량형 · 중장갑 돌파 · 낮은 기동력 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 420,
      "range": 3
    },
    {
      "id": "tno_cn_militia",
      "name": "중국 향토 보병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "대아 대전 전용 · 저가 방어 보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "대아 대전 전용 · 저가 방어 보병 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 55,
      "range": 2
    },
    {
      "id": "tno_cn_assault",
      "name": "중국 국민해방 돌격보병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "대아 대전 전용 · 기관단총·분대 기관총 · 기동 돌격 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "대아 대전 전용 · 기관단총·분대 기관총 · 기동 돌격 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 125,
      "range": 2
    },
    {
      "id": "tno_cn_at",
      "name": "중국 대전차 화기반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "대아 대전 전용 · 전차 상대 공격 +80 · 로켓 사수·탄약수 · 참호 숙련: 참호에서 추가 방어 +5",
      "summary": "대아 대전 전용 · 전차 상대 공격 +80 · 로켓 사수·탄약수 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 105,
      "range": 2
    },
    {
      "id": "vn_boarding_raider",
      "name": "북베트남 함상 기습조",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "통킹만 전용 · 기습 공격 스킬로 2개 증원 · 기관단총·폭약 · 참호 숙련: 방어 +5",
      "summary": "통킹만 전용 · 기습 공격 스킬로 2개 증원 · 기관단총·폭약 · 참호 숙련: 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 95,
      "range": 2
    },
    {
      "id": "nato_de_rifle",
      "name": "서독 연방군 소총분대",
      "category": "infantry",
      "country": "west_germany",
      "group": "unit",
      "description": "서독 일반 보병. 가격과 체력의 균형이 좋아 전차 호위와 거점 확보에 쓰기 좋습니다. 특수전 보너스는 없습니다.",
      "summary": "일반 보병 · G3 소총·분대 기관총 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 90,
      "range": 2
    },
    {
      "id": "nato_de_m48",
      "name": "서독 M48A2 패튼",
      "category": "tank",
      "country": "west_germany",
      "group": "unit",
      "description": "둥근 주조 포탑을 갖춘 서독 운용 M48 계열 전차. 비교적 저렴한 가격으로 접근로를 막는 역할을 맡습니다.",
      "summary": "저렴한 방어 전차 · 높은 체력 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 235,
      "range": 2
    },
    {
      "id": "nato_de_leopard1",
      "name": "서독 레오파르트 1",
      "category": "tank",
      "country": "west_germany",
      "group": "unit",
      "description": "냉전 서독의 레오파르트 1. 게임에서는 기동력을 살려 측면으로 돌아가고 포병·보급선을 압박하는 전차입니다.",
      "summary": "기동 주력전차 · 이동5 · 장갑보다 속도 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 280,
      "range": 2
    },
    {
      "id": "nato_de_leopard2",
      "name": "서독 레오파르트 2A4",
      "category": "tank",
      "country": "west_germany",
      "group": "unit",
      "description": "각진 포탑과 긴 주포를 갖춘 레오파르트 2A4. 높은 가격 대신 화력·체력·기동력이 균형 잡힌 주력 전차입니다.",
      "summary": "후기 냉전 주력전차 · 사거리3 · 고가 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 410,
      "range": 3
    },
    {
      "id": "nato_fr_special",
      "name": "프랑스 제1해병공수연대 특수전조",
      "category": "infantry",
      "country": "france",
      "group": "unit",
      "description": "프랑스 제1해병공수연대(1er RPIMa)를 모티브로 한 특수전 보병. 숲에서 추가 방어 +12를 받아 우회로와 숲속 접근로를 지키는 데 유리합니다.",
      "summary": "특수전 보병 · 숲 추가 방어 +12 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 185,
      "range": 2
    },
    {
      "id": "nato_fr_amx13",
      "name": "프랑스 AMX-13",
      "category": "tank",
      "country": "france",
      "group": "unit",
      "description": "작은 차체와 요동 포탑 형태를 살린 프랑스 경전차. 싸고 빠르지만 체력이 낮아 주력 전차와 정면으로 싸우기 어렵습니다.",
      "summary": "경전차 · 이동5 · 낮은 체력 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 145,
      "range": 2
    },
    {
      "id": "nato_fr_amx30",
      "name": "프랑스 AMX-30B",
      "category": "tank",
      "country": "france",
      "group": "unit",
      "description": "프랑스 냉전 기갑 전력을 모티브로 한 기동 전차. 같은 가격대에서 화력과 이동을 확보하는 대신 체력을 낮게 설정했습니다.",
      "summary": "기동 화력 전차 · 얇은 장갑 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 260,
      "range": 2
    },
    {
      "id": "nato_fr_amx30b2",
      "name": "프랑스 AMX-30B2",
      "category": "tank",
      "country": "france",
      "group": "unit",
      "description": "AMX-30의 개량형. 확대 모델에 조준 장치·추가 수납함을 표현했습니다. 게임에서는 사거리와 화력이 늘지만 중장갑 전차보다 체력이 낮습니다.",
      "summary": "개량 화력 전차 · 사거리3 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 340,
      "range": 3
    },
    {
      "id": "nato_uk_sas",
      "name": "영국 SAS 특수전조",
      "category": "infantry",
      "country": "uk",
      "group": "unit",
      "description": "영국 SAS를 모티브로 한 특수전 정찰 보병. 통과 가능한 지형의 이동비용이 1이며 기존 정찰 탐지·정찰 행동을 사용할 수 있습니다. 체력이 낮아 정면전보다 탐색과 우회에 적합합니다.",
      "summary": "특수전 정찰 · 지형 이동비용1 · 정찰 탐지 · 참호 숙련: 참호에서 추가 방어 +5",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 180,
      "range": 2
    },
    {
      "id": "nato_uk_centurion",
      "name": "영국 센추리온",
      "category": "tank",
      "country": "uk",
      "group": "unit",
      "description": "영국 초기 냉전 전차를 모티브로 한 편성. 중간 가격대의 체력과 화력으로 보병과 함께 전선을 유지합니다.",
      "summary": "초기 냉전 전차 · 균형형 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 225,
      "range": 2
    },
    {
      "id": "nato_uk_chieftain",
      "name": "영국 치프틴",
      "category": "tank",
      "country": "uk",
      "group": "unit",
      "description": "낮고 길쭉한 포탑, 긴 주포를 갖춘 영국 전차. 게임에서는 높은 체력과 사거리로 길목을 지키며, 낮은 이동력 때문에 배치 위치가 중요합니다.",
      "summary": "방어 주력전차 · 높은 체력 · 이동2 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 330,
      "range": 3
    },
    {
      "id": "nato_uk_challenger",
      "name": "영국 챌린저 1",
      "category": "tank",
      "country": "uk",
      "group": "unit",
      "description": "큰 차체와 각진 포탑을 표현한 영국 후기 냉전 전차. 가장 비싸지만 체력이 높아 최전선에서 공격을 받아내는 역할을 맡습니다.",
      "summary": "후기 냉전 중장갑 전차 · 고체력·고가 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 430,
      "range": 3
    },
    {
      "id": "wp_su_d30",
      "name": "소련 D-30 122mm 곡사포대",
      "category": "artillery",
      "country": "ussr",
      "group": "unit",
      "description": "소련 D-30 122mm 곡사포대 · 장거리 견인포 · 사거리2~5 · 느린 이동 · 냉전 본부전·방어전용 게임 편성",
      "summary": "장거리 견인포 · 사거리2~5 · 느린 이동",
      "passive": [],
      "cost": 185,
      "range": 5
    },
    {
      "id": "wp_pl_mech",
      "name": "폴란드 SKOT 기계화보병대",
      "category": "tank",
      "country": "poland",
      "group": "unit",
      "description": "폴란드 기계화보병 · 기동 보병 · 거점 확보 · 냉전 본부전·방어전용 게임 편성",
      "summary": "차량에 탑승한 보병을 포함한 단일 부대 · 별도 승하차 없음",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 120,
      "range": 2
    },
    {
      "id": "wp_ro_guard",
      "name": "루마니아 근위대",
      "category": "infantry",
      "country": "romania",
      "group": "unit",
      "description": "사용자 참고 사진의 의장 복장: 짙은 남색 긴 제복·금색 단추와 견장·장식끈·흰 장갑·회색 바지·검정 장화·원통형 모자·의장 소총. 게임용 외형이며 기존 능력치를 유지합니다.",
      "summary": "고체력 근위 보병 · 언덕 방어 +10",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 150,
      "range": 2
    },
    {
      "id": "wp_hu_capital",
      "name": "헝가리 수도 방위대",
      "category": "infantry",
      "country": "hungary",
      "group": "unit",
      "description": "헝가리 수도 방위대 · 저속 방어 보병 · 냉전 본부전·방어전용 게임 편성",
      "summary": "저속 방어 보병",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 125,
      "range": 2
    },
    {
      "id": "wp_su_t55",
      "name": "소련 T-55A",
      "category": "tank",
      "country": "ussr",
      "group": "unit",
      "description": "소련 T-55A · 저가 주력전차 · 냉전 본부전·방어전용 게임 편성",
      "summary": "저가 주력전차",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 200,
      "range": 2
    },
    {
      "id": "wp_su_t62",
      "name": "소련 T-62",
      "category": "tank",
      "country": "ussr",
      "group": "unit",
      "description": "소련 T-62 · 중거리 화력 전차 · 냉전 본부전·방어전용 게임 편성",
      "summary": "중거리 화력 전차",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 255,
      "range": 2
    },
    {
      "id": "wp_su_t64",
      "name": "소련 T-64B",
      "category": "tank",
      "country": "ussr",
      "group": "unit",
      "description": "소련 T-64B · 소형 차체 · 장거리 화력 · 냉전 본부전·방어전용 게임 편성",
      "summary": "소형 차체 · 장거리 화력",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 355,
      "range": 3
    },
    {
      "id": "wp_su_t72",
      "name": "소련 T-72A",
      "category": "tank",
      "country": "ussr",
      "group": "unit",
      "description": "소련 T-72A · 균형형 주력전차 · 냉전 본부전·방어전용 게임 편성",
      "summary": "균형형 주력전차",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 340,
      "range": 2
    },
    {
      "id": "wp_su_t80",
      "name": "소련 T-80B",
      "category": "tank",
      "country": "ussr",
      "group": "unit",
      "description": "소련 T-80B · 고가 고속 돌파전차 · 냉전 본부전·방어전용 게임 편성",
      "summary": "고가 고속 돌파전차",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 420,
      "range": 3
    },
    {
      "id": "wp_ddr_t55",
      "name": "동독 T-55AM",
      "category": "tank",
      "country": "east_germany",
      "group": "unit",
      "description": "동독 T-55AM · 추가 포탑 장갑 · 냉전 본부전·방어전용 게임 편성",
      "summary": "추가 포탑 장갑",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 285,
      "range": 2
    },
    {
      "id": "wp_pl_t72",
      "name": "폴란드 T-72M1",
      "category": "tank",
      "country": "poland",
      "group": "unit",
      "description": "폴란드 T-72M1 · 기동·체력 균형형 · 냉전 본부전·방어전용 게임 편성",
      "summary": "기동·체력 균형형",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 265,
      "range": 2
    },
    {
      "id": "wp_cs_t55",
      "name": "체코슬로바키아 T-55AM2",
      "category": "tank",
      "country": "czechoslovakia",
      "group": "unit",
      "description": "체코슬로바키아 T-55AM2 · 장갑 개량 · 장거리 지원 · 냉전 본부전·방어전용 게임 편성",
      "summary": "장갑 개량 · 장거리 지원",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 310,
      "range": 3
    },
    {
      "id": "wp_ro_tr85",
      "name": "루마니아 TR-85",
      "category": "tank",
      "country": "romania",
      "group": "unit",
      "description": "루마니아 TR-85 · 긴 차체 · 높은 생존력 · 냉전 본부전·방어전용 게임 편성",
      "summary": "긴 차체 · 높은 생존력",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 300,
      "range": 2
    },
    {
      "id": "aux_uk_ferret",
      "name": "영국 FV721 폭스 정찰장갑차",
      "category": "tank",
      "country": "uk",
      "group": "unit",
      "description": "첨부 사진을 참고한 4륜 차체와 각진 기관포 포탑의 FV721 폭스. 기존 정찰차의 게임 능력치를 유지합니다.",
      "summary": "4륜 정찰장갑차 · 기관포 · 빠른 기동",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 95,
      "range": 2
    },
    {
      "id": "aux_uk_l118",
      "name": "영국 L118 경량포",
      "category": "artillery",
      "country": "uk",
      "group": "unit",
      "description": "영국 L118 경량포 · 저가 지원포병 · 최소 사거리2 · 외국군 보조 편성. 능력치·편제는 게임용 각색.",
      "summary": "저가 지원포병 · 최소 사거리2",
      "passive": [],
      "cost": 155,
      "range": 4
    },
    {
      "id": "aux_pl_at",
      "name": "폴란드 대전차 지원반",
      "category": "infantry",
      "country": "poland",
      "group": "unit",
      "description": "폴란드 대전차 지원반 · 전차 상대 공격 +40 · 낮은 체력 · 외국군 보조 편성. 능력치·편제는 게임용 각색.",
      "summary": "전차 상대 공격 +40 · 낮은 체력",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 90,
      "range": 2
    },
    {
      "id": "aux_cs_ot62",
      "name": "체코슬로바키아 OT-62 TOPAS",
      "category": "tank",
      "country": "czechoslovakia",
      "group": "unit",
      "description": "체코슬로바키아 OT-62 TOPAS · 궤도형 지원장갑차 · 저가 방어 · 외국군 보조 편성. 능력치·편제는 게임용 각색.",
      "summary": "궤도형 지원장갑차 · 저가 방어",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 140,
      "range": 2
    },
    {
      "id": "aux_hu_fug",
      "name": "헝가리 D-442 FUG 정찰차",
      "category": "tank",
      "country": "hungary",
      "group": "unit",
      "description": "헝가리 D-442 FUG 정찰차 · 4륜 정찰 · 낮은 화력 · 외국군 보조 편성. 능력치·편제는 게임용 각색.",
      "summary": "4륜 정찰 · 낮은 화력",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 100,
      "range": 2
    },
    {
      "id": "aux_cs_dana",
      "name": "체코슬로바키아 vz.77 DANA",
      "category": "artillery",
      "country": "czechoslovakia",
      "group": "unit",
      "description": "체코슬로바키아 vz.77 DANA · 차륜형 장거리 지원포 · 최소 사거리2 · 외국군 보조 편성. 능력치·편제는 게임용 각색.",
      "summary": "차륜형 장거리 지원포 · 최소 사거리2",
      "passive": [],
      "cost": 270,
      "range": 5
    },
    {
      "id": "air_pl_mig21bis",
      "name": "폴란드 MiG-21bis",
      "category": "air",
      "country": "poland",
      "group": "unit",
      "description": "폴란드 MiG-21bis · 저가 요격기 · 가벼운 기체. 국가별 외형과 표식을 갖춘 냉전 항공 편성입니다. 보병 소화기에는 공격받지 않으며 적 전투기와 대공포를 주의하세요. 능력치는 게임용으로 조정했습니다.",
      "summary": "저가 요격기 · 가벼운 기체 · 지상 90 / 항공 190",
      "passive": [],
      "cost": 270,
      "range": 3
    },
    {
      "id": "air_ro_mig21mf",
      "name": "루마니아 MiG-21MF",
      "category": "air",
      "country": "romania",
      "group": "unit",
      "description": "루마니아 MiG-21MF · 균형형 요격기 · 위장 도색. 국가별 외형과 표식을 갖춘 냉전 항공 편성입니다. 보병 소화기에는 공격받지 않으며 적 전투기와 대공포를 주의하세요. 능력치는 게임용으로 조정했습니다.",
      "summary": "균형형 요격기 · 위장 도색 · 지상 100 / 항공 210",
      "passive": [],
      "cost": 295,
      "range": 3
    },
    {
      "id": "air_cs_mig23ml",
      "name": "체코슬로바키아 MiG-23ML",
      "category": "air",
      "country": "czechoslovakia",
      "group": "unit",
      "description": "체코슬로바키아 MiG-23ML · 가변익 요격기 · 고속 기동. 국가별 외형과 표식을 갖춘 냉전 항공 편성입니다. 보병 소화기에는 공격받지 않으며 적 전투기와 대공포를 주의하세요. 능력치는 게임용으로 조정했습니다.",
      "summary": "가변익 요격기 · 고속 기동 · 지상 115 / 항공 240",
      "passive": [],
      "cost": 345,
      "range": 3
    },
    {
      "id": "air_fr_mirage3",
      "name": "프랑스 미라주 IIIE",
      "category": "air",
      "country": "france",
      "group": "unit",
      "description": "프랑스 미라주 IIIE · 삼각익 전투기 · 균형 화력. 국가별 외형과 표식을 갖춘 냉전 항공 편성입니다. 보병 소화기에는 공격받지 않으며 적 전투기와 대공포를 주의하세요. 능력치는 게임용으로 조정했습니다.",
      "summary": "삼각익 전투기 · 균형 화력 · 지상 115 / 항공 220",
      "passive": [],
      "cost": 325,
      "range": 3
    },
    {
      "id": "air_uk_lightning",
      "name": "영국 라이트닝 F.6",
      "category": "air",
      "country": "uk",
      "group": "unit",
      "description": "영국 라이트닝 F.6 · 고속 요격기 · 대공 특화. 국가별 외형과 표식을 갖춘 냉전 항공 편성입니다. 보병 소화기에는 공격받지 않으며 적 전투기와 대공포를 주의하세요. 능력치는 게임용으로 조정했습니다.",
      "summary": "고속 요격기 · 대공 특화 · 지상 90 / 항공 245",
      "passive": [],
      "cost": 335,
      "range": 3
    },
    {
      "id": "air_de_f4f",
      "name": "서독 F-4F 팬텀 II",
      "category": "air",
      "country": "west_germany",
      "group": "unit",
      "description": "서독 F-4F 팬텀 II · 쌍발 전투기 · 높은 생존력. 국가별 외형과 표식을 갖춘 냉전 항공 편성입니다. 보병 소화기에는 공격받지 않으며 적 전투기와 대공포를 주의하세요. 능력치는 게임용으로 조정했습니다.",
      "summary": "쌍발 전투기 · 높은 생존력 · 지상 125 / 항공 235",
      "passive": [],
      "cost": 365,
      "range": 3
    },
    {
      "id": "wp_pl_rifle",
      "name": "폴란드 동원소총중대",
      "category": "infantry",
      "country": "poland",
      "group": "unit",
      "description": "저렴한 가격 · 정예 보병보다 낮은 능력치",
      "summary": "저렴한 가격 · 정예 보병보다 낮은 능력치",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 55,
      "range": 2
    },
    {
      "id": "coalition_gepard",
      "name": "서독 게파르트 대공전차",
      "category": "tank",
      "country": "west_germany",
      "group": "unit",
      "description": "서독 게파르트 대공전차. 레이더 대공 엄호 · 중전차 상대 취약. 항공기 공격에 특화되며 장갑 전차와의 정면 교전에는 불리합니다. 수치는 게임 밸런스용입니다.",
      "summary": "레이더 대공 엄호 · 중전차 상대 취약 · 지상 35 / 항공 195",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 285,
      "range": 3
    },
    {
      "id": "coalition_praga",
      "name": "체코슬로바키아 M53/59 프라가",
      "category": "tank",
      "country": "czechoslovakia",
      "group": "unit",
      "description": "체코슬로바키아 M53/59 프라가. 트럭형 쌍열 대공포 · 저가 기동 엄호. 항공기 공격에 특화되며 장갑 전차와의 정면 교전에는 불리합니다. 수치는 게임 밸런스용입니다.",
      "summary": "트럭형 쌍열 대공포 · 저가 기동 엄호 · 지상 30 / 항공 150",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 170,
      "range": 2
    },
    {
      "id": "nato_de_paratroopers",
      "name": "서독 공수보병 분대",
      "category": "infantry",
      "country": "west_germany",
      "group": "unit",
      "description": "G3 소총과 경량 군장을 갖춘 서독 공수보병. 일반 소총분대보다 빠르지만 체력이 낮습니다. 현재는 지상 배치하며 수송헬기 연동은 추후 추가 예정입니다.",
      "summary": "경량 기동보병 · 이동4",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 145,
      "range": 2
    },
    {
      "id": "nato_uk_milan",
      "name": "영국 MILAN 대전차반",
      "category": "infantry",
      "country": "uk",
      "group": "unit",
      "description": "삼각대 발사기·조준기·예비 미사일을 운용하는 영국 대전차반. 전차 공격145, 기타 지상 공격20. 인접한 적은 공격할 수 없으며 보병의 호위가 필요합니다.",
      "summary": "전차 상대 공격145 · 사거리2~3",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 155,
      "range": 3
    },
    {
      "id": "nato_ca_mechanized",
      "name": "캐나다 기계화보병 여단",
      "category": "tank",
      "country": "canada",
      "group": "unit",
      "description": "첨부 사진을 참고한 궤도 장갑차 편성. 게임 내 전차 병과로 분류하며 보병 탑승 대상이 아닙니다. 기존 공격·체력·가격·이동과 차량 협동 보너스를 유지합니다.",
      "summary": "궤도 장갑차 · 아군 차량 인접 시 공격+10 · 방어+10",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 125,
      "range": 2
    },
    {
      "id": "ccw_soviet_t34",
      "name": "소련 지원 T-34-85 전차대대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "국공 내전 제5임무의 소련 전차대대 지원으로 등장하는 게임용 가상 지원 편성. 스킬로만 증원합니다.",
      "summary": "85mm포 · 전차대대 지원 스킬 전용 · 5턴마다 1개 증원",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 3
    },
    {
      "id": "formation_us_armor",
      "name": "제3기갑돌파대대",
      "category": "tank",
      "country": "usa",
      "group": "unit",
      "description": "자국 · 중장갑 정면 돌파 · 본부전·방어전용 게임 편성",
      "summary": "자국 · 중장갑 정면 돌파",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 340,
      "range": 2
    },
    {
      "id": "formation_nato_mobile",
      "name": "연합 기갑기동전대",
      "category": "tank",
      "country": "uk",
      "group": "unit",
      "description": "다목적 · 고속 측면 기동 · 본부전·방어전용 게임 편성",
      "summary": "다목적 · 고속 측면 기동",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 255,
      "range": 2
    },
    {
      "id": "formation_su_guard",
      "name": "제4근위기갑대대",
      "category": "tank",
      "country": "ussr",
      "group": "unit",
      "description": "자국 · 중장갑 정면 돌파 · 본부전·방어전용 게임 편성",
      "summary": "자국 · 중장갑 정면 돌파",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 330,
      "range": 2
    },
    {
      "id": "formation_warsaw_support",
      "name": "연합 기갑지원대대",
      "category": "tank",
      "country": "czechoslovakia",
      "group": "unit",
      "description": "다목적 · 균형형 기갑 지원 · 본부전·방어전용 게임 편성",
      "summary": "다목적 · 균형형 기갑 지원",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 250,
      "range": 2
    },
    {
      "id": "formation_us_engineer",
      "name": "제16전투공병대대",
      "category": "infantry",
      "country": "usa",
      "group": "unit",
      "description": "잔해 제거 · 인접 잔해 정리 · 본부전·방어전용 게임 편성",
      "summary": "잔해 제거 · 인접 잔해 정리",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 100,
      "range": 1
    },
    {
      "id": "formation_nato_engineer",
      "name": "연합 야전공병대",
      "category": "infantry",
      "country": "uk",
      "group": "unit",
      "description": "다목적 · 잔해 제거 · 본부전·방어전용 게임 편성",
      "summary": "다목적 · 잔해 제거",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 100,
      "range": 1
    },
    {
      "id": "formation_warsaw_engineer",
      "name": "연합 전투공병대",
      "category": "infantry",
      "country": "poland",
      "group": "unit",
      "description": "다목적 · 잔해 제거 · 본부전·방어전용 게임 편성",
      "summary": "다목적 · 잔해 제거",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 95,
      "range": 1
    },
    {
      "id": "af_mj_engineer",
      "name": "무자헤딘 산악공병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "산악·엄폐호에서 현재 칸 요새화 35G(지상 아군 방어 +20). 인접 빈 지상에 대전차 지뢰 설치 25G(차량 140피해·해당 턴 행동 종료), 진영당 최대 8개. 인접 강 칸 돌다리 설치 60G, 인접 지뢰 제거 가능. 작업은 이동·공격을 모두 소모합니다.",
      "summary": "산악 요새화 35G · 대전차 지뢰 25G · 돌다리 60G · 지뢰 제거 · 산악 저항전: 능선·엄폐호에서 공격 +30% / 피해 -25% / 이동 +1",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 100,
      "range": 1
    },
    {
      "id": "af_su_grenadiers",
      "name": "소련 AGS-17 유탄발사반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "2번째 임무부터 구매하는 소련 지원보병. 자동유탄발사기로 보병 상대 공격 +20. 최소 사거리 2칸이라 전방 보병의 엄호가 필요합니다.",
      "summary": "보병 상대 공격 +20 · 사거리 2~3 · 2번부터",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 135,
      "range": 3
    },
    {
      "id": "af_su_at_team",
      "name": "소련 대전차지원반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "2번째 임무부터 구매하는 소련 대전차반. 삼각대 발사기 운용, 차량 상대 공격 +90. 보병 상대 화력이 낮고 인접 사격은 불가능합니다.",
      "summary": "차량 상대 공격 +90 · 사거리 2~3 · 2번부터",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 120,
      "range": 3
    },
    {
      "id": "af_su_mortar",
      "name": "소련 120mm 박격포반",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "3번째 임무부터 구매하는 경량 포병. 사거리 2~4칸으로 산악 접근로를 지원하지만 이동한 턴에는 사격할 수 없습니다. 낮은 체력과 대공 능력 부재에 주의하세요.",
      "summary": "사거리 2~4 · 이동 후 사격 불가 · 3번부터",
      "passive": [],
      "cost": 150,
      "range": 4
    },
    {
      "id": "af_su_recon_air",
      "name": "소련 전술 정찰항공대",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "아프가니스탄 전역용 비무장 정찰기. 주변 3칸의 산악 은신 보병을 자동 탐지합니다. 이동 즉시 탐지 범위가 바뀌고 격추되면 탐지가 해제됩니다. 전장 최대 1개.",
      "summary": "주변 3칸 산악 은신 탐지 · 비무장 · 전장 최대 1개",
      "passive": [],
      "cost": 180,
      "range": 1
    },
    {
      "id": "af_mj_tow_jeep",
      "name": "무자헤딘 병력수송·견인 지프",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "경량 견인 차량. 인접한 아군 보병 또는 포병 1개를 수송합니다. 병력 선택 → 탑승 → 지프 이동 → 하차 순서로 운용하며, 탑승·하차한 병력은 그 턴 이동·공격할 수 없습니다. 탑승 중에도 공격할 수 없습니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 80,
      "range": 1
    },
    {
      "id": "af_su_t62",
      "name": "소련 T-62 전차중대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "둥근 포탑과 긴 주포를 가진 소련 전차. 게임에서는 한 대의 위에서 본 차량 모델로 표시합니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 255,
      "range": 2
    },
    {
      "id": "af_su_heavy",
      "name": "소련 중장보병중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "방탄 조끼와 중장비를 갖춘 소련 보병. 높은 체력으로 기갑과 포병의 접근로를 지킵니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 110,
      "range": 2
    },
    {
      "id": "af_su_mountain",
      "name": "소련 산악중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "배낭과 산악 장비를 갖춘 소련 산악중대. 능선과 바위 엄폐 지형에서 기동하기 좋습니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 125,
      "range": 2
    },
    {
      "id": "af_su_conscript",
      "name": "소련 징집보병중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "저렴한 비용으로 전선을 보충하는 소련 징집병. 정예 부대보다 화력이 낮아 다른 병과의 엄호가 필요합니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 55,
      "range": 2
    },
    {
      "id": "af_su_d30",
      "name": "소련 D-30 곡사포대",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "삼각 지지대를 펼친 D-30 122mm 견인 곡사포. 최소 사거리 2칸, 최대 사거리 5칸으로 후방 화력을 지원합니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용",
      "passive": [],
      "cost": 185,
      "range": 5
    },
    {
      "id": "af_su_hind",
      "name": "소련 Mi-24 지원편대",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "전장 최대 1개 · 바위 엄폐 병력 상대 피해 감소",
      "summary": "전장 최대 1개 · 바위 엄폐 병력 상대 피해 감소",
      "passive": [],
      "cost": 320,
      "range": 2
    },
    {
      "id": "af_mj_light",
      "name": "무자헤딘 경보병대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "경량 군장과 소총을 갖춘 무자헤딘. 저렴한 비용과 기동력으로 산악 길목을 확보합니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용 · 산악 저항전: 능선·엄폐호에서 공격 +30% / 피해 -25% / 이동 +1",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 50,
      "range": 2
    },
    {
      "id": "af_mj_rpg",
      "name": "무자헤딘 RPG 대전차반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "RPG 발사관과 예비 탄두를 운용하는 대전차반. 전차 상대 공격력이 높지만 보병과의 정면 교전에는 약합니다.",
      "summary": "전차 상대 공격 +95 · 산악 저항전: 능선·엄폐호에서 공격 +30% / 피해 -25% / 이동 +1",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 85,
      "range": 2
    },
    {
      "id": "af_mj_sniper",
      "name": "무자헤딘 저격대대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "조준경을 단 장총으로 원거리에서 교전하는 무자헤딘 저격대대. 최소 사거리와 낮은 체력에 주의하세요.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용 · 산악 저항전: 능선·엄폐호에서 공격 +30% / 피해 -25% / 이동 +1",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 115,
      "range": 4
    },
    {
      "id": "af_mj_dshk",
      "name": "무자헤딘 DShK 방공반",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "삼각대와 탄약 상자, 환형 조준기를 갖춘 DShK 중기관총반. 지상 지원과 항공기 견제를 담당합니다.",
      "summary": "항공 상대 공격 +70 · 산악 저항전: 능선·엄폐호에서 지상 공격 +30% / 피해 -25%",
      "passive": [],
      "cost": 100,
      "range": 3
    },
    {
      "id": "af_mj_stinger",
      "name": "무자헤딘 스팅어 운용반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "어깨에 메는 스팅어 대공미사일 운용반. 항공기만 공격하며, 일반 구매는 1986년 이후 임무에서 가능합니다.",
      "summary": "아프가니스탄 전역 전용 · 수치는 게임용 · 산악 저항전: 능선·엄폐호에서 공격 +30% / 피해 -25% / 이동 +1",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 160,
      "range": 3
    },
    {
      "id": "af_su_bmp1",
      "name": "소련 BMP-1 기계화보병대대",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "보병 상대 공격 +25 · 탑승 보병을 포함한 단일 부대 · 별도 승하차 없음",
      "summary": "보병 상대 공격 +25 · 탑승 보병을 포함한 단일 부대 · 별도 승하차 없음",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 210,
      "range": 2
    },
    {
      "id": "af_mj_b10",
      "name": "무자헤딘 구형 B-10 무반동포반",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "삼각대 위의 B-10 무반동포. 전차에 강하지만 이동한 턴에는 사격할 수 없고 항공기를 공격하지 못합니다.",
      "summary": "구형 82mm 무반동포 · 전차 상대 공격 +65 · 이동 후 사격 불가 · 대공 공격 불가 · 산악 저항전: 능선·엄폐호에서 지상 공격 +30% / 피해 -25%",
      "passive": [],
      "cost": 100,
      "range": 4
    },
    {
      "id": "af_su_convoy",
      "name": "소련 군수 수송차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "살랑 임무 목표 · 공격·구매 불가 · 5대 중 3대 통과 필요",
      "summary": "살랑 임무 목표 · 공격·구매 불가 · 5대 중 3대 통과 필요",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 0,
      "range": 1
    },
    {
      "id": "inf_us_m60_team",
      "name": "미군 M60 기관총분대",
      "category": "infantry",
      "country": "usa",
      "group": "unit",
      "description": "이동하지 않고 사격하면 보병 상대 공격 +20. 이동한 턴에는 기본 공격만 적용. · 철모·야전 군복, M60을 등에 멘 사수와 탄약 상자를 운반하는 부사수 2명 · 본부전·방어전용 게임 편성",
      "summary": "이동하지 않고 사격하면 보병 상대 공격 +20. 이동한 턴에는 기본 공격만 적용.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 105,
      "range": 2
    },
    {
      "id": "inf_us_combat_medic",
      "name": "미군 전투의무분대",
      "category": "infantry",
      "country": "usa",
      "group": "unit",
      "description": "인접 아군 보병 1개 +30HP 치료. 치료는 공격 행동을 소비. 자신·차량·본부·사망 병력 제외. 이동 불가 해제와 부활은 없음. · 구급 가방·의무 표식·한쪽 무릎을 낮춘 의무병, 총을 든 호위병과 구분 · 본부전·방어전용 게임 편성",
      "summary": "인접 아군 보병 1개 +30HP 치료. 치료는 공격 행동을 소비. 자신·차량·본부·사망 병력 제외. 이동 불가 해제와 부활은 없음.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 95,
      "range": 1
    },
    {
      "id": "inf_it_alpini",
      "name": "이탈리아 산악보병중대",
      "category": "infantry",
      "country": "italy",
      "group": "unit",
      "description": "통행 가능한 언덕·바위 능선의 이동 비용1. 절벽·물·다른 장애물을 통과하지 못함. · 깃 장식 산악 모자·배낭·소총, 몸통은 직사각형으로 유지 · 본부전·방어전용 게임 편성",
      "summary": "통행 가능한 언덕·바위 능선의 이동 비용1. 절벽·물·다른 장애물을 통과하지 못함.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 120,
      "range": 2
    },
    {
      "id": "inf_be_mag_team",
      "name": "벨기에 MAG 지원분대",
      "category": "infantry",
      "country": "belgium",
      "group": "unit",
      "description": "도시·참호에서 보병 상대 방어 +10. 기관총으로 항공기 공격 불가. · MAG 기관총·탄약 상자·사수 1명과 탄약수 1명, 벨기에 소형 국적 표식 · 본부전·방어전용 게임 편성",
      "summary": "도시·참호에서 보병 상대 방어 +10. 기관총으로 항공기 공격 불가.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 110,
      "range": 2
    },
    {
      "id": "inf_su_ags17",
      "name": "소련 AGS-17 유탄반",
      "category": "infantry",
      "country": "ussr",
      "group": "unit",
      "description": "목표 보병 주변 인접 적 보병 최대1개에 기본 공격의30% 추가 피해. 차량·본부·항공기에는 추가 피해 없음. 적 시야·기존 사거리 규칙을 따름. · 총을 운반하는 사수·탄약수·접은 거치대 운반병 3명으로 구성 · 본부전·방어전용 게임 편성",
      "summary": "목표 보병 주변 인접 적 보병 최대1개에 기본 공격의30% 추가 피해. 차량·본부·항공기에는 추가 피해 없음. 적 시야·기존 사거리 규칙을 따름.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 125,
      "range": 3
    },
    {
      "id": "inf_su_svd",
      "name": "소련 SVD 지정사수분대",
      "category": "infantry",
      "country": "ussr",
      "group": "unit",
      "description": "보병 상대 장거리 사격. 차량·본부 상대 공격은20으로 제한하며 은신·대공·지형 관통 능력은 없음. · 긴 조준경 소총·가벼운 군장·사수와 관측수, 스페츠나츠 복장과 구분 · 본부전·방어전용 게임 편성",
      "summary": "보병 상대 장거리 사격. 차량·본부 상대 공격은20으로 제한하며 은신·대공·지형 관통 능력은 없음.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 115,
      "range": 3
    },
    {
      "id": "inf_ddr_border_recon",
      "name": "동독 국경정찰분대",
      "category": "infantry",
      "country": "east_germany",
      "group": "unit",
      "description": "자신의 주변2칸에서 탐지 가능한 은신 적을 다음 자기 턴 시작까지 공개. 공격 행동 소비, 재사용4턴. 특수 정찰 면역은 기존 규칙을 따름. · 각진 철모·쌍안경·지도 가방·소형 무전기, 기본 동독 소총병과 다른 자세 · 본부전·방어전용 게임 편성",
      "summary": "자신의 주변2칸에서 탐지 가능한 은신 적을 다음 자기 턴 시작까지 공개. 공격 행동 소비, 재사용4턴. 특수 정찰 면역은 기존 규칙을 따름.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 95,
      "range": 2
    },
    {
      "id": "inf_ro_field_medic",
      "name": "루마니아 야전의무분대",
      "category": "infantry",
      "country": "romania",
      "group": "unit",
      "description": "인접 아군 보병 1개 +30HP 치료. 공격 행동 소비, 이동 불가 해제·부활·차량 수리 없음. 기존 군수지원대와 다른 단일 보병 치료 역할. · 야전 모자·의무 가방·붕대, 왕실 스타일 근위대의 금속 투구·깃 장식과 구분 · 본부전·방어전용 게임 편성",
      "summary": "인접 아군 보병 1개 +30HP 치료. 공격 행동 소비, 이동 불가 해제·부활·차량 수리 없음. 기존 군수지원대와 다른 단일 보병 치료 역할.",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 90,
      "range": 1
    },
    {
      "id": "me_israel_attack_heli",
      "name": "이스라엘 신형 공격헬기",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "가상 개량 장비. 센서·미사일을 갖춘 정예 공격헬기. 차량 상대 공격 +55. 높은 가격과 대공 위협에 주의.",
      "summary": "기본95 / 차량150 · 지상 공격 전용 · 가상 신형 장비",
      "passive": [],
      "cost": 360,
      "range": 3
    },
    {
      "id": "me_syria_gunship",
      "name": "시리아 구형 기관포 헬기",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "미국제 구형 수송헬기를 노획·개조했다는 가상 설정. 노출형 기관포와 탄약통. 보병 상대 공격 +35, 경장갑·대공 공격에 취약.",
      "summary": "기본30 / 보병65 · 지상 공격 전용 · 가상 개조 장비",
      "passive": [],
      "cost": 150,
      "range": 2
    },
    {
      "id": "supply_light",
      "name": "경 보급 차량",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "비무장 보급 트럭. 주변 2칸의 지상부대에 직접 보급. 보급 3회. 아군 본부 중심 3×3칸에 진입해 자동 적재한 뒤 보급 버튼으로 전달.",
      "summary": "운용: 빈 차 구매 → 아군 본부 중심 3×3칸에서 3회분 자동 적재 → 전선에서 주변 부대 보급 → 소진 후 본부 복귀. 한 번 보급하면 범위 안 대상 전체에 탄약을 채우고 보급 단절을 해제합니다. 자동 적재와 보급은 남은 행동을 소모합니다.",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 90,
      "range": 1
    },
    {
      "id": "supply_armored",
      "name": "무장 보급차량",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "기관총과 장갑판을 갖춘 보급차량. 주변 2칸 보급·보급 3회. 본부 중심 3×3칸에서 자동 재적재. 적 전투기는 공격 불가.",
      "summary": "운용: 빈 차 구매 → 아군 본부 중심 3×3칸에서 3회분 자동 적재 → 전선에서 주변 부대 보급 → 소진 후 본부 복귀. 한 번 보급하면 범위 안 대상 전체에 탄약을 채우고 보급 단절을 해제합니다. 자동 적재와 보급은 남은 행동을 소모합니다.",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 155,
      "range": 1
    },
    {
      "id": "supply_helicopter",
      "name": "보급 헬기",
      "category": "air",
      "country": "",
      "group": "unit",
      "description": "비무장 공중 보급기. 지형을 넘어 주변 3칸 보급·보급 3회. 아군 본부 중심 3×3칸에서 자동 재적재. 대공 공격에 취약.",
      "summary": "운용: 빈 차 구매 → 아군 본부 중심 3×3칸에서 3회분 자동 적재 → 전선에서 주변 부대 보급 → 소진 후 본부 복귀. 한 번 보급하면 범위 안 대상 전체에 탄약을 채우고 보급 단절을 해제합니다. 자동 적재와 보급은 남은 행동을 소모합니다.",
      "passive": [],
      "cost": 240,
      "range": 1
    },
    {
      "id": "me_il_reserve_rifle",
      "name": "이스라엘 예비보병 중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "저렴한 예비 보병. 본부·교량·보급로 방어에 적합하며 전차와 정면 교전은 피하세요.",
      "summary": "소총40 · 저비용 방어 보병",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 65,
      "range": 2
    },
    {
      "id": "me_il_paratrooper",
      "name": "이스라엘 공수보병 중대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "빠른 지상 이동과 좋은 전투력을 갖춘 정예 보병. 도하 후 교두보 확대와 우회에 적합. 별도 공중 투하 기능은 없습니다.",
      "summary": "소총65 · 이동4 · 기동 보병",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 130,
      "range": 2
    },
    {
      "id": "me_il_at_team",
      "name": "이스라엘 대전차지원반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "차량 상대 공격 +85. 보병의 엄호 아래 2~3칸에서 전차를 저지하세요. 인접 공격은 불가능합니다.",
      "summary": "보병25 / 차량110 · 사거리2~3",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 115,
      "range": 3
    },
    {
      "id": "eu_nato_m47",
      "name": "M47 패튼 예비전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "저렴한 고기동 예비 전차. 유럽 가상전쟁의 예비 편성. 최신 주력전차를 상대할 때는 보병·포병과 함께 운용하세요.",
      "summary": "공격80 · 이동4 · 사거리1~3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 140,
      "range": 3
    },
    {
      "id": "eu_nato_m48",
      "name": "M48 패튼 예비전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "가격·장갑·화력이 균형 잡힌 구형 전차. 유럽 가상전쟁의 예비 편성. 최신 주력전차를 상대할 때는 보병·포병과 함께 운용하세요.",
      "summary": "공격90 · 이동3 · 사거리1~3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 175,
      "range": 3
    },
    {
      "id": "eu_nato_centurion",
      "name": "센추리온 Mk 5 예비전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "느리지만 교차로와 방어선 유지에 적합한 전차. 유럽 가상전쟁의 예비 편성. 최신 주력전차를 상대할 때는 보병·포병과 함께 운용하세요.",
      "summary": "공격100 · 이동2 · 사거리1~3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 200,
      "range": 3
    },
    {
      "id": "eu_wp_t34",
      "name": "T-34-85 예비전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "대량 편성이 쉬운 저비용 기동 전차. 유럽 가상전쟁의 예비 편성. 최신 주력전차를 상대할 때는 보병·포병과 함께 운용하세요.",
      "summary": "공격70 · 이동4 · 사거리1~3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 110,
      "range": 3
    },
    {
      "id": "eu_wp_t54",
      "name": "T-54 예비전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "둥근 포탑과 낮은 차체의 균형형 예비 전차. 유럽 가상전쟁의 예비 편성. 최신 주력전차를 상대할 때는 보병·포병과 함께 운용하세요.",
      "summary": "공격90 · 이동3 · 사거리1~3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 160,
      "range": 3
    },
    {
      "id": "eu_wp_is3",
      "name": "IS-3 예비 중전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "두꺼운 장갑과 강한 주포를 갖춘 저속 중전차. 유럽 가상전쟁의 예비 편성. 최신 주력전차를 상대할 때는 보병·포병과 함께 운용하세요.",
      "summary": "공격110 · 이동2 · 사거리1~3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 195,
      "range": 3
    },
    {
      "id": "eu_nato_police",
      "name": "서독 경찰 대대",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "베저강 시가지의 경찰 방어대. 참호와 교차로를 지킵니다.",
      "summary": "",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 60,
      "range": 2
    },
    {
      "id": "eu_nato_citizen",
      "name": "시민 방위 여단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "현지 시민으로 편성한 방위 여단. 참호를 활용해 후방을 방어합니다.",
      "summary": "",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 45,
      "range": 1
    },
    {
      "id": "eu_nato_flak88",
      "name": "88mm Flak 대공포 진지",
      "category": "artillery",
      "country": "",
      "group": "unit",
      "description": "고정식 대공포 진지. 이동할 수 없으며 지상·항공 표적을 공격합니다.",
      "summary": "지상45 / 항공180 / 사거리1~3 / 고정 진지",
      "passive": [],
      "cost": 170,
      "range": 3
    },
    {
      "id": "eu_ddr_rifle",
      "name": "동독 소총병 사단",
      "category": "infantry",
      "country": "east_germany",
      "group": "unit",
      "description": "베저강 공세에 투입된 동독 소총병 사단.",
      "summary": "동독 소총병 · 위장 군복과 개인 화기",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 80,
      "range": 2
    },
    {
      "id": "eu_nato_t57",
      "name": "T57 자동장전 중전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "가상 실전 배치된 시제 중전차. 턴당 2회 공격하며 각 사격은 공격 횟수를 1회 소모합니다.",
      "summary": "공격105 · 이동3 · 유럽전쟁 사거리1~3 · 턴당 2회 공격",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 370,
      "range": 2
    },
    {
      "id": "eu_wp_object279",
      "name": "오비옉트 279 중전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "가상 실전 배치된 시제 중전차. 넓은 유선형 차체와 4열 궤도, 높은 내구력을 갖춘 저속 돌파 전차입니다.",
      "summary": "공격155 · 이동2 · 유럽전쟁 사거리1~3 · 턴당 1회 공격",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 410,
      "range": 2
    },
    {
      "id": "eu_nato_recoilless",
      "name": "미군 무반동총반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "어깨 견착형 무반동총을 운용하는 1인 대표 모델. 차량 상대 공격125, 기타 지상30. 사거리1~2. 참고 사진의 현대 군복은 복제하지 않은 게임용 편성.",
      "summary": "차량125 / 기타 지상30 · 이동2 · 사거리1~2 · 항공·함선 공격 불가",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 145,
      "range": 2
    },
    {
      "id": "eu_wp_recoilless",
      "name": "소련군 무반동총반",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "삼각대형 무반동총과 사수·장전수 2인 모델. 차량 상대 공격125, 기타 지상30. 사거리1~2. 유럽 가상전쟁용 편성.",
      "summary": "차량125 / 기타 지상30 · 이동2 · 사거리1~2 · 항공·함선 공격 불가",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 145,
      "range": 2
    },
    {
      "id": "eu_wp_cavalry",
      "name": "소련 기병 사단",
      "category": "infantry",
      "country": "",
      "group": "unit",
      "description": "말을 탄 소총 기병의 가상 편성. 빠른 지상 기동과 측면 접근에 적합하지만 전차 상대 공격은20으로 제한됩니다. 1980년대 소련군 실전 편성을 재현한 유닛은 아닙니다.",
      "summary": "일반 지상50 / 차량20 · 이동5 · 사거리1 · 항공·함선 공격 불가",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 160,
      "range": 1
    },
    {
      "id": "eu_hu_mechanized",
      "name": "헝가리 기계화보병 여단",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "BMP 계열 장갑차를 대표 모델로 쓰는 헝가리 기계화보병 여단. 베저강 임무의 바르샤바 측 초기 배치 전용. 사진의 낮은 경사 차체·소형 포탑을 참고했습니다.",
      "summary": "공격65 · 이동4 · 사거리1~2 · 초기 배치 전용",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 220,
      "range": 2
    },
    {
      "id": "river_m551",
      "name": "M551 셰리든 수륙전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "강변 마을 초기 배치 전용. 강을 이동 비용 1로 통과합니다.",
      "summary": "공수강습 / 경장갑 고화력 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 250,
      "range": 2
    },
    {
      "id": "river_pt76",
      "name": "PT-76 수륙전차",
      "category": "tank",
      "country": "",
      "group": "unit",
      "description": "강변 마을 초기 배치 전용. 강을 이동 비용 1로 통과합니다.",
      "summary": "고기동 정찰전차 · 도로 기동: 도로에서 이동을 시작하면 이동력 +1",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 110,
      "range": 2
    },
    {
      "id": "air_us_a10a",
      "name": "미국 A-10A 썬더볼트 II",
      "category": "air",
      "country": "usa",
      "group": "unit",
      "description": "미국 A-10A 썬더볼트 II · 대전차 공격기 · 전차 공격 +90 · 공중전 취약 · 본부전·방어전의 후기 냉전 편성. 능력치는 게임용이며 수직이착륙·공중정지 기능은 별도 구현하지 않습니다.",
      "summary": "대전차 공격기 · 전차 공격 +90 · 공중전 취약",
      "passive": [],
      "cost": 380,
      "range": 2
    },
    {
      "id": "air_uk_harrier_gr3",
      "name": "영국 해리어 GR.3",
      "category": "air",
      "country": "uk",
      "group": "unit",
      "description": "영국 해리어 GR.3 · 근접항공지원 · 경량 기체 · 공중전 취약 · 본부전·방어전의 후기 냉전 편성. 능력치는 게임용이며 수직이착륙·공중정지 기능은 별도 구현하지 않습니다.",
      "summary": "근접항공지원 · 경량 기체 · 공중전 취약",
      "passive": [],
      "cost": 320,
      "range": 2
    },
    {
      "id": "nordic_se_strv104",
      "name": "스웨덴 Strv 104",
      "category": "tank",
      "country": "sweden",
      "group": "unit",
      "description": "스웨덴 Strv 104 · 중장갑 주력전차 · 사거리3 · 이동3 · NATO 다목적군의 가상 북유럽 증원 편성. 능력치와 편제는 게임용입니다.",
      "summary": "중장갑 주력전차 · 사거리3 · 이동3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 350,
      "range": 3
    },
    {
      "id": "nordic_se_ikv91",
      "name": "스웨덴 Ikv 91",
      "category": "tank",
      "country": "sweden",
      "group": "unit",
      "description": "스웨덴 Ikv 91 · 경장갑 화력지원 · 이동5 · 사거리3 · NATO 다목적군의 가상 북유럽 증원 편성. 능력치와 편제는 게임용입니다.",
      "summary": "경장갑 화력지원 · 이동5 · 사거리3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 230,
      "range": 3
    },
    {
      "id": "nordic_se_mech_infantry",
      "name": "스웨덴 기계화소총분대",
      "category": "infantry",
      "country": "sweden",
      "group": "unit",
      "description": "스웨덴 기계화소총분대 · 전선 유지 · 전차 상대 공격 +35 · 별도 수송차 미포함 · NATO 다목적군의 가상 북유럽 증원 편성. 능력치와 편제는 게임용입니다.",
      "summary": "전선 유지 · 전차 상대 공격 +35 · 별도 수송차 미포함",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 175,
      "range": 2
    },
    {
      "id": "nordic_no_infantry",
      "name": "노르웨이 마리네예거",
      "category": "infantry",
      "country": "norway",
      "group": "unit",
      "description": "노르웨이 마리네예거 · 정예 침투·정찰 · 지형 이동비용1 · 낮은 체력 · NATO 다목적군의 가상 북유럽 증원 편성. 능력치와 편제는 게임용입니다.",
      "summary": "정예 침투·정찰 · 지형 이동비용1 · 낮은 체력",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 190,
      "range": 2
    },
    {
      "id": "nordic_fi_infantry",
      "name": "핀란드 시시 정찰보병",
      "category": "infantry",
      "country": "finland",
      "group": "unit",
      "description": "핀란드 시시 정찰보병 · 정찰 · 숲에서 공격 +20·방어 +15 · NATO 다목적군의 가상 북유럽 증원 편성. 능력치와 편제는 게임용입니다.",
      "summary": "정찰 · 숲에서 공격 +20·방어 +15",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 165,
      "range": 2
    },
    {
      "id": "bg_mountain",
      "name": "불가리아 산악사단",
      "category": "infantry",
      "country": "bulgaria",
      "group": "unit",
      "description": "불가리아 산악사단 · 산악 이동비용1 · 고지 방어 +15 · 바르샤바 다목적군 전용 · 편제와 능력치는 게임용 각색.",
      "summary": "산악 이동비용1 · 고지 방어 +15",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 170,
      "range": 2
    },
    {
      "id": "bg_bmp23",
      "name": "불가리아군 BMP-23",
      "category": "tank",
      "country": "bulgaria",
      "group": "unit",
      "description": "불가리아군 BMP-23 · 기관포 보병지원 · 보병 상대 공격 +35 · 바르샤바 다목적군 전용 · 편제와 능력치는 게임용 각색.",
      "summary": "기관포 보병지원 · 보병 상대 공격 +35",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 245,
      "range": 2
    },
    {
      "id": "bg_t72",
      "name": "불가리아군 T-72",
      "category": "tank",
      "country": "bulgaria",
      "group": "unit",
      "description": "불가리아군 T-72 · 다목적군 주력전차 · 사거리3 · 바르샤바 다목적군 전용 · 편제와 능력치는 게임용 각색.",
      "summary": "다목적군 주력전차 · 사거리3",
      "passive": [
        "도로 기동: 도로에서 이동을 시작하면 이동력 +1"
      ],
      "cost": 335,
      "range": 3
    },
    {
      "id": "bg_68_recon",
      "name": "불가리아 제68 공수정찰대",
      "category": "infantry",
      "country": "bulgaria",
      "group": "unit",
      "description": "불가리아 제68 공수정찰대 · 공중강하·정예 정찰 · 빈 지상 칸 지정 투입 · 지형 이동비용1 · 바르샤바 다목적군 전용 · 편제와 능력치는 게임용 각색.",
      "summary": "공중강하·정예 정찰 · 빈 지상 칸 지정 투입 · 지형 이동비용1",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 195,
      "range": 2
    },
    {
      "id": "band_us_pershing",
      "name": "미 육군 군악대 「퍼싱스 오운」",
      "category": "infantry",
      "country": "usa",
      "group": "unit",
      "description": "비전투 군악대 · 150G · 주변 2칸 아군 보병을 격려해 다음 아군 턴 시작 전까지 받는 피해 15% 감소. 사용 시 이동·행동 소모. 효과 중첩 불가. 진영당 군악대 1개.",
      "summary": "용기를 북돋으라 · 주변2칸 보병 피해 -15% · 3턴 재사용 · 진영당1개",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 150,
      "range": 1
    },
    {
      "id": "band_uk_coldstream",
      "name": "영국 콜드스트림 근위군악대",
      "category": "infantry",
      "country": "uk",
      "group": "unit",
      "description": "비전투 군악대 · 150G · 주변 2칸 아군 보병을 격려해 다음 아군 턴 시작 전까지 받는 피해 15% 감소. 사용 시 이동·행동 소모. 효과 중첩 불가. 진영당 군악대 1개.",
      "summary": "용기를 북돋으라 · 주변2칸 보병 피해 -15% · 3턴 재사용 · 진영당1개",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 150,
      "range": 1
    },
    {
      "id": "band_su_central",
      "name": "소련 국방부 중앙군악대",
      "category": "infantry",
      "country": "ussr",
      "group": "unit",
      "description": "비전투 군악대 · 150G · 주변 2칸 아군 보병을 격려해 다음 아군 턴 시작 전까지 받는 피해 15% 감소. 사용 시 이동·행동 소모. 효과 중첩 불가. 진영당 군악대 1개.",
      "summary": "용기를 북돋으라 · 주변2칸 보병 피해 -15% · 3턴 재사용 · 진영당1개",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 150,
      "range": 1
    },
    {
      "id": "band_ddr_central",
      "name": "동독 NVA 중앙군악대",
      "category": "infantry",
      "country": "east_germany",
      "group": "unit",
      "description": "비전투 군악대 · 150G · 주변 2칸 아군 보병을 격려해 다음 아군 턴 시작 전까지 받는 피해 15% 감소. 사용 시 이동·행동 소모. 효과 중첩 불가. 진영당 군악대 1개.",
      "summary": "용기를 북돋으라 · 주변2칸 보병 피해 -15% · 3턴 재사용 · 진영당1개",
      "passive": [
        "참호 숙련: 참호에서 추가 방어 +5"
      ],
      "cost": 150,
      "range": 1
    }
  ]
};
