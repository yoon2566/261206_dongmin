// Aircraft markings are painted on the wings; models never draw their names.
function getAircraftPaintCountry(type,fallback='ussr'){
 if(typeof COALITION_AIRCRAFT!=='undefined'&&COALITION_AIRCRAFT[type])return COALITION_AIRCRAFT[type].country;
 if(gameMode==='campaign'&&campaignId==='chinese_civil_war')return type==='f86f'?'roc':type==='j5'?'china':fallback;
 if(gameMode==='campaign'&&campaignId==='vietnam_war'&&['j5','mig21','il28'].includes(type))return 'vietnam';
 if(['cobra','uh1c','ah1g','f86f','f4_phantom','b52'].includes(type))return 'usa';
 if(type==='j5')return 'china';return fallback;
}
function drawAircraftWingFlag(ctx,x,y,w,h,country){
 ctx.save();ctx.translate(x-w/2,y-h/2);
 ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
 const box=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b);};
 const disc=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
 const star=(x,y,r,c)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.42:r;const px=x+Math.cos(a)*k,py=y+Math.sin(a)*k;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle=c;ctx.fill();};
 const line=(x,y,a,b,c,k)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=k;ctx.stroke();};
 box(0,0,w,h,'#e6e5d7');
 if(['china','vietnam','ussr'].includes(country)){
  box(0,0,w,h,'#aa4039');star(country==='vietnam'?w*.5:w*.25,country==='vietnam'?h*.5:h*.3,h*.25,'#e8ce70');
  if(country==='china')for(const [a,b]of [[.45,.2],[.52,.38],[.5,.6],[.38,.72]])star(w*a,h*b,h*.075,'#e8ce70');
  if(country==='ussr'){line(w*.22,h*.4,w*.4,h*.76,'#e8ce70',h*.1);line(w*.18,h*.51,w*.34,h*.31,'#e8ce70',h*.12);ctx.beginPath();ctx.arc(w*.29,h*.55,h*.23,-.7,2.3);ctx.strokeStyle='#e8ce70';ctx.lineWidth=h*.08;ctx.stroke();}
 }else if(country==='usa'){
  for(let i=0;i<13;i++)box(0,i*h/13,w,h/13,i%2?'#e2dfcc':'#a44e48');box(0,0,w*.44,h*.55,'#3e587a');for(let row=0;row<3;row++)for(let col=0;col<3;col++)disc(w*(.08+col*.13),h*(.1+row*.16),h*.035,'#e7e4d4');
 }else if(country==='uk'){
  box(0,0,w,h,'#3e5477');line(0,0,w,h,'#e5e3d5',h*.26);line(0,h,w,0,'#e5e3d5',h*.26);line(0,0,w,h,'#a54a43',h*.1);line(0,h,w,0,'#a54a43',h*.1);box(w*.38,0,w*.24,h,'#e5e3d5');box(0,h*.34,w,h*.32,'#e5e3d5');box(w*.44,0,w*.12,h,'#a54a43');box(0,h*.42,w,h*.16,'#a54a43');
 }else if(['west_germany','east_germany'].includes(country)){
  const colors=['#26322f','#a64c42','#c8ad5e'];colors.forEach((c,i)=>box(0,i*h/3,w,h/3,c));
 }else if(country==='france'||country==='romania'){
  const colors=country==='france'?['#4c688e','#e6e3d3','#ae5149']:['#426d97','#d4b75e','#aa4b42'];colors.forEach((c,i)=>box(i*w/3,0,w/3,h,c));
 }else if(country==='poland'){box(0,h/2,w,h/2,'#ad4e49');}
 else if(country==='japan'){disc(w/2,h/2,h*.32,'#ad4e49');}
 else if(country==='roc'){box(0,0,w,h,'#ae4941');box(0,0,w*.5,h*.55,'#45658b');disc(w*.25,h*.275,h*.14,'#e5e3d4');}
 else if(country==='czechoslovakia'){box(0,h/2,w,h/2,'#ab4f48');ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w*.5,h*.5);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle='#466e8d';ctx.fill();}
 else{box(0,h*.5,w,h*.5,'#a24e43');}
 ctx.strokeStyle='#263d36';ctx.lineWidth=.35;ctx.strokeRect(0,0,w,h);ctx.restore();
}
function drawRebuiltCombatAircraft(ctx,cx,cy,size,facing,options={}){
 const model=options.model||'mig21',country=options.country||'ussr',bomber=['b52','il28','me264'].includes(model),delta=['mirage','mig21'].includes(model),swept=['phantom','mig23','f86','mig15','me262','lightning','b52'].includes(model),flying=model==='ho229';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/(bomber?31:28),size/(bomber?31:28));ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const dark='#2d4546',base=country==='ussr'||country==='china'?'#9faeaa':country==='usa'?'#8b9c8b':'#81968b',light='#d0d9c7';
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const shape=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.65;ctx.stroke();};
 oval(2,9,bomber?34:27,22,'#0b211b33');
 const span=bomber?36:flying?33:27;
 const wings=flying?[[-3,-17],[-33,11],[-20,16],[-5,8],[5,8],[20,16],[33,11],[3,-17]]:delta?[[-3,-16],[-span,16],[-5,13],[5,13],[span,16],[3,-16]]:swept?[[-4,-7],[-span,9],[-span,16],[-5,10],[5,10],[span,16],[span,9],[4,-7]]:[[-4,-7],[-span,-1],[-span,6],[-4,5],[4,5],[span,6],[span,-1],[4,-7]];
 shape(wings,base);
 for(const sign of [-1,1]){line(sign*7,2,sign*(span-3),delta?14:swept?12:3,light,.5);line(sign*8,7,sign*(span-3),delta?15:swept?14:5,'#506d61',.6);}
 if(!flying){
  const paint=ctx.createLinearGradient(-6,0,6,0);paint.addColorStop(0,'#405a50');paint.addColorStop(.4,light);paint.addColorStop(.7,base);paint.addColorStop(1,'#496656');
  shape([[0,-34],[-3,-27],[-5,-10],[-5,15],[-2,29],[2,29],[5,15],[5,-10],[3,-27]],paint);
  shape([[-2,-23],[-3,-17],[-2,-9],[2,-9],[3,-17],[2,-23]],'#315b65');line(-1,-21,-1,-12,'#a5c7be',.7);
  if(model==='phantom'){line(-3,-15,3,-15,'#9db7af',.6);for(const x of [-7,7]){box(x-1,-10,2,13,dark);oval(x/2,27,2,1.7,'#233d38');}}
  else if(model==='mig23'){for(const x of [-7,7])box(x-1,-11,2,8,dark);line(-7,-2,-19,10,'#adbda8',.7);line(7,-2,19,10,'#adbda8',.7);}
  else if(['mig15','f86','mig21'].includes(model)){oval(0,-29,2,1.2,'#31483f');if(model==='mig21')shape([[0,-35],[-1,-29],[1,-29]],'#6b805b');}
  if(!delta)shape([[-2,16],[-12,24],[-3,22],[3,22],[12,24],[2,16]],base);line(0,11,0,28,'#4a6455',1.3);line(-.8,12,-.8,24,light,.5);
  const jets=model==='b52'?[-25,-18,18,25]:model==='me264'?[-23,-12,12,23]:['ar234','me262','il28'].includes(model)?[-12,12]:[];
  for(const x of jets){box(x-2,-5,4,13,'#71877b');oval(x,7,2,1.3,dark);line(x-1,-4,x-1,4,light,.5);}
  if(!jets.length){oval(0,27,2.8,1.8,'#243b36');oval(0,27,1.5,.8,'#9e9b79');if(model==='lightning')oval(0,29,2.3,1.2,'#243b36');}
 }else{shape([[-4,-16],[-6,8],[0,12],[6,8],[4,-16]],'#748d7c');oval(0,-9,2.5,6,'#345f67');for(const x of [-7,7]){box(x-1,-6,2,10,dark);oval(x,5,1.5,1,dark);}}
 if(!bomber&&!flying)for(const x of [-11,11]){line(x,7,x,19,'#c5cdb8',1.5);shape([[x,4],[x-1,8],[x+1,8]],'#d9dcc4');line(x-2,15,x+2,15,'#516d60',.6);}
 // Clip markings to the wing polygon so they remain painted on the actual aircraft.
 ctx.save();ctx.beginPath();wings.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
 const flagX=bomber?22:15,flagY=flying?9:delta?11:swept?8:2;
 for(const sign of [-1,1])drawAircraftWingFlag(ctx,sign*flagX,flagY,bomber?9:7,bomber?5:4,country);ctx.restore();
 ctx.restore();
}
function drawRebuiltAttackHelicopter(ctx,cx,cy,size,facing,model='hind',country='ussr'){
 const hind=model==='hind',huey=model==='uh1c',width=hind?8:huey?7:4.5;
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const dark='#293e32',light='#c3cba1',base=hind?'#8a9563':'#728267';
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const oval=(x,y,a,b,c)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const shape=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=.7;ctx.stroke();};
 oval(3,10,22,25,'#0b231b44');
 // Rotor sweep is subtle; flags are painted last and remain readable.
 ctx.save();ctx.globalAlpha=.18;oval(0,-3,29,29,'#8da18d');ctx.restore();
 shape([[-2,6],[-1,30],[1,32],[3,6]],'#566e4d');shape([[-1,23],[-10,28],[-1,27],[1,27],[10,28],[2,23]],base);line(0,28,0,35,dark,1);line(-5,31,5,31,'#a3b494',1);
 const paint=ctx.createLinearGradient(-width,0,width,0);paint.addColorStop(0,'#3e583b');paint.addColorStop(.4,light);paint.addColorStop(.7,base);paint.addColorStop(1,'#485d3c');oval(0,-2,width,18,paint);
 const wings=[[-5,-1],[-19,3],[-18,8],[-5,5],[5,5],[18,8],[19,3],[5,-1]];shape(wings,base);
 if(hind){for(const x of [-5,5]){box(x-2,-4,4,13,'#5b7050');oval(x,8,2,1.4,dark);line(x-1,-3,x-1,5,light,.6);}for(const x of [-6,4])box(x,-5,2,3,'#385d58');}
 shape([[-width*.55,-17],[-width*.65,-10],[0,-7],[width*.65,-10],[width*.55,-17],[0,-21]],'#2d5360');line(0,-19,0,-8,'#a6c8b4',.7);line(-width*.6,-13,width*.6,-13,'#89a9a0',.6);
 oval(0,-22,2,2,'#526749');line(0,-23,0,-27,dark,1.5);
 for(const x of [-15,15]){box(x-2,7,4,7,'#4b6043');for(const dx of [-1,1])oval(x+dx,13,1,.8,'#243c2c');line(x-3,-1,x-3,9,'#c0c9ab',1.2);line(x+3,-1,x+3,9,'#c0c9ab',1.2);}
 if(!hind)for(const x of [-8,8]){line(x,-8,x,15,dark,1);line(x-2,15,x+2,15,'#a4b294',1);}
 const blades=hind?5:2;for(let i=0;i<blades;i++){const a=-.2+i*Math.PI*2/blades;line(Math.cos(a)*3,-3+Math.sin(a)*3,Math.cos(a)*29,-3+Math.sin(a)*29,'#354d3b',1.8);line(Math.cos(a)*25,-3+Math.sin(a)*25,Math.cos(a)*29,-3+Math.sin(a)*29,'#abb995',1.3);}
 oval(0,-3,2.4,2.4,'#a9b996');oval(0,-3,1,1,dark);
 for(const sign of [-1,1])drawAircraftWingFlag(ctx,sign*12,3.3,5,2.8,country);
 ctx.restore();
}
// User-requested fictional Chi-Ha conversion: light machine gun instead of the cannon.
function drawChiHaLightMachineGun(ctx,x,y,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 box(-2,-5,4,7,'#293a30');line(-1,-4,-1,-21,'#24352c',1.5);line(-1.4,-6,-1.4,-19,'#9aab95',.4);
 for(let y=-17;y<-6;y+=2)line(-2.2,y,.3,y,'#778c73',.7);
 box(1,-5,2.5,6,'#66724b');line(1.5,-4,3,-4,'#b8b690',.5);box(-1.7,1,2.4,4,'#8f704c');
 line(-1,-18,-4,-15,'#3a4b38',.7);line(-1,-18,2,-15,'#3a4b38',.7);box(-1.8,-22,1.6,1.5,'#15271e');
 ctx.restore();
}
// Shared Canvas models: game and local modeling workbench use this same source.
function drawOxArtilleryCart(ctx,cx,cy,s,facing,loaded=false) {
    ctx.save();ctx.translate(cx,cy);ctx.scale(s/20,s/20);if(facing==='down')ctx.rotate(Math.PI);
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(1,6,18,20,0,0,Math.PI*2);ctx.fill();
    // Wooden bed, spoked wheels, shafts and yoke.
    ctx.strokeStyle='#755430';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,7);ctx.lineTo(-5,-11);ctx.moveTo(5,7);ctx.lineTo(5,-11);ctx.stroke();
    ctx.fillStyle='#8d6e42';ctx.fillRect(-10,1,20,18);ctx.strokeStyle='#cfac70';ctx.lineWidth=.7;for(let y=3;y<19;y+=3){ctx.beginPath();ctx.moveTo(-10,y);ctx.lineTo(10,y);ctx.stroke();}
    for(const x of [-13,13]){ctx.fillStyle='#342d24';ctx.beginPath();ctx.ellipse(x,11,3,8,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c3a06b';ctx.lineWidth=.8;ctx.stroke();for(const y of [6,11,16]){ctx.beginPath();ctx.moveTo(x-2,y);ctx.lineTo(x+2,22-y);ctx.stroke();}}
    const hide=ctx.createLinearGradient(-5,0,5,0);hide.addColorStop(0,'#6a583e');hide.addColorStop(.4,'#b3a07a');hide.addColorStop(1,'#736349');
    ctx.fillStyle=hide;ctx.beginPath();ctx.ellipse(0,-9,6,10,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#897b60';ctx.beginPath();ctx.ellipse(0,-19,4,4.5,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#e1d4b0';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-2,-21);ctx.quadraticCurveTo(-7,-24,-7,-20);ctx.moveTo(2,-21);ctx.quadraticCurveTo(7,-24,7,-20);ctx.stroke();
    ctx.strokeStyle='#544b36';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-4,-13);ctx.lineTo(-7,-6);ctx.moveTo(4,-13);ctx.lineTo(7,-6);ctx.stroke();
    ctx.strokeStyle='#624a2e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-11);ctx.lineTo(7,-11);ctx.stroke();
    if(loaded){ctx.fillStyle='#596a44';ctx.beginPath();ctx.roundRect(-8,5,16,10,1.5);ctx.fill();ctx.strokeStyle='#b4bd91';ctx.stroke();ctx.fillStyle='#263823';ctx.fillRect(-1,1,2,16);ctx.fillRect(-6,11,12,2);ctx.strokeStyle='#e0c899';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-8,5);ctx.lineTo(8,15);ctx.moveTo(8,5);ctx.lineTo(-8,15);ctx.stroke();}
    ctx.restore();
}

