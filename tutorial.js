// Practice owns a temporary profile. No cash, inventory or achievements leave the course.
const courseEnd=135+500*12;
let practiceOwner=null;
const lessons=[
 ['walk','Find your feet','← → / A D','X, I’m Emmy. You lost your memory. Walk with me.','Walk 3 m','Hold Left or Right to move. Up and Down change street depth. Line up with a target before attacking.',(r,t)=>Math.abs(r.x-t.start)>=36],
 ['depth','Street depth','↑ ↓','The street has depth. Step toward me.','Change lanes','Hold Down to move toward the foreground. Hold Up to return to the back edge. Tap Up again there to jump.',(r,t)=>Math.abs(depth(r)-t.depth)>16],
 ['jump','Air steps','Space × 2','Your shoes still work. Jump, then jump again.','Double jump','Tap Space again in the air. Practice shoes give you three jumps. Up also jumps from a ledge or in midair.',r=>r.jumps>=2],
 ['slam','Ground slam','Space × 2 · ↓','Bring your heels down after the second jump.','Slam after two jumps','Jump twice and hold Down while airborne. Release Down after impact to get moving again.',r=>r.slam||r.kneeHeld],
 ['duck','Crouch & crawl','S + ← →','Stay low. You can fight from there, too.','Crouch','Hold S on the ground to crouch. Add a direction to crawl. At the front edge you can also press Down again.',r=>r.crawling],
 ['punch','Punch','V','Get close and throw a punch.','Throw a punch','Face a bot in your lane and tap V. Civil bots take hits but never retaliate.',r=>r.attack?.type==='punch'],
 ['kick','Kick','C','Now try a kick. Watch your reach.','Kick','Face a nearby target and tap C. Crouch first to try a low kick.',r=>r.attack?.type==='kick'],
 ['weapon','Melee weapons','1–4 · X','Your old weapons are here. Pick one and swing.','Equip 1–4, then X','1 crowbar, 2 bat, 3 katana, 4 chainsaw. Q cycles weapons. Press the same number to stow it. X attacks.',r=>r.attack?.type==='weapon'],
 ['deck','Elemental decks','5–8 / T','Remember your trick cards? Change decks.','Switch decks','5 Ember burns. 6 Black Ice freezes. 7 Live Wire shocks nearby foes. 8 Boom Box explodes. T cycles decks.',(r,t)=>profile.deck!==t.deck],
 ['card','Throw a card','B','Aim down your lane. Let a card fly.','Release B','Tap B to throw. Card pickups restore ammo. Your practice supply refills automatically.',r=>!!r.throwAnim||r.shots.length>0],
 ['charge','Charged card','Hold B','Hold that card until the meter fills.','Charge and release B','Hold B for at least half a second. Release when CHARGED appears to fire a powered card.',(r,t)=>t.charged&&r.charge===null],
 ['heal','Health & reserve','+ pickup','Grab the cross. Extra health fills your reserve.','Collect a health cross','Walk over a health cross for 50 HP. Excess becomes blue reserve. Health slowly regenerates. P opens the pause shop for supplies.',(r,t)=>t.healed],
 ['orb','Power orbs','H · N','Try an orb. I packed extras.','Use an orb','H cycles, N activates. Gold protects, red boosts damage, blue slows enemies but halves damage dealt, green heals but strengthens enemies. Wait for each effect to end.',r=>orbActive(r)],
 ['guard','Crow shield','Hold Z','Kuro remembers you. Call the flock around you.','Raise a shield','Hold Z. Six available crows form a full circle. Fewer guard your front. Release Z to lower it.',r=>r.crowGuard],
 ['dive','Kuro’s swoop','Tap Z','A quick tap sends a crow diving.','Send a crow at a nearby bot','Approach a bot, tap Z and wait briefly. A ready crow dives at a nearby target. Auto-attack starts off here.',r=>r.flock.some(b=>b.dive&&!b.dive.bomb)],
 ['barrage','Flock barrage','Z × 2','Two fast taps. Give the flock a target.','Double-tap Z near bots','Tap Z twice within 0.3 seconds. Without nearby enemies the flock scatters. Practice replenishes lost crows.',r=>r.flock.some(b=>b.dive?.bomb)],
 ['fire','Fire crow','Shift','Send a burning crow toward the nearest bot.','Tap Shift','Tap either Shift key. A ready crow seeks a target and ignites on impact.',r=>r.flock.some(b=>b.fire?.phase==='flight')],
 ['rain','Crow rain','Hold Shift','Raise the flock. Now let the fire rain down.','Hold and release Shift','Hold Shift until crows hover above you, then release to rain them down. Allow time for crows to recharge.',r=>r.flock.some(b=>b.fire?.rain)],
 ['burst','Crow burst','Z + Space','Hold Z through your second jump. Keep Space down.','Charge and release a burst','Hold Z. Jump, then hold the second Space for at least half a second. Keep Z down and release Space to fire. Wait three seconds for full charge.',(r,t)=>t.burstDone],
 ['blink','Shadow step','← × 2 / → × 2','Double-tap a direction. Be there in a flash.','Teleport sideways','Tap Left or Right twice quickly. Bots near either end are stunned for one second. Platforms limit how far you can go.',r=>r.blink?.done&&!r.blink.card],
 ['run','Sprint','→ × 3','Three taps, then hold the last one.','Sprint','Triple-tap Left or Right quickly and keep the third press down. The second press teleports you.',r=>!!r.sprint],
 ['anchor','Anchor step','Enter','Face a rooftop anchor. I’ll meet you up there.','Teleport to an anchor','Press Enter to teleport to the nearest anchor ahead. Turn around if you reach the last building.',r=>r.blink?.done&&r.blink.card],
 ['drop','Drop through','↓ × 2','You can slip down through a ledge.','Drop one level','On a platform, tap Down twice quickly. Use Enter to get onto a ledge first.',r=>!!r.dropPlatform],
 ['ladder','Ladders','W / ↓','The ladder is your quiet way up.','Climb a ladder','Stand at a ladder on the back edge and hold W to climb. Use Down to descend. Up jumps when standing on a ledge.',r=>r.climbing],
 ['grapple','Grapple','G · Space','Hook a higher anchor. Swing and jump away.','Attach the grapple','Near a building, face an anchor and press G. Use Left or Right to swing, Up or Down to adjust the rope and Space to jump off.',r=>!!r.grapple],
 ['mask','Mask up','M','There you are, X. Ready to try Hostile?','Toggle your mask','Press M to toggle your mask. Civil and Hostile can be switched anytime. P pauses, F toggles fullscreen and E returns to the menu.',(r,t)=>r.masked!==t.mask]
];
function dismissBubble(){
  if(!run)return;
  run.bubble=0;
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
  for(const e of run.enemies){e.shotPose=0;e.cool=.7;e.nextShot=run.time+1;e.alert=0;}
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
  t.index=index;t.free=false;t.start=r.x;t.depth=depth(r);t.deck=profile.deck;t.mask=r.masked;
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
  if(t.free||t.complete)return;
  if(r.charge!==null&&r.time-r.charge>=CHARGE_TIME)t.charged=true;
  if(lessons[t.index][6](r,t)){
    t.complete=true;$('goal').textContent='✓ '+lessons[t.index][1]+' · Practice or continue';
    $('lessonNext').textContent=t.index===lessons.length-1?'Finish':'Next';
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
function animateMove(canvas,now){
  const [id,,key]=lessons[Number(canvas.dataset.index)],c=canvas.getContext('2d');
  const t=now%2400/2400, cycle=t*Math.PI*2, u=clamp((t-.35)*2.4,0,1);
  const has=(...moves)=>moves.includes(id);
  const glow=(x,y,r,color,fill=false)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=c.fillStyle=color;c.lineWidth=2;fill?c.fill():c.stroke();
  };
  function sprite(img,frames,i,x,y,h,flip=false){
    if(!img.naturalWidth||!frames[i])return;
    const [sx,sy,w,sh]=frames[i],width=h*w/sh;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    c.drawImage(img,sx,sy,w,sh,-width/2,-h,width,h);c.restore();
  }
  c.save();c.scale(1.5,1.5);c.fillStyle='#100b24';c.fillRect(0,0,320,160);
  for(let i=0;i<320;i+=20){c.fillStyle='#23183f';c.fillRect(i,0,1,160);c.fillRect(0,i,320,1)}
  c.fillStyle='#554e86';c.fillRect(0,135,320,2);
  let x=80,y=135,h=64,i=8,walk=[1,2,3,2][Math.floor(t*12)%4];
  const target=has('punch','kick','weapon')?186:255;
  if(has('punch','kick','weapon','card','charge','deck','dive','barrage','rain','fire','burst'))
    sprite(streetCastArt,streetCastFrames,0,target+(u>.68?8:0),135,60);
  if(has('walk','run','heal','duck')){x=44+t*202;i=walk;}
  if(id==='run'&&t>.23)x=clamp(175+u*120,0,290);
  if(id==='duck'){i=7;h=38}
  if(id==='depth'){y-=22*(1-Math.cos(cycle));i=walk}
  if(has('jump','slam','burst')){
    y-=Math.sin(Math.PI*t)*55+Math.abs(Math.sin(cycle))*22;i=7;
    if(id==='slam'&&t>.55){y=Math.min(135,75+(t-.55)*450);if(y===135)glow(x,133,55*(t-.68)+1,'#ffac65')}
  }
  if(has('grapple','anchor','drop','ladder')){
    c.fillStyle='#977adb';c.fillRect(150,67,135,4);glow(215,59,5,'#cefe89');
    if(id==='ladder'){for(let j=66;j<135;j+=8)c.fillRect(177,j,24,3);x=190;y-=68*t;i=walk}
    if(id==='drop'){x=210;y-=68*(1-u)}
    if(id==='grapple'){x+=130*u;y-=68*u;c.beginPath();c.moveTo(x,y-42);c.lineTo(215,59);c.stroke()}
  }
  if(has('blink','anchor')&&t>.4){
    x=215;if(id==='anchor')y=67;
    if(t<.59){c.strokeStyle='#ce77ff';c.beginPath();c.moveTo(80,103);c.lineTo(x,y-32);c.stroke();glow(x,y-32,32,'#bd54ff')}
  }
  if(has('punch','kick','weapon')){x=120+u*22;i=(id==='kick'?10:8)+(u>.4&&u<1?1:0)}
  if(id==='weapon')sprite(weaponArt,gearFrames,u>.4&&u<1?6:2,x,y,h);
  else if(id==='mask'&&t>.5)sprite(maskedArt,maskedFrames,0,x,y,h);
  else if(has('jump','slam','burst')&&y<135)sprite(motionArt,motionFrames,7,x,y,58);
  else sprite(combatArt,combatFrames,i,x,y,h);
  if(has('card','charge','deck')){
    const color=decks[id==='deck'?Math.floor(t*4):2].color;
    if(id==='charge'&&u===0)glow(x+20,99,5+t*30,color);
    c.fillStyle=color;c.fillRect(x+16+u*158,96,13,8);
  }
  if(id==='heal'){c.fillStyle='#84ff93';if(t<.52){c.fillRect(147,105,6,22);c.fillRect(139,113,22,6)}c.fillRect(98,38,t<.52?40:115,5)}
  if(id==='orb'){const color=orbSpecs[orbKeys[Math.floor(t*4)]].color;glow(x,102,38,color);glow(170,94,12,color,true)}
  if(has('guard','barrage','dive','fire','rain','burst')){
    const n=has('fire','dive')?1:7;
    for(let j=0;j<n;j++){
      const a=j*6.28/n+cycle,d=id==='burst'?28+u*122:42;
      let bx=x+Math.cos(a)*d,by=y-34+Math.sin(a)*d;
      if(has('dive','fire','barrage')){bx=58+u*196;by=50+u*54+Math.sin(a)*25}
      if(id==='rain'){bx=140+j*20;by=27+u*94}
      if(has('fire','rain'))glow(bx,by,10,'#ff7537',true);
      sprite(flockArt,flockFrames,Math.floor(t*16)%4,bx,by+9,18);
    }
  }
  c.fillStyle='#d8ffaf';c.font='bold 11px monospace';c.textAlign='right';c.fillText(key,309,152);c.restore();
}
