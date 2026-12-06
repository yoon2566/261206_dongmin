# 국공 내전 보병 모델 참고 자료

조사·모델 제작: 2026-11-04. 일반판 국공 내전의 보병만 변경한다. 유닛 ID·능력치·편성·행동·승패·기존 대사와 사건은 바꾸지 않는다.

## 참고한 자료

- International Center of Photography, Carl Mydans, *Chinese Nationalist Troops Near Pengpu Front*, 1949: https://www.icp.org/browse/archive/objects/chinese-nationalist-troops-near-pengpu-front
  - Chrome에서 실제 사진을 확인했다. 천 모자·철모의 혼용, 부피 있는 솜옷과 느슨한 바지, 낮은 휴식 자세를 관찰했다. 흑백 사진만으로 정확한 군복 색을 확정하지 않았다.
- Library of Congress, *Chinese nationalist soldiers heading to the Su Zhou front…*, 1948: https://www.loc.gov/item/2004669936/
  - 전선 보병·운반 장구류와 국공 내전 당시 기록의 맥락 참고.
- Getty/Bettmann, *Communist Soldiers in Shanghai*, 1949-07-09: https://www.gettyimages.co.nz/detail/news-photo/shanghai-china-victorius-liberation-army-troops-are-warmly-news-photo/517213084
  - 사진 설명에 국민정부군에서 노획한 미국식 철모 사용이 명시되어 있다. 양 진영을 모자 하나만으로 절대 구분할 수 없다는 근거로 참고했다.
- WA Museum, *Notes on… The Chinese Communist Army*, 1951, H2015.501: https://museum.wa.gov.au/online-collections/content/H2015.501/
  - 붉은 별 천 모자와 초기 1950년대 자료의 맥락 참고. 1946년 전체 부대의 통일된 제식복을 증명하는 자료로 사용하지 않았다.

## 모델링 기준과 한계

메인 대화의 얼굴·코·손·옷 주름·군복 봉제선·탄입대·소총 세부 묘사 수준을 계승했다. 국민정부군은 카키·회갈색, 인민군은 회청·회녹색을 기본으로 사용하되 이는 게임에서의 식별을 위한 색상 해석이다. 실제 복식은 지역·계절·부대·노획 장비에 따라 다양했다.

장총·목제 개머리판·기관단총·원반 탄창 기관총·초기형 대전차 발사관은 병과를 식별하는 시대풍 표현이다. 특정 실물 총기의 치수·부대별 보급을 모두 재현한 모델은 아니다. 현대식 조준경·야시 장비·전술 조끼·레일·RPG-7형 탄두를 추가하지 않았다.

원작의 후반 4·5임무에는 1950년대 이후의 전력과 가상 역사 편성이 이미 포함되어 있다. 초기 임무의 회청색 인민군과 후반 임무의 회녹색 정규군을 구분하되, 이를 역사상 특정 작전의 완전한 고증으로 표시하지 않는다. 자폭 민병대 등의 기존 가상 특수 유닛도 별도 병과 외형만 만들었다.

인원수는 돌격대 3명, 정찰·특수 운반병 1명, 기관총·대전차·공병·보급·기본 보병 2명 등 역할에 따라 조정한다. 전장과 백과사전의 인원수는 시각적 표현이며 실제 부대 규모나 추가 유닛 생성을 뜻하지 않는다.

다른 캠페인이 기존 `drawChineseCivilWarInfantry`를 재사용하므로 전역 밖에서는 원래 함수를 호출한다. 새 모델의 우선 적용도 `chinese_civil_war`와 보병 병과로 제한한다.