function drawWorkbenchSpecialSquad(ctx, cx, cy, s, facing, role, factionKey = 'soviet') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 15, s / 15);
    if (facing === 'down') ctx.rotate(Math.PI);
    const missile = role === 'konkurs', soviet = factionKey === 'soviet';
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(0, 10, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    function soldier(x, y, scout) {
        ctx.save(); ctx.translate(x, y);
        ctx.strokeStyle = '#253428'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-1, 4); ctx.lineTo(-4, 9); ctx.moveTo(1, 4); ctx.lineTo(6, 6); ctx.stroke();
        const cloth = ctx.createLinearGradient(-4, 0, 4, 0); cloth.addColorStop(0, '#2e4030'); cloth.addColorStop(.4, soviet ? '#7b8558' : '#637950'); cloth.addColorStop(1, '#364b35');
        ctx.fillStyle = cloth; ctx.beginPath(); ctx.roundRect(-4, -3, 8, 9, 2); ctx.fill();
        ctx.fillStyle = '#b3a37a'; ctx.fillRect(-3, -1, 2, 1); ctx.fillRect(1, 2, 2, 1);
        ctx.fillStyle = '#3f543b'; ctx.fillRect(-3, 3, 2, 2); ctx.fillRect(1, 3, 2, 2);
        ctx.fillStyle = '#bd9570'; ctx.beginPath(); ctx.arc(0, -5, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#475c3d'; ctx.beginPath(); ctx.ellipse(0, -6, 3.1, scout ? 2 : 2.8, 0, Math.PI, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b0b58c'; ctx.lineWidth = .65; ctx.beginPath(); ctx.moveTo(-2, -6.5); ctx.lineTo(1, -7.4); ctx.stroke();
        if (scout) {
            ctx.fillStyle = '#39482f'; ctx.beginPath(); ctx.roundRect(-6, 0, 3, 7, 1); ctx.fill();
            ctx.strokeStyle = '#151e1a'; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(4, 3); ctx.lineTo(5, -10); ctx.stroke();
            ctx.fillStyle = '#1a241e'; ctx.fillRect(4, -14, 2, 4);
            ctx.fillStyle = '#875e3b'; ctx.fillRect(3.5, -5, 2, 3);
            ctx.strokeStyle = '#1d2920'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4, -1); ctx.quadraticCurveTo(1, 1, 2, 4); ctx.stroke();
        } else {
            ctx.strokeStyle = '#6f825d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(6, -3); ctx.stroke();
        }
        ctx.restore();
    }
    if (missile) {
        soldier(-11, 5, false); soldier(11, 7, false);
        // Ground-mounted launcher: tripod, elevating cradle and long sealed missile tube.
        ctx.strokeStyle = '#303d2c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-7, 11); ctx.moveTo(0, 0); ctx.lineTo(7, 11); ctx.moveTo(0, 0); ctx.lineTo(0, -7); ctx.stroke();
        ctx.strokeStyle = '#b5b990'; ctx.lineWidth = .65; ctx.stroke();
        ctx.fillStyle = '#4c603c'; ctx.fillRect(-4, -3, 8, 5);
        const tube = ctx.createLinearGradient(-3, 0, 3, 0); tube.addColorStop(0, '#35492e'); tube.addColorStop(.45, '#9ba87a'); tube.addColorStop(1, '#4c633c');
        ctx.fillStyle = tube; ctx.beginPath(); ctx.roundRect(-3, -19, 6, 24, 1); ctx.fill();
        for (const y of [-17, -8, 2]) { ctx.fillStyle = '#35452b'; ctx.fillRect(-3.5, y, 7, 1.5); }
        ctx.fillStyle = '#b6bd91'; ctx.beginPath(); ctx.ellipse(0, -19, 3.3, 1.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#263623'; ctx.beginPath(); ctx.ellipse(0, -19, 2.1, .7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3b4c31'; ctx.fillRect(-8, -8, 4, 6); ctx.fillStyle = '#9ec6bd'; ctx.fillRect(-7.5, -8, 3, 1.5);
        ctx.strokeStyle = '#252f22'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-12, 1, -8, 6); ctx.stroke();
        ctx.fillStyle = '#667b46'; ctx.beginPath(); ctx.roundRect(15, -11, 4.5, 17, 1); ctx.fill();
        ctx.fillStyle = '#b4bc8a'; ctx.fillRect(15, -9, 4.5, 1); ctx.fillRect(15, 3, 4.5, 1);
    } else {
        soldier(-11, 4, true); soldier(1, -4, true); soldier(11, 6, true);
        // Forward scout binoculars and radio whip distinguish the infiltration squad.
        ctx.fillStyle = '#18241e'; ctx.fillRect(-3, -8, 2.5, 3); ctx.fillRect(1, -8, 2.5, 3);
        ctx.fillStyle = '#92b8ac'; ctx.fillRect(-2.5, -8, 1.5, .7); ctx.fillRect(1.5, -8, 1.5, .7);
        ctx.strokeStyle = '#1e2d23'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(7, 6); ctx.lineTo(7, -8); ctx.stroke();
    }
    ctx.restore();
}

