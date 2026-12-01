import {SIZE,vegetation} from './world.js';
export const divinePowers=[
 ['heal','Healing','#80dca0'],['feed','Nourish','#e8bc64'],['youth','Rejuvenate','#77c9e4'],['grow','Plant growth','#83b85a'],['mutate','Mutation','#c19be5'],['bless','Blessing','#f4dc85'],['research','Inspiration','#a6b7ef'],['restore','Restore soil','#8cc9bb']
].map(([divine,name,color])=>({id:'divine-'+divine,divine,name,color,group:'Divine'}));
export const lawNames={animals:'Animal simulation',humans:'Human simulation',climate:'Weather and plant cycles',civilisation:'Civilisation development'};
export function initDivine(w){w.laws={animals:true,humans:true,climate:true,civilisation:true,...w.laws};return w}
const effects=[];
export function divine(w,p,x,y,r,shape){
 const inside=(a,b)=>shape==='square'?Math.abs(a-x-.5)<=r+.5&&Math.abs(b-y-.5)<=r+.5:Math.hypot(a-x-.5,b-y-.5)<=r+.5;
 let count=0;
 if(['heal','feed','youth','mutate','bless'].includes(p.divine)){
 for(const a of [...w.animals,...w.humans]){
 if(a.health<=0||!inside(a.x,a.y))continue;
 if(p.divine==='heal')a.health=100;
 if(p.divine==='feed')a.hunger=0;
 if(p.divine==='youth')a.age=Math.max(0,a.age-5);
 if(p.divine==='mutate'){if(!a.genes)continue;const keys=Object.keys(a.genes),k=keys[Math.floor(Math.random()*keys.length)];a.genes[k]=Math.max(.65,Math.min(1.5,a.genes[k]+(Math.random()-.5)*.3))}
 if(p.divine==='bless'){a.health=100;a.hunger=0;if(a.energy!==undefined)a.energy=100}
 count++;
 }
 }else if(p.divine==='research'){
 for(const v of w.villages)if(inside(v.x,v.y)){v.research=(v.research||0)+10;count++}
 }else{
 for(let b=Math.max(0,y-r);b<=Math.min(SIZE-1,y+r);b++)for(let a=Math.max(0,x-r);a<=Math.min(SIZE-1,x+r);a++){
 if(!inside(a+.5,b+.5))continue;const i=b*SIZE+a,t=w.grid[i];if(t<3||t===5||t===6)continue;
 if(p.divine==='grow'&&vegetation[t])w.trees[i]=vegetation[t];
 if(p.divine==='restore')w.moisture[i]=180;
 count++;
 }
 }
 effects.push({x:x+.5,y:y+.5,r,color:p.color,start:performance.now()});if(effects.length>50)effects.shift();
 return count;
}
export function drawDivine(g,c,time){
 for(let i=effects.length-1;i>=0;i--){
 const e=effects[i],t=(time-e.start)/700;if(t>=1){effects.splice(i,1);continue}
 g.save();g.globalAlpha=1-Math.max(0,t);g.fillStyle=e.color;
 for(let k=0;k<16;k++){const a=k*Math.PI/8,d=(e.r+.5)*c.zoom*(.4+t*.8);g.fillRect(Math.round(c.x+e.x*c.zoom+Math.cos(a)*d),Math.round(c.y+e.y*c.zoom+Math.sin(a)*d),3,3)}
 g.restore();
 }
}
export function divineIcon(p){
 const c=document.createElement('canvas');c.width=c.height=24;c.className='power-icon';const g=c.getContext('2d');
 const r=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 r('#26342d',2,2,20,20);r(p.color,10,3,4,18);r(p.color,3,10,18,4);r('#ffffff88',10,10,4,4);r(p.color,5,5,2,2);r(p.color,17,17,2,2);return c;
}
