// Mission 3 scene uses the actual terrain grid; decorative geometry never changes rules.
function drawTonkinScene(ctx, grid, cell) {
    const height=grid.length,width=grid[0].length,w=width*cell,h=height*cell;
    const terrain=(x,y)=>grid[y]?.[x]?.terrain ?? 4;
    ctx.save();
    const ocean=ctx.createLinearGradient(0,0,w,h);ocean.addColorStop(0,'#173c50');ocean.addColorStop(.45,'#0c2b3d');ocean.addColorStop(1,'#071d2f');
    ctx.fillStyle=ocean;ctx.fillRect(0,0,w,h);
    // Continuous waves replace isolated square water tiles.
    for(let y=8;y<h;y+=19){ctx.strokeStyle=y%2?'#3c75803b':'#67a6ac36';ctx.lineWidth=1;
        ctx.beginPath();for(let x=0;x<=w;x+=12){const yy=y+Math.sin(x/37+y/28)*3;if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);}ctx.stroke();}
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const id=terrain(x,y),px=x*cell,py=y*cell;
        if(id===4)continue;
        ctx.save();ctx.translate(px,py);ctx.scale(cell/60,cell/60);
        const steel=ctx.createLinearGradient(0,0,60,60);steel.addColorStop(0,'#7d8e91');steel.addColorStop(.5,'#65787d');steel.addColorStop(1,'#52676e');
        ctx.fillStyle=steel;ctx.fillRect(0,0,60,60);
        ctx.strokeStyle='#2c434847';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(60,20);ctx.moveTo(0,40);ctx.lineTo(60,40);ctx.stroke();
        for(const rx of [4,56])for(const ry of [5,55]){ctx.fillStyle='#b2c0b5';ctx.beginPath();ctx.arc(rx,ry,.8,0,Math.PI*2);ctx.fill();}
        if(id===8){
            ctx.fillStyle='#536b72';ctx.fillRect(13,0,34,60);ctx.strokeStyle='#e3c375';ctx.lineWidth=1.8;
            ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(13,60);ctx.moveTo(47,0);ctx.lineTo(47,60);ctx.stroke();
            if(y%3===0){ctx.fillStyle='#d6d9c1';ctx.beginPath();ctx.moveTo(30,13);ctx.lineTo(23,24);ctx.lineTo(27,24);ctx.lineTo(27,35);ctx.lineTo(33,35);ctx.lineTo(33,24);ctx.lineTo(37,24);ctx.closePath();ctx.fill();}
        }else if(id===1){
            ctx.fillStyle='#273f4166';ctx.fillRect(7,10,48,43);
            for(const [bx,by,bw,bh]of [[8,7,23,20],[34,9,17,28],[10,32,21,18]]){
                ctx.fillStyle='#6e7650';ctx.fillRect(bx,by,bw,bh);ctx.strokeStyle='#c1b584';ctx.lineWidth=1;ctx.strokeRect(bx,by,bw,bh);
                ctx.beginPath();ctx.moveTo(bx+3,by+3);ctx.lineTo(bx+bw-3,by+bh-3);ctx.moveTo(bx+bw-3,by+3);ctx.lineTo(bx+3,by+bh-3);ctx.stroke();
            }
            ctx.fillStyle='#303d33';ctx.beginPath();ctx.arc(43,46,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#b1ac77';ctx.stroke();
        }else if(id===2){
            ctx.fillStyle='#233c4366';ctx.beginPath();ctx.ellipse(32,35,22,17,0,0,Math.PI*2);ctx.fill();
            ctx.fillStyle='#3b525d';ctx.beginPath();ctx.arc(30,32,20,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c0ccc2';ctx.lineWidth=1;ctx.stroke();
            ctx.fillStyle='#829391';ctx.beginPath();ctx.roundRect(17,22,26,22,5);ctx.fill();ctx.strokeStyle='#3a5156';ctx.stroke();
            ctx.fillStyle='#2b4048';ctx.fillRect(25,3,4,26);ctx.fillRect(32,3,4,26);ctx.fillStyle='#b2c0b7';ctx.fillRect(25,3,.9,24);ctx.fillRect(32,3,.9,24);
            ctx.fillStyle='#384a47';ctx.fillRect(24,36,12,5);
            ctx.strokeStyle='#d2ba74';ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(30,32,24,.1,Math.PI-.1);ctx.stroke();ctx.setLineDash([]);
        }else if(id===3){
            ctx.fillStyle='#253d4566';ctx.fillRect(10,12,47,45);
            ctx.fillStyle='#8c9e9c';ctx.beginPath();ctx.roundRect(6,5,46,46,3);ctx.fill();ctx.strokeStyle='#c5d0c8';ctx.lineWidth=1;ctx.stroke();
            ctx.fillStyle='#6b8488';ctx.fillRect(11,10,36,35);ctx.strokeStyle='#536c73';ctx.strokeRect(11,10,36,35);
            ctx.fillStyle='#244953';for(let i=0;i<3;i++){ctx.fillRect(14+i*11,12,7,6);ctx.fillStyle='#8ab8b4';ctx.fillRect(14+i*11,12,7,1);ctx.fillStyle='#244953';}
            ctx.fillStyle='#4a6167';ctx.fillRect(16,25,24,12);ctx.strokeStyle='#a5b6ac';for(let yy=27;yy<36;yy+=3){ctx.beginPath();ctx.moveTo(18,yy);ctx.lineTo(38,yy);ctx.stroke();}
        }else if(id===5){
            ctx.fillStyle='#3d4c4d';ctx.fillRect(14,1,32,58);ctx.strokeStyle='#ddb46c';ctx.lineWidth=3;
            ctx.beginPath();ctx.moveTo(20,2);ctx.lineTo(20,58);ctx.moveTo(40,2);ctx.lineTo(40,58);ctx.stroke();ctx.lineWidth=2;
            for(let yy=7;yy<58;yy+=8){ctx.beginPath();ctx.moveTo(20,yy);ctx.lineTo(40,yy);ctx.stroke();}
            ctx.fillStyle='#e8d38a';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.fillText('BOARD',30,54);
        }else if(id===6){
            ctx.fillStyle='#30464f';ctx.beginPath();ctx.roundRect(8,7,44,45,3);ctx.fill();ctx.strokeStyle='#a3b2af';ctx.stroke();
            ctx.fillStyle='#687e82';ctx.fillRect(12,11,36,5);ctx.fillRect(12,42,36,5);ctx.strokeStyle='#293d44';ctx.lineWidth=3;
            ctx.beginPath();ctx.moveTo(16,17);ctx.lineTo(43,42);ctx.moveTo(43,17);ctx.lineTo(16,42);ctx.stroke();
            ctx.fillStyle='#d1b577';for(let i=0;i<5;i++)ctx.fillRect(12+i*7,12,4,3);
        }else if(id===7){
            ctx.fillStyle='#394746';ctx.fillRect(10,23,42,29);
            for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#b5a77f':'#c4b58a';ctx.beginPath();ctx.roundRect(5+i*10,30,12,7,2);ctx.fill();ctx.strokeStyle='#716847';ctx.stroke();}
            ctx.strokeStyle='#25312e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(30,30);ctx.lineTo(30,9);ctx.stroke();ctx.fillStyle='#61714b';ctx.fillRect(25,23,10,9);
        }
        // Hull edge and guard rails follow the real playable tile outline.
        const edges=[[0,-1,0,3,60,3],[0,1,0,57,60,57],[-1,0,3,0,3,60],[1,0,57,0,57,60]];
        for(const [dx,dy,x1,y1,x2,y2]of edges)if(terrain(x+dx,y+dy)===4){
            ctx.strokeStyle='#123345';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
            ctx.strokeStyle='#c1d0c8';ctx.lineWidth=1.5;ctx.stroke();
            ctx.fillStyle='#e8dcaa';for(const t of [.15,.5,.85])ctx.fillRect(x1+(x2-x1)*t-1,y1+(y2-y1)*t-1,2,2);
        }
        ctx.restore();
    }
    // Quiet cartographic labels remain in water, clear of tactical units.
    ctx.fillStyle='#c7e1da';ctx.font='bold '+Math.max(10,cell*.2)+'px sans-serif';ctx.textAlign='left';ctx.fillText('GULF OF TONKIN',cell*.35,cell*.65);
    ctx.fillStyle='#7facb4';ctx.font=Math.max(8,cell*.15)+'px sans-serif';ctx.fillText('함상 방어 작전 · 가상 전술 시나리오',cell*.35,cell*.98);
    ctx.strokeStyle='#9ac2c1';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(w-cell*.5,cell*.4);ctx.lineTo(w-cell*.5,cell*1.2);ctx.stroke();ctx.fillStyle='#dce8d7';ctx.textAlign='center';ctx.fillText('N',w-cell*.5,cell*.3);
    ctx.restore();
}

function drawTonkinTacticalGrid(ctx,grid,cell){
    ctx.save();ctx.strokeStyle='#d2e5d522';ctx.lineWidth=.6;
    for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++)if(grid[y][x].terrain!==4)ctx.strokeRect(x*cell+.5,y*cell+.5,cell-1,cell-1);
    ctx.restore();
}
