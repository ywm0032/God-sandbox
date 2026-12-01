import {SIZE} from './world.js';
const colors=['#234a72','#397e91','#c4b16b','#628c3b','#467331','#686b66','#c7d4d5'];
export function render(ctx,w,camera,width,height,time){
 const s=camera.zoom;ctx.fillStyle=colors[0];ctx.fillRect(0,0,width,height);
 const left=Math.max(0,Math.floor(-camera.x/s)),top=Math.max(0,Math.floor(-camera.y/s));
 const right=Math.min(SIZE,Math.ceil((width-camera.x)/s)),bottom=Math.min(SIZE,Math.ceil((height-camera.y)/s));
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
 const i=y*SIZE+x,t=w.grid[i],px=Math.floor(camera.x+x*s),py=Math.floor(camera.y+y*s),hash=(Math.imul(i,2654435761)>>>0);
 ctx.fillStyle=colors[t];ctx.fillRect(px,py,Math.ceil(s),Math.ceil(s));
 ctx.fillStyle=hash%2?'#ffffff0c':'#00000013';ctx.fillRect(px+hash%Math.max(1,s),py+(hash>>>8)%Math.max(1,s),Math.max(1,s/4),Math.max(1,s/4));
 if(t<2&&hash%13===Math.floor(time/700)%13){ctx.fillStyle='#ffffff25';ctx.fillRect(px,py+s/2,s/2,1)}
 }
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
 const i=y*SIZE+x,v=w.trees[i];if(!v)continue;
 const px=Math.floor(camera.x+x*s),py=Math.floor(camera.y+y*s),u=Math.max(1,Math.floor(s/5));
 ctx.fillStyle='#00000035';ctx.fillRect(px+u,py+3*u,5*u,2*u);
 ctx.fillStyle='#69492e';ctx.fillRect(px+2*u,py-u,2*u,5*u);
 ctx.fillStyle=['','#315b2a','#597b31','#927b39'][v];ctx.fillRect(px-u,py-3*u,7*u,5*u);ctx.fillRect(px,py-4*u,5*u,7*u);
 ctx.fillStyle=['','#578d3d','#8da849','#c0a052'][v];ctx.fillRect(px,py-3*u,4*u,2*u);ctx.fillRect(px-u,py-u,3*u,2*u);
 }
}