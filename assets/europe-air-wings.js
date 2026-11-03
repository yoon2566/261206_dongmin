// Additional fixed-wing choices for both Europe factions; existing models and costs retained.
(function(){for(const [side,types]of Object.entries({nationalist:['f4_phantom','b52'],people:['mig21','il28']}))for(const type of types)if(!EXTENDED_ROSTERS.europe_total_war[side].includes(type))EXTENDED_ROSTERS.europe_total_war[side].push(type);organizePurchaseButtons();})();
