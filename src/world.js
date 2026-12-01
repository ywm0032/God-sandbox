import {hash,fractal} from './noise.js';
export let SIZE=160;
export function setSize(n){if(![80,160,240,320].includes(n))throw Error('Unsupported world size');SIZE=n;}
export const tiles=['Ocean','Shallow','Sand','Grass','Forest','Rock','Snow','Desert','Swamp','Savanna','Tundra','Jungle','Meadow'];
export const vegetation=[0,0,0,1,2,0,0,4,5,6,3,7,8];
export function random(seed){
 let n=seed>>>0;
 return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
}
export function generate(seed,size=SIZE){setSize(size);
 const grid=new Uint8Array(SIZE*SIZE),trees=new Uint8Array(grid.length);
 const elevation=new Uint8Array(grid.length),moisture=new Uint8Array(grid.length);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
 const i=y*SIZE+x,u=x/SIZE,v=y/SIZE;
 const warpX=fractal(u*4,v*4,seed+15)-.5;
 const warpY=fractal(u*4,v*4,seed+31)-.5;
 const distance=Math.hypot((u-.5)*2+warpX*.35,(v-.5)*2+warpY*.35);
 const h=fractal(u*5+warpX,v*5+warpY,seed)*.9+.35-distance*.65;
 const wet=fractal(u*6,v*6,seed+77);
 const temp=1-Math.abs(v-.5)*1.2-h*.35+(fractal(u*3,v*3,seed+93)-.5)*.4;
 elevation[i]=Math.round(Math.max(0,Math.min(1,h))*255);
 moisture[i]=Math.round(wet*255);
 let t;
 if(h<.29)t=0;
 else if(h<.35)t=1;
 else if(h<.39)t=2;
 else if(h>.76)t=6;
 else if(h>.66)t=5;
 else if(temp<.32)t=10;
 else if(wet<.34)t=7;
 else if(wet<.43)t=9;
 else if(wet>.65&&h<.49)t=8;
 else if(wet>.60&&temp>.53)t=11;
 else if(wet>.52)t=4;
 else if(wet>.47)t=12;
 else t=3;
 grid[i]=t;
 const density=[0,0,0,.035,.28,0,0,.025,.16,.065,.035,.36,.09][t];
 if(hash(x,y,seed+201)<density)trees[i]=vegetation[t];
 }
 return {size:SIZE,seed,grid,trees,elevation,moisture,day:0};
}
export function paint(world,x,y,type,radius=2){
 if(!Number.isInteger(type)||type<0||type>=tiles.length)return;
 for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
 const a=x+dx,b=y+dy;
 if(a<0||b<0||a>=SIZE||b>=SIZE||dx*dx+dy*dy>radius*radius)continue;
 const i=b*SIZE+a;
 world.grid[i]=type;
 world.trees[i]=hash(a,b,world.seed)<(type===4||type===11?.65:.12)?vegetation[type]:0;
 if(world.elevation)world.elevation[i]=[40,80,95,120,130,180,220,120,105,125,140,130,125][type];
 }
 world.revision=(world.revision||0)+1;
}
export function save(world){
 const data={...world};
 for(const k of ['grid','trees','elevation','moisture'])if(world[k])data[k]=Array.from(world[k]);
 localStorage.setItem('god-sandbox-v1',JSON.stringify(data));
}
export function load(){
 const w=JSON.parse(localStorage.getItem('god-sandbox-v1')||'null');
 if(!w)return null;setSize(w.size||160);
 if(w.grid?.length!==SIZE*SIZE||w.trees?.length!==SIZE*SIZE)return null;
 for(const k of ['grid','trees','elevation','moisture'])if(w[k]?.length===SIZE*SIZE)w[k]=Uint8Array.from(w[k]);
 return w;
}