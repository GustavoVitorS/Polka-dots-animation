'use strict';

const canvas = document.querySelector('#c');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const tau = 2 * Math.PI;
const colors = ['#00dbff','#ff2587','#9063ff','#00f4cb','#ff5b47','#446cff',
                '#ed46ff','#ffad37','#19aaff','#a2ffbb','#ff3971','#703cff'];
const dots = [], waves = [];
let width, height, unit, frame, previous, time = 0, paused = motion.matches;
const rand = Math.random;
const clamp = (x, a, b) => Math.max(a, Math.min(x,b));

// Paint the halos, translucent rims and tiny flecks once per color.
function makeSprite(color) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 512;
  const g = tile.getContext('2d');
  g.translate(256,256);
  function disc(radius, gradient, stops) {
    for (const [at, shade] of stops) gradient.addColorStop(at,shade);
    g.fillStyle = gradient;
    g.beginPath(); g.arc(0,0,radius,0,tau); g.fill();
  }
  disc(256,g.createRadialGradient(0,0,0,0,0,256),[
    [0,color],[.36,color+'aa'],[.42,color+'47'],[.65,color+'11'],[1,color+'00']]);
  disc(96,g.createRadialGradient(-28,-35,1,0,0,96),[
    [0,color],[.65,color],[.91,color+'d9'],[1,color]]);
  disc(96,g.createLinearGradient(-48,-96,40,96),[
    [0,'#ffffff70'],[.4,'#ffffff08'],[.78,'#11003835'],[1,'#ffffff42']]);
  g.strokeStyle = '#ffffff88'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#fff';
  for (let i=0;i<430;i++) {
    const a=rand()*tau, r=93*Math.sqrt(rand());
    g.globalAlpha = rand()**3 * .7;
    g.beginPath(); g.arc(Math.cos(a)*r,Math.sin(a)*r,rand()*1.65,0,tau); g.fill();
  }
  return tile;
}
const sprites = colors.map(makeSprite);
const stars = Array.from({length: 640}, () => [rand(),rand(),rand(),rand()*tau]);

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  unit = Math.min(width,height);
  if (!unit) return;
  const scale = Math.min(devicePixelRatio,2,Math.sqrt(4500000/(width*height)));
  canvas.width = Math.round(width*scale);
  canvas.height = Math.round(height*scale);
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  const count = clamp(Math.round(21*width*height/unit**2),22,86);
  // Coordinates and velocities are fractions of the available travel distance.
  while (dots.length < count) {
    const i = dots.length;
    const size = [.077,.045,.026,.059,.016,.036,.009][i%7]*(.83+rand()*.3);
    const r = size*unit;
    let x,y;
    for (let attempt=0;attempt<80;attempt++) {
      x=rand(); y=rand();
      if (dots.every(d=>Math.hypot(x*(width-2*r)+r-d.x*(width-2*d.size*unit)-d.size*unit,
        y*(height-2*r)+r-d.y*(height-2*d.size*unit)-d.size*unit) > (size+d.size)*unit*1.32)) break;
    }
    dots.push({x,y,size,vx:(rand()<.5?-1:1)*(.065+rand()*.13),
      vy:(rand()-.5)*.32,phase:rand()*tau, sprite:sprites[i%sprites.length]});
  }
  dots.length=count;
  draw(0);
}

function draw(dt) {
  time+=dt;
  ctx.clearRect(0,0,width,height);
  ctx.globalCompositeOperation='lighter';
  ctx.fillStyle='#99dcff';
  for (const [u,v,s,p] of stars) {
    const x=u*width, y=v*height+Math.sin(time*.4+p)*unit*.009;
    const r=.35+s**6*unit*.0019;
    ctx.globalAlpha=(.32+.21*Math.cos(time*1.4+p))*s;
    ctx.fillRect(x,y,r,r);
    if (s>.978) {
      ctx.fillRect(x-3*r,y,7*r,.65);
      ctx.fillRect(x,y-3*r,.65,7*r);
    }
  }
  ctx.globalCompositeOperation='source-over';
  for (const d of dots) {
    const r=d.size*unit;
    const dx=width-2*r, dy=height-2*r;
    const gravity=.36*unit/dy;
    d.x+=d.vx*unit/dx*dt;
    d.y+=d.vy*dt+.5*gravity*dt*dt;
    d.vy+=gravity*dt;
    if (d.x<0 || d.x>1) { d.x=clamp(d.x,0,1); d.vx*=-1; }
    if (d.y<0) { d.y=0; d.vy=Math.abs(d.vy); }
    if (d.y>=1) {
      d.y=1;
      d.vy=-Math.sqrt(2*gravity*(.64+rand()*.36));
    }
    const x=r+d.x*dx, y=r+d.y*dy;
    let light=0;
    for (const wave of waves) {
      const dist=Math.hypot(x-wave.x*width,y-wave.y*height);
      light+=Math.max(0,1-Math.abs(dist-wave.age*unit)/(.16*unit))*(1-wave.age/1.4);
    }
    const reach=r*256/96;
    ctx.globalAlpha=.9+.1*Math.sin(time*2+d.phase);
    ctx.drawImage(d.sprite,x-reach,y-reach,2*reach,2*reach);
    if (light>0) {
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=Math.min(.95,light);
      ctx.drawImage(d.sprite,x-reach,y-reach,2*reach,2*reach);
      ctx.globalCompositeOperation='source-over';
    }
  }
  for (const wave of waves) {
    wave.age+=dt;
    ctx.globalAlpha=.65*Math.max(0,1-wave.age/1.4)**2;
    ctx.strokeStyle='#80faff'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(wave.x*width,wave.y*height,wave.age*unit,0,tau); ctx.stroke();
  }
  while (waves.length && waves[0].age>=1.4) waves.shift();
  ctx.globalAlpha=1;
}

function tick(now) {
  draw(previous===undefined ? 0 : Math.min(.04,(now-previous)/1000));
  previous=now;
  frame=requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  previous=undefined;
  if (!paused && !document.hidden) frame=requestAnimationFrame(tick);
}
canvas.addEventListener('pointerdown',e=>{
  if (paused) return;
  if (waves.length===5) waves.shift();
  waves.push({x:e.clientX/width,y:e.clientY/height,age:0});
});
addEventListener('keydown',e=>{
  if (e.code==='Space' && !e.repeat) { e.preventDefault(); paused=!paused; sync(); }
});
motion.addEventListener('change',()=>{ paused=motion.matches; sync(); });
document.addEventListener('visibilitychange',sync);
addEventListener('resize',resize);
resize();
sync();
