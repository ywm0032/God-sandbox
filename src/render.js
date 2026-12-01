import {SIZE} from './world.js';
import {hash} from './noise.js';
const palettes=[
 ['#203e60','#244a70','#28547a'],['#367a89','#3e8994','#4997a0'],
 ['#bda567','#cbb477','#d5c18a'],['#638b3d','#719846','#7da34b'],
 ['#426a35','#507b3c','#5b8541'],['#666b67','#777d77','#898d83'],
 ['#b9c8cb','#d0dadd','#e1e8e6'],['#b78b48','#c69b55','#d6ad68'],
 ['#53684a','#62794d','#73864f'],['#9a9849','#aaa454','#b7ad60'],
 ['#82938a','#95a398','#a7b3a7'],['#32663b','#3b7844','#49894a'],
 ['#79a64d','#89b65b','#98bf65']
];
const plants=[
 null,['#294d28','#477936','#76a34a'],['#254e30','#356c39','#61934b'],
 ['#314f49','#4c7466','#88a29a'],['#39664a','#538c5c','#79a66c'],
 ['#354c35','#657d43','#9b9c55'],['#66602d','#96903f','#c0b75c'],
 ['#174c36','#287544','#55a451'],['#416f36','#75a64c','#e2c46d']
];

const detail=16,chunk=32;
let cacheWorld=null,revision=-1,cache=new Map();
const land=(w,x,y)=>x>=0&&y>=0&&x<SIZE&&y<SIZE&&w.grid[y*SIZE+x]>=2;
function terrain(w,cx,cy){
 const c=document.createElement('canvas');c.width=c.height=chunk*detail;const g=c.getContext('2d');
 for(let y=cy*chunk;y<Math.min(SIZE,(cy+1)*chunk);y++)for(let x=cx*chunk;x<Math.min(SIZE,(cx+1)*chunk);x++){
 const i=y*SIZE+x,t=w.grid[i],p=palettes[t]||palettes[3],r=hash(x,y,w.seed),px=(x%chunk)*detail,py=(y%chunk)*detail;
 g.fillStyle=p[1];g.fillRect(px,py,detail,detail);
 const n=w.elevation[Math.max(0,y-1)*SIZE+x],west=w.elevation[y*SIZE+Math.max(0,x-1)],shade=Math.max(-.19,Math.min(.19,(w.elevation[i]-(n+west)/2)/100));
 if(t>=2){g.fillStyle=shade>0?'rgba(255,245,205,'+shade+')':'rgba(15,23,30,'+(-shade)+')';g.fillRect(px,py,detail,detail)}
 for(let k=0;k<24;k++){const a=Math.floor(hash(x*31+k,y,w.seed)*detail),b=Math.floor(hash(x,y*31+k,w.seed)*detail);g.globalAlpha=.35+hash(k,x+y,w.seed)*.4;g.fillStyle=p[k%2?0:2];g.fillRect(px+a,py+b,Math.min(detail-a,k%5===0?3:1),1)}g.globalAlpha=1;
 if(t>=3&&t!==5&&t!==6){for(let k=0;k<3;k++){const a=2+Math.floor(hash(x+k,y,w.seed+8)*11),b=3+Math.floor(hash(x,y+k,w.seed+9)*10);g.fillStyle=p[0];g.fillRect(px+a,py+b,1,2);g.fillStyle=p[2];g.fillRect(px+a+1,py+b-1,1,2)}}
 if(t===5||t===6){g.fillStyle=p[0];g.fillRect(px+9,py+5,5,9);g.fillStyle=p[2];g.fillRect(px+4,py+3,5,2);g.fillRect(px+3,py+5,2,6)}
 if(t<2){g.fillStyle='#8bb9b040';if(land(w,x,y-1))g.fillRect(px,py,detail,2);if(land(w,x,y+1))g.fillRect(px,py+14,detail,2);if(land(w,x-1,y))g.fillRect(px,py,2,detail);if(land(w,x+1,y))g.fillRect(px+14,py,2,detail)}
 }return c;
}
function plant(g,v,x,y,s,r,time){
 const p=plants[v];if(!p)return;const u=s/12,wind=Math.round(Math.sin(time*.0018+r*8)*1.2);
 g.save();g.translate(x,y);g.scale(u,u);
 const rect=(color,a,b,w,h)=>{g.fillStyle=color;g.fillRect(a,b,w,h)};
 rect('#14201944',4,9,10,3);rect('#14201933',7,12,9,2);
 if(v===8){rect(p[0],5,4,1,7);rect(p[1],3,7,3,1);rect(p[2],4+wind,2,3,3);rect('#f7e6a0',5+wind,3,1,1);g.restore();return}
 if(v===4){rect(p[0],4,1,4,10);rect(p[1],5,1,2,9);rect(p[1],2,5,3,2);rect(p[2],8,4,2,4);g.restore();return}
 rect('#493b29',5,2,3,9);rect('#98734b',5,3,1,7);
 const tall=v===3||v===7?3:0;
 for(let row=0;row<10+tall;row++){const dy=row-8-tall,half=v===3?Math.min(5,1+Math.floor(row/2)):Math.min(6,2+Math.min(row,9+tall-row));const sway=Math.round(wind*(1-row/(10+tall)));rect(p[0],6-half+sway,dy,half*2,1);rect(p[1],6-half+sway+1,dy,Math.max(1,half*2-3),1);if(row%2===0)rect(p[2],6-half+sway+1,dy,Math.max(1,half-1),1)}
 for(let k=0;k<14;k++){const a=2+Math.floor(hash(k,Math.floor(r*1000),v)*7),b=-5-tall+Math.floor(hash(k,v,Math.floor(r*1000))*6);rect(k%2?p[2]:p[0],a+wind,b,1,1)}
 g.restore();
}
export function render(ctx,w,camera,width,height,time){
 const s=camera.zoom;ctx.imageSmoothingEnabled=false;ctx.fillStyle=palettes[0][1];ctx.fillRect(0,0,width,height);
 if(cacheWorld!==w||revision!==(w.revision||0)){cache.clear();cacheWorld=w;revision=w.revision||0}
 const left=Math.max(0,Math.floor(-camera.x/s)-2),top=Math.max(0,Math.floor(-camera.y/s)-2),right=Math.min(SIZE,Math.ceil((width-camera.x)/s)+2),bottom=Math.min(SIZE,Math.ceil((height-camera.y)/s)+2);
 for(let cy=Math.floor(top/chunk);cy<Math.ceil(bottom/chunk);cy++)for(let cx=Math.floor(left/chunk);cx<Math.ceil(right/chunk);cx++){const key=cx+':'+cy;if(!cache.has(key)){if(cache.size>=120)cache.delete(cache.keys().next().value);cache.set(key,terrain(w,cx,cy))}const n=Math.min(chunk,SIZE-cx*chunk),m=Math.min(chunk,SIZE-cy*chunk);ctx.drawImage(cache.get(key),0,0,n*detail,m*detail,camera.x+cx*chunk*s,camera.y+cy*chunk*s,n*s,m*s)}
 const u=Math.max(.35,s/detail);
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
 const i=y*SIZE+x,t=w.grid[i],r=hash(x,y,w.seed),px=camera.x+x*s,py=camera.y+y*s;
 if(t<2){const phase=(time*.0006+r*.3+x*.09+y*.06)%1;ctx.fillStyle='rgba(166,219,225,'+(.07+.12*Math.sin(phase*Math.PI))+')';if(r>.62)ctx.fillRect(px+s*.12,py+s*phase,s*.48,u);
 const wave=(time*.00085+r*.2)%1,offset=(1-wave)*s*.32;ctx.fillStyle='rgba(220,246,235,'+(Math.sin(wave*Math.PI)*.65)+')';if(land(w,x,y-1))ctx.fillRect(px,py+offset,s,u);if(land(w,x,y+1))ctx.fillRect(px,py+s-offset-u,s,u);if(land(w,x-1,y))ctx.fillRect(px+offset,py,u,s);if(land(w,x+1,y))ctx.fillRect(px+s-offset-u,py,u,s)}
 else if(s>=8&&r>.72&&t!==5&&t!==6){const sway=Math.sin(time*.0018+x*.3+y*.2)*u;ctx.fillStyle='#c5d98a66';ctx.fillRect(px+s*.45+sway,py+s*.65,u,u*2)}
 if(w.snow?.[i]>0){ctx.fillStyle='rgba(225,240,245,'+(w.snow[i]/15)+')';ctx.fillRect(px,py,s,s)}
 }
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){const v=w.trees[y*SIZE+x];if(v)plant(ctx,v,camera.x+x*s,camera.y+y*s,s,hash(x,y,w.seed),time)}
}
