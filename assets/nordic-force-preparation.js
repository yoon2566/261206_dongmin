// Planning only: no UNITS entries, purchase buttons, AI production or starting deployments.
const NORDIC_FORCE_PREPARATION = {
    status:'prepared',army:'general',
    setting:'후기 냉전 가상 다목적 증원군. 스웨덴·핀란드는 이 시기 NATO 회원국으로 취급하지 않음.',
    units:[
        {id:'nordic_se_strv103',country:'sweden',name:'스웨덴 Strv 103C',category:'tank',role:'낮은 차체의 매복·방어 전차',reference:'https://wiki.warthunder.com/unit/sw_strv_103c',status:'prepared'},
        {id:'nordic_se_strv104',country:'sweden',name:'스웨덴 Strv 104',category:'tank',role:'개량 센추리온 기반 중장갑 주력전차',reference:'https://wiki.warthunder.com/unit/sw_strv_104',status:'prepared'},
        {id:'nordic_se_ikv91',country:'sweden',name:'스웨덴 Ikv 91',category:'tank',role:'경장갑 기동 화력지원',status:'prepared'},
        {id:'nordic_se_viggen',country:'sweden',name:'스웨덴 AJ 37 비겐',category:'air',role:'공격 임무 중심의 지원기',status:'prepared'},
        {id:'nordic_no_infantry',country:'norway',name:'노르웨이 마리네예거',category:'infantry',role:'고가 정예 침투·기동 보병 후보',proposedStats:{cost:190,hp:135,atk:90,move:5,range:2},status:'prepared'},
        {id:'nordic_dk_leopard1',country:'denmark',name:'덴마크 레오파르트 1',category:'tank',role:'기존 레오파르트 1의 국가별 변형 · 중복 유닛 추가 지양',status:'prepared'},
        {id:'nordic_fi_infantry',country:'finland',name:'핀란드 시시 정찰보병',category:'infantry',role:'숲 매복 특화 후보 · 개활지에서는 일반 정예보병 수준',proposedStats:{cost:165,hp:140,atk:75,move:4,range:2},status:'prepared'},
        {id:'nordic_se_mech_infantry',country:'sweden',name:'스웨덴 기계화소총분대',category:'infantry',role:'기관총·84mm 무반동총으로 구성한 전선 보병 후보 · 별도 차량 미포함',proposedStats:{cost:175,hp:170,atk:80,move:3,range:2},status:'prepared'}
    ]
};
window.nordicForcePreparation = NORDIC_FORCE_PREPARATION;
