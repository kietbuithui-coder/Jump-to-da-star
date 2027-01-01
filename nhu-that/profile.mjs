import { createCanvas } from '@napi-rs/canvas';
const source=process.env.JTTS_SOURCE||'../src';
const { Game } = await import(`${source}/game/game.js`);
const { defaultSave } = await import(`${source}/game/save.js`);
const { renderScene } = await import(`${source}/art/scene.js`);
const W=1600,H=900;
const canvas=createCanvas(W,H);
const save={data:defaultSave(),save(){}};
save.data.unlocked={frog:true,chicken:true,cheesus:true,pig:true,error404:true};
save.data.upgrades.frog={};
const game=new Game({canvas,save,audio:null});
game.setQuality('high'); game.resize(W,H,1); game.setCharacter('frog',{}); game.startRun(11);
game.state='fly';
const chunks=[...game.world.chunks.values()].sort((a,b)=>a.x0-b.x0);
let pad; for(const c of chunks){for(const p of c.pads)if(p.support&&p.x>2200){pad=p;break;}if(pad)break;}
pad=pad||[...game.world.chunks.values()].flatMap(c=>c.pads).find(p=>p.support);
game.player.x=pad.x-260;game.player.y=pad.y-420;game.player.vx=1050;game.player.vy=-180;game.score.updateMax(game.player.x);
game.camera.x=game.player.x+game.camera.vw*.14;game.camera.y=game.player.y+game.camera.vh*.16;game.camera.zoom=game.camera.baseZoom;
const ctx=canvas.getContext('2d');
for(const q of ['high','balanced','low']){
  for(let i=0;i<3;i++){ctx.setTransform(1,0,0,1,0,0);renderScene(ctx,game,W,H,3.2+i*.016,q,{});}
  const a=[];for(let i=0;i<12;i++){const t=performance.now();ctx.setTransform(1,0,0,1,0,0);renderScene(ctx,game,W,H,3.2+i*.016,q,{});ctx.getImageData(800,450,1,1);a.push(performance.now()-t);}
  a.sort((x,y)=>x-y);console.log(q,'median',a[6].toFixed(2),'avg',(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2));
}
