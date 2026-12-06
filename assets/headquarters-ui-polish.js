// Headquarters-only ordering; retain original DOM nodes, handlers and other modes.
(()=>{
 const panel=document.querySelector('.side-panel'),unit=document.getElementById('unitInfo');
 if(!panel||!unit)return;
 const production=panel.querySelector('.buy-section')?.closest('.info-box');
 production?.classList.add('hq-production');
 if(typeof paceBrief!=='undefined')paceBrief.classList.add('hq-objective');
 if(typeof battlePeriodicPanel!=='undefined')battlePeriodicPanel.classList.add('hq-periodic');
 const style=document.createElement('style');style.textContent=`
 body.hq-command-layout .side-panel{display:flex;flex-direction:column}
 body.hq-command-layout .side-panel>*{order:20}
 body.hq-command-layout .side-panel>.panel-title{order:0}
 body.hq-command-layout #modeDisplay{order:1}
 body.hq-command-layout .side-panel>.command-status{order:2}
 body.hq-command-layout .side-panel>.hq-objective{order:3;padding:9px 12px}
 body.hq-command-layout #unitInfo{order:4;padding:9px 12px}
 body.hq-command-layout .side-panel>.hq-production{order:5}
 body.hq-command-layout .side-panel>.tactical-preview{order:6}
 body.hq-command-layout #skillPanel{order:7}
 body.hq-command-layout .side-panel>.hq-periodic{order:8;padding:9px 12px}
 body.hq-command-layout .side-panel>.hq-objective h3,
 body.hq-command-layout #unitInfo h3{margin:0 0 5px}
 body.hq-command-layout .side-panel>.hq-production>.buy-section{max-height:320px;overflow-y:auto;overscroll-behavior:contain}
 @media(max-width:900px){body.hq-command-layout .side-panel>.hq-production>.buy-section{max-height:380px}}
 `;document.head.appendChild(style);
 const base=updateUI;updateUI=function(...args){const result=base(...args);document.body.classList.toggle('hq-command-layout',gameMode==='headquarters');return result;};
})();
