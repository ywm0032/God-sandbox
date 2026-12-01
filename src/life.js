import {SIZE} from './world.js';
export const species=[
 ['Rabbit','#b7a18a',1.8,6,'rabbit'],['Deer','#a67849',1.5,15,'deer'],['Cow','#bda88b',.8,20,'cow'],['Sheep','#e0dac8',1,12,'sheep'],['Chicken','#f4e4c5',1.3,8,'bird'],['Fox','#d17b39',1.7,12,'fox'],['Wolf','#879093',1.6,14,'wolf'],['Bear','#79543c',.9,25,'bear'],['Duck','#b9c7a3',1.2,10,'bird'],['Fish','#69b6cf',1.5,7,'fish'],['Turtle','#819653',.5,40,'turtle'],['Elephant','#92969d',.7,55,'elephant']
].map(([name,color,speed,lifespan,body],id)=>({id,name,color,speed,lifespan,body,aquatic:body==='fish'}));
const names=['Ash','Fern','Moss','River','Oak','Cloud','Pebble','Willow','Clover','Sky'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function habitat(w,s,x,y){
 if(x<0||y<0||x>=SIZE||y>=SIZE)return false;
 const t=w.grid[Math.floor(y)*SIZE+Math.floor(x)];
 return s.aquatic?t<2:t>=2&&t!==5&&t!==6;
}
export function initLife(w){if(!Array.isArray(w.animals))w.animals=[];w.nextAnimalId=Math.max(w.nextAnimalId||1,...w.animals.map(a=>a.id+1));return w}
export function spawn(w,id,x,y,parent=null){
 const s=species[id];if(!s||w.animals.length>=500||!habitat(w,s,x,y))return null;
 const genes={};for(const k of ['speed','size','longevity'])genes[k]=clamp((parent?.[k]||1)+(Math.random()-.5)*.16,.65,1.5);
 const a={id:w.nextAnimalId++,species:id,name:names[Math.floor(Math.random()*names.length)],x,y,age:0,hunger:0,health:100,genes,dir:1,angle:Math.random()*6.28,turn:0,cooldown:4,generation:0};
 w.animals.push(a);return a;
}
export function tickLife(w,dt){
 const births=[];
 for(const a of w.animals){
 const s=species[a.species];if(!s)continue;
 a.age+=dt/12;a.hunger+=dt*.7;a.cooldown-=dt;a.turn-=dt;
 if(a.turn<=0){a.angle+= (Math.random()-.5)*3;a.turn=1+Math.random()*3}
 const speed=s.speed*a.genes.speed*dt;
 const x=a.x+Math.cos(a.angle)*speed,y=a.y+Math.sin(a.angle)*speed;
 if(habitat(w,s,x,y)){a.dir=x<a.x?-1:1;a.x=x;a.y=y}else{a.angle+=Math.PI*.8}
 const i=Math.floor(a.y)*SIZE+Math.floor(a.x);
 if(s.aquatic||w.trees[i]||[3,4,12].includes(w.grid[i]))a.hunger=Math.max(0,a.hunger-dt*2);
 if(a.hunger>80||!habitat(w,s,a.x,a.y))a.health-=dt*2;
 else a.health=Math.min(100,a.health+dt*.2);
 if(a.age>s.lifespan*a.genes.longevity)a.health=0;
 if(a.age>1&&a.hunger<30&&a.cooldown<=0&&w.animals.length+births.length<500){
 const mate=w.animals.find(b=>b!==a&&b.species===a.species&&b.age>1&&b.cooldown<=0&&Math.hypot(a.x-b.x,a.y-b.y)<3);
 if(mate){a.cooldown=mate.cooldown=25;const genes={};for(const k of Object.keys(a.genes))genes[k]=(a.genes[k]+mate.genes[k])/2;births.push([a,genes])}
 }
 }
 w.animals=w.animals.filter(a=>a.health>0);
 for(const [a,g] of births){const b=spawn(w,a.species,a.x,a.y,g);if(b)b.generation=a.generation+1}
}
export function sprite(ctx,s,x,y,u,dir=1,phase=0){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1);
 const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a*u,b*u,w*u,h*u)};
 const c=s.color,d='#3e3932',light='#ffffff45';
 r('#17261d55',-5,2,11,2);
 if(s.body==='fish'){r(d,-4,-3,8,5);r(c,-3,-4,7,6);r(c,-6,-3,3,4);r(light,-2,-3,4,1);r('#182526',2,-2,1,1);ctx.restore();return}
 if(s.body==='bird'){r(d,-3,-3,6,5);r(c,-3,-4,6,5);r(c,1,-6,3,4);r(s.name==='Duck'?'#d8a24a':'#d9a04a',4,-4,2,1);if(s.name==='Chicken'){r('#bc5141',1,-7,3,1);r('#bc5141',3,-3,1,2)}else{r('#537e62',1,-6,3,3);r('#f0e7cf',0,-3,3,1)}r('#272922',3,-5,1,1);r(light,-2,-3,3,2);r('#b48743',-1,1,1,2);r('#b48743',1,1,1,2);ctx.restore();return}
 const big=['bear','cow','elephant'].includes(s.body),h=big?6:4;
 r(d,-5,-h,10,h+2);r(c,-4,-h-1,8,h+1);r(light,-3,-h,5,1);
 r(d,-3,0,2,3+(phase%2));r(d,2,0,2,4-(phase%2));
 r(c,3,-h-2,4,4);r(d,6,-h,1,2);r('#161b18',5,-h-1,1,1);
 r(c,-6,-h+1,2,2);
 r('#ffffff30',-3,-h+1,2,1);r('#00000025',-4,-1,8,1);r('#e9d8bf',4,-h,2,1);r('#ffffff',5,-h-1,1,1);r(d,6,-h,1,1);
 if(s.body==='bear'){r(c,2,-h-3,2,2);r(c,5,-h-3,2,2);r('#a68b70',5,-h+1,2,1)}
 if(s.body==='rabbit'){r(c,3,-h-6,1,5);r(c,5,-h-6,1,5);r('#eee3d4',-6,-h,2,2)}
 if(s.body==='deer'){r('#71543c',3,-h-6,1,4);r('#71543c',5,-h-6,1,4);r('#71543c',2,-h-5,5,1)}
 if(['fox','wolf'].includes(s.body)){r(c,3,-h-4,1,3);r(c,5,-h-4,1,3);r(c,-8,-h,4,3);r('#e6d9c1',-8,-h,2,2)}
 if(s.body==='sheep'){r('#f1eadb',-4,-h-2,7,4);r('#c7c2b4',-3,-h+1,6,2)}
 if(s.body==='cow'){r('#56483b',-3,-h,3,3);r('#e9d8b4',3,-h-3,1,2)}
 if(s.body==='elephant'){r(c,6,-h,2,6);r('#70777e',2,-h-1,3,5)}
 if(s.body==='turtle'){r('#4e6940',-5,-h-1,9,5);r('#a6b16b',-3,-h,5,2);r('#334e32',-1,-h,1,3);r('#334e32',-4,-h+1,7,1)}
 ctx.restore();
}
export function renderLife(ctx,w,camera,time){
 const s=camera.zoom;
 for(const a of [...w.animals].sort((a,b)=>a.y-b.y)){
 const x=camera.x+a.x*s,y=camera.y+a.y*s;
 if(x<-40||y<-40||x>ctx.canvas.width+40||y>ctx.canvas.height+40)continue;
 sprite(ctx,species[a.species],x,y,Math.max(1,Math.floor(s*.3*a.genes.size)),a.dir,Math.floor(time/180));
 }
}
export function animalIcon(s){const c=document.createElement('canvas');c.width=c.height=24;c.className='power-icon';sprite(c.getContext('2d'),s,12,15,1);return c}