function drawWorkbenchInfantry(ctx, cx, cy, s, facing, role, palette = {}, factionKey = 'nato') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 15, s / 15);
    const trench = role === 'trench', flame = role === 'flamethrower';
    const soviet = factionKey === 'soviet';
    const cloth = soviet ? '#8b9060' : '#526c4b', dark = soviet ? '#4c5637' : '#2c4034';
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(0, 12, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (facing === 'down') ctx.rotate(Math.PI);
    if (trench) {
        ctx.fillStyle = '#302b22'; ctx.beginPath(); ctx.ellipse(0, 5, 19, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#726448'; ctx.lineWidth = 1;
        for (let x = -15; x <= 15; x += 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 13); ctx.stroke(); }
    }
    const positions = trench ? [[-10, 3], [0, -1], [10, 3]] : flame ? [[-7, 1], [10, 4]] : [[-11, 6], [0, -7], [11, 4]];
    for (const [x, y] of positions) {
        ctx.save(); ctx.translate(x, y);
        if (!trench && !flame) ctx.rotate(x < 0 ? -.22 : .22);
        if (!trench) {
            ctx.strokeStyle = '#242e24'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-1.6, 4); ctx.lineTo(flame ? -3 : -5, 11); ctx.moveTo(1.6, 4); ctx.lineTo(flame ? 4 : 6, flame ? 9 : 7); ctx.stroke();
            ctx.fillStyle = '#171e1b'; ctx.fillRect(-4, 10, 3, 2); ctx.fillRect(3, 8, 3, 2);
        }
        const uniform = ctx.createLinearGradient(-4, 0, 4, 0); uniform.addColorStop(0, dark); uniform.addColorStop(.45, cloth); uniform.addColorStop(1, dark);
        ctx.fillStyle = uniform; ctx.beginPath(); ctx.roundRect(-3.5, -2, 7, trench ? 6 : 9, 1.8); ctx.fill();
        if (!soviet) {
            ctx.fillStyle = '#927f54'; ctx.fillRect(-2.5, -1, 2, 1.5); ctx.fillRect(1, 2, 2, 1.5);
            ctx.fillStyle = '#24372c'; ctx.fillRect(0, 0, 2, 2);
        }
        ctx.strokeStyle = '#a9ad81'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-2, -1); ctx.lineTo(1, 5); ctx.moveTo(2, -1); ctx.lineTo(-1, 5); ctx.stroke();
        ctx.fillStyle = '#4d5637'; ctx.fillRect(-3, 3, 2, 2.5); ctx.fillRect(1, 3, 2, 2.5);
        ctx.fillStyle = '#bd956f'; ctx.beginPath(); ctx.arc(0, -4, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, -5, soviet ? 2.8 : 3.5, soviet ? 3.1 : 2.4, 0, Math.PI, Math.PI * 2); ctx.fill();
        if (!soviet) { ctx.strokeStyle = '#a3ad7b'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(-2.5, -5); ctx.lineTo(1, -7); ctx.moveTo(-1, -7); ctx.lineTo(2.5, -5); ctx.stroke(); }
        ctx.strokeStyle = '#a2b08b'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-2.2, -5.8); ctx.quadraticCurveTo(0, -7, 2, -5.8); ctx.stroke();
        ctx.strokeStyle = cloth; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-4, -3); ctx.moveTo(3, 0); ctx.lineTo(5, -4); ctx.stroke();
        if (flame && x < 0) {
            // Twin backpack cylinders, pressure regulator and visible hose loop.
            for (const ox of [-8, -3.5]) { ctx.fillStyle = soviet ? '#677542' : '#a29155'; ctx.beginPath(); ctx.roundRect(ox, -1, 4, 12, soviet ? 2 : 1.6); ctx.fill(); ctx.strokeStyle = '#d5ca99'; ctx.lineWidth = .8; ctx.stroke(); ctx.fillStyle = '#39402e'; ctx.fillRect(ox, 2, 4, 1.5); ctx.fillRect(ox, 7, 4, 1.5); }
            ctx.fillStyle = '#b29a60'; ctx.fillRect(-6, -3, 5, 2);
            ctx.strokeStyle = '#181f1b'; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(-5, 10); ctx.bezierCurveTo(-11, 16, 12, 16, 6, 0); ctx.stroke();
            ctx.strokeStyle = '#252c27'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(5, 3); ctx.lineTo(6, -13); ctx.stroke();
            ctx.strokeStyle = '#a6aa91'; ctx.lineWidth = .65; ctx.beginPath(); ctx.moveTo(5.4, 1); ctx.lineTo(6.3, -9); ctx.stroke();
            ctx.fillStyle = '#bb8750'; ctx.fillRect(4, -15, 4, 3);
            ctx.fillStyle = '#e7bd69'; ctx.fillRect(4.8, -15, 2.4, 1);
        } else {
            // Long support gun for trench troops; compact assault weapons for shock troops.
            ctx.strokeStyle = '#1d2420'; ctx.lineWidth = trench ? 1.8 : 2; ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(5, trench ? -13 : -9); ctx.stroke();
            ctx.fillStyle = soviet ? '#9a6239' : '#303a32'; ctx.fillRect(3.5, 2, 2, 3); ctx.fillRect(4, -6, 2, 3);
            ctx.fillStyle = '#364333'; ctx.fillRect(3, -2, 3, 2); ctx.fillStyle = '#161e1a'; ctx.fillRect(3, 0, 1.5, 3);
            if (trench) { ctx.strokeStyle = '#91977b'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(5, -9); ctx.lineTo(2, -6); ctx.moveTo(5, -9); ctx.lineTo(8, -6); ctx.stroke(); }
            if (!trench && !flame) {
                // Broad vest, curved magazine and side grenades distinguish assault troops.
                ctx.fillStyle = '#303d30'; ctx.fillRect(-2.8, -1, 5.6, 5);
                ctx.fillStyle = '#a4ab79'; for (const px of [-2, 0, 2]) ctx.fillRect(px - .6, 0, 1.2, 2.5);
                ctx.strokeStyle = '#151e18'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -1); if (soviet) ctx.quadraticCurveTo(1, 1, 2, 4); else ctx.lineTo(3.5, 3); ctx.stroke();
                ctx.fillStyle = '#949c59'; ctx.beginPath(); ctx.ellipse(-4, 3, 1.3, 2, -.3, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();
    }
    if (trench) {
        // Central belt-fed emplacement gives trench troops a wide, stationary silhouette.
        ctx.strokeStyle = '#1b241e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -17); ctx.stroke();
        ctx.fillStyle = '#526149'; ctx.fillRect(-3, -6, 6, 8);
        ctx.fillStyle = '#343d2b'; ctx.fillRect(4, 0, 5, 4);
        ctx.strokeStyle = '#d1b16a'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(2, -2); ctx.quadraticCurveTo(7, -4, 7, 1); ctx.stroke();
        ctx.strokeStyle = '#8c9977'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-5, -5); ctx.moveTo(0, -10); ctx.lineTo(5, -5); ctx.stroke();
        // Foreground cover hides the lower body and makes the entrenched pose readable.
        for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) {
            const x = -19 + i * 8 + (row ? 3 : 0), y = 5 + row * 4;
            const bag = ctx.createLinearGradient(0, y, 0, y + 5); bag.addColorStop(0, '#b8a57a'); bag.addColorStop(1, '#756443');
            ctx.fillStyle = bag; ctx.beginPath(); ctx.roundRect(x, y, 8, 5, 1.6); ctx.fill(); ctx.strokeStyle = '#5d5139'; ctx.lineWidth = .55; ctx.stroke();
            ctx.strokeStyle = '#d1bd91'; ctx.beginPath(); ctx.moveTo(x + 2, y + 1); ctx.lineTo(x + 6, y + 1); ctx.stroke();
        }
    }
    ctx.restore();
}

