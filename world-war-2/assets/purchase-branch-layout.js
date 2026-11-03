// Purchase grouping is a UI classification; physical movement/target categories stay unchanged.
function getUnitPurchaseBranch(type){const d=UNITS[type];if(!d)return null;if(d.purchaseCategory==='supply')return 'supply';if(['aa_vehicle','m163','shilka','zsu57','m42a1','nva_vintage_aa'].includes(type))return 'artillery';return d.purchaseCategory||d.category;}
for(const [type,d]of Object.entries(UNITS)){const branch=getUnitPurchaseBranch(type);if(branch&&branch!==d.category)d.purchaseCategory=branch;}
const purchaseBranchOrganize=organizePurchaseButtons;
organizePurchaseButtons=function(...args){const panel=document.querySelector('.buy-section');if(panel){for(const b of panel.querySelectorAll('.buy-btn')){const branch=getUnitPurchaseBranch(b.dataset.unitType),target=document.getElementById('purchase-panel-'+branch);if(target&&b.parentElement!==target)target.appendChild(b);}const heading=document.querySelector('#purchase-panel-artillery .buy-category-title');if(heading)heading.textContent='포병 · 대공포 · 대공차량';}return purchaseBranchOrganize(...args);};
organizePurchaseButtons();
