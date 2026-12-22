const START_COUNTDOWN=3;
function tickCountdown(r,dt){
  if(!(r.countdown>0))return false;
  const section=Math.floor(r.x/760);
  for(let i=Math.max(0,section-2);i<=section+3;i++){
    if(!r.loadedSections.has(i)){build(i);r.loadedSections.add(i);}
  }
  r.countdown=Math.max(0,r.countdown-dt);
  return true;
}
function drawStartCountdown(r){
  if(mode!=='play'||!(r.countdown>0))return;
  ctx.save();
  ctx.fillStyle='#11092288';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 80px "Courier New", monospace';
  ctx.strokeStyle='#103b24';ctx.lineWidth=5;
  const digit=String(Math.ceil(r.countdown));
  ctx.strokeText(digit,W/2,H/2);
  ctx.shadowColor='#42ff75';ctx.shadowBlur=23;
  ctx.fillStyle='#b2ffc6';ctx.fillText(digit,W/2,H/2);
  ctx.restore();
}
function drawSurvivalStop(r){
  if(!r.survival&&!r.tutorial)return;
  const x=r.tutorial?courseEnd:135+SURVIVAL_LENGTH,y=street-(r.tutorial?119:66);
  if(x<r.cam-38||x>r.cam+W+38)return;
  line('#171927',8,[x,y+15],[x,street]);line('#a1acba',3,[x,y+15],[x,street]);
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();
  for(let i=0;i<8;i++){
    const a=Math.PI/8+i*Math.PI/4;
    if(i===0)ctx.moveTo(Math.cos(a)*26,Math.sin(a)*26);
    else ctx.lineTo(Math.cos(a)*26,Math.sin(a)*26);
  }
  ctx.closePath();ctx.fillStyle='#b9273b';ctx.fill();ctx.strokeStyle='#fff5ec';ctx.lineWidth=3;ctx.stroke();
  ctx.font='900 13px system-ui';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('STOP',0,0);ctx.restore();
}