function drawWorkbenchHeadquarters(ctx,cx,cy,s,factionKey='nato',style='modern') {
 const east=factionKey==='soviet',field=style!=='modern',desert=style==='afghan',jungle=style==='vietnam',winter=style==='korea';
 ctx.save();ctx.translate(cx,cy);ctx.scale(s/27,s/27);
 const ink='#263930',base=desert?'#998a64':winter?'#858e7d':east?'#73805a':'#788977',light=desert?'#d0bd91':east?'#b2bb92':'#bdc9b3';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.7;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 oval(1,17,29,10,'#06181155');box(-25,12,50,9,desert?'#766f55':'#4b5e49');
 // Fortified rectangular command building, side wall and raised roof.
 box(-20,-7,36,24,ink);box(-19,-6,34,22,base);poly([[15,-6],[23,-12],[23,11],[15,17]],east?'#526344':'#516b5b');
 poly([[-23,-8],[-15,-18],[23,-13],[16,-5]],light);poly([[-23,-8],[16,-5],[16,-2],[-23,-5]],base);
 if(field){for(let x=-18;x<16;x+=6)line(x,-8,x+5,-16,base,.7);line(-16,-17,20,-12,light,1.2);}else{
  box(-13,-14,22,6,'#64765f');box(-12,-14,20,1,light);for(let x=-11;x<9;x+=3)line(x,-12,x,-9,ink,.7);
  box(10,-11,6,5,'#788b73');line(11,-10,15,-10,light,.8);
 }
 for(const x of [-15,6]){box(x,-1,8,6,ink);box(x+.7,-.3,6.6,4.5,'#315a5d');line(x+1,0,x+6,0,'#a7c5bc',.8);line(x+4,0,x+4,4,'#6f8979',.6);}
 box(-4,2,8,14,ink);box(-3,3,6,12,east?'#4f6349':'#5b7362');line(-2,4,-2,14,light,.5);box(1,9,1,1,'#d3c79b');
 for(let y=16;y<21;y+=2){box(-7,y,15,2,'#a2a88a');line(-7,y,8,y,'#d3d1ad',.6);}
 box(-6,-2,12,3,east?'#8c4941':'#416386');ctx.fillStyle='#e1dfc2';ctx.font='bold 2.5px sans-serif';ctx.textAlign='center';ctx.fillText('HQ',0,.4);
 // Separate generator, ventilation slots, coiled power cable and crates.
 box(23,6,8,10,'#354d3b');box(24,7,6,1,light);for(let y=9;y<15;y+=2)box(24,y,5,.8,'#182f26');oval(27,15,1,1,'#bfb891');
 ctx.beginPath();ctx.moveTo(24,16);ctx.bezierCurveTo(19,24,12,22,12,17);ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.stroke();
 for(const [x,y]of [[-27,6],[-26,12]]){box(x,y,7,5,'#8d8059');line(x+1,y+1,x+6,y+1,'#c5b585',.7);line(x+2,y,x+2,y+5,'#5e6144',.6);}
 // Braced radio mast with crossbars, insulators and directional dish.
 line(-23,2,-23,-28,'#c0c7ae',1.2);line(-29,14,-23,-23,'#7f937d',.5);line(-14,13,-23,-23,'#7f937d',.5);
 for(const y of [-22,-17]){line(-28,y,-18,y,'#b8c1a6',.8);for(const x of [-27,-19])box(x,y-1,1,2,'#637b72');}
 if(!field){oval(-23,-12,4,2.7,'#acba9e');line(-26,-14,-21,-10,ink,.7);line(-23,-12,-18,-16,light,.7);}
 line(21,-13,21,-30,'#bfc5ac',1);poly([[22,-29],[33,-27],[31,-22],[22,-24]],east?'#a54c42':desert?'#556c46':'#486d94');
 if(style==='china'&&!east){oval(26,-25.5,1.5,1.5,'#dddcc3');for(let i=0;i<8;i++){const a=i*Math.PI/4;line(26+Math.cos(a)*1.9,-25.5+Math.sin(a)*1.9,26+Math.cos(a)*2.4,-25.5+Math.sin(a)*2.4,'#dddcc3',.4);}}
 else if(style==='china'&&east){ctx.fillStyle='#dcc179';ctx.font='4px sans-serif';ctx.fillText('★',26,-24);}
 else if(!east){line(25,-27,25,-24,'#dddcc3',.8);line(23,-25.5,28,-25.5,'#dddcc3',.8);}else{line(24,-27,27,-24,'#d3b76b',.8);line(24,-26,26,-28,'#d3b76b',1);ctx.beginPath();ctx.arc(25.5,-26,1.6,-.6,2.3);ctx.strokeStyle='#d3b76b';ctx.lineWidth=.7;ctx.stroke();}
 // Two staggered sandbag courses with a clear entrance.
 for(let row=0;row<2;row++)for(let i=0;i<7;i++){const x=-28+i*8+(row?3:0);if(x>-8&&x<8)continue;ctx.fillStyle=desert?'#baa77c':jungle?'#92966b':'#a3a487';ctx.beginPath();ctx.roundRect(x,20+row*3,8,3.8,1.6);ctx.fill();ctx.strokeStyle='#5c684e';ctx.lineWidth=.5;ctx.stroke();line(x+1,21+row*3,x+6,21+row*3,'#d0ccb0',.45);}
 if(jungle){for(const [x,y]of [[-13,-14],[-3,-12],[7,-11]]){line(x,y,x+6,y+1,'#4c6847',2);line(x+2,y-1,x+2,y+3,'#6d8552',1);}}
 if(winter){line(-20,-8,15,-5,'#e0e5d6',2);line(-13,-17,19,-13,'#d4dcd0',1.4);}
 ctx.restore();
}

