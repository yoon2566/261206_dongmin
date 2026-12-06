# 게임 조사 및 유닛 모델링 참고

조사 시작: 2026-11-03. 현재 저장소 기준의 1차 조사이며 전체 캠페인 수동 플레이 완료를 뜻하지 않는다.

## 게임 구조

- 실행: `node cold-war-tank-server.js`, 포트 8765. 별도 패키지 설치가 필요 없는 HTML/Canvas 게임이다.
- 기본 진입점: `index.html` → `cold-war-tank-game.html`.
- `cold-war-beta.html`은 별도 진입점. `assets/campaign-edition.js`가 유럽전쟁·1973년 중동전을 베타 캠페인으로 구분한다.
- `world-war-2/`는 자체 HTML·자산을 가진 별도 앱이다. 냉전 쪽 변경이 자동 반영되지 않는다. 전용 서버 포트는 8766이다.
- HTML 안에 기본 데이터, 게임 상태, 조작, 전투, 렌더링이 함께 들어 있고 `assets/*.js`가 기능을 추가하거나 기존 함수를 감싸서 변경한다. 스크립트 로딩 순서가 실제 동작에 영향을 준다.

## 처음부터 확인할 플레이 흐름

홈 → 플레이 / 캠페인 / 베타 캠페인 / 백과사전 → 모드·진영·스킬·맵 선택 또는 캠페인 임무 선택 → 배치·생산 → 유닛 이동·공격·특수 행동 → 턴 종료·AI 행동 → 승패 및 캠페인 진행.

주요 함수: `startFromHome`, `selectGameMode`, `selectFaction`, `selectStrategicSkill`, `selectMap`, `startCampaignMission`, `moveUnit`, `attackUnit`, `endTurn`.

보병·전차·포병·항공기 외에 시설과 보급 차량이 있으며, 생산 가능 목록은 진영·모드·임무에 따라 달라진다. 저장은 브라우저 localStorage를 사용한다. 백과사전에 보인다는 사실만으로 현재 전투에서 생산할 수 있다는 뜻은 아니다.

## 실제 화면에서 확인한 모델 기준

- 백과사전의 제10충격보병사단 확대 화면: 병사 3명을 하나의 유닛으로 묶는다. 철모·얼굴·직사각형 군복·군장·소총, 짙은 윤곽과 바닥 그림자가 식별 요소다.
- 모델 비교 도구의 참호 보병: 모래주머니와 고정 화기를 중심으로 분대를 배치한다.
- 충격 보병: 이동 자세와 소총으로 표현한다. 화염방사 보병: 연료통·호스·방사관으로 구분한다.
- T92·M60·M1 비교 화면: 위에서 내려다본 차체와 양쪽 궤도, 포탑·포신·해치·엔진 그릴을 사용한다. M60은 둥근 포탑, M1은 각진 포탑과 모래색 계열, T92는 작은 차체와 다른 포탑 형태가 특징이다.
- 공통 분위기는 올리브·녹색·모래색과 어두운 윤곽선이다. 확대 디테일뿐 아니라 작은 타일에서 병과·무장이 구별되는지가 중요하다.

## 모델 소스 지도

| 위치 | 역할 |
| --- | --- |
| `cold-war-tank-game.html`의 `UNITS` | 기본 이름·병과·비용·체력·공격·이동·시각 크기 |
| 같은 파일의 `drawUnit` | 모델 선택 및 상태 표시의 중심 경로 |
| `assets/unit-models.js` | 공통 보병·전차·특수 분대·본부·항공기 등 |
| `assets/korean-unit-models.js`, `korean-armor-remodel.js` | 한국전쟁 모델과 기갑 보정 |
| `assets/precise-field-models.js` | 복원 모델 선택, 포병·항공기 표현 |
| `assets/vietnam-complete-models.js` | 베트남 캠페인 모델 |
| `assets/afghan-kabul-campaign.js`, `afghan-topdown-armor.js` | 아프가니스탄 병력·기갑 |
| `assets/coalition-national-models.js` | 연합국별 모델 |
| `assets/extended-campaign-models.js` | 확장 캠페인 모델 |
| `assets/early-campaign-artillery.js`, `campaign-artillery-legacy-style.js` | 시대·캠페인별 포병 표현 |
| `assets/europe-reserve-armor.js`, `europe-prototype-tanks.js` | 유럽 예비·시험 전차 |
| `assets/supply-vehicles.js` | 보급 차량 |
| `assets/encyclopedia.js` | 백과사전 필터·분류·표시 확장 |
| `unit-model-workbench.html` | 공통 모델의 방향·포탑 각도·배율 비교 및 PNG 저장 |

## 모델 수정 때 유지할 사항

1. 먼저 대상 유닛 ID와 캠페인·진영을 확정하고 `drawUnit`에서 최종으로 선택되는 렌더러를 확인한다. 공통 함수만 고쳐도 후속 스크립트가 덮어쓸 수 있다.
2. 기본 타일은 `CELL = 60`. `visSize`는 렌더 함수에 넘기는 기준값이며 실제 도형의 전체 폭과 같지는 않다.
3. 게임 크기·2배·4배 확대와 상하좌우 방향을 확인한다. 비교 도구는 일부 공통 모델과 위/아래 방향만 지원하므로 전체 유닛 검증 도구는 아니다.
4. 차체 방향과 포탑 표현, 수송·위장·체력·엔진 손상 표시를 함께 확인한다. 방향은 측면 피해 및 후방 엔진 손상 판정과 연결되어 있다.
5. 렌더링 함수에서 유닛 상태를 변경하지 않고 Canvas save/restore 균형을 유지한다.
6. 스킬 일러스트(SVG/PNG)와 전장 유닛 모델은 별도 표현이다. 한쪽 수정이 다른 쪽 외형 변경을 보장하지 않는다.

## 이번 확인과 남은 조사

실제 확인: 홈, 일반 백과사전, 보병 확대 화면, 모델 비교 도구의 보병과 전차.

기존 검사 실행 결과:
- `node check-restored-field-models.cjs`: 통과. 한국전쟁 모델 경로 및 포병·항공기의 네 방향 Canvas 호출 검사.
- `node check-armor-direction-and-render.cjs`: 통과. 포함된 확장 캠페인·유럽 예비 전차 검사, 방향별 피해·엔진 손상 복구·지형 캐시 검사까지 통과.

위 검사는 모의 Canvas 환경의 동작 검증을 포함하므로 실제 화면의 미관이나 모든 임무의 플레이 품질을 보장하지 않는다.

후속 조사: 양 진영 전체 병과의 확대 모델 대조 → 캠페인 전용 모델과 실제 배치 모습 → 본부전·방어전의 생산/이동/공격/승패 → 캠페인별 목표·특수 스킬·보급·이벤트 → 저장/불러오기와 모바일 표시. 아직 전체 유닛 수나 전 캠페인 정상 동작을 확정하지 않았다.
