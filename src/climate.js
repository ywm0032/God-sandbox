import {SIZE,vegetation} from './world.js';
import {hash} from './noise.js';
export const weatherTypes=['Clear','Rain','Snow','Fog','Storm','Drought','Automatic'];
export const seasons=['Spring','Summer','Autumn','Winter'];
export function initClimate(w){
 w.climate??={type:'Clear',automatic:true,remaining:15,elapsed:0,season:0,plantClock:0,cycle:0};
 w.climate.regions??=Array(16).fill(w.climate.type);w.snow??=new Array(SIZE*SIZE).fill(0);return w;
}
export function setWeather(w,type){
 const c=w.climate;c.automatic=type==='Automatic';
 if(!c.automatic){c.type=type;c.regions.fill(type)}
 c.remaining=0;
}
export function tickClimate(w,dt){
 const c=w.climate;c.elapsed+=dt;c.remaining-=dt;c.season=Math.floor(c.elapsed/90)%4;
 if(c.automatic&&c.remaining<=0){
 const options=[['Clear','Rain','Rain','Fog','Storm'],['Clear','Clear','Rain','Storm','Drought'],['Clear','Rain','Fog','Storm'],['Clear','Snow','Snow','Fog']][c.season];
 c.type=options[Math.floor(Math.random()*options.length)];c.remaining=15+Math.random()*25;
 }
 c.plantClock+=dt;
 if(c.plantClock<1)return;
 c.plantClock-=1;c.cycle++;
 for(let k=0;k<16;k++){c.regions[k]=!c.automatic?c.type:hash(k,Math.floor(c.elapsed/15),w.seed)<.3?'Clear':c.type}
 for(let j=0;j<600;j++){
 const i=(c.cycle*601+j*43)%(SIZE*SIZE),t=w.grid[i];
 if(t<3||t===5||t===6)continue;
 const temperature=24-Math.abs(Math.floor(i/SIZE)/SIZE-.5)*30-w.elevation[i]*.06+(c.season===3?-15:c.season===1?8:0);
 w.snow[i]=Math.max(0,Math.min(10,(w.snow[i]||0)+(c.regions[Math.floor(Math.floor(i/SIZE)/(SIZE/4))*4+Math.floor((i%SIZE)/(SIZE/4))]==='Snow'&&temperature<2?1:temperature>3?-1:0)));
 const region=Math.floor(Math.floor(i/SIZE)/(SIZE/4))*4+Math.floor((i%SIZE)/(SIZE/4)),local=c.regions[region];const wet=['Rain','Storm','Snow'].includes(local);
 const m=w.moisture[i];
 w.moisture[i]=Math.max(0,Math.min(255,m+(wet?5:local==='Drought'?-8:-1)));
 const r=hash(i,c.cycle,w.seed);
 if(!w.trees[i]&&vegetation[t]&&m>75&&r<.035*(c.season===0?2:1))w.trees[i]=vegetation[t];
 else if(w.trees[i]&&m<25&&r<.025)w.trees[i]=0;
 }
}
export function renderClimate(g,w,camera,time){
 const c=w.climate,W=g.canvas.width,H=g.canvas.height;
 g.save();
 if(c.season===3){g.fillStyle='#b9d7e71a';g.fillRect(0,0,W,H)}
 if(c.season===2){g.fillStyle='#d9a34912';g.fillRect(0,0,W,H)}
 if(c.type==='Fog'){
 for(let i=0;i<7;i++){const x=((i*271+time*.008)%(W+240))-120,y=hash(i,7,4)*H;g.fillStyle='#d4e1dc20';g.fillRect(x,y,240,32);g.fillRect(x+30,y-12,170,56)}
 }
 if(c.type==='Rain'||c.type==='Storm'||c.type==='Snow'){
 const snow=c.type==='Snow',storm=c.type==='Storm',n=Math.min(350,Math.floor(W*H/2600));
 g.fillStyle=snow?'#f1f8ffbb':'#a5d9f399';
 for(let i=0;i<n;i++){
 const x=(hash(i,2,1)*W+time*(snow?.015:storm?.13:.06))%W;
 const y=(hash(i,3,1)*H+time*(snow?.035:.45))%H;
 const wx=Math.floor((x-camera.x)/camera.zoom),wy=Math.floor((y-camera.y)/camera.zoom);if(wx<0||wy<0||wx>=SIZE||wy>=SIZE||c.regions[Math.floor(wy/(SIZE/4))*4+Math.floor(wx/(SIZE/4))]!==c.type)continue;
 if(snow){g.fillRect(Math.floor(x),Math.floor(y),2,2);g.fillRect(Math.floor(x)-1,Math.floor(y)+1,4,1)}
 else{g.fillRect(Math.floor(x),Math.floor(y),1,6);g.fillRect(Math.floor(x)-1,Math.floor(y)+5,1,4)}
 }
 if(storm){g.fillStyle='#26354b33';g.fillRect(0,0,W,H)}
 }
 if(c.type==='Drought'){g.fillStyle='#e6b65b19';g.fillRect(0,0,W,H)}
 g.restore();
}
export function weatherIcon(type){
 const c=document.createElement('canvas');c.width=c.height=24;c.className='power-icon';
 const g=c.getContext('2d'),r=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 if(type==='Clear'||type==='Drought'){r('#ac7433',6,6,12,12);r('#f1c45e',8,4,8,16);r('#f1c45e',4,8,16,8);r('#fff0a1',8,8,6,5)}
 else if(type==='Automatic'){r('#72966a',4,4,16,16);r('#e1e8bc',10,6,4,12);r('#e1e8bc',6,10,12,4)}
 else{r('#4c6270',3,8,18,7);r('#a7b8be',5,6,14,6);r('#d7e2df',8,4,8,5);
 for(let i=0;i<3;i++){const x=5+i*6;if(type==='Snow')r('#e9f5ff',x,17,3,3);else if(type==='Fog')r('#c0d0cd',3,16+i*2,18,1);else r('#5eb7dd',x,16,2,5)}
 if(type==='Storm'){r('#e9c45d',11,12,4,5);r('#e9c45d',9,16,4,3)}
 }return c;
}
