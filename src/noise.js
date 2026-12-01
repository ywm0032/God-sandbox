export function hash(x,y,seed=0){
 let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1442695041);
 n=Math.imul(n^(n>>>13),1274126177);
 return ((n^(n>>>16))>>>0)/4294967296;
}
const smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
export function noise(x,y,seed){
 const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
 return mix(mix(hash(a,b,seed),hash(a+1,b,seed),u),mix(hash(a,b+1,seed),hash(a+1,b+1,seed),u),v);
}
export function fractal(x,y,seed,octaves=5){
 let sum=0,weight=0,amp=1;
 for(let i=0;i<octaves;i++){
 sum+=noise(x,y,seed+i*101)*amp;
 weight+=amp;
 x*=2.03;y*=2.03;amp*=.5;
 }
 return sum/weight;
}