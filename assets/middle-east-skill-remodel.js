// Middle East infantry and campaign skill artwork; mechanics are unchanged.
(function(){
 const original=drawRestoredCampaignModel;
 drawRestoredCampaignModel=function(ctx,cx,cy,size,u){
  if(gameMode==='campaign'&&campaignId==='middle_east_1973'&&getFactionKeyForOwner(u.owner)==='soviet'&&u.category==='infantry'&&typeof drawChineseCivilWarInfantry==='function'){
   const roles={shock:'national_assault',mountain:'mountain',engineer:'people_engineer',campaign_engineer:'people_engineer',rpg:'people_at',at_infantry:'people_at',marine:'marine',logistics:'logistics'};
   const palette={'#7f9391':'#938c61','#b6c6b7':'#d0c399','#546860':'#686d4b','#6c7560':'#766140','#a46550':'#596c46'};
   const pen=new Proxy(ctx,{get(t,k){const v=t[k];return typeof v==='function'?v.bind(t):v;},set(t,k,v){t[k]=k==='fillStyle'?(palette[v]||v):v;return true;}});
   drawChineseCivilWarInfantry(pen,cx,cy,size,u.facing,roles[u.type]||(/engineer/.test(u.type)?'people_engineer':/at|rpg/.test(u.type)?'people_at':'rifle'),'people');
   ctx.save();ctx.translate(cx,cy);ctx.scale(size/24,size/24);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[u.facing]||0);
   for(const [x,y,k]of [[-11,3,.9],[12,8,.76]]){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle='#333f30';ctx.beginPath();ctx.ellipse(0,-21,6.5,4.6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#85845b';ctx.beginPath();ctx.ellipse(-.5,-21.8,5.5,3.5,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c1b688';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-6,-18);ctx.lineTo(6,-18);ctx.stroke();ctx.restore();}ctx.restore();return true;
  }return original(ctx,cx,cy,size,u);
 };
 const cache=new Map();
 function artwork(s){if(cache.has(s.id))return cache.get(s.id);
 const kind=s.kind,air=/air|low|joint/.test(kind),armor=/armor|repair/.test(kind),aa=/aa/.test(kind),reserve=/reserve/.test(kind);
 const wheel=(x,y)=>`<circle cx="${x}" cy="${y}" r="12" fill="#192d29" stroke="#a7ad83" stroke-width="3"/>`;
 const aircraft=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-5-50 5-50 10-8 63 14 63 22 9 12 8 42 25 51 25 57 0 51-25 57-25 51-8 42-9 12-63 22-63 14-10-8Z" fill="#a4af9b" stroke="#233d36" stroke-width="3"/><path d="M0-39 4-24 0-15-4-24Z" fill="#33565e"/><path d="M-48 16h18m60 0h18" stroke="#e4d8ad" stroke-width="3"/></g>`;
 const tank=`<g transform="translate(205 178)"><rect x="-87" y="-23" width="174" height="53" rx="16" fill="#25372d" stroke="#aab38b" stroke-width="2"/>${[-65,-39,-13,13,39,65].map(x=>wheel(x,8)).join('')}<path d="M-80-26-54-48H57L82-26Z" fill="#93966b"/><path d="M-33-49-18-71H27L48-49Z" fill="#a9a67b"/><path d="M20-64H133v8H20Z" fill="#bfbd91"/></g>`;
 const gun=`<g transform="translate(203 169)" stroke="#b8bd91" stroke-width="6"><path d="M0 3-63 63M0 3 63 63M0-3 82-62"/><path d="M-25-19h50v40h-50Z" fill="#738361" stroke="#263f33" stroke-width="3"/>${wheel(-34,24)+wheel(34,24)}</g>`;
 const people=Array.from({length:4},(_,i)=>{const x=98+i*73;return `<g transform="translate(${x} 150)" stroke="#243b30" stroke-width="3"><path d="M-13 19-15 77M13 19l3 58" stroke="#85946d" stroke-width="13"/><rect x="-20" y="-32" width="40" height="61" fill="#8c9871"/><circle cy="-49" r="15" fill="#c8b18c"/><path d="M-20-49q0-32 40 0Z" fill="#7c8b60"/><path d="M-22 28 22-55" stroke="#b4aa7d" stroke-width="5"/></g>`;}).join('');
 const object=reserve?people:armor?tank:aa?gun:air?aircraft(173,139)+aircraft(293,183):gun;
 const extra=aa?'<path d="M100 125Q210 6 322 125M132 132Q210 52 290 132" fill="none" stroke="#a3c5a3" stroke-width="3" stroke-dasharray="8 8"/>':/repair/.test(kind)?'<path d="m301 83 16-20 18 5-17 18 9 15-44 47-12-12 43-45Z" fill="#c3c8b3" stroke="#263e35" stroke-width="3"/>':/joint|barrage/.test(kind)?'<path d="m308 80 8 26 27 2-21 16 7 27-23-16-22 16 8-26-22-18 28-1Z" fill="#d4ac69"/>':'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="0 0 420 280"><rect x="3" y="3" width="414" height="274" rx="12" fill="#142b29" stroke="#91a187" stroke-width="2"/><path d="M12 159 94 107 163 149 248 87 408 150v118H12Z" fill="#415845"/><path d="M12 219 119 184 258 220 408 192v76H12Z" fill="#817450"/>${object}${extra}<path d="M23 251h374" stroke="#b9b68e" opacity=".5"/></svg>`;
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);cache.set(s.id,url);return url;
 }
 const get=getCampaignStrategies;getCampaignStrategies=function(...args){return get(...args);};
 window.middleEastSkillRemodel={artwork};
})();
