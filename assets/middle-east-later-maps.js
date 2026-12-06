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
 const bridgehead=blank();
 function fill(x1,y1,x2,y2,tile){
  for(let y=y1;y<=y2;y++)bridgehead[y].fill(tile,x1,x2+1);
 }
 // Western crossing runs through a dock village; the eastern route is exposed desert.
 fill(2,6,4,8,3);fill(6,7,8,9,3);
 fill(2,12,4,14,3);fill(6,12,8,13,3);
 fill(9,5,13,7,2);fill(10,14,14,16,2);fill(18,15,22,18,2);
 fill(15,7,16,7,7);fill(18,7,19,7,7);
 fill(16,13,16,14,6);fill(18,13,18,14,6);
 const canalBank=[10,10,10,10,9,9,9,9,10,10,11,11,11,11,10,10,9,8,8,8,8,8,8];
 canalBank.forEach((y,x)=>fill(x,y,x,y+2,4));
 for(const x of [5,17])line(bridgehead,x,2,x,20);
 line(bridgehead,5,5,17,5);line(bridgehead,5,17,17,17);
 bases(bridgehead);
 MAPS.middle_east_1973_4.data=bridgehead;
 const final=blank();for(let y=6;y<=16;y++)for(let x=7;x<=15;x++)final[y][x]=3;
 for(const x of [5,11,17])line(final,x,0,x,22);for(const y of [2,7,11,15,20])line(final,5,y,17,y);bases(final);
 for(const [x,y]of [[9,10],[10,10],[12,12],[13,12]])final[y][x]=0;
 for(let y=5;y<=17;y++)for(const x of [2,3,19,20])if(y%4!==0)final[y][x]=2;
 MAPS.middle_east_1973_5.data=final;
 window.middleEastLaterMaps={missions:[3,4,5]};
})();
