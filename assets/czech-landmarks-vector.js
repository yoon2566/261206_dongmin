// Five campaign landmarks. Paths use a 240-unit viewBox in Canvas 2D and SVG.
(function(root){
'use strict';
if(root.CS68Vector) return;
const sites=[['devin','데빈성 유적',1,5,2],['bratislava','브라티슬라바성',0,5,2],['staromestska','카를교 구시가 교탑',5,6,3],['ruzyne','루지네 여객동',4,8,3],['rozhlas','방송국 거리 별관',8,11,3]];
const outline='#302d2b',stone='#e4be88',cream='#ffedc4',umber='#76523f',night='#233542',lead='#34495b',ivory='#fff2d1';
const paths=new Map();
function makeArt(m,small=false){
 const shapes=[];
 function draw(d,color,w=0,k=outline){shapes.push({d,color,w,k})}
 function L(k,w,d){draw(d,'none',w,k)}
 function B(k,x,y,w,h,r=0,s=0,o=outline){
  draw(r?'M'+(x+r)+' '+y+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+'v'+(h-2*r)+'q0 '+r+' -'+r+' '+r+'h-'+(w-2*r)+'q-'+r+' 0 -'+r+' -'+r+'v-'+(h-2*r)+'q0 -'+r+' '+r+' -'+r+'Z':'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',k,s,o)
 }
 function E(k,x,y,w,h,s=0,o=outline){draw('M'+(x-w)+' '+y+'a'+w+' '+h+' 0 1 0 '+2*w+' 0a'+w+' '+h+' 0 1 0 -'+2*w+' 0Z',k,s,o)}
 function A(x,y,w,h,fill,sw=0,k=outline){draw('M'+x+' '+y+'v-'+(h-w/2)+'a'+w/2+' '+w/2+' 0 0 1 '+w+' 0V'+y+'Z',fill,sw,k)}
 function pin(x,y,h){L(outline,3,'M'+x+' '+(y+h)+'V'+y);E('#edac49',x,y+2,4.1,4.1,1.4);E(cream,x-1,y+.5,1.5,1.5)}
 function hedge(x,y,s){
  E('#393923',x,y,s*1.15,s*.43);
  for(const [a,b,z] of [[-.6,-.34,.51],[.54,-.44,.57],[0,-.74,.72]]){
   const u=x+a*s,v=y+b*s,r=s*z;
   E('#49502a',u,v,r,r,1.7);E('#818737',u-1,v-r*.24,r*.87,r*.81);
   E('#b5b958',u-r*.28,v-r*.48,r*.49,r*.36)
  }
 }
 function flag(x,y,base){
  L(outline,3.7,'M'+x+' '+base+'V'+y);
  const q=(d,col,w=0)=>draw('M'+x+' '+y+d,col,w);
  q('c14 -7 28 11 45 2l-1 25c-15 9 -30 -9 -44 -2Z','#fff3de',3);
  q('m1 12c14 -6 28 11 43 3l-.5 12c-15 8 -29 -9 -42.5 -2Z','#bd3629');
  q('l20 14 -19 11Z','#244e84');
  pin(x,y-4,5);
 }
 function panes(x,y,n,gap,rows,step,w,h){
  for(let r=0;r<rows;r++)for(let j=0;j<n;j++){
   let u=x+j*gap,v=y+r*step;
   B('#fff0cd',u-1,v-1,w+2,h+3,1.3);B('#513f39',u,v,w,h,1);
   B('#2b3943',u+1,v+2,w-2,h-2);
   if(!small){B('#789193',u+1,v+2,w*.33,h-3);B('#bea177',u-1,v+h+1,w+2,1.6)}
  }
 }
 function letters(text,x,y,h,spacing){
  const glyph={P:'M0 10L0 0 4 0Q7 0 7 3T4 6L0 6',R:'M0 10L0 0 4 0Q7 0 7 3T4 6L0 6M4 6L7 10',A:'M0 10L3.5 0 7 10M1.5 6L5.5 6',H:'M0 0L0 10M7 0L7 10M0 5L7 5',O:'M0 3Q0 0 3.5 0T7 3L7 7Q7 10 3.5 10T0 7Z',Z:'M0 0L7 0 0 10 7 10',L:'M0 0L0 10 7 10',S:'M7 1Q1 -1 0 2Q-1 4 4 5Q8 6 7 8Q6 11 0 9'};
  for(let i=0;i<text.length;i++){
   let n=0,d=glyph[text[i]].replace(/-?[0-9.]+/g,t=>((n++%2?y:x+i*spacing)+Number(t)*h/10).toFixed(2));
   L('#b93625',h*(small?.23:.185),d)
  }
 }
 E('#14192445',123,208,108,15);E('#17191652',123,205,95,12);
 if(m===1){
  // Devín: crag, a broken curtain wall and a separate round turret.
  draw('M9 193L25 149 37 137 45 113 86 107 126 122 153 143 178 129 198 133 225 190 217 205 166 210 139 216 62 211 26 206Z','#68614b',4);
  draw('M11 192L29 150 37 140 47 116 84 112 63 154 34 195Z','#c5ac84');
  draw('M25 190L47 136 67 129 53 153 37 163Z','#e5cd99');
  draw('M68 145L104 133 151 143 144 187 113 202 53 201Z','#867658');
  draw('M147 178L180 136 197 136 206 165 188 149 180 177 161 198 131 201Z','#b9a47e');
  draw('M154 181L180 140 184 150 166 177 157 190Z','#e7cf9e');
  draw('M197 137L224 190 217 204 181 205 198 176 192 172Z','#4c4238');
  draw('M35 120L62 105 109 108 146 123 183 122 203 138 179 146 142 142 112 151 85 141 41 137Z','#808039',2.8);
  L('#c8bd60',3,'M39 130Q74 142 94 139M133 144L167 135 187 138');
  draw('M60 113L60 76 78 72 78 48 91 46 92 37 102 38 104 25 116 25 119 36 130 39 132 54 141 57 143 78 155 81 158 122 123 135Z','#a47859',3.8);
  draw('M60 107L60 78 80 73 80 50 93 48 93 39 104 40 106 27 113 28 108 59 114 67 111 103Z','#e8c698');
  draw('M118 36L128 40 127 61 137 63 138 83 150 86 151 109 135 105 122 80Z','#bd936e');
  L('#ffe9b6',3,'M65 77L80 74V50L93 48V39H104L106 27H114');A(95,67,8,17,'#614b3c');A(123,85,7,15,'#553e33');
  draw('M36 126V93L43 90 43 81 59 81 60 74 75 74 77 66 90 67 93 72 102 75 107 83 116 83 117 98 132 100 132 130 112 140 85 132Z','#d6ac79',3.5);
  draw('M88 72L102 78 105 87 115 87 115 100 130 102 130 129 111 138 104 111 94 104Z','#91674d');
  L('#ffedc1',4,'M40 96L46 92V84H63V78H78V70H88M45 100L71 89 92 96');
  L('#936948',1.6,'M45 111L54 109M93 115H102M110 121H123M65 84H75M86 82H96M47 119H57');
  A(54,131,37,36,'#956649',3,'#efd19e');A(59,131,27,30,'#413630',2);A(64,131,21,25,'#292527');
  draw('M167 133L171 117V79L164 73V57L173 56V62L181 61V55H189V61H197V55L206 56V72L201 80V118L205 133Q189 142 167 133Z','#d3aa7a',3.8);
  draw('M189 77L201 76 199 117 203 132 189 135Z','#90674c');L(cream,3,'M168 66Q185 69 204 65M175 82V115');L('#765038',2,'M166 73Q187 79 204 73M171 118Q186 124 201 118');A(180,104,7,18,outline);
  draw('M57 131H88L143 205 109 211Z','#534339',3);
  for(let i=0;i<10;i++){let x=57+i*5.8,y=132+i*7.5;B('#947151',x,y,30,7.6,1);B('#e6c28c',x,y,30,3.5,.8)}
  for(let [x,y,z] of [[19,197,10],[34,203,14],[52,205,8],[77,208,10],[156,211,12],[171,206,9],[208,200,12],[222,199,7],[48,139,6],[109,140,6]])hedge(x,y,z);
 }else if(m===2){
  // Bratislava. The corner towers sit in front of the long palace roof.
  E('#443a2f',120,198,107,18,3);E('#737838',120,194,105,16);
  function cap(x,y,r){
   pin(x,y-r*1.62,16);
   draw('M'+(x-r)+' '+y+'q'+r*.7+' -'+r*.7+' '+r+' -'+r*1.38+'q'+r*.34+' '+r*.84+' '+r+' '+r*1.38+'Z','#ae422c',3.6);
   draw('M'+(x-r+4)+' '+(y-2)+'q'+r*.54+' -'+r*.55+' '+(r-4)+' -'+r*1.11+'l-'+r*.19+' '+r*1.11+'Z','#ef8150');
   draw('M'+x+' '+(y-r*1.16)+'l'+r*.29+' '+r*1.12+'h'+r*.56+'Z','#783126');
   B('#783128',x-r,y-2,2*r,6,2,2.2);
   B(cream,x-r+2,y+3,r*2-4,5,1,1.6)
  }
  for(const x of [50,190]){
   B('#dcb27d',x-18,54,36,69,1,3.5);
   B('#fff1c8',x-16,59,24,52);panes(x-10,71,2,12,1,0,7,14);
   cap(x,55,23)
  }
  flag(116,18,63);
  draw('M53 86L74 49H166L188 86Z','#c75231',3.8);
  draw('M58 83L76 52H165L175 68H69Z','#e77e4c');
  draw('M166 52L185 84H160Z','#863629');
  for(let i=0;!small&&i<10;i++)L('#ac492f',1.5,'M'+(76+i*9.5)+' 53l'+(i-5)*1.55+' 28');
  L('#ffb973',3,'M76 52H164');
  B('#6f3124',50,82,139,6,2,2);B(stone,50,88,139,37,0,2.6);
  B(cream,49,89,142,5);panes(69,97,9,12,1,1,7,12);
  draw('M33 133L57 109H183L209 133Z','#bf472d',3.5);
  draw('M60 111H183L186 117H54Z','#f2844e');
  for(let x of [77,106,135,164]){
   draw('M'+(x-8)+' 126v-7l8 -7 8 7v7Z','#efaf72',1.8,umber);
   A(x-3.4,126,6.8,8,night)
  }
  B('#f6d49f',23,135,194,58,1,4);
  B('#a57557',35,185,170,9);
  B('#fff1c8',47,138,145,43);
  B('#7a3225',27,129,186,6,1,2);B(cream,28,135,185,6,1,2);
  for(let x of [62,145])panes(x,146,3,13,2,19,8,12);
  B('#c69a6a',96,153,48,39,1,1.6,umber);
  B('#f7dbb1',100,155,40,36);
  draw('M93 155L120 140 147 155Z',cream,2.2,umber);
  E('#b4412a',120,149,3.7,3.7,1.3,'#dc9d43');
  A(104,193,32,35,cream,2.5,umber);A(108,193,24,30,'#34282a',2);
  L('#77503c',2,'M120 166V192');
  for(const x of [37,203]){
   B('#c69166',x-18,127,36,67,1,3.6);
   B('#fff0c3',x-16,134,25,57);B('#e9bf87',x-15,135,4,54);
   panes(x-8,140,1,0,2,24,10,15);B('#b18661',x-17,186,34,6);B(cream,x-18,183,36,4);
   cap(x,124,26)
  }
  for(let [x,y,z] of [[21,200,10],[37,199,8],[56,200,13],[68,205,8],[80,197,7],[165,203,9],[181,199,14],[203,200,9],[219,197,10]])hedge(x,y,z);
  draw('M99 192H141L161 218H79Z','#6d5745',3);
  for(let i=0;i<4;i++){B('#af9472',97-i*5,193+i*6,46+i*10,6,1);B('#fff0ca',97-i*5,193+i*6,46+i*10,3)}
 }else if(m===3){
  // The Old Town bridge tower. The vault opens onto the walkway.
  draw('M14 201L39 181H200L227 202 205 217H37Z','#7c7161',3.5);
  draw('M45 198V67L63 54H176L195 70V199Z','#b48765',4);
  draw('M159 62L194 70V198H164Z','#684d42');
  draw('M48 76H66V197H48Z','#dab283');
  for(let y of [85,114,148]){
   B('#805645',43,y,151,8,1,1.7);
   B('#ebc28f',40,y-2,129,6,1,1.8,umber);
   B('#977253',169,y-2,28,6,1,1.8,umber)
  }
  draw('M39 70L74 19H158L194 70Z','#344452',4);
  draw('M44 68L76 21H155L166 69Z','#516774');
  draw('M156 22L191 69H165Z','#28343e');
  for(let i=0;i<8;i++)L(i%2?'#738b91':'#394e5b',2.2,'M'+(77+i*11)+' 24l'+(i-4)*3.5+' 42');
  L('#9daeb0',3.2,'M76 23H153');
  for(let [x,y,r] of [[75,16,13],[156,16,13],[43,38,14],[191,38,14]]){
   pin(x,y-6,11);
   draw('M'+(x-r)+' 73L'+x+' '+y+' '+(x+r)+' 73Z','#25333f',3);
   draw('M'+(x-r+3)+' 70L'+(x-1)+' '+(y+8)+'V70Z','#516a7a')
  }
  B('#67605a',30,69,174,10,1,3);B('#e1b783',30,69,139,8);
  for(let j=0;j<9;j++)B('#4d3e34',42+j*15,70,5,10);
  B('#efd1a1',35,79,135,6,1,1.7);B('#9c755a',170,79,30,6,1,1.7);
  for(let x of [62,103,144]){
   A(x-9,113,18,20,'#eac798',1.4,umber);A(x-5.5,113,11,17,night);
   L('#756150',1.6,'M'+x+' 100V113M'+(x-5)+' 105h10')
  }
  for(let i=0;i<7;i++){
   let x=61+i*15.5;
   draw('M'+(x-6)+' 125h12v7q0 5 -6 9q-6 -4 -6 -9Z',['#a32f24','#285679','#e3a23e'][i%3],1.7,'#f8cd7f');
   if(!small){if(i%3===0)L(cream,2,'M'+(x-3)+' 129l6 5');else if(i%3===1)L(cream,1.5,'M'+(x-3)+' 133l3 -4 3 4');else E('#9c3620',x,132,2.3,2.8)}
  }
  draw('M59 204V176Q61 154 111 136Q163 154 164 176V204Z','#e2b887',3.2,umber);
  draw('M68 204V179Q68 158 111 143Q155 159 155 179V204Z','#845a42',2.5,umber);
  draw('M75 204V180Q77 163 111 149Q147 164 147 180V204Z','#242831',2.7);
  draw('M92 205Q117 189 146 188V205Z','#9a8b73');
  for(let j=0;j<5;j++){
   let x=68+j*8,y=170-j*5;
   if(!small)L('#956c4b',1.6,'M'+x+' '+y+'l-5 -5M'+(222-x)+' '+y+'l5 -5')
  }
  for(let x of [41,180]){B('#986e51',x,149,16,54,1,2.5);B('#dfb784',x,151,9,50);B('#eed1a0',x-3,146,21,6,1,2)}
  for(let x of [15,165]){
   B('#89664c',x,184,60,23,1,3);B('#e7c394',x-2,182,64,8,2,2.5);
   B('#d4b186',x+9,191,42,13);B('#a58263',x+28,191,2,13)
  }
  draw('M18 206H223L206 217H36Z','#aa9780',2.7);
  L('#e7d2ae',3,'M23 208H217');L('#725943',1.6,'M52 209l4 7M87 209l2 7M138 209l-2 7M180 209l-4 7');
 }else if(m===4){
  // Ruzyně. Glazing, overhanging canopy, control tower and airport coach.
  draw('M9 187L41 162H221L234 199 217 211H16Z','#847c6c',3);
  L('#ffe19a',3,'M17 196H90M139 196H220');for(let x=81;x<125;x+=9)L(cream,4,'M'+x+' 182v21');
  draw('M21 121L208 114 225 83V151L203 176H21Z','#234652',3.5);
  draw('M204 123L223 92V150L204 173Z','#142d37');
  B('#427988',23,124,180,27);
  for(let x=27;x<=194;x+=15){
   B('#89c3c9',x,126,11,21);draw('M'+x+' 145l11 -18v12l-6 7Z','#4e939f');
   L('#d6e6d7',1.8,'M'+(x-2)+' 126v21');
   B('#153342',x,155,11,19);B('#4e8b98',x,156,11,6)
  }
  B('#e8dec0',15,148,191,6,1,2.8);B(cream,17,174,185,5,1,2);
  draw('M11 123L40 79H232L206 123Z','#e1dfc4',4);
  draw('M23 114L43 85H222L201 114Z','#92a9aa');
  for(let x=28;x<194;x+=18){
   draw('M'+x+' 113l16 -25h10l-16 25Z','#48616c');
   L('#c8ded6',2.6,'M'+(x+6)+' 113l15 -23')
  }
  B('#e7e1c7',11,120,197,8,1,3);
  B('#44747b',13,126,192,3);
  draw('M138 105V58H165V106L154 111H138Z','#d2dbca',3.5);
  draw('M154 64H164V105L154 109Z',lead);B(lead,143,72,5,27,1);
  draw('M127 52L180 51 166 70H140Z',night,3);
  draw('M118 34H188L179 56H126Z','#346875',4);
  draw('M121 37H161L157 53H129Z','#87c7c2');
  L('#e1f3d9',2.6,'M136 37L139 53M152 37V54M169 37L166 54');
  B('#d5decb',120,54,64,5,1,2);
  draw('M112 35L133 21H174L193 35Z','#e1e2ce',3.3);
  draw('M165 23H173L188 33H171Z','#7e9190');
  L(night,3,'M152 25V9M159 22V16');E('#f25a38',152,9,3,3,1.2);
  L('#3d3330',4,'M52 81V40');
  draw('M51 39C72 34 87 47 110 48L108 58Q75 48 51 56Z','#d2472c',3);
  draw('M63 40L74 41 73 52H62ZM86 45L96 48 95 53 84 52Z',ivory);E('#e49555',52,38,3,3,1.5);
  L('#a6ac98',2,'M43 116V98M114 116V98');
  B('#e7e8d7',34,98,87,22,2,1.8,'#687873');letters('PRAHA',39,101,16.5,16.3);
  draw('M33 162L42 155H109L117 162Z','#d3472c',2);B('#86332b',34,161,82,5);B(night,55,166,42,12);
  L('#84b5b5',2,'M66 168V177M76 168V177M86 168V177');
  for(let x of [145,191]){E('#202327',x,196,6.7,6.7,1);E('#b3aa90',x,196,2.8,2.8)}
  B('#f8e6b6',129,169,78,26,5,3);
  B('#e28827',131,187,74,7,1);
  for(let x=133;x<201;x+=12){B('#254856',x,172,10,13,1.4);B('#5b8c92',x+1,173,8,4,1)}
  B('#efeac9',126,192,7,4,1,1);B('#a93222',202,189,4,4,1)
 }else if(m===5){
  // A street leading up to the broadcasting complex.
  draw('M8 205L43 179H229L225 201 206 216H26Z','#807968',3.5);
  draw('M188 99L222 62V177L188 204Z','#88604a',3.7);
  draw('M14 94L51 61H223L190 96Z','#8f816b',3.4);
  draw('M28 88L55 66H207L185 88Z','#a59b85');
  B('#c89c72',17,93,174,105,1,3.7);
  B('#ebc392',19,93,159,76);B('#fbe2b4',21,92,6,73);
  for(let r=0;r<5;r++){
   let y=101+r*13.5;
   panes(30,y,small?9:12,small?16.5:12.3,1,0,small?10:7.6,8.8);
   B('#ffedc9',21,y+9.7,159,2.8);
   for(let j=0;j<2;j++)draw('M'+(196+j*12)+' '+(y-4-j*12)+'l8 -7v9l-8 7Z','#453834')
  }
  B('#775442',18,166,172,31);
  for(let i=0;i<8;i++){B('#183541',25+i*20,171,16,18);B('#40696b',26+i*20,171,14,5)}
  B('#f0d4a4',65,165,74,33,1,2.5);B('#202e35',73,170,58,28);
  for(let x of [76,90,104,118]){B('#42717d',x,172,10,22);B('#86b3ab',x,172,2,22)}
  B('#ab3427',59,162,86,8,1,2.3);B('#fb7542',62,162,79,3,1);
  B('#baa583',56,199,92,6,1,1.8);B(cream,61,197,82,4);
  draw('M13 92L188 92 222 60 225 65 190 101H13Z','#966346',2.2);
  B('#ffebba',12,91,180,8,1.3,2.3);
  B('#d1bc97',146,58,38,20,1,2.8);B('#675948',150,63,30,9);
  flag(162,25,69);
  L('#48392f',5,'M55 76L72 8 90 76M61 53H84M65 36H80M69 20H76');
  L('#c03e2e',3,'M55 76L72 8 90 76M57 70L82 52 65 37 77 22M87 70L62 52 79 37 68 22');
  L('#ffe9c5',3,'M62 48L65 37M82 48L79 37M68 23L70 16M76 23L74 16');
  B('#922e25',61,49,23,4,1,1.2);B('#bd442c',65,31,14,4,1,1.2);E('#e35233',72,9,3,3,1);
  B('#d2c1a0',34,75,128,18,1,1.4,umber);
  letters('ROZHLAS',40,75,17.5,17.05);
  for(let [x,y,z] of [[21,204,10],[34,198,9],[182,204,11],[197,200,9],[211,191,10]])hedge(x,y,z)
 }
 return shapes
}
// Bounds of the full illustration in a 60 x 60 cell. The visible silhouette is inset.
const layouts=[
 [2,5,56,56], // ruin on rock
 [-1,0,62,62], // full-width palace
 [4,0,52,62], // slender tower
 [-.5,5,60,55], // long terminal
 [.5,1.5,59,59] // office and mast
];
function landmark(c,m,x=0,y=0,s=60,small=s<=80){
 if(!sites[m-1])return;
 const key=m+(small?'s':'l');
 if(!paths.has(key))paths.set(key,makeArt(m,small).map(o=>({...o,p:new Path2D(o.d)})));
 c.save();
 try{
  c.translate(x,y);c.scale(s/240,s/240);c.lineJoin='round';c.lineCap='round';
  for(const {color,w,k,p} of paths.get(key)){
   if(color!=='none'){c.fillStyle=color;c.fill(p)}
   if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(p)}
  }
 }finally{c.restore()}
}
function svg(m){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="960" height="960" stroke-linejoin="round" stroke-linecap="round"><title>'+sites[m-1][1]+'</title>\n'+makeArt(m).map(({d,color,w,k})=>'<path d="'+d+'" fill="'+color+'"'+(w?' stroke="'+k+'" stroke-width="'+w+'"':'')+'/>').join('\n')+'\n</svg>'
}
const cache=new Map();
function tileArt(c,m,s=60){
 const [x,y,w,h]=layouts[m-1];
 c.save();c.scale(s/60,s/60);c.translate(x,y);c.scale(w/60,h/60);
 landmark(c,m,0,0,60,true);c.restore()
}
function sprite(m){
 if(!cache.has(m)){
  const a=document.createElement('canvas');a.width=a.height=240;
  tileArt(a.getContext('2d'),m,240);cache.set(m,a)
 }
 return cache.get(m)
}
function overlay(c,id,m,grid,s=60){
 if(id!=='slovak_spring'||!sites[m-1])return;
 const [,,x,y,t]=sites[m-1];if(grid?.[y]?.[x]?.terrain!==t)return;
 c.save();
 try{
  c.translate(x*s,y*s);c.scale(s/60,s/60);
  c.beginPath();c.rect(1,1,58,58);c.clip();
  c.fillStyle=t===2?'#75694d':'#56616d';c.fillRect(0,0,60,60);
  if(t===2){
   c.fillStyle='#444e40';c.fill(new Path2D('M1 50L11 27 20 36 42 18 57 44 58 52 36 58 14 55Z'));
   c.fillStyle='#848a72';c.fill(new Path2D('M1 50L11 27 15 42ZM48 45L42 18 56 42 52 39Z'));
   c.fillStyle='#a3a186';c.fill(new Path2D('M1 50L11 27 9 41ZM38 54L51 45 50 52Z'));
   c.fillStyle='#b2a888';c.fill(new Path2D('M3 55l3 -2 2 3ZM12 56l2 -3 3 3ZM50 56l4 -3 2 2Z'));
  }else{
   c.fillStyle='#404c54';c.fill(new Path2D('M3 47L11 29 48 28 59 42 52 54 16 56Z'));
   c.strokeStyle='#9da69b';c.lineWidth=.75;c.stroke(new Path2D('M6 55L21 51M47 51L56 56'));
  }
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(sprite(m),0,0,60,60);
 }finally{c.restore()}
}
let installed=false;
function install(){
 if(installed||typeof drawTerrain!=='function'||root.CS68Tiles||root.RegionalScenery1968)return false;
 const previous=drawTerrain;
 drawTerrain=function(c,...args){
  const result=previous.call(this,c,...args);
  if(gameMode==='campaign'&&campaignId==='slovak_spring')overlay(c,campaignId,campaignMission,map,CELL);
  return result
 };
 installed=true;root.battleRenderTuning?.invalidate?.();return true
}
root.CS68Vector={sites,layouts,landmark,svg,tileArt,sprite,overlay,install};
if(!root.CS68_MANUAL)install()
})(typeof window!=='undefined'?window:globalThis);

