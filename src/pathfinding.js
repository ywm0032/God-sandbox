import {SIZE} from './world.js';
const walk=(w,x,y)=>x>=0&&y>=0&&x<SIZE&&y<SIZE&&[2,3,4,7,8,9,10,11,12].includes(w.grid[y*SIZE+x]);
export function route(w,x,y,tx,ty){
 x=Math.floor(x);y=Math.floor(y);tx=Math.floor(tx);ty=Math.floor(ty);
 if(!walk(w,x,y))return [];
 const start=y*SIZE+x,queue=[start],prev=new Map([[start,-1]]);
 let end=start,best=Infinity;
 for(let k=0;k<queue.length&&k<SIZE*SIZE;k++){
 const i=queue[k],a=i%SIZE,b=Math.floor(i/SIZE),d=Math.abs(a-tx)+Math.abs(b-ty);
 if(d<best){best=d;end=i}if(d===0)break;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,ny=b+dy,j=ny*SIZE+nx;if(walk(w,nx,ny)&&!prev.has(j)){prev.set(j,i);queue.push(j)}}
 }
 const out=[];while(end!==start){out.push({x:end%SIZE+.5,y:Math.floor(end/SIZE)+.5});end=prev.get(end)}return out.reverse();
}
