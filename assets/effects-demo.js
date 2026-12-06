// Standalone demo. This file is never loaded by either game entry page.
(() => {
 const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
 const cell=60,cols=16,rows=10;
 const state={mode:'drop',phase:'idle',start:0,target:{x:9,y:6},landed:false,band:0,impact:'front',damage:0,engineDestroyed:false,stage:-1};
 let audio,master,sources=[],lastTime=0;
 const forest=(x,y)=>(x<3&&y>1&&y<8)||(x>12&&y<5)||(x===12&&y===2);
 const water=(x,y)=>x===4&&y!==3&&y!==7;
 const valid=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows&&!forest(x,y)&&!water(x,y);
 const point=t=>({x:t.x*cell+30,y:t.y*cell+30});
 const allies=[{x:8,y:4},{x:10,y:6},{x:13,y:6}];
 const bandTile={x:8,y:6};
 const demos={
  drop:{title:'하늘에서 전장으로',scene:'불가리아 제68 공수정찰대',play:'공수강하 시작',length:4.2,description:'빈 평지를 누르고 시작하세요. 수송기 그림자가 지나간 뒤 낙하산이 펼쳐지고 병력이 착지합니다.',steps:['수송기와 지상의 그림자','낙하산 전개 · 병력 하강','먼지와 함께 착지','낙하산 회수 · 부대 표시'],hint:'금색 테두리 칸이 강하 지점입니다. 숲과 강에는 내릴 수 없습니다.'},
  band:{title:'용기를 북돋으라',play:'♪ 용기를 북돋으라',length:5.8,description:'짧은 북소리와 금관 신호 뒤 아군에게 음표가 떠오릅니다. 범위 밖 부대는 반응하지 않습니다.',steps:['짧은 북소리와 금관 신호','군악대를 중심으로 파동 확산','아군 위로 떠오르는 음표','표시 종료 · 언제든 재체험'],hint:'점선 안은 주변 2칸입니다. 오른쪽 끝 부대는 범위 밖입니다. 피해 수치는 바뀌지 않습니다.'},
  charge:{title:'대전차 돌격',scene:'충격보병 · 대전차 돌격 / 동작 확대',play:'대전차 돌격 시작',length:2.7,description:'한 명이 엄호하고 다른 한 명이 몸을 낮춰 달려듭니다. 달리는 다리·투척하는 팔·수류탄의 곡선을 순서대로 보여줍니다.',steps:['엄호병과 돌격병의 준비 자세','다리·팔을 움직이며 낮게 돌진','수류탄 투척 · 곡선 비행','측면 폭발 · 몸을 낮춰 엄폐'],hint:'동작을 보기 쉽게 확대했습니다. 전차의 체력과 보병의 실제 이동·피해는 바뀌지 않습니다.'},
  missile:{title:'유도미사일 발사',scene:'대전차지원반 · 유도미사일',play:'미사일 발사',length:3.2,description:'피격 방향을 선택하세요. 정면은 기본 피해, 측면은 1.5배 피해, 후방은 엔진 파괴와 검은 연기를 보여줍니다.',steps:['발사관과 표적 확인','발사 연기 · 미사일 비행','가느다란 비행 궤적','표적 명중 · 작은 폭발'],hint:'체험판 기준 피해 40: 정면 40 · 측면 60. 후방은 엔진 파괴를 시연합니다. 본편에는 아직 적용하지 않았습니다.'},
  recon:{title:'전장 정찰',scene:'정찰대 · 전장 정찰',play:'정찰 시작',length:3.1,description:'정찰병이 쌍안경을 들고 관측합니다. 탐색 원이 지나간 적 부대에 발견 표식이 잠깐 나타납니다.',steps:['쌍안경으로 관측','탐색 원 확산','숨겨진 적 2개 발견','위치 표식 표시'],hint:'이 전장의 숨겨진 적은 시연용입니다. 실제 게임의 은신·정찰 규칙에는 영향을 주지 않습니다.'}
 };
 function status(text){$('status').textContent=text;}
 function stopSound(){for(const s of sources){try{s.stop();}catch(_){}}sources=[];}
 function prepareAudio(){if(!$('sound').checked)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();master ||= audio.createGain();master.gain.value=Number($('volume').value)/100;master.connect(audio.destination);if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(_){status('효과음을 사용할 수 없어 무음으로 시연합니다.');}}
 function tone(freq,when,duration,gain){if(!audio||!$('sound').checked)return;const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(gain,when+.025);g.gain.exponentialRampToValueAtTime(.001,when+duration);o.connect(g).connect(master);o.start(when);o.stop(when+duration+.02);sources.push(o);}
 function noise(when,duration,gain,frequency){if(!audio||!$('sound').checked)return;const buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1);const s=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();s.buffer=buffer;f.type='lowpass';f.frequency.value=frequency;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(gain,when+.03);g.gain.exponentialRampToValueAtTime(.001,when+duration);s.connect(f).connect(g).connect(master);s.start(when);sources.push(s);}
 function playSound(){prepareAudio();if(!audio||!$('sound').checked)return;const t=audio.currentTime+.04;if(state.mode==='drop'){noise(t,1.7,.24,450);noise(t+1.15,.4,.14,1800);noise(t+3.0,.2,.2,280);}else if(state.mode==='charge'){for(let i=0;i<5;i++)noise(t+.3+i*.14,.09,.075,400);noise(t+1.68,.24,.18,600);}else if(state.mode==='missile'){noise(t+.15,.32,.13,1700);tone(170,t+.18,.22,.06);noise(t+1.02,.32,.22,460);}else if(state.mode==='recon'){tone(700,t,.08,.08);tone(900,t+.12,.08,.06);tone(1100,t+1.6,.12,.07);}else{for(let i=0;i<8;i++){const at=t+i*.17;noise(at,.13,i%2?.16:.22,3200);tone(i%2?95:68,at,.16,.2);}for(const [i,f]of [261.63,329.63,392,523.25].entries())tone(f,t+1.05+i*.15,.5,.1);}}
 function reset(){stopSound();state.phase='idle';state.damage=0;state.engineDestroyed=false;state.landed=false;state.stage=-1;$('play').disabled=false;$('play').textContent=demos[state.mode].play;$('timer').textContent='대기';status(demos[state.mode].hint);}
 function start(){if(state.phase==='running')return;reset();state.phase='running';state.start=performance.now();$('play').disabled=true;playSound();}
 function setMode(mode){if(!demos[mode])return;state.mode=mode;reset();const d=demos[mode];document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode));});$('bandLabel').hidden=mode!=='band';$('impactLabel').hidden=mode!=='missile';$('title').textContent=d.title;$('description').textContent=d.description;$('sceneName').textContent=mode==='band'?militaryBandConcepts[state.band].name:d.scene;$('steps').innerHTML=d.steps.map(x=>'<li>'+x+'</li>').join('');$('hint').textContent=d.hint;}
 function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
 function poly(points,c,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
 function line(x,y,a,b,c,w=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
 function text(s,x,y,color='#dedfbd',size=13){ctx.fillStyle=color;ctx.font=size+'px "Malgun Gothic",sans-serif';ctx.textAlign='center';ctx.fillText(s,x,y);}
 function terrain(){ctx.fillStyle='#58654d';ctx.fillRect(0,0,960,600);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){ctx.fillStyle=(x*7+y*3)%5===0?'#647054':'#5b684e';ctx.fillRect(x*cell,y*cell,cell,cell);if(water(x,y)){ctx.fillStyle='#395c60';ctx.fillRect(x*cell,y*cell,cell,cell);line(x*cell+12,y*cell+24,x*cell+40,y*cell+24,'#648282',1);}if(x===4&&!water(x,y)){ctx.fillStyle='#8d8666';ctx.fillRect(x*cell,y*cell,cell,cell);}if(y===3||x===11){ctx.fillStyle='#92896a';ctx.fillRect(x*cell,y*cell,cell,cell);line(x*cell,y*cell+30,x*cell+60,y*cell+30,'#a69d7c',1);}if(forest(x,y)){for(let i=0;i<3;i++){const a=x*cell+12+i*15,b=y*cell+20+(i%2)*17;ellipse(a+2,b+8,13,12,'#263e2f88');poly([[a,b-18],[a-12,b+8],[a+12,b+8]],'#3a5540');line(a,b+4,a,b+14,'#4d4733',3);}}ctx.strokeStyle='#b0bc9030';ctx.lineWidth=.6;ctx.strokeRect(x*cell,y*cell,cell,cell);}ctx.fillStyle='#233b3355';ctx.fillRect(0,0,960,600);}
 function soldier(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ellipse(0,17,12,4,'#0b221b66');const dark='#2a4134',base='#7a8562',hi='#b6bd94';for(const a of [-6,1]){poly([[a,2],[a+5,2],[a+5,14],[a,14]],base,dark);line(a+2,4,a+2,12,hi,.7);poly([[a-1,13],[a+5,13],[a+6,17],[a-2,17]],dark);}poly([[-7,-17],[6,-17],[9,-10],[7,3],[-7,3],[-9,-10]],base,dark);line(-5,-15,2,1,hi,1.6);line(5,-15,-2,1,hi,1.6);ctx.fillStyle='#4e6147';ctx.fillRect(-7,-1,14,3);ctx.fillStyle='#a6ad83';ctx.fillRect(-6,-5,4,5);ctx.fillRect(2,-5,4,5);poly([[-2,-20],[2,-20],[2,-16],[-2,-16]],'#baa07a');ellipse(0,-25,5,6,'#cbb58f');line(-3,-26,-1,-26,dark,.8);line(1,-26,3,-26,dark,.8);line(0,-25,.6,-23,'#9a805f',.7);line(-1,-21,1.5,-21,'#7f6d51',.6);poly([[-6,-26],[-6,-30],[-3,-34],[3,-34],[6,-30],[6,-26]],base,dark);line(-5,-27,5,-27,hi,1);line(-8,-12,-10,-4,base,4);line(8,-12,10,-6,base,4);line(-12,3,13,-11,dark,3);line(11,-10,19,-14,dark,1.3);ellipse(-5,-1,2,1.4,'#c6ae86');ellipse(7,-8,2,1.4,'#c6ae86');ctx.restore();}
 function unit(x,y,label){soldier(x-7,y,1);soldier(x+13,y+2,.74);ctx.fillStyle='#283c30';ctx.fillRect(x-24,y+23,48,5);ctx.fillStyle='#86a975';ctx.fillRect(x-23,y+24,46,3);text(label,x,y+44,'#d4ddc2',11);}
 function plane(x,y,shadow){ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/2);ctx.scale(1.6,1.6);const c=shadow?'#0c241a55':'#879477';poly([[-5,-4],[-34,3],[-34,8],[-5,7],[5,7],[34,8],[34,3],[5,-4]],c);poly([[-3,15],[-15,24],[-15,28],[0,24],[15,28],[15,24],[3,15]],c);poly([[0,-33],[-4,-26],[-5,7],[-2,29],[2,29],[5,7],[4,-26]],c);if(!shadow){ellipse(0,-23,2.4,4,'#344d4c');for(const side of [-1,1])for(const a of [13,25]){ctx.fillStyle='#485e4d';ctx.fillRect(side*a-1.7,-5,3.4,16);line(side*a-7,-5,side*a+7,-5,'#b7bea1',1);}line(0,10,0,28,'#c5c9a7',1);}ctx.restore();}
 function chute(x,y,progress,phase){ctx.save();ctx.globalAlpha=phase>3.2?Math.max(0,1-(phase-3.2)/.45):1;const cy=y-64;ctx.beginPath();ctx.ellipse(x,cy,28,17,0,Math.PI,0);ctx.lineTo(x+28,cy);ctx.quadraticCurveTo(x+18,cy-7,x+9,cy);ctx.quadraticCurveTo(x,cy-7,x-9,cy);ctx.quadraticCurveTo(x-18,cy-7,x-28,cy);ctx.closePath();ctx.fillStyle='#d5d3ae';ctx.fill();ctx.strokeStyle='#6c7960';ctx.stroke();for(const dx of [-28,-14,0,14,28]){line(x+dx,cy,x+dx*.12,y-24,'#d5d6bd',.8);if(dx)line(x+dx*.25,cy-15,x+dx,cy,'#aaaF8c',.6);}soldier(x,y,.7);ctx.restore();}
 function stageChange(index,message){if(state.stage!==index){state.stage=index;status(message);}}
 function drawDrop(t){const p=point(state.target);ctx.save();ctx.setLineDash([7,5]);ctx.strokeStyle='#d7c991';ctx.lineWidth=2;ctx.strokeRect(state.target.x*cell+3,state.target.y*cell+3,54,54);ctx.restore();if(state.phase==='idle'){text('강하 지점',p.x,p.y-12,'#e1d4a5');return;}if(t<1.85){const a=-180+t/1.85*1320;plane(a+35,p.y+65,true);plane(a,p.y-185,false);stageChange(0,'수송기 접근 — 그림자가 전장을 가로지릅니다.');}if(t>=.85&&t<3.65){const u=Math.min(1,(t-.85)/2.15),descent=1-Math.pow(1-u,1.25);for(const [i,dx]of [-18,20].entries()){const y=p.y-185+descent*185;ellipse(p.x+dx,p.y+16,6+u*8,3+u*3,'#10271c55');if(u<1)chute(p.x+dx+Math.sin(t*3+i)*5,y,descent,t);else{soldier(p.x+dx,p.y,.8);if(t<3.45)chute(p.x+dx,p.y,1,t);}}if(t>1.85&&t<3)stageChange(1,'낙하산 전개 — 제68 공수정찰대가 강하 중입니다.');}if(t>=3){for(let i=0;i<10;i++){const a=i*.628,r=(t-3)*44;ellipse(p.x+Math.cos(a)*r,p.y+15+Math.sin(a)*r*.4,8,3,'#beb58b'+Math.max(0,Math.floor((1-(t-3)/1.1)*90)).toString(16).padStart(2,'0'));}stageChange(2,'착지 완료 — 낙하산을 회수하고 전장에 합류합니다.');}if(t>=3.65){unit(p.x,p.y,'제68 공수정찰대');stageChange(3,'강하 완료. 다시 재생하거나 다른 평지를 선택할 수 있습니다.');}}
 function notes(x,y,alpha,t){ctx.save();for(let i=0;i<3;i++){const drift=((t*0.55+i*.34)%1),px=x-16+i*15+Math.sin(t*2+i)*3,py=y-drift*24;ctx.globalAlpha=alpha*(1-drift*.6);ellipse(px,py,3.5,2.2,'#eee0a8');line(px+3,py,px+3,py-14,'#eee0a8',1.6);ctx.beginPath();ctx.moveTo(px+3,py-14);ctx.quadraticCurveTo(px+13,py-10,px+6,py-6);ctx.strokeStyle='#eee0a8';ctx.lineWidth=1.7;ctx.stroke();}ctx.restore();}
 function drawBand(t){const p=point(bandTile),active=state.phase==='running'&&t>=.65&&t<5.3;ctx.save();ctx.strokeStyle='#c6be8b66';ctx.setLineDash([6,7]);ctx.lineWidth=1;ctx.strokeRect((bandTile.x-2)*cell,(bandTile.y-2)*cell,5*cell,5*cell);ctx.restore();if(active){for(let i=0;i<3;i++){const r=((t-.65+i*.55)%1.65)/1.65*155;ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.65,0,0,Math.PI*2);ctx.strokeStyle='rgba(214,196,127,'+(1-r/155)*.5+')';ctx.lineWidth=2;ctx.stroke();}}drawMilitaryBandModel(ctx,p.x,p.y-4,30,{type:militaryBandConcepts[state.band].type});text('군악대',p.x,p.y+48,'#ded7b3',11);for(let i=0;i<allies.length;i++){const a=point(allies[i]),within=Math.max(Math.abs(allies[i].x-bandTile.x),Math.abs(allies[i].y-bandTile.y))<=2;unit(a.x,a.y,i===2?'범위 밖 보병':'아군 보병');if(active&&within){const fade=Math.min(1,(t-.65)*2,(5.3-t)*2);notes(a.x,a.y-55,fade,t);text('격려 · 피해 -15%',a.x,a.y-78,'#eee0a8',12);}}if(state.phase==='running'){if(t<.65)stageChange(0,'♪ 용기를 북돋으라 — 북소리와 금관 신호가 시작됩니다.');else if(t<5.3)stageChange(1,'주변 2칸 보병에 격려 표시. 오른쪽 끝 부대는 범위 밖입니다.');else stageChange(2,'시연 종료. 실제 전투 수치에는 영향을 주지 않았습니다.');}}
 function tank(x,y,k=1,hit=0){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ellipse(2,7,29,36,'#14291d66');ctx.fillStyle='#24392b';ctx.fillRect(-25,-30,9,60);ctx.fillRect(16,-30,9,60);for(let z=-28;z<30;z+=5){line(-24,z,-17,z,'#8b9876',1.5);line(17,z,24,z,'#8b9876',1.5);}poly([[-17,-26],[-12,-33],[12,-33],[18,-25],[18,30],[-17,30]],'#7b8561','#2b4432');poly([[-14,-25],[14,-25],[13,-13],[-13,-13]],'#a3ac80');ellipse(0,-2,15,17,'#3d553b');ellipse(-1,-4,13,15,'#8c9870');line(0,-10,0,-49,'#526b48',5);line(-1,-12,-1,-47,'#c0c59a',1);ellipse(6,1,3.5,4,'#293f2d');for(let z=17;z<27;z+=3)line(-11,z,11,z,'#354f37',1);if(hit>0){ctx.globalAlpha=hit;poly([[-17,-26],[-12,-33],[12,-33],[18,-25],[18,30],[-17,30]],'#e1b87e');}ctx.restore();}
 function particles(x,y,age,smoke=false){if(age<0||age>1)return;ctx.save();for(let i=0;i<12;i++){const a=i*2.4,r=age*(smoke?45:33)*(0.5+(i%4)*.18);ctx.globalAlpha=(1-age)*.65;ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r*.6-age*(smoke?18:0),smoke?6+age*8:2+age*3,smoke?4+age*5:2,smoke?'#b8b198':i%2?'#e4c589':'#a7885d');}ctx.restore();}
 function flash(x,y,age){if(age<0||age>.34)return;const f=1-age/.34;ctx.save();ctx.globalAlpha=f;poly([[x,y-17*f],[x+5*f,y-5*f],[x+20*f,y],[x+6*f,y+5*f],[x,y+15*f],[x-5*f,y+5*f],[x-19*f,y],[x-6*f,y-4*f]],'#e3d7ad');ctx.restore();}
 function chargingSoldier(x,y,k,pose,time,cover=false){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);const ink='#263d31',cloth='#78835e',hi='#b5bd93',skin='#cdb18a';
  const running=pose==='run',crouched=pose==='crouch'||pose==='cover',stride=running?Math.sin(time*24)*8:0;
  ellipse(0,3,13,3,'#102b1d66');
  function limb(a,b,c,d,w,color){line(a,b,c,d,ink,w+1.5);line(a,b,c,d,color,w);}
  // Articulated thigh, knee, shin and boot; the rear leg is shaded separately.
  for(const side of [-1,1]){const swing=side*stride,hipX=side*2,hipY=crouched?-12:-18,kneeX=crouched?side*7+4:side*4+swing*.65,kneeY=crouched?-5:-10,ankleX=crouched?side*9:side*5-swing,ankleY=running&&side*stride>0?-3:0;
   limb(hipX,hipY,kneeX,kneeY,4,side<0?'#566b4c':cloth);limb(kneeX,kneeY,ankleX,ankleY,3.6,side<0?'#536648':cloth);line(ankleX-1,ankleY+1,ankleX+5,ankleY+1,ink,3.5);line(kneeX,kneeY,kneeX+1,kneeY+3,hi,.6);}
  ctx.save();ctx.translate(running?3:0,crouched?6:running?Math.sin(time*24)*1.1:0);ctx.rotate(running?.18:0);
  poly([[-7,-35],[2,-37],[8,-31],[6,-17],[-5,-16],[-9,-25]],cloth,ink);poly([[-7,-32],[-3,-34],[-2,-18],[-7,-18]],'#4c6247');
  line(-4,-34,3,-18,hi,1.3);line(5,-34,-1,-18,hi,1.3);ctx.fillStyle='#465b42';ctx.fillRect(-6,-20,13,3);ctx.fillStyle='#a6ac80';ctx.fillRect(2,-23,4,5);
  // Slung rifle stays behind the torso while the throwing hand is free.
  line(-11,-14,-8,-40,'#263c31',2);ctx.fillStyle='#6c6b4c';ctx.fillRect(-12,-16,3,6);line(-8,-39,-7,-45,'#263c31',1.1);
  poly([[1,-38],[5,-38],[6,-34],[2,-33]],'#b49b74');ellipse(4,-43,5,6,skin);poly([[7,-45],[11,-42],[8,-40]],skin);line(6,-45,8,-45,ink,.65);line(6,-39,9,-39,'#856c4c',.6);
  poly([[-2,-43],[-3,-47],[0,-51],[6,-51],[10,-47],[10,-44]],cloth,ink);line(-2,-44,10,-44,hi,.8);
  let hand;
  if(cover){limb(5,-32,12,-28,3.5,cloth);limb(12,-28,20,-32,3,cloth);limb(-4,-31,3,-27,3.3,cloth);limb(3,-27,14,-30,2.8,cloth);line(11,-31,31,-31,ink,2.2);line(27,-31,35,-31,ink,1);ellipse(20,-31,1.7,1.3,skin);ellipse(14,-29,1.7,1.3,skin);}
  else if(pose==='windup'){limb(5,-32,0,-37,3.5,cloth);limb(0,-37,-5,-45,3,cloth);hand={x:-5,y:-45};limb(-5,-31,0,-26,3.2,cloth);limb(0,-26,9,-29,2.8,cloth);ellipse(9,-29,1.8,1.3,skin);}
  else if(pose==='throw'){limb(5,-32,15,-37,3.5,cloth);limb(15,-37,24,-39,3,cloth);hand={x:24,y:-39};limb(-5,-31,-8,-25,3.2,cloth);limb(-8,-25,-1,-23,2.8,cloth);}
  else{const arm=running?Math.sin(time*24)*6:0;limb(5,-32,12+arm*.4,-25,3.5,cloth);limb(12+arm*.4,-25,15+arm,-30,3,cloth);hand={x:15+arm,y:-30};limb(-5,-31,-9-arm*.4,-25,3.2,cloth);limb(-9-arm*.4,-25,-5-arm,-20,2.8,cloth);}
  if(hand){ellipse(hand.x,hand.y,1.9,1.5,skin);if(pose!=='throw'&&pose!=='crouch'){ellipse(hand.x+1,hand.y-2.5,2,2.5,'#344d35');line(hand.x,hand.y-5,hand.x+2,hand.y-5,'#9da77e',.7);}}
  ctx.restore();ctx.restore();
 }
 function drawTactical(t){const running=state.phase!=='idle';
  if(state.mode==='charge'){
   const a=point({x:8,y:6}),target=point({x:10,y:6}),u=running?Math.max(0,Math.min(1,(t-.28)/.82)):0,ease=u*u*(3-2*u),x=a.x+ease*60;
   ctx.save();ctx.translate(480,330);ctx.scale(1.55,1.55);ctx.translate(-540,-360);
   tank(target.x,target.y,.95,t>=1.68&&t<1.83?.2:0);text('전차 표적',target.x,target.y+50,'#cbbfaa',10);
   chargingSoldier(a.x-30,a.y+20,.82,'cover',t,true);text('엄호',a.x-30,a.y+40,'#c3cfb1',9);
   const pose=!running||t<.28?'crouch':t<1.1?'run':t<1.35?'windup':t<1.67?'throw':'crouch';
   chargingSoldier(x,a.y+4,1,pose,t);text('돌격병',x,a.y+26,'#dce0bd',10);
   if(running){
    for(let i=0;i<6;i++)particles(a.x+i*11,a.y+5,(t-.3-i*.13)*1.7,false);
    if(t>=1.35&&t<1.68){const p=(t-1.35)/.33,gx=x+24+(target.x-19-x-24)*p,gy=a.y-35+(target.y-a.y+35)*p-Math.sin(p*Math.PI)*22;ellipse(gx,gy,2,2.5,'#314d32');line(gx-1,gy-3,gx+1,gy-3,'#c0c19c',.7);}
    const impactX=target.x-20,impactY=target.y+2;flash(impactX,impactY,t-1.68);particles(impactX,impactY,t-1.72,true);
    if(t>=1.68&&t<2.25){ctx.save();ctx.globalAlpha=Math.max(0,1-(t-1.8)/.45);for(let i=0;i<5;i++){const angle=i*1.25,r=Math.max(0,t-1.68)*45;line(impactX+Math.cos(angle)*r,impactY+Math.sin(angle)*r,impactX+Math.cos(angle)*(r+4),impactY+Math.sin(angle)*(r+4),'#d5bf86',.9);}ctx.restore();}
    stageChange(t<.28?0:t<1.1?1:t<1.68?2:3,t<.28?'엄호병이 전차를 견제하고 돌격병이 자세를 낮춥니다.':t<1.1?'돌격병이 달려듭니다 — 발걸음과 짧은 먼지 자국.':t<1.68?'팔을 뒤로 젖혔다가 수류탄을 던집니다.':'측면 명중 후 몸을 낮춰 엄폐 — 시연 완료, 실제 피해 미적용.');
   }
   ctx.restore();
  }else if(state.mode==='missile'){
   const target=point({x:10,y:4}),side=state.impact,offset=side==='rear'?{x:0,y:27}:side==='side'?{x:-18,y:0}:{x:0,y:-28},hit={x:target.x+offset.x,y:target.y+offset.y};
   const a=point(side==='rear'?{x:10,y:7}:side==='side'?{x:6,y:4}:{x:8,y:1}),u=running?Math.max(0,Math.min(1,(t-.22)/.8)):0,impacted=running&&t>=1.02;
   state.damage=impacted?(side==='side'?60:40):0;state.engineDestroyed=impacted&&side==='rear';
   tank(target.x,target.y,1.15,impacted&&t<1.18?.3:0);text('전방 ↑',target.x,target.y-68,'#ded8bb',12);
   text(side==='rear'?'후방 엔진실':side==='side'?'측면 장갑':'정면 장갑',target.x,target.y+76,'#cbbfaa',12);soldier(a.x-12,a.y+7,1);soldier(a.x+16,a.y+12,.8);
   ctx.save();ctx.translate(a.x,a.y-15);ctx.rotate(Math.atan2(hit.y-a.y+15,hit.x-a.x));ctx.fillStyle='#354e37';ctx.fillRect(-13,-4,35,8);line(-11,-3,20,-3,'#acb58c',1);ellipse(22,0,2,4,'#1b3225');ctx.restore();line(a.x,a.y-9,a.x-9,a.y+18,'#3f5540',2);line(a.x,a.y-9,a.x+10,a.y+18,'#3f5540',2);
   if(running){particles(a.x-10,a.y-10,t-.18,true);if(t>=.22&&t<1.02){const px=a.x+(hit.x-a.x)*u,py=a.y-15+(hit.y-a.y+15)*u,dx=hit.x-a.x,dy=hit.y-a.y+15,len=Math.hypot(dx,dy);line(px-dx/len*36,py-dy/len*36,px,py,'#bcb68a88',1);line(px-dx/len*13,py-dy/len*13,px,py,'#e4c991',2);ellipse(px,py,2.7,2.7,'#ece0b0');}
    flash(hit.x,hit.y,t-1.02);particles(hit.x,hit.y,t-1.05,true);
    if(impacted){ctx.fillStyle='#27372a';ctx.fillRect(target.x-30,target.y+48,60,6);ctx.fillStyle='#b3ac75';ctx.fillRect(target.x-29,target.y+49,58*(100-state.damage)/100,4);
     text('-'+state.damage+(side==='side'?'  ×1.5':''),target.x+65,target.y-25-Math.min(16,(t-1.02)*12),'#efcea0',19);
     if(side==='rear'){for(let i=0;i<8;i++){const age=((t-1.02)*.65+i*.13)%1;ellipse(hit.x+Math.sin(i*2+age*3)*10,hit.y-age*73,6+age*12,5+age*9,'rgba(35,38,33,'+(1-age)*.7+')');}for(let i=0;i<3;i++){const h=8+Math.sin(t*15+i*2)*4;poly([[hit.x-7+i*5,hit.y+2],[hit.x-4+i*5,hit.y-h],[hit.x+i*5,hit.y+2]],i%2?'#d6b46b':'#b17d43');}text('엔진 파괴',target.x+78,target.y+10,'#e0b58b',16);text('이동 불가 · 시연',target.x+78,target.y+30,'#d6c5a5',11);}
    }
    stageChange(t<.22?0:t<1.02?1:side==='rear'?3:2,t<.22?'조준 — 전차의 '+(side==='rear'?'후방':side==='side'?'측면':'정면')+'을 겨냥합니다.':t<1.02?'미사일 비행 중.':side==='rear'?'후방 명중 — 엔진 파괴, 화재와 검은 연기 · 이동 불가 시연.':side==='side'?'측면 명중 — 기본 피해 40 × 1.5 = 60.':'정면 명중 — 기본 피해 40.');
   }else text('대전차지원반',a.x,a.y+50,'#e0dbc1',12);
  }else{
   const a=point({x:6,y:5}),radius=running?Math.min(265,Math.max(0,(t-.3)/1.8*265)):0;
   unit(a.x,a.y,'정찰대');if(running){ctx.fillStyle='#273d32';ctx.fillRect(a.x-11,a.y-28,10,4);ellipse(a.x-10,a.y-26,2,2,'#192e25');ellipse(a.x-3,a.y-26,2,2,'#192e25');if(t>.3&&t<2.5){ctx.beginPath();ctx.arc(a.x,a.y,radius,0,Math.PI*2);ctx.strokeStyle='#d6d7a58c';ctx.lineWidth=2;ctx.stroke();}}
   let seen=0;for(const [i,tile]of [{x:9,y:4},{x:9,y:7}].entries()){const e=point(tile),distance=Math.hypot(e.x-a.x,e.y-a.y),found=running&&radius>=distance;ctx.save();ctx.globalAlpha=found?1:.1;if(i===0)tank(e.x,e.y,.75);else unit(e.x,e.y,'');ctx.restore();if(found){seen++;if(t<2.8){const y=e.y-65;poly([[e.x,y-7],[e.x+7,y],[e.x,y+7],[e.x-7,y]],'#d2bd7c');text('발견',e.x,y-15,'#e8dba8',13);}text(i===0?'발견한 전차':'발견한 보병',e.x,e.y+55,'#e0d6b5',12);}}
   if(running)stageChange(seen?2:t>.3?1:0,seen?'정찰 완료 — 숨겨진 적 '+seen+'개 발견. 실제 게임의 정보는 변경하지 않았습니다.':t>.3?'탐색 원이 전장으로 퍼져 나갑니다.':'쌍안경으로 전장을 관측합니다.');
  }
 }
 function frame(now){const t=state.phase==='running'?(now-state.start)/1000:state.phase==='done'?state.elapsed:0;terrain();if(state.mode==='drop')drawDrop(t);else if(state.mode==='band')drawBand(t);else drawTactical(t);if(state.phase==='running'){const length=demos[state.mode].length;$('timer').textContent=Math.min(t,length).toFixed(1)+'초 / '+length+'초';if(t>=length){state.phase='done';state.elapsed=length;state.landed=state.mode==='drop';$('play').disabled=false;$('play').textContent='다시 재생';stopSound();}}lastTime=now;requestAnimationFrame(frame);}
 function choose(x,y){if(state.mode!=='drop'||state.phase==='running')return;if(valid(x,y)){state.target={x,y};reset();status('강하 지점 선택: '+(x+1)+'열 '+(y+1)+'행');}else status('숲과 강에는 강하할 수 없습니다. 빈 평지를 선택하세요.');}
 canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect();choose(Math.floor((e.clientX-r.left)/r.width*cols),Math.floor((e.clientY-r.top)/r.height*rows));});canvas.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();start();return;}const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(delta){e.preventDefault();choose(state.target.x+delta[0],state.target.y+delta[1]);}});
 for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
 militaryBandConcepts.forEach((b,i)=>{const o=document.createElement('option');o.value=i;o.textContent=b.name;$('bandSelect').append(o);});$('bandSelect').onchange=()=>{state.band=Number($('bandSelect').value);setMode('band');};
 $('play').onclick=start;$('reset').onclick=reset;$('volume').oninput=()=>{$('volumeLabel').value=$('volume').value+'%';if(master)master.gain.value=Number($('volume').value)/100;};$('sound').onchange=()=>{if(!$('sound').checked)stopSound();};document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();if(audio)audio.suspend().catch(()=>{});}});
 $('impactSelect').onchange=()=>{state.impact=$('impactSelect').value;reset();};window.effectsDemoState=state;setMode('drop');requestAnimationFrame(frame);
})();