function drawCommandPostCondition(ctx,unit,cx,cy,s){
 ctx.save();ctx.translate(cx,cy);ctx.scale(s/27,s/27);
 const ship=gameMode==='campaign'&&campaignId==='vietnam_war'&&campaignMission===3;
 const broadcast=gameMode==='campaign'&&campaignId==='slovak_spring'&&getCampaignSideForOwner(unit.owner)==='nationalist';
 const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 if(ship){
  // Reinforced bridge window frames, roof radar and railings.
  for(let x=-12;x<13;x+=6){line(x,-14,x,-10,'#c0cfca',.6);line(x,-14,x+3,-14,'#a4c0c2',.6);}
  line(-18,11,18,11,'#b8c5bd',.8);for(let x=-18;x<=18;x+=6)line(x,8,x,14,'#7e9691',.7);
  line(13,-18,13,-27,'#c4cfbc',1);line(8,-25,18,-25,'#799b9c',1.5);line(-19,5,-23,16,'#b8c5bd',.8);
 }else if(broadcast){
  // Roof junction boxes, external cable and communication panel.
  ctx.fillStyle='#5c7169';ctx.fillRect(11,-13,7,4);line(12,-12,17,-12,'#b9c9b7',.6);
  line(19,-7,19,13,'#3e534b',.8);line(17,13,20,13,'#bac6af',.7);
  ctx.fillStyle='#c7d6b2';ctx.fillRect(-16,1,2,1);ctx.fillStyle='#94ad8f';ctx.fillRect(-16,3,2,1);
 }
 const health=Math.max(0,Math.min(1,(unit.hp??unit.maxHp)/(unit.maxHp||1)));
 if(health<.7){line(8,6,11,8,'#344038',.9);line(11,8,9,11,'#344038',.8);line(11,8,14,9,'#344038',.6);}
 if(health<.35){ctx.fillStyle='#19282155';for(const [x,y,r]of [[15,-7,3],[17,-13,4],[16,-20,5]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}}
 ctx.restore();
}

function drawWorkbenchTank(ctx, cx, cy, s, facing, model, turretAngle = 0) {
    const light = model === 'T92', abrams = model === 'M1';
    const nominal = light ? 20 : abrams ? 24 : 21;
    const width = light ? 12 : 14, length = light ? 15 : 19;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s / nominal, s / nominal);
    if (facing === 'down') ctx.rotate(Math.PI);
    const base = abrams ? '#938464' : light ? '#7b8054' : '#63734f';
    const pale = abrams ? '#c8b68d' : '#a8b28b';
    function plate(points, color) { ctx.fillStyle = color; ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#30372c'; ctx.lineWidth=.65; ctx.stroke(); }
    function hatch(x,y,r) { ctx.fillStyle=base; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=pale; ctx.lineWidth=.6; ctx.stroke(); ctx.fillStyle='#29352b'; ctx.fillRect(x-r*.5,y-1,r,1.5); }
    ctx.fillStyle='rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(2,3,width+6,length+2,0,0,Math.PI*2); ctx.fill();
    for(const side of [-1,1]) {
        const x=side*(width+2);
        ctx.fillStyle='#171e1b'; ctx.beginPath(); ctx.roundRect(x-3,-length,6,length*2,2); ctx.fill();
        for(let y=-length+1;y<length;y+=2.5) {ctx.fillStyle='#606459';ctx.fillRect(x-2.7,y,5.4,.7);}
        const wheels=light?4:abrams?7:6;
        for(let i=0;i<wheels;i++){const y=-length+4+i*(length*2-8)/(wheels-1);ctx.fillStyle='#404b37';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();ctx.fillStyle=pale;ctx.beginPath();ctx.arc(x,y,.65,0,Math.PI*2);ctx.fill();}
    }
    const hull=ctx.createLinearGradient(-width,0,width,0);hull.addColorStop(0,'#35422f');hull.addColorStop(.35,base);hull.addColorStop(.55,pale);hull.addColorStop(1,base);
    plate([[-width,-length+4],[-width+4,-length],[width-4,-length],[width,-length+4],[width,length],[-width,length]],hull);
    plate([[-width+1,-length+4],[width-1,-length+4],[width-2,-length+10],[-width+2,-length+10]],base);
    ctx.strokeStyle=pale;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-width+2,-length+4);ctx.lineTo(width-2,-length+4);ctx.stroke();
    for(const x of [-width+3,width-3]){ctx.fillStyle='#c7d1b9';ctx.fillRect(x-1,-length+3,2,1.5);ctx.fillStyle='#303c2b';ctx.fillRect(x-2,-length+5,4,2);}
    ctx.fillStyle='#253329';ctx.fillRect(-width+3,length-8,(width-3)*2,6);
    for(let x=-width+4;x<width-3;x+=2){ctx.fillStyle='#879274';ctx.fillRect(x,length-7,.7,4);}
    if(abrams)for(const sign of [-1,1])for(let y=-length+3;y<length;y+=6){ctx.fillStyle='#8b8063';ctx.fillRect(sign*width-2,y,4,5);ctx.strokeStyle='#c6b18a';ctx.strokeRect(sign*width-2,y,4,5);}
    ctx.save();ctx.rotate(turretAngle);
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(1,3,11,12,0,0,Math.PI*2);ctx.fill();
    if(abrams){
        plate([[-11,-7],[-6,-12],[6,-12],[11,-7],[12,8],[7,12],[-7,12],[-12,8]],base);
        plate([[-11,-7],[-6,-12],[-2,-8],[-7,-2]],pale);
        plate([[11,-7],[6,-12],[2,-8],[7,-2]],'#6d684f');
        ctx.fillStyle='#6d674e';ctx.fillRect(-8,8,16,5);ctx.strokeStyle=pale;ctx.strokeRect(-8,8,16,5);
        for(let x=-7;x<=7;x+=3){ctx.beginPath();ctx.moveTo(x,9);ctx.lineTo(x,12);ctx.stroke();}
    }else if(light){
        plate([[-8,-5],[-5,-9],[5,-9],[8,-5],[7,7],[-7,7]],base);
        // T92's low turret and two distinct auxiliary cupolas.
        hatch(-7,1,3.2);hatch(7,1,3.2);
        for(const x of [-7,7]){ctx.fillStyle='#202a24';ctx.fillRect(x-.6,-5,1.2,7);}
    }else{
        const cast=ctx.createRadialGradient(-4,-6,1,0,1,12);cast.addColorStop(0,pale);cast.addColorStop(.5,base);cast.addColorStop(1,'#35432d');
        ctx.fillStyle=cast;ctx.beginPath();ctx.ellipse(0,1,10,12,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#34432f';ctx.lineWidth=.8;ctx.stroke();
        hatch(5,4,3.3);ctx.fillStyle='#1c2921';ctx.fillRect(4.4,-3,1.2,8);
        for(const x of [-10,10]){ctx.fillStyle='#45533b';ctx.fillRect(x-1,-2,2,6);}
    }
    const gunLength=light?24:abrams?32:29;
    ctx.fillStyle='#374333';ctx.fillRect(-3,-10,6,6);
    const barrel=ctx.createLinearGradient(-2,0,2,0);barrel.addColorStop(0,'#2e392b');barrel.addColorStop(.4,pale);barrel.addColorStop(1,base);
    ctx.fillStyle=barrel;ctx.fillRect(light?-1.2:-1.7,-gunLength,light?2.4:3.4,gunLength-7);
    if(!light){ctx.fillStyle=base;ctx.fillRect(-2.5,-20,5,4);ctx.strokeStyle=pale;ctx.lineWidth=.6;ctx.strokeRect(-2.5,-20,5,4);}
    if(light){ctx.fillStyle='#444f3b';ctx.fillRect(-2.6,-gunLength,5.2,3);ctx.fillStyle='#151d17';ctx.fillRect(-1.8,-gunLength+.6,3.6,.8);}
    hatch(light?0:-4,4,light?2:2.8);
    ctx.strokeStyle='#1b2821';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(8,7);ctx.lineTo(11,20);ctx.stroke();
    if(abrams){ctx.fillStyle='#202b23';ctx.fillRect(4,-1,1.3,10);ctx.fillRect(2,6,5,2);}
    ctx.restore();ctx.restore();
}

// Shared top-down tracked anti-aircraft mounts, distinct silhouettes and calibres.
function drawRefinedTrackedAA(ctx,cx,cy,size,facing,type){
 const vulcan=type==='m163',radar=type==='shilka',sov=radar||type==='zsu57';
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/23,size/23);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const ink='#26332b',paint=sov?'#71815a':'#8e895c',hi=sov?'#b2bc8b':'#c9ba8a';
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};const line=(x,y,a,b,c,w=1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 oval(1,4,23,29,'#10201855');
 for(const x of [-20,14]){box(x,-24,6,50,'#222e26');for(let y=-23;y<26;y+=2.5){box(x+.5,y,5,1.3,'#7f826b');line(x+.8,y,x+5,y,'#b0ad8c',.4);}for(let y=-19;y<24;y+=8){oval(x+3,y,2,2,'#58634b');}}
 box(-14,-25,28,51,ink);box(-13,-24,26,48,paint);box(-13,-23,3,46,hi);box(11,-23,2,46,'#4d5f43');
 box(-9,13,18,10,'#3b4a35');for(let y=14;y<23;y+=1.8)line(-8,y,8,y,'#9aa27a',.7);box(-9,-23,10,8,'#8e9a71');box(-8,-22,8,3,'#354a3c');oval(7,-18,3,4,'#52664a');line(5,-19,9,-19,hi,.7);
 oval(0,-1,13,14,ink);oval(-.5,-2,12,12.5,paint);
 if(radar){
  box(-10,-11,20,21,'#60754f');box(-9,-10,18,19,'#859767');line(-8,-9,8,-9,hi,.8);
  for(const x of [-5,-2,2,5]){box(x-.7,-30,1.4,24,'#273b2d');line(x,-28,x,-8,'#bac39b',.4);box(x-1,-31,2,2,'#52684b');}box(-7,-15,14,7,'#657e53');
  line(3,9,3,18,ink,2);oval(3,16,8,4,'#40543d');oval(2,15,7,3,'#b3b896');line(-3,15,8,15,'#718367',.7);line(3,12,3,18,'#718367',.7);
 }else if(vulcan){
  oval(0,-2,8,9,'#5c704e');box(-4,-13,8,14,'#425a42');for(const x of [-2,0,2])line(x,-29,x,-9,'#2a3c30',1.1);box(-3,-29,6,2,'#788473');box(-3,-21,6,2,'#738068');oval(0,-29,3,1.7,'#25392c');
  line(8,-4,12,-9,ink,1.7);oval(12,-9,4,4,'#a3aa89');oval(12,-9,2.8,2.8,'#697c64');box(-10,1,5,8,'#6d7852');line(-7,1,-4,-7,'#c5b77b',1.4);
 }else{
  box(-10,-10,20,18,'#354a38');for(const x of [-11,8]){box(x,-11,3,20,paint);line(x,-10,x,8,hi,.7);}box(-9,7,18,3,paint);
  for(const x of [-4,4]){box(x-1,-33,2,28,'#2a3b2f');box(x-1.6,-23,3.2,8,'#778562');line(x-.5,-31,x-.5,-8,hi,.5);box(x-1.4,-34,2.8,2,ink);}
  box(-7,-12,14,6,paint);for(const x of [-7,7]){oval(x,1,2,3,'#b69c75');oval(x,-1,3,2,'#65714e');box(x-2,3,4,4,'#6f7d52');}box(-8,11,6,5,'#82774c');box(3,11,6,5,'#82774c');
 }
 for(const x of [-12,9]){box(x,22,3,3,'#9a6849');line(x,-14,x,14,hi,.5);}
 ctx.restore();
}

