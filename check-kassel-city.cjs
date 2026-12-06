const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('check-campaign-art-remodel.cjs','utf8').split("console.log('PASS actual local script load order');")[0];
eval(source.replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');",'').replace('const html=','var loadedHtml=').replace('html.matchAll','loadedHtml.matchAll').replaceAll("fs.readFileSync('cold-war-tank-game.html'","fs.readFileSync('cold-war-beta.html'"));
const data=env.window.kasselCityMap.data;assert.equal(data.length,23);assert(data.every(row=>row.length===23&&row.every(v=>[0,1,3,4,5,8].includes(v))));assert.equal(data[11][11],8);
assert(data.flat().filter(t=>t===5).length>=4);assert.equal(env.window.kasselCityMap.landmarks.length,5);
function flood(x,y){const visited=new Set([x+','+y]),queue=[[x,y]];for(let i=0;i<queue.length;i++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=queue[i][0]+dx,b=queue[i][1]+dy,key=a+','+b;if(data[b]?.[a]!==undefined&&data[b][a]!==4&&!visited.has(key)){visited.add(key);queue.push([a,b]);}}return visited;}
for(const y of [1,21]){const reached=flood(11,y);assert(reached.has('11,11'));assert(reached.has('22,8'));}
const streets=new Set(['11,1']),streetQueue=[[11,1]];for(let i=0;i<streetQueue.length;i++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=streetQueue[i][0]+dx,y=streetQueue[i][1]+dy,key=x+','+y;if([5,8].includes(data[y]?.[x])&&!streets.has(key)){streets.add(key);streetQueue.push([x,y]);}}
for(const key of ['11,11','11,21','22,8','22,4'])assert(streets.has(key),'Disconnected road destination '+key);
for(let y=0;y<23;y++)for(let x=0;x<23;x++)if(data[y][x]===8&&!env.window.kasselCityMap.features.has(x+','+y))assert([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>[5,8].includes(data[y+dy]?.[x+dx])),'Isolated asphalt '+x+','+y);
let depth=0,ops=0;const pen=new Proxy({},{get(t,k){if(k.includes('Gradient'))return()=>({addColorStop(){}});return(...args)=>{if(k==='save')depth++;if(k==='restore')depth--;assert(depth>=0);for(const a of args)if(typeof a==='number')assert(Number.isFinite(a));ops++;};},set(){return true;}});
env.gameMode='campaign';env.campaignId='europe_total_war';env.campaignMission=3;
vm.runInContext("gameMode='campaign';campaignId='europe_total_war';campaignMission=3;",env);
const tiles=data.map(row=>row.map(terrain=>({terrain}))),before=JSON.stringify(data);
for(let y=0;y<23;y++)for(let x=0;x<23;x++)env.drawExtendedTerrainTile(pen,x*60,y*60,60,data[y][x],tiles);
assert.equal(depth,0);assert.equal(JSON.stringify(data),before);
const {createCanvas}=require('C:/Users/SW/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
const c=40,canvas=createCanvas(23*c,23*c+100),ctx=canvas.getContext('2d');ctx.fillStyle='#192a24';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate(0,60);
for(let y=0;y<23;y++)for(let x=0;x<23;x++)env.drawExtendedTerrainTile(ctx,x*c,y*c,c,data[y][x],tiles);
ctx.restore();ctx.fillStyle='#d7cfaf';ctx.font='bold 23px sans-serif';ctx.fillText('KASSEL · CITY CENTRE · N ↑',20,35);ctx.font='13px sans-serif';ctx.fillText('23×23 tactical reconstruction · 1980s setting · geography compressed for play',20,canvas.height-15);
ctx.font='bold 11px sans-serif';for(const [name,x,y]of [['Hauptbahnhof',3,3],['Königsplatz',8,7],['Martinskirche',14,5],['Fridericianum',12,10],['Friedrichsplatz',9,14],['Rathaus',5,16],['Karlsaue',14,17],['Orangerie',15,19],['Fulda',19,12]]){const xx=x*c,yy=y*c+60;ctx.fillStyle='#10251fd9';ctx.fillRect(xx,yy-14,ctx.measureText(name).width+10,17);ctx.fillStyle='#eee3bd';ctx.fillText(name,xx+4,yy-2);}
fs.writeFileSync('kassel-city-review.png',canvas.toBuffer('image/png'));
console.log('PASS 529 tiles, bridge connectivity, both deployment-to-objective routes, 5 landmarks, finite balanced Canvas ('+ops+' ops); rendered kassel-city-review.png');
