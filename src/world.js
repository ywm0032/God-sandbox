export const SIZE=160;
export const tiles=['Ocean','Shallow','Sand','Grass','Forest','Rock','Snow'];
export function random(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export function generate(seed){
 const rng=random(seed),grid=new Uint8Array(SIZE*SIZE),trees=new Uint8Array(grid.length);
 const waves=Array.from({length:8},()=>[rng()*6,rng()*6,rng()*6.28]);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
 const i=y*SIZE+x,dx=(x-SIZE/2)/(SIZE/2),dy=(y-SIZE/2)/(SIZE/2);
 let h=.8-Math.hypot(dx,dy);
 for(const [a,b,c] of waves)h+=Math.sin(dx*a+dy*b+c)*.065;
 grid[i]=h<-.12?0:h<-.04?1:h<.015?2:h>.65?6:h>.49?5:h>.22&&Math.sin(x*.12+y*.09)>.1?4:3;
 if(grid[i]===3||grid[i]===4)trees[i]=rng()<(grid[i]===4?.22:.035)?1+Math.floor(rng()*3):0;
 }
 return {seed,grid,trees,day:0};
}
export function paint(world,x,y,type,radius=2){
 for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
 const a=x+dx,b=y+dy;if(a<0||b<0||a>=SIZE||b>=SIZE||dx*dx+dy*dy>radius*radius)continue;
 const i=b*SIZE+a;world.grid[i]=type;world.trees[i]=type===4?1+(i%3):0;
 }
}
export function save(world){localStorage.setItem('god-sandbox-v1',JSON.stringify({...world,grid:Array.from(world.grid),trees:Array.from(world.trees)}))}
export function load(){const w=JSON.parse(localStorage.getItem('god-sandbox-v1')||'null');if(!w||w.grid?.length!==SIZE*SIZE||w.trees?.length!==SIZE*SIZE)return null;return {...w,grid:Uint8Array.from(w.grid),trees:Uint8Array.from(w.trees)}}