// Explicit priorities replace wrapper chains for migrated model families.
const unitModelRegistry=(()=>{
 const models=new Map();
 return Object.freeze({
  register(id,priority,draw){if(models.has(id))throw new Error('Duplicate unit model: '+id);models.set(id,{id,priority,draw});},
  draw(...args){for(const model of [...models.values()].sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)))if(model.draw(...args))return true;return false;},
  drawBelow(priority,...args){for(const model of [...models.values()].filter(m=>m.priority<priority).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)))if(model.draw(...args))return true;return false;},
  ids(){return [...models.keys()];}
 });
})();
const registryModelFallback=drawRestoredCampaignModel;
drawRestoredCampaignModel=function(...args){return unitModelRegistry.draw(...args)||registryModelFallback(...args);};
