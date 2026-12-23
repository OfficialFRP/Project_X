const stormAtlas=new Image();
const isFreeRun=r=>r&&!r.story&&!r.tutorial&&!r.survival;
const districtAt=meters=>Math.floor(Math.max(0,meters)/1000)%chapters.length;
function districtLayers(r){
  if(r?.story)return [[storyBackgrounds[r.story.index],1]];
  if(!isFreeRun(r))return [];
  const m=Math.max(0,(r.x-135)/12),index=districtAt(m);
  const t=Math.min(1,(m%1000)/90);
  if(m<1000||t===1)return [[storyBackgrounds[index],1]];
  return [[storyBackgrounds[(index+chapters.length-1)%chapters.length],1],
    [storyBackgrounds[index],t*t*(3-2*t)]];
}
function collectFreeCore(r){
  r.fragments++;
  profile.coresFound=(profile.coresFound||0)+1;
  if(profile.coresFound>=50)unlock('fiftycores');
  save();
  unlock('core');
  r.notice={text:'Fragment '+r.fragments+' / 3',t:1.6};
  if(r.fragments>=3&&!r.arena)startBoss();
}
function startBoss(){
  const r=run;
  if(!isFreeRun(r)||r.arena||r.fragments<3)return;
  const left=Math.max(0,r.cam),right=left+W;
  const stage=chapters[districtAt((r.x-135)/12)];
  const group=[chapterMini(stage),stage.boss].map((kind,i)=>{
    const target=left+W*(i?.82:.18);
    const x=Math.abs(target-r.x)<130?left+W*.5:target;
    const e=makeEnemy(kind,clearStreetPosition(x,left+40,right-40),true);
    return Object.assign(e,{boss:true,mainBoss:!!i,maxHp:e.hp,attack:null,cool:.8+i*.4,
      areaAt:r.time+3.5,nextShot:r.time+1.5+i*.8});
  });
  r.fragments-=3;
  r.arena={left,right,group,boss:group[0],hazards:[]};
  r.enemyShots.length=0;r.cam=left;r.inv=Math.max(r.inv,.85);
  r.notice={text:group.map(e=>e.kind.name).join(' + '),t:3};
  sound('impact');
}
function assignLane(kind,home){
  run.laneIndex=((run.laneIndex??-1)+1)%3;
  const lane=[4,62,33][run.laneIndex];
  const bully=kind===foes[1];
  if(bully)run.bullyCount=(run.bullyCount||0)+1;
  return {lane,depth:home?0:lane,groundGuard:bully&&run.bullyCount%2===0,
    preferredRange:rand(150,320),pace:rand(.89,1.11)};
}
function combatLane(e,r){
  if(e.gun&&!e.boss||Math.abs(e.x-r.x)>e.kind.reach+72)return e.lane;
  const offset=e.lane<20?-16:e.lane>44?16:0;
  return clamp(depth(r)+offset,0,roadDepth);
}
function healShield(r,guards,dt){
  let budget=Math.min(r.reserve,MAX_HEALTH*.0275*dt);
  for(const bird of guards){
    if(budget<=0)break;
    const heal=Math.min(CROW_HP-bird.hp,budget);
    if(heal<=0)continue;
    bird.hp+=heal;r.reserve-=heal;budget-=heal;
  }
}
function drawCrowOrb(item,y){
  ctx.save();ctx.translate(item.x,y);
  ctx.shadowColor='#b240ff';ctx.shadowBlur=15;
  const gradient=ctx.createRadialGradient(-3,-4,0,0,0,14);
  gradient.addColorStop(0,'#da9dff');gradient.addColorStop(.22,'#451875');
  gradient.addColorStop(.65,'#030107');gradient.addColorStop(.88,'#16062c');gradient.addColorStop(1,'#b650ff');
  ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();
  ctx.rotate(clock*2+item.phase);ctx.strokeStyle='#d595ff';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.ellipse(0,0,18,14,0,0,4.4);ctx.stroke();ctx.restore();
}
function drawBellwing(e){
  if(e.kind.name!=='The Bellwing'||!stormAtlas.naturalWidth)return false;
  const phase=clock*10,pose=e.shotPose>0||e.approachUntil>run.time?3:[0,1,2,1][Math.floor(phase)%4];
  const [x,y,w,h,pivot,feet]=[[50,0,156,250,148,230],[258,55,252,187,402,230],
    [40,280,175,224,148,457],[252,267,250,213,400,471]][pose];
  const scale=e.kind.height/174;
  ctx.drawImage(stormAtlas,x,y,w,h,(x-pivot)*scale,(y-feet)*scale+Math.sin(phase/2)*4,w*scale,h*scale);
  return true;
}
function drawStormRing(h){
  if(!stormAtlas.naturalWidth||h.left>0)return;
  const violet=!isSovereign(h.owner)&&(h.owner.kind.demon||h.owner.kind.weakness%2===1);
  const width=h.width*2.23,height=width*(.56+.07*Math.sin(clock*23));
  ctx.save();ctx.globalAlpha=Math.min(1,h.hot*10);
  ctx.drawImage(stormAtlas,violet?256:0,552,256,175,h.x-width/2,h.y-height*.66,width,height);
  ctx.restore();
}
let themeRequested=false;
function syncTheme(gesture=false){
  if(!creditMusic)return;
  const wanted=profile.sound&&['credits','title','menu'].includes(mode);
  if(!wanted){
    if(themeRequested)creditMusic.pause();
    themeRequested=false;return;
  }
  if(themeRequested&&!(gesture&&creditMusic.paused))return;
  themeRequested=true;creditMusic.loop=true;creditMusic.volume=.34;
  creditMusic.play().catch(()=>{});
}
