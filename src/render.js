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
let cache=null,cacheWorld=null,revision=-1;
function terrain(w){
 const c=document.createElement('canvas');c.width=c.height=SIZE*8;
 const g=c.getContext('2d');
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
 const i=y*SIZE+x,t=w.grid[i],p=palettes[t]||palettes[3],r=hash(x,y,w.seed),px=x*8,py=y*8;
 g.fillStyle=p[r<.2?0:r>.8?2:1];g.fillRect(px,py,8,8);
 for(let k=0;k<6;k++){const a=hash(x*8+k,y,w.seed),b=hash(x,y*8+k,w.seed);g.fillStyle=p[k%2?0:2];g.fillRect(px+Math.floor(a*8),py+Math.floor(b*8),k%3===0?2:1,1)}
 if(t>=3&&t!==5&&t!==6&&r>.65){g.fillStyle=p[0];g.fillRect(px+3,py+4,1,3);g.fillRect(px+2,py+3,1,2);g.fillStyle=p[2];g.fillRect(px+4,py+3,1,2)}
 g.fillStyle=p[r>.5?0:2];g.fillRect(px+Math.floor(r*4),py+Math.floor(hash(y,x,w.seed)*4),1,1);
 if(t===5||t===6){
 g.fillStyle=p[0];g.fillRect(px+4,py+2,4,6);
 g.fillStyle=p[2];g.fillRect(px,py,4,4);
 }
 if(t===1){
 const land=(a,b)=>a>=0&&b>=0&&a<SIZE&&b<SIZE&&w.grid[b*SIZE+a]>=2;
 g.fillStyle='#9ac4b6';
 if(land(x,y-1))g.fillRect(px,py,8,1);
 if(land(x,y+1))g.fillRect(px,py+7,8,1);
 if(land(x-1,y))g.fillRect(px,py,1,8);
 if(land(x+1,y))g.fillRect(px+7,py,1,8);
 }
 }
 return c;
}
function plant(ctx,v,x,y,s,r){
 const p=plants[v];if(!p)return;
 const u=Math.max(1,Math.floor(s/5));
 const rect=(color,a,b,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x+a*u,y+b*u,w*u,h*u)};
 rect('#14271955',0,2,6,2);
 if(v===4){
 rect(p[0],2,-4,2,7);rect(p[1],1,-4,2,6);rect(p[1],0,-1,2,2);rect(p[2],4,-2,1,3);return;
 }
 if(v===8){
 rect(p[0],2,0,1,3);rect(p[2],1,-1,3,2);rect('#f4e4a2',2,-1,1,1);return;
 }
 rect('#63472f',2,-1,2,5);
 if(v===3){
 for(let k=0;k<4;k++)rect(p[k%2],2-k,-6+k*2,2+k*2,2);
 rect(p[2],2,-6,1,4);
 }else if(v===6){
 rect(p[0],-2,-3,9,3);rect(p[1],-1,-4,7,3);rect(p[2],0,-4,4,1);
 }else{
 const h=v===7?2:0;
 rect(p[0],-1,-3-h,7,5+h);rect(p[0],0,-5-h,5,7+h);
 rect(p[1],0,-4-h,5,4+h);rect(p[1],-2,-2,3,3);
 rect(p[2],0,-4-h,3,2);rect(p[2],3,-2,2,1);
 for(let k=0;k<7;k++){const a=Math.floor(hash(k,Math.floor(r*1000),v)*5),b=Math.floor(hash(k,v,Math.floor(r*1000))*3);rect(k%2?p[2]:p[0],a,-3-h+b,1,1)}
 if(r>.75)rect('#a5b85c',1,-2,1,1);
 }
}
export function render(ctx,w,camera,width,height,time){
 const s=camera.zoom;
 ctx.imageSmoothingEnabled=false;
 ctx.fillStyle=palettes[0][1];ctx.fillRect(0,0,width,height);
 if(cacheWorld!==w||revision!==(w.revision||0)){
 cache=terrain(w);cacheWorld=w;revision=w.revision||0;
 }
 ctx.drawImage(cache,Math.round(camera.x),Math.round(camera.y),SIZE*s,SIZE*s);
 const left=Math.max(0,Math.floor(-camera.x/s)-2),top=Math.max(0,Math.floor(-camera.y/s)-2);
 const right=Math.min(SIZE,Math.ceil((width-camera.x)/s)+2),bottom=Math.min(SIZE,Math.ceil((height-camera.y)/s)+2);
 const phase=Math.floor(time/550)%19;
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
 const i=y*SIZE+x,t=w.grid[i],r=hash(x,y,w.seed);
 if(t<2&&Math.floor(r*19)===phase){
 ctx.fillStyle='#b6e4df35';
 ctx.fillRect(Math.floor(camera.x+x*s),Math.floor(camera.y+y*s+s/2),Math.max(1,Math.floor(s*.65)),1);
 }
 }
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
 const i=y*SIZE+x,v=w.trees[i];
 if(w.snow?.[i]>0){ctx.fillStyle='rgba(225,240,245,'+(w.snow[i]/15)+')';ctx.fillRect(Math.floor(camera.x+x*s),Math.floor(camera.y+y*s),Math.ceil(s),Math.ceil(s))}
 if(v)plant(ctx,v,Math.floor(camera.x+x*s),Math.floor(camera.y+y*s),s,hash(x,y,w.seed));
 if(v&&s>=8&&Math.floor(time/450+x+y)%5===0){ctx.fillStyle='#c4db8733';ctx.fillRect(Math.floor(camera.x+x*s+s*.4),Math.floor(camera.y+y*s-s*.4),Math.max(1,Math.floor(s/5)),1)}
 }
}