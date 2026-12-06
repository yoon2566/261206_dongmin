// User supplied FV/Flakpanzer blueprint: long tracked hull, separate side guns,
// broad turret and the rectangular rear search-radar panel.
function drawBlueprintGepard(ctx,cx,cy,size,facing){
 ctx.save();ctx.translate(cx,cy);ctx.scale(size/26,size/26);ctx.rotate(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[facing]||0);
 const {r,l,e,p,g}=skirmishModelTools(ctx),ink='#29372e',dark='#48543e',base='#788164',hi='#a5ae8b';
 e(2,5,25,32,'#10251d55');
 for(const x of [-24,17]){r(x,-30,7,61,ink);for(let y=-29;y<31;y+=2.5){r(x,y,7,1.3,'#77806b');l(x,y,x+7,y,'#a0a68e',.35);}for(let y=-25;y<30;y+=8.2){e(x+3.5,y,2.8,3.8,dark);e(x+3.5,y,1.3,1.8,base);}}
 p([[-14,-32],[14,-32],[20,-24],[20,28],[15,32],[-15,32],[-20,28],[-20,-24]],g(-20,0,20,0,[dark,base,hi,base,dark]));
 p([[-14,-31],[14,-31],[18,-23],[-18,-23]],hi);l(-14,-28,13,-28,dark,.7);
 for(const x of [-20,16]){r(x,-25,4,53,base);l(x,-24,x,27,hi,.7);for(const y of [-17,7,22]){r(x,y,4,2,dark);l(x,y,x+4,y,hi,.45);}}
 p([[-17,-22],[-7,-24],[-1,-18],[-7,-11],[-17,-13]],'#58684c');p([[7,16],[18,12],[18,27],[11,28]],'#536249');
 e(-9,-23,4.1,3.5,dark);e(-9,-23,3.3,2.8,base);l(-11,-23,-7,-23,hi,.5);
 r(-13,17,26,12,dark);for(let y=18;y<29;y+=1.6)l(-12,y,12,y,'#929f7e',.65);l(0,17,0,29,ink,.7);
 for(const x of [-15,12]){r(x,-28,3,3,ink);r(x+.4,-27.7,2.2,1.2,'#d4d0ad');r(x,29,3,2,'#9c6553');}
 // Turret ring and long, faceted turret with ammunition housings on both flanks.
 e(0,0,14,14,ink);p([[-10,-15],[10,-15],[16,-9],[16,10],[10,16],[-10,16],[-16,10],[-16,-9]],g(-16,0,16,0,[dark,base,hi,base,dark]));
 p([[-8,-13],[8,-13],[12,-7],[11,10],[7,12],[-9,11],[-12,5],[-12,-7]],base);
 p([[-14,-8],[-10,-10],[-10,11],[-14,8]],'#516144');p([[10,-10],[14,-8],[14,8],[10,11]],dark);
 e(-6,2,4.3,4.8,ink);e(-6,2,3.6,4,hi);e(-6,2,2.8,3.2,base);l(-8,2,-4,2,dark,.6);
 e(5,3,3.2,3.7,dark);e(5,3,2.5,3,base);r(1,-11,6,3,ink);r(2,-10.7,4,.8,'#859b87');
 // Front tracking radar sits on the turret centreline, not on a gun barrel.
 r(-3,-19,6,5,dark);e(0,-18,3.3,2,ink);e(0,-18.5,2.8,1.4,'#a8b295');
 for(const x of [-18,18]){
  r(x-3,-8,6,17,ink);r(x-2.3,-7,4.6,15,base);l(x-1.5,-6,x-1.5,6,hi,.7);
  r(x-1.8,-20,3.6,14,dark);r(x-1.1,-38,2.2,20,ink);l(x-.4,-36,x-.4,-12,hi,.5);r(x-1.5,-40,3,3,ink);r(x-2,-15,4,3,'#8b9679');
 }
 // Rear radar mast and wide rectangular panel with a subdued mesh.
 r(-2,12,4,11,ink);l(-.6,13,-.6,21,hi,.8);p([[-12,20],[12,20],[14,23],[13,28],[-13,28],[-14,23]],ink);r(-12,21,24,6,'#8d987b');
 for(let x=-10;x<12;x+=3)l(x,21.5,x,26.5,'#65755c',.4);for(const y of [23,25])l(-11,y,11,y,'#68785f',.45);l(-11,21,11,21,'#b4bda0',.7);
 l(12,9,19,34,ink,.55);e(12,9,1,1,dark);ctx.restore();
}
(function(){
 const previous=drawCampaignAirDefenseModel;
 drawCampaignAirDefenseModel=function(ctx,x,y,s,facing,profile){if(profile===CAMPAIGN_AA_PROFILES.gepard)return drawBlueprintGepard(ctx,x,y,s,facing);return previous(...arguments);};
 unitModelRegistry.register('gepard-user-blueprint',740,function(ctx,x,y,s,u){if(u?.type!=='coalition_gepard')return false;drawColdWarAirDefense(ctx,x,y,s,u.id===-999?'up':u.facing||'up',u.type);return true;});
})();
