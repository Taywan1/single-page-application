/* Música de fundo gerada com Web Audio (sem arquivos): pad suave, baixo e arpejo leve, 84 bpm, em loop.
   Progressão: Cmaj7, Am7, Fmaj7, G. Volume geral moderado para não competir com os lembretes. */
(function(){
let ctx,bus,master,timer,next=0,step=0,on=false;
const eighth=60/84/2,
CH=[[48,52,55,59],[45,52,55,60],[41,48,52,57],[43,50,55,59]],
AR=[0,2,1,3,2,3,1,2],
f=m=>440*Math.pow(2,(m-69)/12);
function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=0;
  const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2600;
  bus=ctx.createGain();
  const d=ctx.createDelay(1),fb=ctx.createGain(),wet=ctx.createGain();
  d.delayTime.value=eighth*1.5;fb.gain.value=.38;wet.gain.value=.35;
  bus.connect(lp);bus.connect(d);d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(lp);
  lp.connect(master);master.connect(ctx.destination);
}
function note(m,t,dur,type,g,att,rel,det){
  const o=ctx.createOscillator(),e=ctx.createGain(),h=t+Math.max(dur,att);
  o.type=type;o.frequency.value=f(m);o.detune.value=det||0;
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+att);
  e.gain.setValueAtTime(g,h);e.gain.linearRampToValueAtTime(0,h+rel);
  o.connect(e);e.connect(bus);o.start(t);o.stop(h+rel+.05);
}
function tick(){
  while(next<ctx.currentTime+.6){
    const c=Math.floor(step/16)%4,s=step%16,L=16*eighth;
    if(s===0){
      CH[c].forEach(m=>{note(m,next,L,"triangle",.024,1.6,1.8,-5);note(m,next,L,"triangle",.024,1.6,1.8,6)});
      note(CH[c][0]-12,next,L,"sine",.045,1.2,1.5,0);
    }
    if(s%2===0||s%8===3){
      const m=CH[c][AR[s%8]]+12,g=s%4===0?.032:.021;
      note(m,next,.01,"sine",g,.01,1,0);note(m+12,next,.01,"sine",g*.25,.01,.5,0);
    }
    next+=eighth;step++;
  }
}
window.Music={
  start(){
    if(on)return;if(!ctx)init();ctx.resume();on=true;
    next=ctx.currentTime+.1;step=0;clearInterval(timer);timer=setInterval(tick,100);
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(.38,ctx.currentTime,.8);
  },
  stop(){
    if(!on)return;on=false;clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.3);
  },
  duck(b){if(on)master.gain.setTargetAtTime(b?.11:.38,ctx.currentTime,.25)}
};
})();
