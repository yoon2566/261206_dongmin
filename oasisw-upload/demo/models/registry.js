/**
 * registry.js — 유닛 id → 3D 모델 빌더 등록소.
 *  카테고리 모듈(models/artillery.js 등)이 import 될 때 register() 를 호출한다.
 *
 *  import {register, build, MODELS} from './registry.js';
 *  register('m109', fname => K.trackedVehicle(K.faction(fname), {...}), {note:'M109A2 155mm 자주곡사포'});
 *  const obj = build('m109', 'nato');   // fitFootprint(≤0.9) 적용된 Object3D
 */
import {fitFootprint} from './kit.js';

/** 등록된 모델: MODELS[id] = {id, builder, meta} */
export const MODELS = {};

/**
 * 모델 등록. builder(factionName: 'nato'|'warsaw') → THREE.Object3D (지면 y=0, 앞 −Z, 칸 단위).
 *  meta: {cat?, note?(실제 모델명), faction?(고정 진영 힌트), ...}
 */
export function register(id, builder, meta = {}) {
  if (MODELS[id]) console.warn('[registry] 중복 등록:', id);
  MODELS[id] = {id, builder, meta};
}

/** 등록된 빌더로 모델 생성 + 발자국 0.9 보정(항공기 제외). 없으면 null */
export function build(id, factionName = 'nato', maxFoot = .9) {
  const m = MODELS[id]; if (!m) return null;
  const obj = m.builder(factionName);
  if (m.meta.cat === 'air' || obj.userData.hover != null) return obj; // 항공기는 배치 측이 position.y = hover
  return fitFootprint(obj, maxFoot);
}

/** 등록 여부 */
export const has = id => !!MODELS[id];
