const fs=require('fs'),assert=require('assert/strict');
const before=JSON.parse(fs.readFileSync('tmp/skill-art-audit-before.json','utf8'));
const after=JSON.parse(fs.readFileSync('tmp/skill-art-audit-after.json','utf8'));
const corrections=JSON.parse(fs.readFileSync('assets/skill-art-corrections-data.json','utf8'));
assert.equal(after.length,before.length);
let changed=0;
for(const row of after){
 const old=before.find(r=>r.name===row.name&&r.context===row.context);assert.ok(old,row.name);
 assert.ok(row.image&&fs.existsSync(row.image),row.name+' image missing');
 const independentlyUpdatedAmbush=row.name==='기습 공격'&&row.image==='assets/skill-vn-ambush-v2-model.svg'&&fs.readFileSync('assets/vietnam-phase-skills.js','utf8').includes(row.image);
 const expected=corrections[row.name]?.image||(independentlyUpdatedAmbush?row.image:old.image);assert.equal(row.image,expected,row.name);
 if(corrections[row.name]&&row.image!==old.image)changed++;
 const desc=row.name==='프랑스 기동정찰 지원'?old.description.replace('정찰차 2대','정찰대 2개'):old.description;
 assert.equal(row.description,desc,row.name+' effect description changed unexpectedly');
 const svg=fs.readFileSync(row.image,'utf8'),ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 const references=[...svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g)].map(m=>m[1]);
 for(const id of references)assert.ok(ids.includes(id),row.name+' unresolved SVG reference '+id);
 assert.equal(new Set(ids).size,ids.length,row.name+' duplicated SVG IDs');
}
assert.equal(changed,Object.keys(corrections).length);
console.log(`PASS: ${after.length} encyclopedia entries, ${changed} corrected images, all image files/SVG references and IDs, unchanged effects except recon wording`);