// Deterministic terrain artwork shared by both eras; movement rules remain in the map.
function drawRemodeledTerrainTile(ctx,x,y,c,t,definition,tiles){
 if(![0,1,2,3,4,5,6,7,8,11].includes(t))return;
 ctx.save();ctx.translate(x*c,y*c);ctx.scale(c/64,c/64);ctx.beginPath();ctx.rect(0,0,64,64);ctx.clip();
 const rect=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(a,b,w,h);};
 const line=(a,b,d,e,col,w=1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.stroke();};
 const poly=(p,col)=>{ctx.fillStyle=col;ctx.beginPath();p.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();};
 const oval=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(a,b,w,h,0,0,Math.PI*2);ctx.fill();};
 const at=(dx,dy)=>tiles[y+dy]?.[x+dx]?.terrain,seed=(x*73+y*131)%97;
 rect(0,0,64,64,definition.color);
 for(let i=0;i<17;i++){let a=(seed+i*19)%64,b=(seed*3+i*29)%64;line(a,b,a+2,b-1,i%2?'#e3d9b323':'#1c302b22',.7);}
 if(t===0){for(let i=0;i<5;i++){let a=5+(seed+i*17)%54,b=7+(seed+i*23)%50;line(a,b,a-1,b-3,'#3e56354d');line(a,b,a+2,b-2,'#d1c48755');}}
 if(t===1){for(const [a,b,s]of [[14,18,12],[43,17,15],[28,35,15],[51,45,12],[10,48,11]]){oval(a+3,b+7,s,s*.55,'#101e2755');rect(a-1,b+2,3,10,'#5b4d34');oval(a,b,s,s*.8,'#1d3d30');oval(a-3,b-3,s*.76,s*.65,'#31583b');oval(a-5,b-5,s*.4,s*.35,'#52704b');line(a-6,b+3,a+3,b+4,'#142f28',.7);}}
 if(t===2||t===11){poly([[0,58],[9,35],[21,11],[32,28],[44,6],[64,43],[64,64]],'#444e40');poly([[0,58],[21,11],[29,32],[15,51]],'#a3a186');poly([[29,32],[44,6],[50,32],[64,43],[49,48]],'#848a72');poly([[21,11],[32,28],[29,43],[27,29]],'#626c57');poly([[44,6],[64,43],[52,35]],'#35473d');for(let i=0;i<5;i++){line(8+i*8,49-i*3,17+i*8,45-i*3,'#ccc5a266',.8);oval(7+i*12,58+(i%2)*2,3,1.7,'#b2ac91');}if(t===11)for(let i=0;i<4;i++)line(36+i*6,35,32+i*7,53,'#263c36',1.5);}
 if(t===3){rect(7,13,23,39,'#15242555');rect(35,6,25,32,'#15242555');rect(5,9,23,36,'#767e75');rect(8,11,17,26,'#a1a291');rect(8,11,17,3,'#cbc2a3');rect(33,3,24,29,'#707d79');rect(36,6,18,19,'#a6a99a');for(const a of [10,19,38,47])for(const b of [17,25])rect(a,b,3,4,'#32433e');poly([[5,45],[14,34],[22,43],[28,34],[28,48]],'#414d44');rect(13,31,8,8,'#293e39');for(let i=0;i<7;i++)rect(7+(seed+i*9)%47,46+i%4*3,3,2,i%2?'#b0a088':'#5a6558');line(33,39,54,58,'#454c42',2);line(35,50,58,37,'#b2ac94',1);}
 if(t===4||t===5){rect(0,0,64,64,'#376b7b');const g=ctx.createLinearGradient(0,0,64,64);g.addColorStop(0,'#152f3f44');g.addColorStop(.5,'#8ab0a22b');g.addColorStop(1,'#122c4244');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);for(let i=0;i<5;i++){let b=8+i*12;line((seed+i*7)%18,b,46+(i%2)*15,b-2,'#b6d2ca55',.9);}if(t===4){for(const [dx,dy,a,b,w,h]of [[-1,0,0,0,3,64],[1,0,61,0,3,64],[0,-1,0,0,64,3],[0,1,0,61,64,3]])if(![4,5].includes(at(dx,dy)))rect(a,b,w,h,'#9b9a72');}}
 if(t===5){const wet=v=>v===4||v===5,acrossAt=dx=>at(dx,-1)!==undefined&&at(dx,1)!==undefined&&!wet(at(dx,-1))&&!wet(at(dx,1)),landAcross=acrossAt(0)&&(wet(at(-1,0))||wet(at(1,0)));/* 위아래가 모두 땅이면 남북으로 건너는 다리다(나란히 놓인 두 줄 다리 포함). */const horizontal=!landAcross&&(at(-1,0)===5||at(1,0)===5||(![4,5].includes(at(-1,0))&&![4,5].includes(at(1,0))&&[4,5].includes(at(0,-1))));if(horizontal){ctx.translate(64,0);ctx.rotate(Math.PI/2);}const stone=/석조|돌/.test(definition.name),joinL=landAcross&&at(-1,0)===5&&acrossAt(-1),joinR=landAcross&&at(1,0)===5&&acrossAt(1),x0=joinL?0:13,x1=joinR?64:47,rail=stone?'#d0bea0':'#b4b2a0';rect(x0+4,0,Math.min(64,x1+4)-x0-4,64,'#132b354d');rect(x0,0,x1-x0,64,stone?'#a59576':'#94815c');for(let b=1;b<64;b+=7){line(joinL?0:15,b,joinR?64:45,b,stone?'#625f51':'#4d4837');if(stone){if(joinL||joinR){for(let s=x0+10+(b%2)*9;s<x1-2;s+=18)line(s,b,s,b+7,'#625f51');}else line(23+(b%2)*9,b,23+(b%2)*9,b+7,'#625f51');}}if(!joinL)rect(11,0,4,64,rail);if(!joinR)rect(46,0,4,64,rail);for(let b=4;b<64;b+=14){if(!joinL)rect(10,b,6,4,'#56605a');if(!joinR)rect(45,b,6,4,'#56605a');}if(!stone){if(!joinL)line(13,2,13,62,'#d6cfb9');if(!joinR)line(48,2,48,62,'#d6cfb9');}}
 if(t===6){oval(34,43,27,15,'#142c2755');poly([[6,24],[17,12],[47,12],[57,24],[53,48],[11,48]],'#4f594d');poly([[6,24],[17,12],[47,12],[57,24]],'#9a9b83');rect(14,24,36,17,'#76816a');rect(22,30,21,5,'#1c302a');line(15,26,48,26,'#b1b29b');for(let i=0;i<6;i++)rect(7+i*8,48,7,5,'#a99b76');}
 if(t===7){poly([[2,30],[14,23],[29,30],[45,23],[62,28],[62,42],[45,37],[29,44],[14,37],[2,43]],'#282e25');for(let i=0;i<8;i++){let a=3+i*8,b=25+(i%2)*5;oval(a,b,5,3,'#b2a17b');line(a-3,b-1,a+3,b-1,'#d4c4a0',.7);oval(a,b+15,5,3,'#8c805d');}for(let a=9;a<61;a+=9)line(a,31,a,37,'#6c6247',2);}
 if(t===8){
  // 도로: 칸을 회색으로 채우지 않고 땅 위에 길만 그린다. 꺾이는 곳은 둥글게 돈다.
  const ground=typeof getTerrainDefinition==='function'?getTerrainDefinition(0).color:'#9B9B4B';rect(0,0,64,64,ground);
  for(let i=0;i<9;i++){let a=(seed+i*19)%64,b=(seed*3+i*29)%64;line(a,b,a+2,b-1,i%2?'#e3d9b323':'#1c302b22',.7);}
  const links=[at(0,-1),at(1,0),at(0,1),at(-1,0)].map(v=>[5,7,8].includes(v));if(!links.some(Boolean)){links[0]=true;links[2]=true;}
  const n=links.filter(Boolean).length,E=[[32,0],[64,32],[32,64],[0,32]],C=[[64,0],[64,64],[0,64],[0,0]];
  // 조각: 직선(가장자리→가운데) 또는 모서리를 중심으로 도는 사분원
  const parts=[];
  const arc=i=>parts.push(c2=>{const [cx,cy]=C[i];c2.arc(cx,cy,32,0,Math.PI*2);});
  const corner=i=>parts.push(c2=>{const [cx,cy]=C[i],a0=[Math.PI/2,Math.PI,Math.PI*1.5,0][i];c2.arc(cx,cy,32,a0,a0+Math.PI/2);});
  const straight=i=>parts.push(c2=>{c2.moveTo(E[i][0],E[i][1]);c2.lineTo(32,32);});
  if(n===2&&!(links[0]&&links[2])&&!(links[1]&&links[3])){for(let i=0;i<4;i++)if(links[i]&&links[(i+1)%4])corner(i);}
  else if(n===3){const miss=links.indexOf(false),stem=(miss+2)%4;straight((miss+1)%4);straight((miss+3)%4);corner(stem);corner((stem+3)%4);}
  else for(let i=0;i<4;i++)if(links[i])straight(i);
  const stroke=(col,w,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap=n===1?'round':'butt';ctx.setLineDash(dash||[]);for(const part of parts){ctx.beginPath();part(ctx);ctx.stroke();}ctx.setLineDash([]);ctx.lineCap='butt';};
  stroke('#8a8769',38);stroke('#4e5654',30);
  if(n!==2||parts.length!==1){ctx.fillStyle='#4e5654';ctx.beginPath();ctx.arc(32,32,15,0,Math.PI*2);ctx.fill();}
  stroke('#cec7a0',1.5,[7,7]);
 }
 ctx.restore();
}

