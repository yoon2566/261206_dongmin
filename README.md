# 냉전 전차 전략 · 강철의 전쟁

HTML과 Canvas로 만든 2D 턴제 전략 게임입니다. 냉전 캠페인과 별도의 제2차 세계대전 게임을 포함합니다.

## 실행

Node.js가 설치된 환경에서 저장소 폴더를 열어 실행합니다. 별도 패키지 설치는 필요하지 않습니다.

```powershell
node cold-war-tank-server.js
```

브라우저: http://127.0.0.1:8765/cold-war-tank-game.html

최신 베타: http://127.0.0.1:8765/cold-war-beta.html

제2차 세계대전은 별도 터미널에서 실행합니다.

```powershell
node world-war-2/server.cjs
```

브라우저: http://127.0.0.1:8766/index.html

## 주요 기능

- 본부전·방어전과 역사·가상 역사 캠페인
- 보병·전차·포병·항공기 편성, 전략 스킬 선택
- 보급선 차단, 탄약, 부대 숙련도·승급 진행률
- 브라우저 중간 저장·이어하기
- 모바일 UI, 게임 주소 QR, 이미지·코드를 포함한 공유 HTML 내보내기

## 공유와 저장

게임 내 게임 공유 메뉴에서 완전한 게임 파일을 저장할 수 있습니다. 휴대폰으로 PC 서버에 접속할 때는 같은 와이파이를 사용하고 PC 서버를 켜 두세요. QR 생성·외부 음악·온라인 멀티플레이에는 인터넷 연결이 필요합니다. 저장 데이터는 현재 브라우저에 보관됩니다.

제2차 세계대전 캠페인은 준비 중입니다.

## 검사

```powershell
node check-skirmish-deployment.cjs
node check-korean-late-skills.cjs
```

게임 본체는 `cold-war-tank-game.html`, 공통 자산은 `assets/`, 제2차 세계대전 앱은 `world-war-2/`에 있습니다. 이미지 출처·표기는 게임과 자산 파일에 포함되어 있습니다.

## 최신 유럽전쟁 업데이트

- 베저강 교두보의 강변 참호, 경찰 대대·시민 여단과 동독 소총병 초기 배치
- 패배 후 계속하기와 진영별 디버프
- NATO T57의 턴당 2회 공격, 소련 오비옉트 279와 전투 전차 사거리 확대
- 중동·유럽 캠페인, 병과별 모델과 이벤트 연출 개선

추가 검사: `node check-europe-prototype-tanks.cjs`
