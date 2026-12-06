// map3d.html 안에서 import 해서 쓰는 GLB 내보내기 도구 (개발용)
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export async function exportMap(api, key, save = true) {
  const grp = api.group; grp.updateMatrixWorld(true);
  const byMat = new Map(), m4 = new THREE.Matrix4(), col = new THREE.Color(), insts = [];
  let skipped = 0;
  const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const add = (mat, g) => { const k = mat.uuid; if (!byMat.has(k)) byMat.set(k, { mat, geos: [] }); byMat.get(k).geos.push(g); };
  const clean = (g, mat) => {
    g = g.clone(); const keep = mat.map ? ['position', 'normal', 'uv', 'color'] : ['position', 'normal', 'color'];
    for (const a of Object.keys(g.attributes)) if (!keep.includes(a)) g.deleteAttribute(a);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (mat.map && !g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!mat.vertexColors && g.attributes.color) g.deleteAttribute('color');
    return g;
  };
  const prep = (g, mat) => {
    g = clean(g, mat); if (g.index) g = g.toNonIndexed();
    const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(1), src = g.attributes.color;
    if (src) for (let i = 0; i < n; i++) { c[i * 3] = src.getX(i); c[i * 3 + 1] = src.getY(i); c[i * 3 + 2] = src.getZ(i); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  };
  grp.traverse(o => {
    if (!o.isMesh) return;
    if (o.isSkinnedMesh || Array.isArray(o.material) || o.material.visible === false || !vis(o) || o.material.isShaderMaterial) { skipped++; return; }
    if (o.material.transparent && o.material.opacity < 0.05) { skipped++; return; }
    if (o.isInstancedMesh && o.count > 1) insts.push(o);
    else if (o.isInstancedMesh) { if (o.count < 1) return; o.getMatrixAt(0, m4); const g = prep(o.geometry, o.material); g.applyMatrix4(m4.clone().premultiply(o.matrixWorld)); add(o.material, g); }
    else { const g = prep(o.geometry, o.material); g.applyMatrix4(o.matrixWorld); add(o.material, g); }
  });
  const root = new THREE.Group(); root.name = 'map_' + key;
  let verts = 0, instCount = 0, instMeshes = 0;
  for (const { mat, geos } of byMat.values()) {
    let mg; try { mg = mergeGeometries(geos); } catch (e) { mg = null; }
    if (!mg) { skipped += geos.length; continue; }
    const ca = mg.attributes.color.array; let allW = true;
    for (let i = 0; i < ca.length; i++) if (Math.abs(ca[i] - 1) > 1e-3) { allW = false; break; }
    const m2 = mat.clone(); if (allW) { mg.deleteAttribute('color'); m2.vertexColors = false; } else m2.vertexColors = true;
    mg = mergeVertices(mg, 1e-4); verts += mg.attributes.position.count;
    const mesh = new THREE.Mesh(mg, m2); mesh.name = 'm' + root.children.length; root.add(mesh);
  }
  for (const o of insts) {
    const g = clean(o.geometry, o.material), buckets = new Map();
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m4); const wm = m4.clone().premultiply(o.matrixWorld);
      let k2 = 'w', c = null;
      if (o.instanceColor) {
        o.getColorAt(i, col); const s = col.clone().convertLinearToSRGB(), q = v => Math.round(v * 8) / 8;
        const qs = new THREE.Color(q(s.r), q(s.g), q(s.b)).convertSRGBToLinear(); c = [qs.r, qs.g, qs.b]; k2 = [q(s.r), q(s.g), q(s.b)].join(',');
      }
      if (!buckets.has(k2)) buckets.set(k2, { c, ms: [] }); buckets.get(k2).ms.push(wm);
    }
    for (const { c, ms } of buckets.values()) {
      const m2 = o.material.clone(); if (c) m2.color.multiply(new THREE.Color(c[0], c[1], c[2]));
      const im = new THREE.InstancedMesh(g, m2, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m));
      im.name = 'i' + instMeshes++; root.add(im); instCount += ms.length;
    }
    verts += g.attributes.position.count;
  }
  const buf = await new GLTFExporter().parseAsync(root, { binary: true });
  if (save) await fetch('http://127.0.0.1:8792/?name=map_' + key + '.glb', { method: 'POST', body: buf });
  const tiles = [];
  for (let z = 0; z < api.H; z++) { const row = []; for (let x = 0; x < api.W; x++) { const t = api.tileInfo(x, z), c = api.tileCenter(x, z); row.push([t.id, t.passable ? 1 : 0, t.defense, t.moveCost, +c.y.toFixed(3), t.name]); } tiles.push(row); }
  const c00 = api.tileCenter(0, 0), c11 = api.tileCenter(1, 1);
  return { key, W: api.W, H: api.H, theme: api.theme, themeLabel: api.themeLabel, origin: [+c00.x.toFixed(4), +c00.z.toFixed(4)], step: [+(c11.x - c00.x).toFixed(4), +(c11.z - c00.z).toFixed(4)], tiles, verts, skipped, instCount, instMeshes, bytes: buf.byteLength };
}