// Cold War Soviet armor: top-down silhouettes, mechanical detail and consistent four-way facing.
function drawSovietArmorRemodel(ctx,cx,cy,size,model,facing='up',options={}){
 ctx.save();ctx.translate(cx,cy);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);ctx.scale(size/39,size/39);
 const dark='#263529',edge='#172820',paint='#73845a',lit='#b5be87',shade='#4d6245',steel='#394d40';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const line=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const poly=(p,c,outline=edge)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(outline){ctx.strokeStyle=outline;ctx.lineWidth=.9;ctx.stroke();}};
 const oval=(x,y,a,b,c,outline)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();if(outline){ctx.strokeStyle=outline;ctx.lineWidth=.7;ctx.stroke();}};
 function hatch(x,y,r=5){oval(x+1,y+1,r,r*.8,shade);oval(x,y,r,r*.8,'#8e9b6c',edge);line(x-2,y-1,x+2,y-1,lit,.7);rect(x-1,y-r*.65,3,2,'#203e39');}
 function grille(x,y,w,h){rect(x,y,w,h,edge);for(let yy=y+1;yy<y+h;yy+=2)line(x+1,yy,x+w-1,yy,'#87956d',.65);}
 function bolts(x,y,w){for(let a=x;a<=x+w;a+=5)oval(a,y,.65,.65,'#c5ca9d');}
 function tracks(){for(const side of [-1,1]){rect(side<0?-24:16,-33,8,69,'#1b2821');for(let y=-31;y<35;y+=4){rect(side<0?-24:16,y,8,2,'#59634d');line(side<0?-23:17,y,side<0?-18:22,y,'#9b9e7b',.6);}for(const y of [-27,-16,-5,6,17,28]){oval(side*20,y,3.2,4.4,'#697258',edge);oval(side*20,y,1.2,1.7,'#a3a27a');}}}
 function cargo(x,y){rect(x,y,8,7,'#938461');line(x,y+2,x+8,y+2,'#c5b68b');line(x+3,y,x+3,y+7,'#4b573c');}
 function star(x,y){poly([[x,y-3],[x+1,y-1],[x+3,y-1],[x+1.5,y+.5],[x+2,y+3],[x,y+1.5],[x-2,y+3],[x-1.5,y+.5],[x-3,y-1],[x-1,y-1]],'#a56850',null);}
 if(options.entrenched){oval(0,8,33,40,'#3e3827');for(const side of [-1,1])for(let y=-23;y<=34;y+=10){oval(side*29,y,5,4,'#9c916a',edge);line(side*29-3,y-1,side*29+3,y-1,'#d4c399',.8);}}
 oval(3,7,26,38,'#0c1f174a');
 if(model==='btr80'){
  for(const side of [-1,1])for(const y of [-25,-9,11,28]){rect(side<0?-25:17,y-6,8,12,'#18261f');rect(side<0?-25:22,y-5,3,10,'#3b4434');for(let yy=y-4;yy<=y+4;yy+=3)line(side<0?-25:18,yy,side<0?-19:25,yy,'#7b7e61',.7);}
  poly([[-17,36],[-20,13],[-19,-24],[-12,-37],[12,-37],[19,-24],[20,13],[17,36]],shade);
  poly([[-15,32],[-17,-22],[-10,-34],[10,-34],[17,-22],[15,32]],paint);
  poly([[-17,-22],[-10,-34],[10,-34],[17,-22]],'#9ba977');line(-10,-33,10,-33,lit,1.2);
  for(const x of [-11,3]){rect(x,-28,8,5,'#263f3c');line(x,-28,x+8,-28,'#c3cb9c',.8);rect(x,-30,8,1,'#506345');}
  line(-17,-18,-15,24,'#bec796',.8);line(17,-18,15,24,'#a4b482',.8);
  for(const side of [-1,1]){rect(side<0?-19:15,-1,4,14,'#435a40');line(side*17,1,side*17,11,lit,.6);oval(side*17,4,.8,.8,'#d3caa2');rect(side<0?-20:17,-17,3,10,'#667d51');}
  oval(0,-10,10,9,edge);poly([[-8,-8],[-6,-17],[5,-18],[9,-9],[6,-3],[-5,-2]],'#8b9b69');hatch(-1,-11,4);rect(3,-38,3,26,dark);rect(3,-40,3,4,steel);line(3.5,-35,3.5,-17,lit,.7);rect(8,-28,1.5,15,'#263b2b');
  hatch(-6,8,4);hatch(6,8,4);grille(-10,18,20,10);rect(-10,30,20,3,'#41573b');bolts(-11,32,22);
  for(const side of [-1,1]){oval(side*11,-33,2,1.4,'#ded4a0');rect(side*12-2,34,4,2,'#a66c50');}star(0,14);
 }else{
  tracks();poly([[-16,35],[-18,-27],[-10,-36],[12,-36],[18,-27],[16,35]],shade);
  poly([[-14,32],[-15,-26],[-8,-33],[10,-33],[15,-26],[14,32]],paint);
  poly([[-15,-26],[-8,-33],[10,-33],[15,-26]],'#a6b27f');line(-8,-32,10,-32,lit,1.2);
  for(const side of [-1,1]){line(side*16,-23,side*15,28,lit,.85);for(let y=-24;y<30;y+=10)rect(side<0?-18:15,y,3,7,'#60764d');}
  if(model==='asu85'){
   poly([[-14,-23],[9,-24],[14,-16],[13,12],[-13,12]],'#8d9b6d');poly([[-14,-23],[-10,-29],[7,-29],[9,-24]],'#b2ba87');line(-13,-20,-12,10,lit,.9);
   poly([[-10,-23],[-8,-29],[-2,-30],[3,-23],[1,-17],[-8,-17]],shade);rect(-6,-58,4,36,steel);line(-5.3,-55,-5.3,-28,'#b1bd89',.8);rect(-7,-63,6,6,'#344637');rect(-5.7,-62,3.5,2,edge);
   hatch(-7,-8,4);hatch(6,-12,5);rect(3,-21,5,2,'#263f39');grille(-10,17,20,10);for(const x of [-10,5])cargo(x,29);bolts(-10,10,20);star(5,3);
   line(11,-2,14,13,'#2b4130',1);oval(14,13,1.4,1.4,lit);
  }else{
   const recon=model==='brm1k',bmp1=model==='bmp1';
   grille(2,-28,10,10);hatch(-9,-25,4);rect(-10,-32,4,2,'#24423b');
   // Troop roof hatches, split rear doors, firing ports and tool stowage.
   for(const x of [-10,2]){rect(x,11,8,12,'#62774e');line(x+1,12,x+7,12,lit,.8);rect(x+3,16,3,2,edge);}
   line(0,24,0,34,edge,1);rect(-12,26,10,7,'#829362');rect(2,26,10,7,'#829362');line(-11,27,-3,27,lit);line(3,27,11,27,lit);for(const x of [-9,9])oval(x,33,1.6,1,'#aa7753');
   for(const side of [-1,1])for(const y of [4,14,24]){rect(side<0?-16:14,y,2,3,edge);line(side*15,y,side*15,y+2,'#a7b486',.6);}
   oval(2,-5,recon?13:11,recon?12:10,edge);
   poly(recon?[[-10,-8],[-4,-18],[8,-17],[14,-8],[10,4],[-6,6]]:[[-8,-7],[-3,-15],[9,-14],[13,-5],[9,3],[-4,4]],'#8d9d69');
   hatch(recon?0:5,-5,recon?5:4);rect(recon?7:-4,-12,4,2,'#26443d');
   if(recon||bmp1){rect(2,-40,4,29,'#465e42');rect(1,-45,6,6,steel);line(3,-38,3,-17,lit,.8);rect(-8,-19,7,4,'#b0bb86');}
   else{rect(1,-56,2.5,43,'#293e2e');rect(.5,-59,3.5,5,'#52694b');line(1.7,-52,1.7,-18,'#b7c18e',.7);rect(-7,-22,3,14,'#344a33');rect(-8,-25,5,4,'#b7c18f');oval(9,-11,2,2,'#c5cba2');}
   if(recon){oval(7,16,5,4,shade);oval(7,15,4,3,'#b1bc8b');line(7,12,8,4,edge,1.2);for(const x of [-12,12]){oval(x,25,2,2,edge);line(x,25,x+(x<0?-5:5),-2,'#344d37',.9);line(x,24,x+(x<0?-5:5),-3,'#c7cda4',.4);}cargo(-12,16);}
   else{cargo(-12,25);line(12,5,13,19,'#314c35',1);star(-7,3);}
  }
  rect(-12,-31,4,2,'#e0d5a7');rect(9,-31,3,2,'#e0d5a7');bolts(-10,35,20);
 }
 ctx.restore();
}

