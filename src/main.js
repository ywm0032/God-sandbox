import {listWorlds,store,openWorld,removeWorld,exportWorld,decode} from './storage.js';
import {divinePowers,lawNames,initDivine,divine,drawDivine,divineIcon} from './divine.js';
import {ages,initCivilisation,tickCivilisation,renderCivilisation} from './civilisation.js';
import {weatherTypes,seasons,initClimate,setWeather,tickClimate,renderClimate,weatherIcon} from './climate.js';
import {initHumans,human,tickHumans,renderHumans,humanIcon} from './humans.js';
import {species,initLife,spawn,tickLife,renderLife,animalIcon} from './life.js';
import {SIZE,setSize,generate,save,load} from './world.js';
import {render} from './render.js?v=0.8';
import {powers,prepare,snapshot,restore,applyPower,iconFor} from './powers.js';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d');
let world=prepare(generate(12345)),camera={x:0,y:0,zoom:6},active=false,paused=false,speed=1,last=0;
let selected=powers[0],category='World',radius=2,shape='circle',undo=[],redo=[],cursor=null,stroke=null,pinch=null;
const pointers=new Map();
initDivine(initCivilisation(initClimate(initHumans(initLife(world)))));
const animalPowers=species.map(s=>({id:'animal'+s.id,name:s.name,group:'Life',animal:s.id}));
const allPowers=[...powers,...divinePowers,...weatherTypes.map(weather=>({id:'weather'+weather,name:weather,group:'Weather',weather})),...animalPowers,{id:'human',name:'Human',group:'Life'},{id:'inspect',name:'Inspect',group:'Life',icon:'pan',color:'#d4c5a0'}];
const newId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let accumulator=0,worldId='',worldName='New world',lastSave=0,lastDraw=0,fps=0;
function refreshWorlds(){$('load').hidden=true;const gallery=$('world-cards');gallery.replaceChildren();const s=$('world-list');s.replaceChildren();let entries=[];try{entries=listWorlds()}catch{$('notice').textContent='Saved world storage unavailable'}for(const v of entries){const o=document.createElement('option');o.value=v.id;o.textContent=v.name;s.append(o);const card=document.createElement('article');card.className='world-card';const b=document.createElement('button');b.className='world-open';const thumb=document.createElement('canvas');thumb.width=80;thumb.height=80;thumb.className='world-thumb';try{const saved=openWorld(v.id),g=thumb.getContext('2d'),colors=['#193953','#326a86','#c7b581','#60834b','#355b37','#74777a','#d6e1e5','#b89755','#52654c','#a0a354','#879a8a','#295d39','#86a961'];for(let y=0;y<80;y++)for(let x=0;x<80;x++){g.fillStyle=colors[saved.grid[Math.floor(y*(saved.size||160)/80)*(saved.size||160)+Math.floor(x*(saved.size||160)/80)]]||'#333';g.fillRect(x,y,1,1)}}catch{}const title=document.createElement('strong');title.textContent=v.name;b.append(thumb,title);b.onclick=()=>{s.value=v.id;$('load').click()};const del=document.createElement('button');del.className='world-delete';del.textContent='Delete';del.onclick=()=>{s.value=v.id;$('delete-world').click()};card.append(b,del);gallery.append(card)}if(!s.length){const o=document.createElement('option');o.value='';o.textContent='Legacy save / no worlds';s.append(o);const empty=document.createElement('p');empty.className='empty-worlds';empty.textContent='No saved worlds yet. Create your first world below.';gallery.append(empty);$('load').hidden=false}}
function persist(){if(!worldId)return;store(world,worldId,worldName);lastSave=performance.now()}
refreshWorlds();
function setupPreview(){const old=SIZE;try{const n=Number($('world-size').value),w=generate(Number($('seed').value)||12345,n),g=$('setup-preview').getContext('2d'),colors=['#193953','#326a86','#c7b581','#60834b','#355b37','#74777a','#d6e1e5','#b89755','#52654c','#a0a354','#879a8a','#295d39','#86a961'];for(let y=0;y<160;y++)for(let x=0;x<160;x++){g.fillStyle=colors[w.grid[Math.floor(y*n/160)*n+Math.floor(x*n/160)]];g.fillRect(x,y,1,1)}}finally{setSize(old)}}
$('setup-open').onclick=()=>{$('world-setup').hidden=false;setupPreview();$('world-setup').scrollIntoView({block:'nearest'})};$('setup-back').onclick=()=>$('world-setup').hidden=true;$('world-size').onchange=setupPreview;$('seed').onchange=setupPreview;
function resize(){canvas.width=innerWidth;canvas.height=innerHeight;ctx.imageSmoothingEnabled=false}
function center(){camera.zoom=Math.max(1,Math.min(canvas.width,canvas.height)/SIZE);camera.x=(canvas.width-SIZE*camera.zoom)/2;camera.y=(canvas.height-SIZE*camera.zoom)/2}
addEventListener('resize',resize);resize();center();
function buttons(){ $('undo').disabled=!undo.length;$('redo').disabled=!redo.length }
function start(w){setSize(w.size||160);document.body.classList.add('playing');$('world-setup').hidden=true;world=initDivine(initCivilisation(initClimate(initHumans(initLife(prepare(w))))));accumulator=0;active=true;paused=false;undo=[];redo=[];buttons();$('pause').textContent='Pause';$('start').hidden=true;$('toolbar').hidden=false;toolbar();center()}
$('new').onclick=()=>{worldId=newId();worldName=$('world-name').value.trim()||'New world';start(generate(Number($('seed').value)||12345,Number($('world-size').value)));try{persist()}catch{$('tool-info').textContent='Storage unavailable'}};
$('load').onclick=()=>{try{const id=$('world-list').value,w=openWorld(id);if(w){worldId=id||newId();worldName=listWorlds().find(v=>v.id===id)?.name||'Imported legacy world';start(w);}else $('notice').textContent='No saved world.'}catch{$('notice').textContent='Save could not be loaded.'}};
$('menu').onclick=()=>{if(active&&$('autosave').checked){try{persist()}catch{}}refreshWorlds();document.body.classList.remove('playing');active=false;stroke=null;pointers.clear();pinch=null;$('start').hidden=false;$('toolbar').hidden=true};
$('save').onclick=()=>{try{persist();$('tool-info').textContent='World saved'}catch{$('tool-info').textContent='Save failed'}};
$('delete-world').onclick=()=>{const id=$('world-list').value;if(id&&confirm('Delete this saved world?')){removeWorld(id);refreshWorlds()}};
$('import-world').onchange=async e=>{try{const file=e.target.files[0];if(!file||file.size>5000000)throw Error('File too large');const w=decode(await file.text());worldId=newId();worldName=file.name.replace(/\.json$/i,'');start(w);persist()}catch{$('notice').textContent='Import failed: invalid world or storage full'}finally{e.target.value=''}};
$('export-world').onclick=()=>exportWorld(world,worldName);
$('history').onclick=()=>{$('history-text').textContent='Humans: '+world.humans.length+' | Animals: '+world.animals.length+' | Villages: '+world.villages.length+'\n\n'+world.history.map(e=>'Day '+e.day+': '+e.message).join('\n');$('history-panel').hidden=false};
$('close-history').onclick=()=>$('history-panel').hidden=true;
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Resume':'Pause'};
$('speed').onclick=()=>{const speeds=[1,2,5,10];speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];$('speed').textContent=speed+'×'};
function zoom(f,x=canvas.width/2,y=canvas.height/2){const old=camera.zoom;camera.zoom=Math.max(.75,Math.min(32,old*f));camera.x=x-(x-camera.x)*camera.zoom/old;camera.y=y-(y-camera.y)*camera.zoom/old}
$('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(.7);
function toolbar(){
 $('categories').replaceChildren();$('brushes').replaceChildren();
 for(const group of ['World','Biomes','Nature','Life','Weather','Divine','Laws']){
 const b=document.createElement('button');b.textContent=group;b.setAttribute('aria-pressed',String(group===category));
 b.onclick=()=>{category=group;selected=allPowers.find(p=>p.group===group)||powers[0];toolbar()};$('categories').append(b);
 }
 if(category==='Laws'){for(const [key,name] of Object.entries(lawNames)){const b=document.createElement('button');const refresh=()=>{b.textContent=name+': '+(world.laws[key]?'On':'Off');b.setAttribute('aria-pressed',String(world.laws[key]))};b.onclick=()=>{world.laws[key]=!world.laws[key];refresh()};refresh();$('brushes').append(b)}return}
 for(const p of allPowers.filter(p=>p.group===category)){
 const b=document.createElement('button');b.append(p.divine?divineIcon(p):p.weather?weatherIcon(p.weather):p.id==='human'?humanIcon():p.animal!==undefined?animalIcon(species[p.animal]):iconFor(p),document.createTextNode(p.name));b.setAttribute('aria-pressed',String(p===selected));b.title=p.name;
 b.onclick=()=>{selected=p;if(p.weather)setWeather(world,p.weather);for(const child of $('brushes').children)child.setAttribute('aria-pressed',String(child===b));$('tool-info').textContent=p.name};$('brushes').append(b);
 }
 $('tool-info').textContent=selected.name;
}
toolbar();buttons();
$('radius').oninput=e=>{radius=Number(e.target.value);$('radius-value').textContent=radius};
$('shape').onclick=()=>{shape=shape==='circle'?'square':'circle';$('shape').textContent=shape==='circle'?'Circle':'Square'};
function push(){undo.push(snapshot(world));if(undo.length>20)undo.shift();redo=[];buttons()}
$('undo').onclick=()=>{if(undo.length){redo.push(snapshot(world));restore(world,undo.pop());buttons()}};
$('redo').onclick=()=>{if(redo.length){undo.push(snapshot(world));restore(world,redo.pop());buttons()}};
function cell(x,y){return {x:Math.floor((x-camera.x)/camera.zoom),y:Math.floor((y-camera.y)/camera.zoom)}}
function drawTo(x,y){
 const c=cell(x,y);if(!stroke)return;
 const a=stroke.cell||c,dx=c.x-a.x,dy=c.y-a.y,n=Math.max(Math.abs(dx),Math.abs(dy));
 if(n===0&&stroke.cell)return;
 for(let i=stroke.cell?1:0;i<=n;i++){const t=n?i/n:0;applyPower(world,selected,Math.round(a.x+dx*t),Math.round(a.y+dy*t),radius,shape)}
 stroke.cell=c;
}
function gesture(){const [a,b]=pointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}}
canvas.onpointerdown=e=>{
 if(!active||pointers.size>=2)return;
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){stroke=null;pinch=gesture();return}
 if(category==='Laws')return;
 if(selected.divine){const c=cell(e.clientX,e.clientY);$('tool-info').textContent=selected.name+': '+divine(world,selected,c.x,c.y,radius,shape)+' affected';return}
 if(selected.weather){setWeather(world,selected.weather);return}
 if(selected.id==='human'){const c=cell(e.clientX,e.clientY);const h=human(world,c.x+.5,c.y+.5);$('tool-info').textContent=h?'Founded or joined village: '+h.name:'Unsuitable land or population limit';return}
 if(selected.animal!==undefined){const c=cell(e.clientX,e.clientY);const a=spawn(world,selected.animal,c.x+.5,c.y+.5);$('tool-info').textContent=a?'Spawned '+a.name:'Unsuitable habitat or population limit';return}
 if(selected.id==='inspect'){const c=cell(e.clientX,e.clientY);const h=world.humans.find(a=>Math.hypot(a.x-c.x-.5,a.y-c.y-.5)<2);if(h){const family=[...world.humans,...Object.values(world.ancestors||{})];const parents=(h.parents||[]).map(id=>family.find(a=>a.id===id)?.name||'Unknown');const children=family.filter(a=>a.parents?.includes(h.id));$('history-text').textContent=h.name+' · Family record\nParents: '+(parents.join(', ')||'Unknown')+'\nChildren: '+(children.map(a=>a.name).join(', ')||'None')+'\nPersonality: '+h.personality+'\nSkill: '+h.skill.toFixed(2);$('history-panel').hidden=false;const v=world.villages.find(v=>v.id===h.village);$('tool-info').textContent=h.name+' · '+(v?.kingdom||v?.name||'Independent')+' · '+ages[v?.ageIndex||0]+' · '+h.task+' · Age '+h.age.toFixed(1)+' / '+Math.round(h.lifespan)+' · Gen '+h.generation+' · Food '+(v?.food||0)+' · Wood '+(v?.wood||0)+' · Stone '+(v?.stone||0);return}const a=world.animals.find(a=>Math.hypot(a.x-c.x-.5,a.y-c.y-.5)<2);$('tool-info').textContent=a?a.name+' · '+species[a.species].name+' · Age '+a.age.toFixed(1)+' · Gen '+a.generation+' · Health '+Math.round(a.health)+' · Hunger '+Math.round(a.hunger):'No creature here';return}
 stroke={cell:null};if(selected.id!=='pan'){push();drawTo(e.clientX,e.clientY)}
};
canvas.onpointermove=e=>{
 cursor={x:e.clientX,y:e.clientY};
 const prev=pointers.get(e.pointerId);if(!prev)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){const next=gesture();if(pinch){camera.x+=next.x-pinch.x;camera.y+=next.y-pinch.y;zoom(next.d/pinch.d,next.x,next.y)}pinch=next;return}
 if(!stroke)return;
 if(selected.id==='pan'){camera.x+=e.clientX-prev.x;camera.y+=e.clientY-prev.y}else drawTo(e.clientX,e.clientY);
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);stroke=null;pinch=null;if(e.pointerType!=='mouse')cursor=null};
canvas.onpointerleave=()=>{cursor=null};
canvas.addEventListener('wheel',e=>{e.preventDefault();if(active)zoom(e.deltaY<0?1.25:.8,e.clientX,e.clientY)},{passive:false});
function preview(){if(!active||!cursor||selected.id==='pan'||selected.weather||category==='Laws'||pinch)return;const c=cell(cursor.x,cursor.y),s=camera.zoom;ctx.strokeStyle='#fff5bd';ctx.lineWidth=1;ctx.beginPath();const x=camera.x+(c.x+.5)*s,y=camera.y+(c.y+.5)*s,r=(radius+.5)*s;if(shape==='circle')ctx.arc(x,y,r,0,Math.PI*2);else ctx.rect(x-r,y-r,r*2,r*2);ctx.stroke()}
function frame(t){const dt=Math.min(100,t-last);last=t;if(active&&!paused){world.day+=dt*speed/10000;accumulator=Math.min(1,accumulator+dt*speed/1000);while(accumulator>=.1){if(world.laws.animals)tickLife(world,.1);if(world.laws.humans)tickHumans(world,.1);if(world.laws.climate)tickClimate(world,.1);if(world.laws.civilisation&&world.laws.humans)tickCivilisation(world,.1);accumulator-=.1}}if(active&&$('autosave').checked&&t-lastSave>30000){try{persist()}catch{lastSave=t;$('tool-info').textContent='Autosave failed'}}if(t-lastDraw<1000/Number($('graphics').value)-2){requestAnimationFrame(frame);return}fps=Math.round(1000/Math.max(1,t-lastDraw));lastDraw=t;render(ctx,world,camera,canvas.width,canvas.height,t);renderCivilisation(ctx,world,camera);renderLife(ctx,world,camera,paused?0:world.day*10000);renderHumans(ctx,world,camera,paused?0:world.day*10000);renderClimate(ctx,world,camera,world.climate.elapsed*1000);drawDivine(ctx,camera,t);preview();if(active){const c=cursor?cell(cursor.x,cursor.y):null;const i=c&&c.x>=0&&c.y>=0&&c.x<SIZE&&c.y<SIZE?c.y*SIZE+c.x:-1;$('stats').textContent=fps+' FPS · Day '+Math.floor(world.day)+' · '+seasons[world.climate.season]+' · '+world.climate.type+' · Pop '+(world.animals.length+world.humans.length)+(i>=0?' · H '+world.elevation[i]+' · M '+world.moisture[i]:'')}requestAnimationFrame(frame)}
requestAnimationFrame(frame);