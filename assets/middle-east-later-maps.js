// Finish the remaining Middle East mission terrain without changing objectives or events.
(function(){
 function blank(){return Array.from({length:23},()=>Array(23).fill(0));}
 function line(g,x1,y1,x2,y2){if(x1!==x2&&y1!==y2)throw Error('Road must be orthogonal');for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)g[y][x]=g[y][x]===4?5:8;}
 function bases(g){for(const y of [2,20])line(g,5,y,17,y);line(g,11,0,11,3);line(g,11,19,11,22);}
 const golan=blank();
 for(let y=5;y<=17;y++)for(const x of [3,4,7,8,14,15,18,19])if((y+x)%5!==0)golan[y][x]=2;
 for(let y=7;y<=15;y++)for(let x=9;x<=13;x++)if(y%4!==3&&x!==11)golan[y][x]=2;
 for(const x of [5,11,17])line(golan,x,2,x,20);for(const y of [7,11,15])line(golan,5,y,17,y);bases(golan);
 for(const [x,y]of [[9,8],[10,8],[12,14],[13,14],[6,12],[16,10]])golan[y][x]=3;
 MAPS.middle_east_1973_3.data=golan;
 const bridgehead=blank();for(let y=9;y<=10;y++)for(let x=0;x<23;x++)bridgehead[y][x]=4;
 for(const y of [8,11])for(let x=0;x<23;x++)bridgehead[y][x]=2;
 for(const x of [5,17])line(bridgehead,x,0,x,22);for(const y of [2,7,12,16,20])line(bridgehead,5,y,17,y);bases(bridgehead);
 for(const [x,y]of [[7,12],[8,12],[14,12],[15,12],[8,13],[14,13],[6,6],[16,6]])if(bridgehead[y][x]!==8)bridgehead[y][x]=3;
 // Two compact settlements immediately behind the crossing exits, kept off the road.
 for(const [x,y]of [[6,13],[7,13],[15,13],[16,13]])bridgehead[y][x]=3;
 MAPS.middle_east_1973_4.data=bridgehead;
 const final=blank();for(let y=6;y<=16;y++)for(let x=7;x<=15;x++)final[y][x]=3;
 for(const x of [5,11,17])line(final,x,0,x,22);for(const y of [2,7,11,15,20])line(final,5,y,17,y);bases(final);
 for(const [x,y]of [[9,10],[10,10],[12,12],[13,12]])final[y][x]=0;
 for(let y=5;y<=17;y++)for(const x of [2,3,19,20])if(y%4!==0)final[y][x]=2;
 MAPS.middle_east_1973_5.data=final;
 window.middleEastLaterMaps={missions:[3,4,5]};
})();
