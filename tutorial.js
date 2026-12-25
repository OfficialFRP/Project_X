// Practice owns a temporary profile. No cash, inventory or achievements leave the course.
const courseEnd=135+500*12;
let practiceOwner=null;
const lessons=[
 ['walk','Find your feet','← → / A D','X, I’m Emmy. You lost your memory. Walk with me.','Walk 3 m','Hold Left or Right to move. Up and Down change street depth. Line up with a target before attacking.',(r,t)=>Math.abs(r.x-t.start)>=36],
 ['depth','Street depth','↑ ↓','The street has depth. Step toward me.','Change lanes','Hold Down to move toward the foreground. Hold Up to return to the back edge. Tap Up again there to jump.',(r,t)=>Math.abs(depth(r)-t.depth)>16],
 ['jump','Air steps','Space × 2','Your shoes still work. Jump, then jump again.','Double jump','Tap Space again in the air. Practice shoes give you three jumps. Up also jumps from a ledge or in midair.',r=>r.jumps>=2],
 ['slam','Ground slam','Space × 2 · ↓','Bring your heels down after the second jump.','Slam after two jumps','Jump twice and hold Down while airborne. Release Down after impact to get moving again.',r=>r.slam||r.kneeHeld],
 ['duck','Crouch walk','S + ← →','Stay low. You can fight from there, too.','Walk low for 2 m','Hold S on the ground to crouch. Add a direction to walk low. At the front edge you can also press Down again.',(r,t)=>t.lowDistance>=24],
 ['punch','Punch','V','Get close and throw a punch.','Throw a punch','Face a bot in your lane and tap V. Civil bots take hits but never retaliate.',r=>r.attack?.type==='punch'],
 ['kick','Kick','C','Now try a kick. Watch your reach.','Kick','Face a nearby target and tap C. Crouch first to try a low kick.',r=>r.attack?.type==='kick'],
 ['weapon','Melee weapons','1–4 · X','Your old weapons are here. Pick one and swing.','Equip 1–4, then X','1 crowbar, 2 bat, 3 katana, 4 chainsaw. Q cycles weapons. Press the same number to stow it. X attacks.',r=>r.attack?.type==='weapon'],
 ['deck','Elemental decks','5–8 / T','Remember your trick cards? Change decks.','Switch decks','5 Ember burns. 6 Black Ice freezes. 7 Live Wire shocks nearby foes. 8 Boom Box explodes. T cycles decks.',(r,t)=>profile.deck!==t.deck],
 ['card','Throw a card','B','Aim down your lane. Let a card fly.','Release B','Tap B to throw. Card pickups restore ammo. Your practice supply refills automatically.',r=>r.throwAnim?.released],
 ['charge','Charged card','Hold B','Hold that card until the meter fills.','Charge and release B','Hold B for at least half a second. Release when CHARGED appears to fire a powered card.',(r,t)=>t.charged&&r.charge===null],
 ['heal','Health & reserve','+ pickup','Grab the cross. Extra health fills your reserve.','Collect a health cross','Walk over a health cross for 50 HP. Excess becomes blue reserve. Health slowly regenerates. P opens the pause shop for supplies.',(r,t)=>t.healed],
 ['orb','Power orbs','H · N','Try an orb. I packed extras.','Use an orb','H cycles, N activates. Gold protects, red boosts damage, blue slows enemies but halves damage dealt, green heals but strengthens enemies. Wait for each effect to end.',r=>orbActive(r)],
 ['guard','Crow shield','Hold Z','Kuro remembers you. Call the flock around you.','Raise a shield','Hold Z. Six available crows form a full circle. Fewer guard your front. Release Z to lower it.',r=>r.crowGuard],
 ['dive','Kuro’s swoop','Tap Z','A quick tap sends a crow diving.','Send a crow at a nearby bot','Approach a bot, tap Z and wait briefly. A ready crow dives at a nearby target. Auto-attack starts off here.',r=>r.flock.some(b=>b.dive&&!b.dive.bomb)],
 ['barrage','Flock barrage','Z × 2','Two fast taps. Give the flock a target.','Double-tap Z near bots','Tap Z twice within 0.3 seconds. Without nearby enemies the flock scatters. Practice replenishes lost crows.',r=>r.flock.some(b=>b.dive?.bomb)],
 ['fire','Fire crow','Shift','Send a burning crow toward the nearest bot.','Tap Shift','Tap either Shift key. A ready crow seeks a target and ignites on impact.',r=>r.flock.some(b=>b.fire?.phase==='flight')],
 ['rain','Crow rain','Hold Shift','Raise the flock. Now let the fire rain down.','Hold and release Shift','Hold Shift until crows hover above you, then release to rain them down. Allow time for crows to recharge.',r=>r.flock.some(b=>b.fire?.rain)],
 ['burst','Crow burst','Z + Space','Hold Z through your second jump. Keep Space down.','Charge and release a burst','Hold Z. Jump, then hold the second Space for at least a quarter second. Keep Z down and release Space to fire. Charge for 1.25 seconds after the meter appears. With 50 living crows, the flock takes half damage. At 100%, release Space to draw them into X for 20 seconds of Awakened. X is invulnerable and moves 50% faster. Fly with arrows or WASD. Space also lifts you. Hold B for 0.38 s and release to chain through all visible foes. Tap V for one strike or charge for 2 s and release for a lightning shower. Tap or hold C for Electric Smash to clear enemies and crates. Steer during the rebound.',(r,t)=>t.burstDone],
 ['blink','Shadow step','← × 2 / → × 2','Double-tap a direction. Be there in a flash.','Teleport sideways','Tap Left or Right twice quickly. Bots near either end are stunned for one second. Platforms limit how far you can go.',r=>r.blink?.done&&!r.blink.card],
 ['run','Sprint','→ × 3','Three taps, then hold the last one.','Sprint','Triple-tap Left or Right quickly and keep the third press down. The second press teleports you.',r=>r.sprint&&Math.abs(r.vx)>305],
 ['anchor','Anchor step','Enter','Face a rooftop anchor. I’ll meet you up there.','Teleport to an anchor','Press Enter to teleport to the nearest anchor ahead. Turn around if you reach the last building.',r=>r.blink?.done&&r.blink.card],
 ['drop','Drop through','↓ × 2','You can slip down through a ledge.','Drop one level','On a platform, tap Down twice quickly. Use Enter to get onto a ledge first.',r=>!!r.dropPlatform],
 ['ladder','Ladders','W / ↓','The ladder is your quiet way up.','Climb a ladder','Stand at a ladder on the back edge and hold W to climb. Use Down to descend. Up jumps when standing on a ledge.',r=>r.climbing],
 ['grapple','Grapple','G · Space','Hook a higher anchor. Swing and jump away.','Attach the grapple','Near a building, face an anchor and press G. Use Left or Right to swing, Up or Down to adjust the rope and Space to jump off.',r=>!!r.grapple],
 ['mask','Mask up','M','There you are, X. Ready to try Hostile?','Cycle your look','Press M for Mask Up, then cycle through unlocked skins and back to Original. Civil and Hostile can be switched anytime. P pauses, F toggles fullscreen and E returns to the menu.',(r,t)=>r.masked!==t.mask||profile.skin!==t.skin]
];
function dismissBubble(){
  if(!run)return;
  run.bubble=0;
  if(run.story?.pendingSpeech?.length){speech(run.story.pendingSpeech.shift());return;}
  $('speech').hidden=true;
}
function beginPractice(){
  practiceOwner=profile;
  profile={...newProfile('Practice'),cash:50000,sound:practiceOwner.sound,owned:[0,1,2,3],weapons:[0,1,2,3],shoe:2,shoes:[0,1,2],crowAuto:false};
  for(const id of orbKeys)setOrbStock(id,MAX_ORBS);
  play();
  const r=run;
  r.tutorial={hostile:false,index:0,free:false,respawns:[],flockAt:0};
  r.countdown=0;r.ammo=104;r.lives=Infinity;
  while(r.flock.length<12)r.flock.push(makeCrow(false,r.x,r.y-80));
  for(let i=0;i<8;i++){
    build(i);r.loadedSections.add(i);
    for(let j=0;j<3;j++)practiceBot(r,i*3+j);
  }
  $('practiceBar').hidden=false;
  setBots(false);
  beginLesson(0);
}
function leavePractice(){
  dismissBubble();keys.clear();
  profile=practiceOwner;practiceOwner=null;
  $('practiceBar').hidden=true;
  run=null;show('menu');
}
function practiceBot(r,id){
  const x=760*Math.floor(id/3)+[310,495,610][id%3];
  const e=makeEnemy(foes[id%4],x,id%4===1);
  e.practiceId=id;e.origin=x;e.patrolFace=id%2?-1:1;
  r.enemies.push(e);
}
function setBots(hostile){
  run.tutorial.hostile=hostile;
  run.enemyShots.length=0;
  for(const e of run.enemies){e.followShot=e.climbRoute=null;e.shotPose=0;e.cool=.7;e.nextShot=run.time+1;e.alert=0;}
  for(const b of $('practiceBar').querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed',String(b.dataset.act===(hostile?'hostile':'civil')));
}
function civilWalk(e,dt){
  const delta=run.x-e.x,near=Math.abs(delta)<400;
  let direction=e.patrolFace;
  if(e.practiceId%3===0&&near)direction=Math.abs(delta)<44?0:Math.sign(delta);
  else if(e.practiceId%3===1&&near)direction=-Math.sign(delta||1);
  else if(Math.abs(e.origin-e.x)>135)direction=Math.sign(e.origin-e.x);
  if(e.x<=151||e.x>=courseEnd-16)direction=e.x<=151?1:-1;
  e.face=e.patrolFace=direction||e.face;
  moveEnemy(e,direction*e.kind.speed*.76*dt,dt);
}
function beginLesson(index){
  const r=run,t=r.tutorial;
  dismissBubble();
  if(index>=lessons.length){freePractice();return;}
  t.lowDistance=0;t.lastX=r.x;t.kills=r.defeated;
  t.index=index;t.free=false;t.start=r.x;t.depth=depth(r);t.deck=profile.deck;t.mask=r.masked;t.skin=profile.skin;
  t.charged=t.healed=t.burstDone=t.complete=false;
  const [id,name,key,text,goal]=lessons[index];
  if(id==='heal'){

    spawnLoot(clamp(r.x+(r.x>courseEnd-100?-65:65),135,courseEnd),r.surface?.y??street,'health');
  }
  if(['dive','barrage','fire','rain'].includes(id)&&!r.enemies.some(e=>Math.hypot(e.x-r.x,e.y-r.y)<250)){
    const e=makeEnemy(foes[0],clamp(r.x+(r.x>courseEnd-200?-130:130),150,courseEnd-15),false,r.surface||null);
    e.practiceId=24;e.origin=e.x;e.y=r.y;r.enemies.push(e);
  }
  $('task').hidden=false;
  $('goal').textContent=(index+1)+'/'+lessons.length+'  '+goal+' · '+key;
  $('lessonNext').textContent='Skip';
  $('freeMode').textContent='Free Play';
  speech({speaker:'Emmy',text});
}
function freePractice(){
  dismissBubble();run.tutorial.free=true;$('task').hidden=true;$('freeMode').textContent='Walkthrough';
}
function courseTick(r,dt){
  const t=r.tutorial;
  for(const e of r.enemies){
    e.x=clamp(e.x,145,courseEnd-10);
    if(e.hp<=0&&e.practiceId<24)t.respawns.push({at:r.time+3,id:e.practiceId});
  }
  t.respawns=t.respawns.filter(b=>{if(b.at>r.time)return true;practiceBot(r,b.id);return false;});
  if(r.flock.length<12&&r.time>=t.flockAt){r.flock.push(makeCrow(false,r.x,r.y-90));t.flockAt=r.time+.6;}
  if(r.ammo<13)r.ammo+=52;
  for(const id of orbKeys)if(!orbStock(id))setOrbStock(id,MAX_ORBS);
  if(t.free)return;
  const killed=r.defeated>t.kills;
  t.kills=r.defeated;
  if(r.crawling)t.lowDistance+=Math.abs(r.x-t.lastX);
  t.lastX=r.x;
  if(r.charge!==null&&r.time-r.charge>=CHARGE_TIME)t.charged=true;
  const lesson=lessons[t.index];
  if(!t.complete&&lesson[6](r,t)){
    if(r.attack?.type===lesson[0]&&!r.attack.landed&&!killed)return;
    t.complete=true;
    $('goal').textContent='✓ '+lesson[1]+' · Land or score a KO';
  }
  if(t.complete&&(killed||(!r.jumps&&!r.vy&&!r.grapple&&!r.climbing&&!r.slam))){
    beginLesson(t.index+1);
  }
}

function showMove(i){
  const [,name,key,, ,detail]=lessons[i];
  $('demo').dataset.index=i;
  $('moveTitle').textContent=name+' · '+key;
  $('how').textContent=detail;
  for(const b of $('moveList').children)b.setAttribute('aria-pressed',String(Number(b.dataset.move)===i));
}
function setupPractice(){
  const dialog=$('moveGuide'),pop=$('movePop'),list=$('moveList');
  $('speech').onclick=dismissBubble;
  $('practiceBar').onclick=event=>{
    const act=event.target.dataset.act;
    if(mode!=='play'||!run?.tutorial||!act)return;
    event.target.blur();
    const t=run.tutorial;
    if(act==='exit')leavePractice();
    if(act==='civil'||act==='hostile')setBots(act==='hostile');
    if(act==='free')t.free?beginLesson(t.index):freePractice();
    if(act==='next')beginLesson(t.index+1);
    if(act==='guide'){
      for(const code of [...keys])release(code,true);
      dialog.classList.remove('expanded');
      $('tryMove').textContent=t.free?'Return to Free Play':'Practice this move';
      showMove(t.index);
      dialog.showModal();
      list.children[t.index].scrollIntoView({block:'nearest'});
    }
  };
  list.innerHTML=lessons.map(([id,name,key],i)=>'<button data-move="'+i+'">'+name+'<kbd>'+key+'</kbd></button>').join('');
  list.onpointermove=e=>{
    const b=e.target.closest('button');
    if(!b||e.pointerType==='touch'){pop.hidden=true;return;}
    pop.dataset.index=b.dataset.move;pop.hidden=false;
    pop.style.left=Math.max(4,Math.min(innerWidth-pop.offsetWidth-6,e.clientX+16))+'px';
    pop.style.top=clamp(e.clientY-pop.offsetHeight/2,4,innerHeight-pop.offsetHeight-4)+'px';
  };
  list.onpointerleave=list.onscroll=()=>pop.hidden=true;
  $('detailBack').onclick=()=>{
    dialog.classList.remove('expanded');
    list.children[Number($('demo').dataset.index)].focus();
  };
  list.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    pop.hidden=true;showMove(Number(b.dataset.move));dialog.classList.add('expanded');$('detailBack').focus();$('how').parentNode.scrollTop=0;
  };
  $('guideBack').onclick=()=>dialog.close();
  dialog.onclose=()=>{pop.hidden=true;keys.clear()};
  $('tryMove').onclick=()=>{
    dialog.close();
    if(!run.tutorial.free)beginLesson(Number($('demo').dataset.index));
    else run.notice={text:lessons[Number($('demo').dataset.index)][2],t:3};
  };
}
// Replay poses on a private timeline through the same renderers as gameplay.
function animateMove(canvas,now){
  const [id,,key]=lessons[Number(canvas.dataset.index)];
  const t=now%2600/2600,phase=t*2*Math.PI,u=clamp((t-.35)*2.4,0,1);
  const has=(...moves)=>moves.includes(id);
  const r={x:125,y:167,face:1,depth:0,time:now/1000,step:t*16,vx:0,vy:0,airTrick:0,
    weapon:-1,jumps:0,charge:null,flip:0,cam:0,camY:0,trail:[],loot:[],shots:[],flock:[],masked:false};
  const scene=ctx,sceneClock=clock;
  ctx=canvas.getContext('2d');
  ctx.save();
  try{
    clock=r.time;
    ctx.setTransform(canvas.width/400,0,0,canvas.height/200,0,0);
    box(0,0,400,200,'#131129',null);
    box(0,168,400,32,'#282340',null);
    line('#9685ca',2,[0,168],[400,168]);
    if(has('walk','run','heal','duck')){
      const low=id==='duck';
      r.x=65+(low?146*clamp((t-.15)*1.45,0,1):260*t);
      r.sprint=id==='run'?1:0;r.vx=r.sprint?390:160;
      if(low){
        r.crawling=true;r.crouchLift=clamp(Math.min(t-.15,.84-t)*15,0,1);
        r.step=r.x/15;
      }
      if(id==='heal'&&r.x<220)r.loot.push({type:'health',x:230,y:150,phase:0});
    }
    if(id==='depth'){r.depthWalk=true;r.y=146-31*Math.cos(phase);r.x=195;}
    if(has('jump','slam')){
      r.x=85+t*200;
      const slam=id==='slam',p=Math.min(1,t/(slam?.65:.9));
      r.y-=p<.42?49*Math.sin(p*4.4):slam?Math.min(78,Math.max(0,(1-p)*500),47+(p-.42)*150):(1-(p-.42)/.58)*(47+190*(p-.42)/.58);
      if(p>=1)r.y=167;
      r.jumps=p===1?0:p<.42?1:2;
      r.flip=p>=.42?Math.max(0,.34-(p-.42)*2):0;
      if(slam){
        r.slam=p>.83&&p<1;
        if(p===1){r.kneeHeld=t<.87;r.wave={x:r.x,y:r.y,start:r.time-(t-.65)*2.6};}
      }
    }
    if(has('punch','kick','weapon')){
      r.x=145;
      if(id==='weapon')r.weapon=Math.floor(now/2600)%4;
      const weapon=unarmed[id]||{...gear[r.weapon],windup:.12},elapsed=(t% .5-.11)*1.6;
      if(elapsed>=0&&elapsed<weapon.delay)r.attack={type:id,weapon,weaponIndex:r.weapon,face:1,elapsed,landed:elapsed>=weapon.windup};
    }
    if(has('deck','card','charge')){
      const deck=Math.floor(now/2600)%4;
      if(t>.17&&t<.49)r.throwAnim={released:t>=.35,face:1};
      if(t>=.35&&u<1)r.shots.push({x:r.x+42+200*u,y:r.y-54,vx:460,charged:id!=='card',deck});
      if(id==='deck')label(decks[deck].name,200,55,decks[deck].color,15);
      if(id==='charge'&&t<.35)box(85,61,80*t/.35,5,decks[deck].color,null);
    }
    if(id==='orb'&&t>.18){r.orbKind=orbKeys[Math.floor(now/2600)%orbKeys.length];r.orbUntil=r.time+1;}
    if(id==='mask')r.masked=t>.42;
    if(has('blink','anchor','drop','ladder')){
      const high=id!=='blink';
      if(high)box(201,99,154,7,'#9483c1',null);
      if(id==='ladder'){
        for(const x of [225,263])line('#aea1d4',4,[x,99],[x,168]);
        for(let i=0;i<6;i++)line('#9287bd',3,[225,103+i*12],[263,103+i*12]);
        r.x=244;r.y-=68*t;r.climbing=true;
      }else if(id==='drop'){
        r.x=255;r.y-=68*(1-u*u);r.jumps=u>0&&u<1?1:0;r.flip=r.jumps?.34*(1-u):0;
      }else if(t>.36){
        const age=(t-.36)*2.6,delay=high?.18:0;
        r.blink={x:r.x,y:r.y-37,to:{x:274,y:high?99:167,depth:0},start:r.time-age,delay,card:high,done:age>=delay};
        if(age>=delay){r.x=274;r.y=r.blink.to.y;}
      }
    }
    if(id==='grapple'){
      r.grapple={x:200,y:17,length:85,hookAngle:-1.57};
      r.x=200-77*Math.cos(phase);r.y=162-40*Math.cos(phase)**2;r.vx=212*Math.sin(phase);
    }
    if(has('guard','dive','barrage','fire','rain','burst')){
      const silver=id==='burst'&&Math.floor(now/2600)%2===1;
      const n=silver?MAX_CROWS:has('fire','dive')?1:8;
      if(has('guard','burst'))r.x=200;
      r.crowGuard=id==='guard';
      if(silver){
        r.y=130;r.crowGuard=t<.4;
        if(t<.4)r.crowBurst={started:r.time-t*8,face:1};
        else if(t<.64)r.gather={start:r.time-(t-.4)/.24*COLLAPSE_TIME,face:1};
        else{
          r.silverUntil=r.time+20;
          r.crowWaves=[{x:r.x,y:r.y-43,started:r.time-(t-.64)*2.6,echoes:[],silver:true,radius:500}];
        }
      }else if(id==='burst'){
        r.y=145;
        if(t<.35)r.crowBurst={started:r.time-t*8,face:1};
        else r.crowBurstPose={until:r.time+.43-(t-.35)*2.6,face:1};
      }
      for(let i=0;i<n;i++){
        const angle=i*2*Math.PI/n,dx=Math.cos(angle),dy=Math.sin(angle);
        const b={hp:1,primary:i===0,x:80+232*u+dx*35,y:48+77*u+dy*34};
        if(silver){
          if(t>=.64)continue;
          const scale=t<.4?1:gatherRadius((t-.4)/.24);
          const [x,y]=burstFormation(r,i,n);
          b.x=r.x+(x-r.x)*scale;b.y=r.y-43+(y-r.y+43)*scale;
        }else if(id==='burst'){
          b.x=r.x+dx*(48+150*u);b.y=r.y-43+dy*(48+150*u);
          if(t>=.35)b.nova={angle};
        }
        if(id==='rain'){b.x=170+i*25;b.y=24+125*u+dy*14;}
        if(has('fire','rain'))b.fire={phase:'flight',face:1,trail:Array.from({length:9},(_,k)=>({x:b.x-(id==='rain'?0:6*k),y:b.y-(id==='rain'?6:2)*k}))};
        if(has('dive','barrage'))b.dive={x:b.x,target:{x:350}};
        r.flock.push(b);
      }
    }
    drawMoveScene(r,[],()=>{});
    drawCards(r);
    ctx.fillStyle='#d8ffaf';ctx.font='bold 13px monospace';ctx.textAlign='right';ctx.fillText(key,390,191);
  }finally{ctx.restore();ctx=scene;clock=sceneClock;}
}
