import {route} from './pathfinding.js';
import {SIZE} from './world.js';
const names=['Ari','Tarin','Mira','Nora','Elin','Orin','Sela','Kian'];
const land=(w,x,y)=>x>=0&&y>=0&&x<SIZE&&y<SIZE&&[2,3,4,7,8,9,10,11,12].includes(w.grid[Math.floor(y)*SIZE+Math.floor(x)]);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function initHumans(w){w.ancestors??={};w.humans??=[];w.villages??=[];w.nextHumanId=Math.max(w.nextHumanId||1,...w.humans.map(h=>h.id+1));for(const h of w.humans){h.lifespan??=70+Math.random()*25;h.parents??=[];h.skill??=1;h.personality??='Curious';h.generation??=0;}return w}
export function human(w,x,y){
 if(!land(w,x,y)||w.humans.length>=200)return null;
 let v=w.villages.find(v=>dist(v,{x,y})<18);
 if(!v){v={id:w.villages.length+1,name:'Village '+(w.villages.length+1),x,y,food:12,wood:2,stone:0,houses:[],knowledge:0};w.villages.push(v)}
 const h={id:w.nextHumanId++,name:names[Math.floor(Math.random()*names.length)],x,y,village:v.id,age:18,lifespan:70+Math.random()*25,parents:[],generation:0,skill:1,personality:['Curious','Patient','Diligent'][Math.floor(Math.random()*3)],hunger:0,energy:100,health:100,task:'Explore',timer:0,target:null,dir:1};w.humans.push(h);return h;
}
function nearby(w,h,predicate){
 let best=null,d=Infinity;
 for(let y=Math.max(0,Math.floor(h.y)-12);y<Math.min(SIZE,Math.floor(h.y)+13);y++)for(let x=Math.max(0,Math.floor(h.x)-12);x<Math.min(SIZE,Math.floor(h.x)+13);x++){
 const i=y*SIZE+x;if(!predicate(i))continue;
 const t={x:x+.5,y:y+.5,i};const n=dist(h,t);if(n<d){best=t;d=n}
 }return best;
}
function choose(w,h,v){
 h.target=null;h.path=[];
 if(h.hunger>35&&v.food>=1){h.task='Eat';h.target=v;return}
 if(h.energy<(h.personality==='Patient'?35:25)){h.task='Rest';return}
 if(v.food<Math.max(5,w.humans.filter(a=>a.village===v.id).length*3)||h.hunger>35){
 const food=nearby(w,h,i=>[3,4,11,12].includes(w.grid[i])&&w.trees[i]>0);
 const animal=w.animals.find(a=>a.health>0&&dist(h,a)<10);
 if(animal&&(!food||dist(h,animal)<dist(h,food))){h.task='Hunt';h.target={animal:animal.id,x:animal.x,y:animal.y};return}
 if(food){h.task='Forage';h.target=food;return}
 }
 if(v.wood>=6&&v.stone>=2&&v.houses.length<12){h.task='Build';h.target=v;return}
 const wood=nearby(w,h,i=>w.trees[i]>0&&w.trees[i]!==8);
 if(wood&&v.wood<12){h.task='Gather wood';h.target=wood;return}
 const stone=nearby(w,h,i=>w.grid[i]===5);
 if(stone&&v.stone<8){h.task='Gather stone';h.target=stone;return}
 h.task='Explore';h.target={x:h.x+(Math.random()-.5)*8,y:h.y+(Math.random()-.5)*8};
}
export function tickHumans(w,dt){
 for(const h of w.humans){
 const v=w.villages.find(v=>v.id===h.village);if(!v)continue;
 h.age+=dt/30;h.hunger=Math.min(100,h.hunger+dt*.45);h.energy=Math.max(0,h.energy-dt*.35);h.timer-=dt;
 if(h.hunger>85||!land(w,h.x,h.y))h.health-=dt;else h.health=Math.min(100,h.health+dt*.1);
 if(h.age>=h.lifespan)h.health=0;
 if(h.health<=0){w.ancestors[h.id]={id:h.id,name:h.name,parents:h.parents,generation:h.generation,age:h.age};w.history??=[];w.history.push({day:Math.floor(w.day),message:h.name+' passed away'+(h.age>=h.lifespan?' of old age':'')+' at age '+Math.floor(h.age)});if(w.history.length>100)w.history.shift();continue}
 if(h.age<16){h.task='Child';if(h.hunger>35&&v.food>=1){v.food--;h.hunger=Math.max(0,h.hunger-45)}continue}
 if(h.timer<=0){choose(w,h,v);h.timer=h.personality==='Diligent'?18:h.personality==='Curious'?8:12}
 if(h.task==='Rest'){h.energy=Math.min(100,h.energy+dt*8);continue}
 if(h.task==='Hunt'){const a=w.animals.find(a=>a.id===h.target?.animal&&a.health>0);if(!a){h.timer=0;continue}h.target.x=a.x;h.target.y=a.y}
 const t=h.target;if(!t)continue;
 const d=dist(h,t);
 if(d> (h.task==='Gather stone'?1.7:.8)){
 if(!h.path?.length)h.path=route(w,h.x,h.y,t.x,t.y);const p=h.path[0]||t,distP=dist(h,p);if(distP<.15){h.path.shift();continue}const step=Math.min(distP,dt*(h.age>65?1.05:1.8)),x=h.x+(p.x-h.x)/distP*step,y=h.y+(p.y-h.y)/distP*step;
 if(land(w,x,y)){h.dir=x<h.x?-1:1;h.x=x;h.y=y}else h.timer=0;
 continue;
 }
 switch(h.task){
 case 'Eat':if(v.food>=1){v.food--;h.hunger=Math.max(0,h.hunger-45)}break;
 case 'Forage':if(w.trees[t.i]){v.food+=2;h.hunger=Math.max(0,h.hunger-15)}break;
 case 'Hunt':{const a=w.animals.find(a=>a.id===t.animal&&a.health>0);if(a){a.health=0;v.food+=4;h.hunger=Math.max(0,h.hunger-20)}break}
 case 'Gather wood':if(w.trees[t.i]){w.trees[t.i]=0;v.wood+=3;w.revision=w.revision||0}break;
 case 'Gather stone':v.stone+=Math.floor(2*h.skill);break;
 case 'Build':{const n=v.houses.length,x=v.x+Math.cos(n*2.4)*(2+n*.3),y=v.y+Math.sin(n*2.4)*(2+n*.3);if(land(w,x,y)&&v.wood>=6&&v.stone>=2){v.wood-=6;v.stone-=2;v.houses.push({x,y});v.knowledge++}break}
 }
 h.skill=Math.min(2,h.skill+(h.personality==='Diligent'?.004:.002));h.timer=0;
 }
 w.humans=w.humans.filter(h=>h.health>0);
}
function person(g,x,y,u,dir=1,phase=0){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);
 const r=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a*u,b*u,w*u,h*u)};
 r('#18291b55',-3,1,7,2);r('#493a2c',-2,-9,5,4);r('#d6a47b',-1,-8,4,4);r('#493a2c',-2,-9,5,2);r('#302b26',2,-7,1,1);
 r('#31536a',-2,-4,5,5);r('#668da0',-1,-4,3,2);r('#d6a47b',-3,-3,1,3);r('#d6a47b',3,-3,1,3);
 r('#403b33',-2,1,2,2+phase%2);r('#403b33',1,1,2,3-phase%2);g.restore();
}
export function renderHumans(g,w,c,time){
 const s=c.zoom,u=Math.max(1,Math.floor(s*.35));
 for(const v of w.villages)for(const h of v.houses){
 const x=c.x+h.x*s,y=c.y+h.y*s;
 g.fillStyle='#392c21';g.fillRect(x-3*u,y-4*u,7*u,6*u);
 g.fillStyle=(v.ageIndex||0)>=5?'#aebdc5':(v.ageIndex||0)>=2?'#92948a':'#b38a56';g.fillRect(x-2*u,y-3*u,5*u,5*u);
 for(let k=0;k<4;k++){g.fillStyle=(v.ageIndex||0)>=5?'#566b7c':k%2?'#89563b':'#ad7047';g.fillRect(x-(k+1)*u,y-(7-k)*u,(k*2+3)*u,u)}
 g.fillStyle='#4c3828';g.fillRect(x,y-u,2*u,3*u);
 const age=v.ageIndex||0;if(age>=1){g.fillStyle='#e4c58a';g.fillRect(x-2*u,y-2*u,u,u)}if(age>=2){g.fillStyle='#555b59';g.fillRect(x+2*u,y-8*u,u,4*u)}if(age>=3){g.fillStyle='#747a78';g.fillRect(x-4*u,y-9*u,3*u,11*u);g.fillStyle='#b4b6aa';g.fillRect(x-5*u,y-10*u,5*u,u)}if(age>=4){g.fillStyle='#575b60';g.fillRect(x+3*u,y-11*u,2*u,13*u)}if(age>=5){g.fillStyle='#829cae';g.fillRect(x-3*u,y-12*u,7*u,10*u);for(let j=0;j<4;j++){g.fillStyle='#d3e9e8';g.fillRect(x-2*u,y-(11-j*2)*u,5*u,u)}}if(age>=6){g.fillStyle='#66c9dc';g.fillRect(x,y-15*u,u,3*u)}if(age>=7){g.fillStyle='#b5d8df';g.fillRect(x-5*u,y-16*u,11*u,2*u);g.fillStyle='#76e2da';g.fillRect(x-3*u,y-17*u,7*u,u)}
 }
 for(const h of w.humans)person(g,c.x+h.x*s,c.y+h.y*s,Math.max(1,Math.floor(u*(h.age<16?.65:1))),h.dir,Math.floor(time/180));
}
export function humanIcon(){const c=document.createElement('canvas');c.width=c.height=24;c.className='power-icon';person(c.getContext('2d'),12,16,1);return c}
