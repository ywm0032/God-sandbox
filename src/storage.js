import {SIZE,load} from './world.js';
const key='god-sandbox-worlds-v2';
const arrays=['grid','trees','elevation','moisture'];
export function encode(w){const data={...w};for(const k of arrays)data[k]=Array.from(w[k]);return JSON.stringify({version:2,world:data})}
export function decode(raw){const parsed=JSON.parse(raw),w=parsed.world||parsed;const SIZE=w?.size||160;if(![80,160,240,320].includes(SIZE))throw Error('Invalid world size');if(!w||!Number.isFinite(w.seed)||!Number.isFinite(w.day))throw Error('Invalid world');for(const k of arrays){if(!Array.isArray(w[k])||w[k].length!==SIZE*SIZE||w[k].some(n=>!Number.isInteger(n)||n<0||n>255))throw Error('Invalid terrain');w[k]=Uint8Array.from(w[k])}if(w.grid.some(n=>n>12)||w.trees.some(n=>n>8))throw Error('Unknown terrain');for(const k of ['animals','humans','villages'])if(w[k]!==undefined&&!Array.isArray(w[k]))throw Error('Invalid population');if(w.snow!==undefined&&(!Array.isArray(w.snow)||w.snow.length!==SIZE*SIZE||w.snow.some(n=>!Number.isInteger(n)||n<0||n>10)))throw Error('Invalid snow');
 for(const [k,cap] of [['animals',500],['humans',200],['villages',200]]){if((w[k]?.length||0)>cap)throw Error('Population limit');for(const a of w[k]||[]){if(!a||!Number.isInteger(a.id)||!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<0||a.y<0||a.x>=SIZE||a.y>=SIZE)throw Error('Invalid entity');if(k==='animals'&&(!Number.isInteger(a.species)||a.species<0||a.species>11||!a.genes||['speed','size','longevity'].some(n=>!Number.isFinite(a.genes[n]))))throw Error('Invalid animal');if(k==='villages'&&!Array.isArray(a.houses))throw Error('Invalid village');if(k!=='villages'&&['age','health','hunger'].some(n=>!Number.isFinite(a[n])))throw Error('Invalid creature')}}
 return w}
function read(){return JSON.parse(localStorage.getItem(key)||'{}')}
export function listWorlds(){return Object.entries(read()).map(([id,v])=>({id,name:v.name,updated:v.updated})).sort((a,b)=>b.updated-a.updated)}
export function store(w,id,name){const all=read();all[id]={name,updated:Date.now(),data:encode(w)};localStorage.setItem(key,JSON.stringify(all))}
export function openWorld(id){const v=read()[id];return v?decode(v.data):load()}
export function removeWorld(id){const all=read();delete all[id];localStorage.setItem(key,JSON.stringify(all))}
export function exportWorld(w,name){const url=URL.createObjectURL(new Blob([encode(w)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=(name||'world').replace(/[^a-z0-9_-]/gi,'_')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
