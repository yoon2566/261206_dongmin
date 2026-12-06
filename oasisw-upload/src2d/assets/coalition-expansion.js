// 연합군 확장용 국가·유닛 후보 목록. planned 항목은 구매·AI 편성에 등록하지 않는다.
const COALITION_COUNTRIES={
 nato:[{id:'usa',name:'미국'},{id:'west_germany',name:'서독'},{id:'uk',name:'영국'},{id:'france',name:'프랑스'}],
 soviet:[{id:'ussr',name:'소련'},{id:'east_germany',name:'동독'},{id:'poland',name:'폴란드'}]
};
const COALITION_EXPANSION_CANDIDATES=[
 {id:'nato_de_leopard1',country:'west_germany',coalition:'nato',name:'서독 레오파르트 1',category:'tank',role:'기동 주력전차',status:'planned'},
 {id:'nato_uk_chieftain',country:'uk',coalition:'nato',name:'영국 치프틴',category:'tank',role:'중장갑 방어 전차',status:'planned'},
 {id:'nato_fr_amx30',country:'france',coalition:'nato',name:'프랑스 AMX-30',category:'tank',role:'기동 화력 전차',status:'planned'},
 {id:'warsaw_de_t55',country:'east_germany',coalition:'soviet',name:'동독 T-55 편성',category:'tank',role:'동구권 기갑 증편',status:'planned'}
];
function getCoalitionExpansionCandidates(coalition,country=null){return COALITION_EXPANSION_CANDIDATES.filter(unit=>unit.coalition===coalition&&(!country||unit.country===country)).map(unit=>({...unit}));}
