import {SIZE,tiles,vegetation} from './world.js';
import {hash} from './noise.js';
const colors=['#244a70','#3e8994','#cbb477','#719846','#507b3c','#777d77','#d0dadd','#c69b55','#62794d','#aaa454','#95a398','#3b7844','#89b65b'];
export const powers=[
 {id:'pan',name:'Pan',group:'World',color:'#d4c5a0',icon:'pan'},
 ...tiles.map((name,i)=>({id:'tile'+i,name,group:i<3||i===5||i===6?'World':'Biomes',color:colors[i],icon:'tile',tile:i})),
 {id:'raise',name:'Raise land',group:'World',color:'#a6a28c',icon:'up'},
 {id:'lower',name:'Lower land',group:'World',color:'#6196ae',icon:'down'},
 {id:'smooth',name:'Smooth land',group:'World',color:'#a6ad79',icon:'smooth'},
 ...['Oak','Forest tree','Pine','Cactus','Swamp tree','Acacia','Jungle tree','Flowers'].map((name,i)=>({id:'plant'+(i+1),name,group:'Nature',color:['#76a34a','#61934b','#88a29a','#79a66c','#9b9c55','#c0b75c','#55a451','#e2c46d'][i],icon:'plant',plant:i+1})),
 {id:'clear',name:'Clear plants',group:'Nature',color:'#b78d65',icon:'clear'},
 {id:'water',name:'Moisten soil',group:'Nature',color:'#72b5cf',icon:'drop'},
 {id:'dry',name:'Dry soil',group:'Nature',color:'#d9b56a',icon:'sun'}
];
const heights=[40,80,95,120,130,180,220,120,105,125,140,130,125];
export function prepare(w){
 if(!w.elevation||w.elevation.length!==SIZE*SIZE)w.elevation=Uint8Array.from(w.grid,t=>heights[t]||0);
 if(!w.moisture||w.moisture.length!==SIZE*SIZE)w.moisture=new Uint8Array(SIZE*SIZE).fill(128);
 return w;
}
export function snapshot(w){return ['grid','trees','elevation','moisture'].map(k=>w[k].slice())}
export function restore(w,s){['grid','trees','elevation','moisture'].forEach((k,i)=>w[k]=s[i].slice());w.revision=(w.revision||0)+1}
function landType(h,old){
 if(h<74)return 0;if(h<89)return 1;if(h<100)return 2;
 if(h>194)return 6;if(h>168)return 5;
 return old>=3&&old!==5&&old!==6?old:3;
}
export function applyPower(w,p,x,y,r,shape='circle'){
 if(!p||p.id==='pan')return;
 const previous=p.id==='smooth'?w.elevation.slice():null;
 for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
 if(shape==='circle'&&dx*dx+dy*dy>r*r)continue;
 const a=x+dx,b=y+dy;if(a<0||b<0||a>=SIZE||b>=SIZE)continue;
 const i=b*SIZE+a,t=w.grid[i];
 if(p.tile!==undefined){
 w.grid[i]=p.tile;w.elevation[i]=heights[p.tile];
 w.trees[i]=hash(a,b,w.seed)<(p.tile===4||p.tile===11?.65:.12)?vegetation[p.tile]:0;
 }else if(p.plant!==undefined){if(t>=3&&t!==5&&t!==6)w.trees[i]=p.plant}
 else if(p.id==='clear')w.trees[i]=0;
 else if(p.id==='water'||p.id==='dry')w.moisture[i]=Math.max(0,Math.min(255,w.moisture[i]+(p.id==='water'?24:-24)));
 else{
 let h=w.elevation[i];
 if(p.id==='raise')h+=16;else if(p.id==='lower')h-=16;
 else if(previous){let sum=0,n=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){if(a+k>=0&&a+k<SIZE&&b+j>=0&&b+j<SIZE){sum+=previous[(b+j)*SIZE+a+k];n++}}h=Math.round(sum/n)}
 h=Math.max(0,Math.min(255,h));w.elevation[i]=h;w.grid[i]=landType(h,t);
 if(w.grid[i]<3||w.grid[i]===5||w.grid[i]===6)w.trees[i]=0;
 }
 }
 w.revision=(w.revision||0)+1;
}
export function iconFor(p){
 const c=document.createElement('canvas');c.width=c.height=16;c.className='power-icon';
 const g=c.getContext('2d');
 const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 rect('#1a211d',1,1,14,14);
 rect(p.color,3,3,10,10);
 if(p.icon==='tile'){rect('#ffffff35',3,3,10,2);rect('#00000045',3,11,10,2);rect('#ffffff40',5,7,2,2);rect('#00000030',10,8,2,2)}
 else if(p.icon==='plant'){rect('#63452b',7,8,2,6);rect('#213b26',3,3,10,7);rect(p.color,4,2,8,6);rect('#ffffff40',5,3,3,2)}
 else if(p.icon==='up'||p.icon==='down'){rect('#202720',3,3,10,10);const flip=p.icon==='down';for(let i=0;i<4;i++)rect(p.color,7-i,flip?10-i:5+i,2+i*2,1);rect(p.color,7,6,2,5)}
 else if(p.icon==='clear'){for(let i=3;i<13;i++){rect('#3b2922',i,i,2,2);rect('#3b2922',15-i,i,2,2)}}
 else if(p.icon==='pan'){rect('#292d24',7,2,2,12);rect('#292d24',2,7,12,2)}
 else if(p.icon==='smooth'){rect('#303c29',3,5,4,2);rect('#303c29',7,7,6,2)}
 else if(p.icon==='drop'){rect('#e2f5ee',6,4,4,6);rect('#e2f5ee',5,7,6,4)}
 else if(p.icon==='sun'){rect('#fff0b0',5,5,6,6)}
 return c;
}