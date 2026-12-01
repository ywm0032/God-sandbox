import {SIZE} from './world.js';
import {human} from './humans.js';
export const ages=['Stone Age','Bronze Age','Iron Age','Medieval Age','Industrial Age','Modern Age','Digital Age','Future Age'];
const thresholds=[0,15,45,100,220,450,900,1800];
const colors=['#d8a45c','#71b9c7','#b88bc7','#8dbb68','#d78079'];
const names=['Alder','Solmere','Northvale','Ember','Silverwood','Dawnreach'];
const valid=(w,x,y)=>x>=0&&y>=0&&x<SIZE&&y<SIZE&&[3,4,9,11,12].includes(w.grid[Math.floor(y)*SIZE+Math.floor(x)]);
export function initCivilisation(w){w.civilClock??=0;w.history??=[];w.relations??={};return w}
function event(w,message){w.history.push({day:Math.floor(w.day),message});if(w.history.length>100)w.history.shift()}
export function tickCivilisation(w,dt){
 w.civilClock+=dt;if(w.civilClock<2)return;w.civilClock-=2;
 for(const v of w.villages){
 if(!v.kingdom){v.kingdom=names[(v.id-1)%names.length]+' '+v.id;v.color=colors[(v.id-1)%colors.length];v.farms=[];v.ageIndex=0;v.research??=0;v.birthClock=0;event(w,'Founded '+v.kingdom)}
 const people=w.humans.filter(h=>h.village===v.id);if(!people.length)continue;
 for(const h of people)h.profession=h.task==='Forage'||h.task==='Hunt'?'Food gatherer':h.task==='Gather wood'?'Forester':h.task==='Gather stone'?'Miner':h.task==='Build'?'Builder':'Citizen';
 if(v.farms.length<Math.min(8,Math.ceil(people.length/2))&&v.wood>=2){
 for(let k=0;k<24;k++){const x=Math.floor(v.x+Math.cos(k*2.4)*5)+.5,y=Math.floor(v.y+Math.sin(k*2.4)*5)+.5;
 if(valid(w,x,y)&&!v.farms.some(f=>Math.hypot(f.x-x,f.y-y)<2)&&!v.houses.some(f=>Math.hypot(f.x-x,f.y-y)<2)){v.farms.push({x,y,growth:0});v.wood-=2;break}}
 }
 for(const f of v.farms){if(!valid(w,f.x,f.y))continue;const i=Math.floor(f.y)*SIZE+Math.floor(f.x);f.growth+=w.moisture[i]>60?.22:.04;if(f.growth>=1){f.growth=0;v.food+=3}}
 v.research+=people.filter(h=>h.age>=16).length*.18+v.houses.length*.12;
 const next=thresholds.reduce((a,t,i)=>v.research>=t?i:a,0);
 if(next>v.ageIndex){v.ageIndex=next;event(w,v.kingdom+' entered '+ages[next])}
 v.birthClock+=2;
 v.tradeClock=(v.tradeClock||0)+2;
 if(v.tradeClock>=20){v.tradeClock=0;for(const other of w.villages){if(other.id===v.id||Math.hypot(v.x-other.x,v.y-other.y)>35||!w.humans.some(h=>h.village===other.id))continue;if(v.food>20&&other.food<8&&other.wood>=2){v.food-=4;other.food+=4;other.wood-=2;v.wood+=2;const key=[v.id,other.id].sort((a,b)=>a-b).join(':');const relation=w.relations[key]??={trust:0,status:'Neutral'};relation.trust=Math.min(100,relation.trust+10);if(relation.trust>=30&&relation.status!=='Allied'){relation.status='Allied';event(w,v.kingdom+' formed an alliance with '+(other.kingdom||other.name))}event(w,v.kingdom+' traded with '+(other.kingdom||other.name));break}}}
 const adults=people.filter(h=>h.age>=18&&h.age<55&&h.health>60);
 if(w.laws?.humans!==false&&v.birthClock>=30&&adults.length>=2&&people.length<v.houses.length*4+2&&v.food>=8&&w.humans.length<200){
 const child=human(w,v.x,v.y);if(child){child.village=v.id;child.age=0;child.parents=adults.slice(0,2).map(h=>h.id);child.generation=1+Math.max(...adults.slice(0,2).map(h=>h.generation||0));v.food-=8;v.birthClock=0;event(w,'Birth in '+v.kingdom)}
 }
 }
}
export function renderCivilisation(g,w,c){
 const s=c.zoom,u=Math.max(1,Math.floor(s/4));
 for(const v of w.villages){
 if(!v.kingdom)continue;
 for(const f of v.farms){const x=Math.round(c.x+f.x*s),y=Math.round(c.y+f.y*s);g.fillStyle='#795333';g.fillRect(x-s/2,y-s/2,s,s);for(let j=0;j<3;j++){g.fillStyle=f.growth>.6?'#d2b34e':'#83a54c';g.fillRect(x-s/2+j*s/3,y-s/2,u,s*.8)}}
 const x=Math.round(c.x+v.x*s),y=Math.round(c.y+v.y*s);
 g.fillStyle='#634c34';g.fillRect(x,y-9*u,u,9*u);g.fillStyle=v.color;g.fillRect(x+u,y-9*u,5*u,3*u);
 if(s>=5){g.font='bold 11px monospace';g.textAlign='center';g.fillStyle='#182019bb';g.fillRect(x-55,y-9*u-18,110,15);g.fillStyle=v.color;g.fillText(v.kingdom,x,y-9*u-7)}
 }
}