// Distinct top-down silhouettes for M551 and CVR(T), shared by battle and inspection.
function drawLightArmor2026(ctx,size,type){
 const sc=type==='scorpion',base=sc?'#64735a':'#778153',light=sc?'#a6b391':'#b1b88a',dark='#293429';
 ctx.save();ctx.scale(size/23,size/23);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 const p=(points,c,stroke=dark)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=.8;ctx.stroke();};
 e(2,3,sc?17:20,25,'#07110d66');
 const width=sc?13:16,length=sc?22:23;
 for(const side of [-1,1]){const x=side*width;r(x-3,-length,6,length*2,'#161d18');r(x-2.3,-length+1,4.6,length*2-2,'#3c4538');
  for(let y=-length+2;y<length;y+=3){l(x-2.5,y,x+2.5,y+.5,'#8a907b',.7);r(x-.8,y,1.6,1,'#242b23');}
  for(let i=0;i<5;i++){const y=-16+i*8;e(x,y,2.4,2.8,'#1e281e');e(x,y,1.5,1.8,base);e(x,y,.5,.6,light);}
 }
 const w=sc?11:14;
 p([[-w+3,-24],[w-3,-24],[w,-15],[w,21],[w-3,24],[-w+3,24],[-w,21],[-w,-15]],base);
 p([[-w+3,-23],[w-3,-23],[w-1,-15],[-w+1,-15]],light);
 l(-w+1,-14,w-1,-14,dark);l(-w+1,20,w-1,20,light);
 if(sc){
  // Forward engine deck and rear fighting compartment.
  r(1,-13,8,12,'#3b4938');for(let y=-12;y<-2;y+=2)l(2,y,8,y,'#99a384',.6);
  e(-5,-10,3,4,dark);e(-5,-10,2.4,3.2,base);r(-7,-13,4,1,'#1d3638');
  p([[-10,-2],[-6,-7],[5,-7],[10,-2],[9,12],[4,16],[-7,13]],'#26352a');
  p([[-9,-3],[-5,-8],[5,-8],[9,-2],[8,10],[3,14],[-7,11]],'#7e8d6b');
  p([[-8,0],[-5,-6],[0,-5],[-1,5],[-7,9]],'#354737');p([[4,4],[8,1],[7,10],[3,12]],'#394b39');
 }else{
  r(-10,13,20,8,'#46513a');for(let x=-9;x<10;x+=2)l(x,14,x,20,'#8d9871',.6);
  r(-10,22,20,2,dark);e(-7,-16,3,2.3,dark);e(-7,-16,2.4,1.8,base);
  e(0,1,12,11,dark);p([[-11,-4],[-7,-11],[6,-11],[11,-5],[11,5],[7,11],[-7,11],[-11,5]],'#8a9569');
  p([[-10,-3],[-6,-9],[5,-9],[9,-4],[7,1],[-7,1]],'#a0ab7c');l(-8,7,7,7,'#596746');
 }
 const ty=sc?3:0;
 e(-5,ty+3,3.2,3.7,dark);e(-5,ty+3,2.6,3.1,base);l(-7,ty+3,-3,ty+3,light,.7);
 e(5,ty,3,3.2,dark);e(5,ty,2.3,2.5,base);r(3,ty-2,4,1,'#1d3535');
 r(-4,-11,8,5,dark);r(-3,-12,6,4,base);
 const gun=sc?2.2:4.4,tip=sc?-30:-29;
 r(-gun/2,-27,gun,16,dark);r(-gun/2+.4,-26,gun-.8,14,light);r(-gun/2-.6,tip,gun+1.2,3,'#3b4435');r(-gun/2,tip,gun,1,'#111b16');
 r(3,ty-6,1,8,'#263027');r(3,ty-8,1,3,'#121b15');r(5,ty-4,3,2,'#a29569');
 l(8,ty+7,11,ty+19,'#344232',.6);e(8,ty+7,.8,.8,light);
 for(const x of [-w,w-2]){r(x,-19,2,3,'#333f31');r(x+.3,-18.5,1.4,1,'#dbd4a7');r(x,18,2,2,'#905a41');}
 for(const y of [3,10,17]){r(-w-1,y,2,4,base);l(-w-1,y,-w+1,y,light,.6);}
 r(w-2,12,2,8,'#404a37');l(w-1,12,w-1,20,light,.7);
 ctx.restore();
}

function drawReconSquad2026(ctx,cx,cy,size,fc,facing,patrol){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/22,size/22);
 const uniform=fc.dark||'#536348',trim=fc.inner||'#7c8d68',ink='#243229',skin='#c4b18a';
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const l=(x,y,a,b,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const e=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();};
 function soldier(x,y,scale,radio){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 e(0,21,10,3,'#07140d55');
 // Straight rectangular jacket and two separate legs; exactly two arms per scout.
 r(-6,7,5,13,'#394a35');r(1,7,5,13,'#46563c');r(-7,19,6,3,'#202b23');r(1,19,7,3,'#202b23');
 if(radio){r(4,-9,6,17,ink);r(5,-8,4,14,'#5d6b49');l(8,-8,9,-25,ink,.8);r(5,-6,3,2,'#9eaa7f');}
 r(-7,-9,14,18,ink);r(-6,-8,12,16,uniform);r(-6,-8,12,2,trim);l(-4,-7,-4,6,'#9b9d76',1.2);l(4,-7,4,6,'#9b9d76',1.2);
 r(-5,-1,4,5,'#7c825b');r(1,-1,4,5,'#7c825b');r(-7,6,14,2,'#383c2a');r(-1,6,3,2,'#c1af77');
 e(0,-16,5,6,skin);r(-5,-18,10,3,'#687553');e(0,-20,6,3.5,uniform);l(-5,-21,4,-21,trim,.8);
 for(const [a,b]of [[-4,-22],[1,-23],[4,-20]]){l(a,b,a-1,b+3,'#9b9c71',1);}
 if(radio){
 l(-7,-6,-9,1,uniform,4);l(-9,1,-5,6,uniform,3.5);e(-5,6,1.7,1.6,skin);
 l(7,-6,9,-10,uniform,4);l(9,-10,5,-14,uniform,3);e(5,-14,1.6,1.8,skin);r(4,-17,2,5,ink);
 l(-4,8,4,-8,'#2a3329',2);l(-3,9,-1,4,'#88744d',2.5);l(4,-8,6,-12,'#19261f',1);
 }else{
 l(-7,-6,-9,-10,uniform,4);l(-9,-10,-4,-15,uniform,3);l(7,-6,9,-10,uniform,4);l(9,-10,4,-15,uniform,3);
 e(-4,-15,1.8,1.8,skin);e(4,-15,1.8,1.8,skin);
 r(-5,-17,4,4,ink);r(1,-17,4,4,ink);r(-1,-16,2,2,'#555c46');r(-4.5,-16,3,1,'#65918b');r(1.5,-16,3,1,'#65918b');
 l(7,-1,9,14,'#1b2920',1.8);r(7,10,3,6,'#89724e');l(7,2,2,7,'#a5a079',.7);
 }
 if(facing==='left')r(-5,-12,2,1,ink);else if(facing==='right')r(3,-12,2,1,ink);
 ctx.restore();}
 soldier(10,-2,.78,true);soldier(-8,1,1,false);ctx.restore();
}
