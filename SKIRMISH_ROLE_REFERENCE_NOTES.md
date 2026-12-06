# 일반 전투 보병·포병 병과별 재작업

사용자 지정대로 직전 이미지 순서의 보병 5개(NATO 소총수, 소련 소총수, 참호반, M60반, MAG반)와 포병 3개(곡사포, 보병포, 보포스)는 픽셀 비교로 보존한다. 나머지 보병은 무릎 자세·관측 장비·탄약통·공구·구급 가방·보급 상자·산악 장구·연료통으로 구분한다. 차량화 보병의 장갑차 모델과 다른 캠페인 모델은 기존 경로를 사용한다.

참고한 1차 자료:

| 대상 | 자료 | 반영 |
|---|---|---|
| M109A2 | https://www.govinfo.gov/app/details/GOVPUB-D101-PURL-LPS36916 | 궤도 차체, 큰 후방 포탑, 포신·차체 부품 구분 |
| 2S1 | https://www.gulflink.osd.mil/irfna/irfna_refs/n28en023/firespt.htm | 긴 차체, 전방 구동부, 7개 보기륜 |
| M270 | https://www.army.mil/article-amp/106533/mlrs_soldiers_exercise_combat_capability | 6발 포드 2개를 분리해 12개 발사구 표현 |
| BM-27 | https://www.gulflink.osd.mil/irfna/irfna_refs/n28en023/firespt.htm | 차륜형 차체와 16개 발사관 배열 |
| DANA | https://ebadatelnavhm.vhu.sk/item/5/37 | 8륜 차체, 운전실과 중앙 포탑 분리 |
| AGS-17 | https://acr.mo.gov.cz/technika-a-vyzbroj/pechotni/-30mm-granatomet-ags-17-89701/ | 낮은 삼각대, 짧은 총열, 옆 탄통 |
| SVD | https://72mpr.mo.gov.cz/odstrelovaci-puska | 긴 총열과 조준경, 사수·관측수 구분 |
| 9M113 | https://ebadatelnavhm.vhu.sk/item/3/28?contrast=1 | 수평 발사관과 별도 조준부 |

전투기·전차·시설은 이번 작업 범위에 포함하지 않는다. 표식·복장은 해당 진영·국가의 게임용 표현이며 실측 복제나 특정 연대의 완전한 고증을 주장하지 않는다. 현대화된 M270A2·DANA M2·개량형 2S1의 부품은 의도적으로 추가하지 않았다. 게임 능력치·탄약 수·공격 규칙은 그대로이며 발사구 숫자는 외형에만 반영한다.

## Chrome에서 확인한 실물 사진을 반영한 보병 수정

- AGS-17: 체코군 사진의 짧은 총열, 큰 옆 탄통, 낮은 삼각대와 사수의 손 위치를 반영했다. 현대 사진의 전투복·방탄장비는 옮기지 않았다.
- SVD: 체코군의 측면 실물 사진에서 빈 목제 개머리판, 총열 덮개 구멍, 별도 조준경을 확인하고 어깨 높이에 가깝게 드는 자세로 변경했다.
- 대전차반: 슬로바키아 군사박물관 PK229 발사관의 고정 띠와 단부를 참고했다. 사진 속 차재 설치물 자체를 보병 삼각대로 오인하지 않도록 보병용 거치대는 게임용으로 해석했다.
- 정찰: 박물관 PRC-77/PRC-25 전시 설명을 참고해 무전기·수화기·안테나와 지도, 눈높이 쌍안경을 분리했다.
- 공병: 접이식 삽, 공구 상자, 전선 릴을 구분하고 공구를 잡는 자세를 다듬었다.
- 의무: Veterans Memorial Building의 Cabinet 18 실물 사진에서 확인한 펼친 캔버스 구획 가방·붕대 포장을 참고했다. 전시장의 서로 다른 시대 물품을 모두 냉전 장비로 간주하지 않았다.
- 군수지원: 배낭 프레임·결속 끈·보급 상자의 적재 순서를 정리하고 얼굴을 가리는 오류를 없앴다.
- 알피니: 이탈리아 국방부 설명의 펠트 모자·깃 상징만 참고하고 1888년 예복을 냉전 전투복으로 옮기지 않았다. 배낭·등반 로프·피켈은 병과를 구분하는 게임용 표현이다.
- 특수부대: 야전 모자와 위장 덧옷 표현을 보강했다. 특정 부대의 완전한 복장 복원이라고 주장하지 않는다.
- 화염방사병: National Museum of the Pacific War M2-2 실물 사진의 배낭 프레임·결속 띠·통·호스·별도 손잡이를 참고했다. 소련 측은 기존 3통 계열 실루엣을 유지했다.

Chrome에서 직접 열어 확인한 추가 자료:
- https://vmbsrv.org/lhcc/historical-collections/ (Cabinet 11, 12, 18)
- https://www.pacificwarmuseum.org/visit/exhibits/artifacts/defenses-flamethrower
- https://www.difesa.it/area-storica-html/uniformitradizioni/esercitoitaliano/epoca-umbertina/33018.html

이번 수정은 앞의 5개를 제외한 보병에만 적용한다. 포병 함수와 국공 내전 모델은 수정하지 않는다.

정면 자세 보완: https://www.trumanlibrary.gov/photograph-records/2007-713 의 사진을 Chrome에서 확대해 확인했다. 한쪽 무릎과 반대쪽 발로 체중을 받치는 자세, 총을 가슴 아래에서 두 손으로 받치는 모습만 참고했다. 사진 속 카빈·군복을 SVD나 냉전 후반 장비로 그대로 바꾸어 부르지 않았다. 현대 자세 참고 페이지는 로딩되지 않아 고증 근거로 사용하지 않았다.
