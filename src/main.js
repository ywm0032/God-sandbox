import {SIZE,tiles,generate,paint,save,load} from './world.js';
import {render} from './render.js';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d');
let world=generate(12345),camera={x:0,y:0,zoom:6},active=false,paused=false,speed=1,brush=-1,last=0;
function resize(){canvas.width=innerWidth;canvas.height=innerHeight;ctx.imageSmoothingEnabled=false}
function center(){camera.zoom=Math.max(3,Math.floor(Math.min(canvas.width,canvas.height)/SIZE));camera.x=(canvas.width-SIZE*camera.zoom)/2;camera.y=(canvas.height-SIZE*camera.zoom)/2}
addEventListener('resize',resize);resize();center();
function start(w){world=w;active=true;paused=false;$('pause').textContent='Pause';$('start').hidden=true;$('toolbar').hidden=false;center()}
$('new').onclick=()=>start(generate(Number($('seed').value)||12345));
$('load').onclick=()=>{try{const w=load();if(w)start(w);else $('notice').textContent='No saved world.'}catch{$('notice').textContent='Save could not be loaded.'}};
$('menu').onclick=()=>{active=false;$('start').hidden=false;$('toolbar').hidden=true};
$('save').onclick=()=>{try{save(world);$('stats').textContent='Saved';}catch{alert('Unable to save world.')}};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Resume':'Pause'};
$('speed').onclick=()=>{const speeds=[1,2,5,10];speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];$('speed').textContent=speed+'×'};
function zoom(f,x=canvas.width/2,y=canvas.height/2){const old=camera.zoom;camera.zoom=Math.max(2,Math.min(32,Math.round(old*f)));camera.x=x-(x-camera.x)*camera.zoom/old;camera.y=y-(y-camera.y)*camera.zoom/old}
$('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(.7);
for(const [i,name] of ['Pan',...tiles].entries()){const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(i===0));b.onclick=()=>{brush=i-1;for(const other of $('brushes').children)other.setAttribute('aria-pressed',String(other===b))};$('brushes').append(b)}
let pointer=null;
function apply(e){paint(world,Math.floor((e.clientX-camera.x)/camera.zoom),Math.floor((e.clientY-camera.y)/camera.zoom),brush)}
canvas.onpointerdown=e=>{if(!active||pointer)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);if(brush>=0)apply(e)};
canvas.onpointermove=e=>{if(!pointer||pointer.id!==e.pointerId)return;if(brush>=0)apply(e);else{camera.x+=e.clientX-pointer.x;camera.y+=e.clientY-pointer.y}pointer.x=e.clientX;pointer.y=e.clientY};
canvas.onpointerup=canvas.onpointercancel=e=>{if(pointer?.id===e.pointerId)pointer=null};
canvas.addEventListener('wheel',e=>{e.preventDefault();if(active)zoom(e.deltaY<0?1.25:.8,e.clientX,e.clientY)},{passive:false});
function frame(t){const dt=Math.min(100,t-last);last=t;if(active&&!paused)world.day+=dt*speed/10000;render(ctx,world,camera,canvas.width,canvas.height,t);if(active)$('stats').textContent='Day '+Math.floor(world.day);requestAnimationFrame(frame)}
requestAnimationFrame(frame);