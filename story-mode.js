const CORE_KOS=10, CORES_PER_BOSS=3;
const chapters=[
  {title:'Glassworks',district:'Industrial quarter',color:'#77dfca',x:27,y:71,activity:'Narcotics manufacturing and distribution',mini:0,
   intro:'X used to break into buildings like this for a living. Emmy was the first person to ask what he could do with that skill besides take things. When the syndicate kidnapped her, she left a freight receipt at her door for him to find.',
   dialogue:[['X','That’s Emmy’s handwriting on the duplicate. She left this here for me.'],['X','The lab is Lucian Morrow’s. If they moved her through here, someone at the docks signed for the transfer.']],
   outro:'Lucian Morrow’s ledger points to a freighter unloading at the east docks.',
   enemy:{name:'Lab Courier',hp:73,hit:16,speed:103,reach:45,weakness:2,desc:'Carries sealed shipments between the lab and the syndicate’s street distributors.'},
   boss:{name:'Lucian Morrow',hp:620,hit:34,ranged:23,area:35,speed:115,reach:75,height:158,weakness:2,desc:'Runs the syndicate’s drug labs and distribution routes. Works with Rime.'}},
  {title:'Iron Harbor',district:'Freight docks',color:'#ffab69',x:72,y:72,activity:'Arms smuggling and weapons development',mini:1,
   intro:'The freight cranes are still running after midnight. X follows the manifest to a warehouse whose cargo never goes through customs.',
   dialogue:[['X','False compartment. I used to leave a nick in the latch, too.'],['X','Calder’s people shipped weapons into the city. Emmy’s name is on the return manifest, headed for the theatre district.']],
   outro:'The shipping records identify a locked service entrance in the nightlife district.',
   enemy:{name:'Harbor Sentry',hp:89,hit:21,speed:83,reach:51,weakness:1,gun:true,desc:'Guards concealed freight for Calder’s weapons operation.'},
   boss:{name:'Calder',hp:690,hit:38,ranged:26,area:44,speed:102,reach:85,height:166,weakness:1,desc:'Develops and smuggles weapons through the harbor. Kiln keeps his docks secure.'}},
  {title:'Neon Veil',district:'Theatre district',color:'#ed90e7',x:31,y:28,activity:'Human trafficking and sexual exploitation',mini:2,
   intro:'Under the marquees and hotel lights, Seraph’s people use service corridors to move captives unseen. X heads for the entrance listed in the manifest.',
   dialogue:[['Informant','Emmy got the others to the stairwell before they moved her. I saw her take one of their access cards.'],['X','Get the survivors somewhere safe. I’ll follow the card’s last access log.']],
   outro:'The access log shows Emmy’s card was used inside the downtown data campus.',
   enemy:{name:'Veil Fixer',hp:82,hit:20,speed:117,reach:47,weakness:0,desc:'Moves captives through the district and erases the paper trail.'},
   boss:{name:'Seraph',hp:660,hit:35,ranged:24,area:37,speed:132,reach:76,height:153,weakness:0,desc:'Runs the syndicate’s trafficking operation. Relay controls the theatre district exits.'}},
  {title:'Black Ledger',district:'Downtown data campus',color:'#8ce5fb',x:73,y:30,activity:'Fraud and money laundering',mini:3,
   intro:'Null’s data campus launders the money behind every operation. The account records are backed up off-site. X is here for Emmy.',
   dialogue:[['Emmy, over the intercom','X? I got into their control room. I’ve sent the records. They’re trying to wipe the servers.'],['X','Stay by the service door. I’m coming up.']],
   outro:'The server fire spreads as X reaches Emmy at the service exit.',
   enemy:{name:'Ledger Drone',hp:94,hit:19,speed:106,reach:48,weakness:3,gun:true,desc:'Null’s mobile security unit. Protects compromised banking and identity records.'},
   boss:{name:'Null',hp:765,hit:41,ranged:29,area:47,speed:123,reach:82,height:161,weakness:3,desc:'Oversees the syndicate’s fraud and money laundering empire. Bastion guards the server tower.'}}
];
const chapterLayouts=[
  {sections:['Loading Alley','Cold Hall','Glasshouse'],platforms:[[155,346,248],[407,258,224],[575,158,224]],obstacles:[218,570,736]},
  {sections:['Container Row','Crane Walk','Dry Dock'],platforms:[[328,365,192],[150,263,252],[452,161,280]],obstacles:[153,440,709]},
  {sections:['Service Lane','Backstage','Hotel Terrace'],platforms:[[167,374,242],[420,281,226],[600,180,208]],obstacles:[276,493,750]},
  {sections:['Power Annex','Switchyard','Server Tower'],platforms:[[311,356,278],[580,248,236],[387,142,251]],obstacles:[174,459,778]}
];
chapters.push(...laterChapters);
chapterLayouts.push(...[
  ['Closed Concourse','Signal Walk','Platform Zero'],
  ['Intake Hall','Index Vault','Records Annex'],
  ['Intake Gates','Pump Gallery','Overflow Chamber'],
  ['Bell Court','North Cloister','Choir Loft'],
  ['Service Entrance','Observation Wards','Threshold Lab']
].map(sections=>({sections})));
chapterAssets.push(...laterBackdropAssets);
for(const [i,chapter] of chapters.entries()){
  if(i>=4)continue;
  Object.assign(chapter.enemy,{storySprite:i,color:chapter.color});
  Object.assign(chapter.boss,{mainSprite:i,color:chapter.color,windup:.42,strikeTime:.24,recovery:.52,lunge:235});
  chapter.boss.hp+=175;
}
for(const chapter of chapters){
  if(chapter.miniKind)chapter.miniKind.hp=Math.round(Math.round(chapter.miniKind.hp*1.8)*1.2);
  chapter.boss.hp=Math.round(Math.round(chapter.boss.hp*1.85)*1.2);
  if(chapter.demonKind)chapter.demonKind.hp=Math.round(Math.round(chapter.demonKind.hp*1.85)*1.2);
}
const storyBackgrounds=chapters.map(()=>new Image());
const storySpriteArt=new Image(),storyBossArt=new Image();
const storyLoads=()=>[
  ...storyBackgrounds.map((image,i)=>()=>preload(image,chapterAssets[i])),
  ()=>preload(storySpriteArt,storySpriteAsset),()=>preload(storyBossArt,storyBossAsset)
];
function storyUnlocked(i){return i===0||king()||profile.storyCleared.includes(i-1);}
const cityLandmarks=[
  [12,73],[45,83],[83,77],[89,44],[54,50],[21,44],[12,17],[52,18],[87,13]
];
function storyMap(){
  mode='menu';page='story';
  const panel=$('panel');
  panel.className='story-map';
  panel.style.backgroundImage='';
  const route=cityLandmarks.map(([x,y])=>x+','+y).join(' ');
  panel.innerHTML='<div class="map-header"><h2>Story Mode</h2>'+avatarPicker()+'</div><div class="map-sites" style="--city-map:url('+cityMapAsset+')"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+route+'" /></svg>'+chapters.map((chapter,i)=>{
    const [x,y]=cityLandmarks[i];
    const cleared=profile.storyCleared.includes(i), unlocked=storyUnlocked(i);
    return '<button style="--map-x:'+x+'%;--map-y:'+y+'%;--map-color:'+chapter.color+'" data-chapter="'+i+'" '+(unlocked?'':'aria-disabled="true"')+' aria-describedby="boss-preview-'+i+'"><span class="landmark-pin">'+(i+1)+'</span><b>'+chapter.title+'</b><span class="map-status">'+(cleared?'Cleared':unlocked?chapter.district:'Locked')+'</span></button>'+bossPreview(chapter,i);
  }).join('')+'</div><button data-go="menu">Back to title</button>';
  for(const canvas of panel.querySelectorAll('[data-boss-head]'))renderBossHead(canvas,canvas.dataset.bossHead);
}
function storyPanel(kind){
  const s=run.story,c=chapters[s.index], panel=$('panel');
  mode='story-dialogue';page=kind;keys.clear();
  cancelCrowBurst(run);
  releaseFireHold(run,true);
  run.crowHold=null;run.crowGuard=false;
  $('hud').hidden=true;$('touch').hidden=true;$('bossHud').hidden=true;
  panel.hidden=false;panel.className='story-panel';
  panel.style.backgroundImage='';
  panel.style.setProperty('--chapter-color',c.color);
  let numbered=null, dialogueSpeaker=null;
  if(kind==='prologue'){
    const entry=prologuePanels()[s.dialogue];
    numbered=entry;
    panel.innerHTML=sceneArt(entry)+'<div class="story-copy"><p class="tag">Prologue</p><h2>'+entry.speaker+'</h2><p>'+entry.text+'</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='chapter-title'){
    numbered=chapterEntry(s.index);
    panel.innerHTML=sceneArt(chapterEntry(s.index))+'<div class="story-copy"><p class="tag">Chapter '+(s.index+1)+' · '+c.district+'</p><h2>'+c.title+'</h2><p>'+c.intro+'</p><p class="story-side">Target · '+c.boss.name+' · '+antagonistRoles[s.index]+'</p><button class="primary" data-go="story-continue">Enter chapter</button></div>';
  }else if(kind==='comic'){
    const line=c.dialogue[s.dialogue];
    numbered={speaker:line[0],text:line[1],chapter:s.index};
    const scene=s.index<4?{speaker:line[0],text:line[1],panel:s.index,original:true}:campaignScene(line[0],line[1],Math.min(10,s.index+1));
    panel.innerHTML=sceneArt({...scene,chapter:s.index})+'<div class="story-copy"><h2>'+scene.speaker+'</h2><p>'+scene.text+'</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='manifestation'){
    const entry={...summoningScene(s.index),chapter:s.index,frame:'ritual'};
    numbered=entry;
    panel.innerHTML=sceneArt({...entry,chapter:s.index})+'<div class="story-copy"><p class="tag">The summoning</p><h2>'+entry.speaker+'</h2><p>'+entry.text+'</p>'+storySide(entry)+'<button class="primary" data-go="story-continue">Face '+c.demon+'</button></div>';
  }else if(kind==='transition'){
    const entry={...transitionScene(s.index),frame:'departure'};
    numbered={...entry,chapter:s.index};
    const unlockMessage=s.index===3?'<p class="rescue-unlock">Emmy is now playable. Select her on the city map or in the pause menu.</p>':'';
    panel.innerHTML=sceneArt({...entry,chapter:s.index})+'<div class="story-copy"><p class="tag">'+c.title+' cleared · '+formatRunTime(s.completedAt??run.time)+'</p><h2>'+entry.speaker+'</h2><p>' +entry.text+'</p>'+unlockMessage+'<nav><button class="primary" data-go="next-chapter">Next chapter</button><button data-go="story">Level Select</button></nav></div>';
  }else if(kind==='reunion'){
    const entry=s.dialogue===0?campaignScene('Emmy','The tower is evacuated. Whatever they built into you, you used it to get people out.',11):campaignScene('X','I only knew who I was because you gave me a chance to choose.',11);
    dialogueSpeaker=entry.speaker;
    panel.innerHTML=sceneArt({...entry,chapter:s.index,frame:'embrace'})+'<div class="story-copy"><p class="tag">'+c.title+' cleared · '+formatRunTime(s.completedAt??run.time)+'</p><h2>'+entry.speaker+'</h2><p>'+entry.text+'</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='ending'){
    panel.innerHTML=sceneArt({speaker:'X and Emmy',frame:'embrace'})+'<div class="story-copy"><h2>Found You</h2><p>Emmy pulls X close as sirens approach. Behind them, flames light the sky over the biomedical tower.</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='thanks'){
    panel.innerHTML=sceneArt({speaker:'X and Emmy',frame:'dawn'})+'<div class="story-copy story-thanks"><h2>Thank you for playing</h2><button class="primary" data-go="story">Level Select</button></div>';
  }else{
    panel.innerHTML='<img src="'+chapterAssets[s.index]+'" alt="'+c.district+' skyline"><div class="story-copy"><h2>'+c.title+' cleared</h2><p>'+c.outro+'</p><button class="primary" data-go="story">Level Select</button></div>';
  }
  if(!numbered&&['reunion','ending','thanks'].includes(kind)){
    const pages=boardPages();numbered=pages.at(kind==='thanks'?-1:-2);
  }
  if(numbered)panel.insertAdjacentHTML('beforeend',storySlideNumber(numbered));
  const speaker=dialogueSpeaker||numbered?.speaker;
  if(speaker)panel.querySelector('.story-copy h2')?.insertAdjacentHTML('afterbegin',speakerHeadMarkup(speaker));
  drawDialoguePortraits(panel);
  if(kind==='chapter-title'&&canReplayBoss(s.index))panel.querySelector('.story-copy')?.insertAdjacentHTML('beforeend','<button data-go="boss-picker">Boss Select</button>');
  if(kind==='prologue'||kind==='chapter-title'||kind==='comic'&&s.dialogue>0||
    kind==='reunion'&&s.dialogue>0||kind==='ending'||kind==='thanks'){
    panel.querySelector('.story-copy')?.insertAdjacentHTML('beforeend','<button data-go="story-back">Back</button>');
  }

}
function beginStory(index){
  if(!storyUnlocked(index))return;
  if(!slots[slot]){
    pendingChapter=index;
    show('saves');
    return;
  }
  const previous=run?.story;
  const carry=previous?.phase==='clear'&&previous.index+1===index?
    {hp:run.hp,reserve:run.reserve,ammo:run.ammo,lives:run.lives,orbUntil:Math.max(0,run.orbUntil-run.time),orbKind:run.orbKind}:null;
  play();
  if(carry)Object.assign(run,carry);
  run.story={index,section:1,phase:'search-mini',kills:0,cores:0,dialogue:0,hazards:[],supportAt:0,supports:0,boss:null};
  storyPanel(index===0&&!canReplayBoss(index)?'prologue':'chapter-title');
}
function previousStoryPanel(){
  const s=run.story;
  if(page==='chapter-title'&&s.index===0){s.dialogue=prologuePanels().length-1;storyPanel('prologue');}
  else if(page==='chapter-title'||page==='prologue'&&s.dialogue===0)show('story');
  else if(page==='ending'){s.dialogue=1;storyPanel('reunion');}
  else if(page==='thanks')storyPanel('ending');
  else if(s.dialogue>0&&['prologue','comic','reunion'].includes(page)){s.dialogue--;storyPanel(page);}
}
function continueStory(){
  const s=run.story;
  if(page==='prologue'){
    s.dialogue++;
    if(s.dialogue<prologuePanels().length)storyPanel('prologue');
    else {s.dialogue=0;storyPanel('chapter-title');}
  }else if(page==='chapter-title'){
    resume();
  }else if(page==='comic'){
    s.dialogue++;
    if(s.dialogue<chapters[s.index].dialogue.length)storyPanel('comic');
    else resume();
  }else if(page==='manifestation'){enterStoryBoss(true,true);resume();
  }else if(page==='reunion'){
    s.dialogue++;
    if(s.dialogue<2)storyPanel('reunion');
    else storyPanel('ending');
  }else if(page==='ending')storyPanel('thanks');
}
function collectStoryCore(){
  const r=run,s=r.story;
  if(!s||!s.phase.startsWith('search'))return;
  s.cores++;
  profile.coresFound=(profile.coresFound||0)+1;
  if(profile.coresFound>=50)unlock('fiftycores');
  save();
  unlock('core');
  if(s.cores===CORES_PER_BOSS){unlock('fourcores');return;}
  if(s.phase==='search-mini'&&s.cores===1){
    s.section=2;s.dialogue=0;storyPanel('comic');
  }else if(s.phase==='search-mini'&&s.cores===2){
    s.section=3;
    speech(s.index<4?{speaker:'X',text:chapters[s.index].outro,panel:s.index,original:true}:campaignScene('X',chapters[s.index].outro,Math.min(10,s.index+1)));
  }
}
function enterStoryBoss(main,demon=false){
  const r=run,s=r.story,c=chapters[s.index],kind=demon?c.demonKind:main?c.boss:chapterMini(c);
  s.phase=main?'main':'mini';s.hazards.length=0;
  if(kind.name==='The Red Sovereign'){
    s.finalEncounter=true;
    s.supports=0;
    r.enemies.length=0;
    r.enemyShots.length=0;
    r.platforms=r.platforms.filter(o=>o.kind!=='dumpster');
  }
  r.loot=r.loot.filter(item=>item.type!=='core');
  const ahead=r.cam+W-97;
  const boss=makeEnemy(kind,clearStreetPosition(Math.max(r.x+184,ahead),r.cam+60,r.cam+W+135),true);
  Object.assign(boss,{boss:true,mainBoss:main,demon,maxHp:kind.hp,travel:0,attack:null,cool:.95,areaAt:r.time+4.1});
  s.boss=boss;
  if(isSovereign(boss)){
    boss.finalBoss=true;
    const staging=r.x+760;
    boss.x=staging;boss.prepareUntil=r.time+1.6;boss.nextShot=r.time+3.5;
    s.finalGroup=[boss];
    const summons=[chapters[6].demonKind,chapters[7].demonKind,chapterMini(c)];
    for(const [i,ally] of summons.entries()){
      const x=staging+110*(i+1);
      const fighter=makeEnemy(ally,x,true);
      Object.assign(fighter,{boss:true,mainBoss:!!ally.demon,demon:!!ally.demon,finalBoss:true,
        maxHp:ally.hp,prepareUntil:r.time+1.6+i*.24,attack:null,cool:.65+i*.3,areaAt:r.time+4+i*.9,nextShot:r.time+3+i*.55});
      s.finalGroup.push(fighter);
    }
  }
  if(!demon)boss.dialogueAt=r.time+5.6;
  if(!s.finalEncounter){
    if(main){s.supportAt=r.time+1.65;s.supports=5;}
    else if(s.index>=6){s.supportAt=r.time+2.9;s.supports=2;}
  }
  const dialogue=demon?campaignScene(kind.name,'The gateway remembers your heartbeat, Project X.',Math.min(10,s.index+1)):
    s.index>=4?campaignScene(kind.name,main?c.arrival[0]:c.boss.name+' sent me for your fragments. You’ve read enough of our records.',Math.min(10,s.index+1)):
    main?extraScenes[s.index+2]:{speaker:kind.name,text:c.boss.name+' wants that data back. Tell me, X. Did you leave your old trade, or did it leave you?',panel:s.index,original:true};
  speech(dialogue);
  r.notice={text:(main?'Main boss · ':'Mini-boss · ')+kind.name,t:3};
}
function onStoryKill(enemy){
  const r=run,s=r.story;
  if(enemy.finalBoss){
    s.finalGroup=s.finalGroup.filter(e=>e.hp>0);
    s.boss=s.finalGroup[0]||null;
    if(s.boss)return;
    s.finalGroup=null;
  }
  if(enemy.mainBoss||enemy.finalBoss){
    const chapter=chapters[s.index];
    s.afterLoot=chapter.demonKind&&!enemy.demon&&!enemy.finalBoss?'transform':'clear';
    if(s.afterLoot==='clear')s.completedAt=r.time;
    s.phase='loot';
    s.lootUntil=r.time+5;
    r.enemyShots.length=0;
    r.notice={text:'Collect boss loot',t:5};
    s.boss=null;s.hazards.length=0;
    if(s.afterLoot==='transform')unlock('vessel');
    if(enemy.demon||enemy.finalBoss)unlock('demon');
    return;
  }
  if(enemy.boss){
    s.phase='search-main';s.boss=null;s.kills=0;s.cores=0;s.hazards.length=0;
    r.ammo+=18;
    speech(s.index<4?{speaker:'X',text:'Three more fragments and I can trace '+chapters[s.index].boss.name+' directly.',panel:s.index,original:true}:campaignScene('X','Three more fragments. Then we find who gave these orders.',Math.min(10,s.index+1)));
    return;
  }
  if(!s.phase.startsWith('search'))return;
  s.kills++;
  if(s.kills%CORE_KOS===0)spawnLoot(enemy.x,enemy.y,'core');
}
function updateStory(){
  const r=run,s=r.story;
  if(s.phase==='loot'){
    if(r.time<s.lootUntil)return;
    s.phase=s.afterLoot;
  }
  if(s.phase==='transform'){s.phase='interlude';storyPanel('manifestation');return;}
  if(s.phase==='clear'){
    if(!profile.storyCleared.includes(s.index))profile.storyCleared.push(s.index);
    unlock(campaignAwards[s.index]);
    if(s.index===2)unlock('rescue');
    if(s.index===5)unlock('protocol');
    if([6,7,8].every(i=>profile.storyCleared.includes(i)))unlock('threeDemons');
    profile.cash+=r.cash;r.cash=0;save();
    $('speech').hidden=true;
    s.dialogue=0;
    storyPanel(s.index===chapters.length-1?'reunion':'transition');
    return;
  }
  if(s.phase==='main'||s.phase==='mini'){
    if(s.boss?.dialogueAt&&r.time>=s.boss.dialogueAt){
      speech(bossDialogue(s.index,s.phase==='mini'));
      s.boss.dialogueAt=0;
    }
    if(s.supports>0&&r.time>=s.supportAt&&r.enemies.filter(enemy=>enemy.hp>0&&Math.abs(enemy.x-r.x)<540).length<5){
      const kind=s.phase==='mini'?{...laterChapters[3+(s.index%2)].miniKind,hp:boosted(164),hit:boosted(25),lesser:true}:chapters[s.index].enemy;
      const x=clearStreetPosition(r.cam+W-58,r.cam+45,r.cam+W+55);
      r.enemies.push(makeEnemy(kind,x,Boolean(kind.gun)));
      s.supports--;s.supportAt=r.time+3.2;
    }
    return;
  }
  if(s.phase.startsWith('search')&&s.cores>=CORES_PER_BOSS)enterStoryBoss(s.phase==='search-main');
}
function mainBossHazard(enemy,dt){
  const r=run,hazards=runHazards(r);
  if(!hazards)return;
  if(r.time>=enemy.areaAt){
    enemy.areaAt=r.time+(isSovereign(enemy)?sovereignRage(enemy)?3.4:4.35:4.6)/ENEMY_BOOST;
    const style=enemy.kind.mainSprite%4;
    const pattern=style===0?[[0,115,.72,.65]]:style===1?[[-104,78,.78,.38],[104,78,.97,.38]]:
      style===2?[[0,93,.57,.32],[-130,61,.88,.32]]:[[-146,67,.78,.40],[0,67,.98,.40],[146,67,1.18,.40]];
    if(sovereignRage(enemy))pattern.push([-200,80,.74,.6],[200,80,.82,.6]);
    for(const [offset,width,left,hot] of pattern){
      const x=clamp(r.x+offset,r.cam+30,r.cam+W-30);
      const sovereign=isSovereign(enemy);
      const windup=sovereign?left*.9:left;
      hazards.push({x,y:sovereign||enemy.skyFlight?sovereignGroundAt(r,x):clamp(r.y,-125,street),width:width*ENEMY_BOOST,left:windup,windup,hot,hit:false,owner:enemy});
    }
  }
}
function advanceBossHazards(dt){
  const r=run, hazards=runHazards(r);
  if(!hazards)return;
  for(const hazard of hazards){
    if(hazard.owner.hp<=0||hazard.owner.shellshock>0){hazard.hot=0;continue;}
    if(hazard.left>0){
      hazard.left-=dt;
      if(hazard.left<=0)r.fx.push({x:hazard.x,y:hazard.y,t:.48,blast:isSovereign(hazard.owner)?3:hazard.owner.kind.weakness,size:hazard.width*(isSovereign(hazard.owner)?1.48:1.2)});
      continue;
    }
    hazard.hot-=dt;
    if(!hazard.hit&&Math.abs(r.x-hazard.x)<hazard.width&&Math.abs(r.y-hazard.y)<65){
      hazard.hit=true;damageX(isSovereign(hazard.owner)?sameSovereignDamage(hazard.owner):hazard.owner.kind.area);
    }
  }
  for(let i=hazards.length-1;i>=0;i--)if(hazards[i].hot<=0)hazards.splice(i,1);
}
function drawStoryHazards(){
  for(const h of runHazards(run)||[]){
    if(polishedHazard(h)){drawStormRing(h);continue;}
    const color=h.owner.kind.color, active=h.left<=0;
    ctx.fillStyle=active?color+'64':color+'24';ctx.strokeStyle=color;ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(h.x,h.y-2,h.width,25,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.save();
    const intensity=active?Math.min(1,h.hot*5):1-clamp(h.left,0,1);
    if(active&&bossAttackArt.naturalWidth){
      ctx.globalAlpha=Math.min(1,.38+intensity*.6);
      art(bossAttackArt,bossAttackFrames,bossEffectIndex(h.owner),h.x,h.y+4,h.width*.88);
    }
    ctx.globalAlpha=.6+intensity*.3;
    const glow=ctx.createRadialGradient(h.x,h.y-3,3,h.x,h.y-3,h.width);
    glow.addColorStop(0,color+(active?'9c':'36'));glow.addColorStop(1,color+'00');
    box(h.x-h.width,h.y-31,h.width*2,53,glow,null);
    for(const ratio of [.42,.74,1]){
      ctx.strokeStyle=color;ctx.lineWidth=1.4+ratio;
      ctx.beginPath();ctx.ellipse(h.x,h.y-4,h.width*ratio,12+ratio*18,0,clock%6.28,clock%6.28+4.6);ctx.stroke();
    }
    if(active)for(let i=-3;i<=3;i++){
      const x=h.x+i*h.width/4,flicker=Math.sin(clock*34+i)*13;
      const plume=45+intensity*65-Math.abs(i)*9;
      line(color,3,[x,h.y],[x+i*8+flicker,h.y-plume*.55],[x+i*13,h.y-plume]);
      line('#f1ebff',1.25,[x,h.y],[x+i*8+flicker,h.y-plume*.55],[x+i*13,h.y-plume]);
    }
    ctx.restore();
  }
}
function storyObjective(s){
  if(s.phase==='loot')return 'Collect boss loot · '+Math.max(0,Math.ceil(s.lootUntil-run.time))+'s';
  if(s.phase==='mini')return 'Defeat '+chapterMini(chapters[s.index]).name;
  if(s.finalGroup)return 'Defeat the final bosses · '+s.finalGroup.length+' left';
  if(s.phase==='main')return 'Defeat '+(s.boss?.kind.name||chapters[s.index].boss.name);
  return (chapterLayouts[s.index]?.sections[s.section-1]||chapters[s.index].district)+' · Core '+s.cores+'/'+CORES_PER_BOSS+' · Next drop '+(CORE_KOS-s.kills%CORE_KOS)+' KOs';
}
function rosterMenu(){
  mode='menu';page='characters';
  const panel=$('panel');
  panel.className='roster-panel';
  const people=[
    {name:'X',hp:MAX_HEALTH,damage:'Punch '+unarmed.punch.damage+' · Kick '+unarmed.kick.damage+' · Cards 25 / 44 · Weapons 36–88',weak:'Incoming damage outside the crow block',desc:'A former thief searching for Emmy through the city’s underworld.'},
    {name:'Emmy',hp:MAX_HEALTH,damage:'Same combat moves and gear as X',weak:'Incoming damage outside the crow block',desc:emmyAvailable()?'Playable · Emmy helps the captives escape and joins the fight.':'Rescue Emmy in Black Ledger to play as her.'},
    {name:'Kuro',hp:CROW_HP,damage:'48 swoop · 90 dive bomb',weak:'Rooftop hunters. Returns in five seconds if defeated.',desc:'Your loyal scout can dive bomb without being sacrificed.'},
    {name:'Recruited crow',hp:CROW_HP,damage:'34 swoop · 90 dive bomb',weak:'Rooftop hunters',desc:'Every other regular crow knockout recruits a bird. Each lost crow restores five health.'}
  ];
  const regular=[...foes,...roofFoes,...chapters.map(c=>c.enemy)].map(e=>({
    name:e.name,hp:e.hp,damage:e.hit+' melee'+(e.gun||e.weapon||e===foes[1]?' · '+(e.ranged??13)+' ranged':''),
    weak:e.weakness===undefined?'Standard damage and charged card effects':decks[e.weakness].power+' charged cards',
    desc:e.desc||({Gangster:'Street-level syndicate muscle.','Armed bully':'An armed street enforcer who fires between advances.',Pickpocket:'A fast fighter who can steal run cash.','Alley lookout':'A patrol spotter with a quick close-range strike.','Feral pit bull':'A low target. Crouched punches and kicks can reach it.','Knife Stalker':'A hooded rooftop hunter who prioritizes crows.','Crossbow Watcher':'A hooded rooftop marksman who prioritizes crows.'}[e.name])
  }));
  const bossesInfo=[...bosses,...laterChapters.map(c=>c.miniKind),...chapters.map(c=>c.boss),...laterChapters.flatMap(c=>c.demonKind?[c.demonKind]:[])].map((e,i)=>({
    name:e.name,hp:e.hp,damage:e.hit+' melee · '+(e.ranged??21)+' projectile'+(e.area?' · '+e.area+' area':''),
    weak:decks[e.weakness].power+' charged cards',
    desc:e.desc||('Mini-boss serving '+chapters[i].boss.name+'.')
  }));
  panel.innerHTML='<h2>Characters</h2><button data-go="menu">Back to title</button><div class="roster-grid">'+[...people,...regular,...bossesInfo].map((p,i)=>
    '<article><div class="character-portraits anime-primary"><button class="portrait-button" data-view-anime="'+i+'" aria-label="View '+p.name+' anime portrait"><canvas class="portrait" data-anime-portrait="'+i+'" width="220" height="268" aria-hidden="true"></canvas></button><button class="portrait-button anime-icon" data-view-roster="'+i+'" aria-label="View '+p.name+' game sprite">Game sprite</button></div><h3>'+p.name+'</h3><p>'+p.desc+'</p><small>Health '+(p.hp??'—')+' · '+p.damage+'</small><small>Susceptible to '+p.weak+'</small></article>').join('')+'</div>';
  panel.insertAdjacentHTML('beforeend','<h2>Skins</h2>'+skinList());
  paintSkinPreviews();
  rosterEntries=[...people,...regular,...bossesInfo];
  for(const canvas of panel.querySelectorAll('[data-anime-portrait]'))thumbnail(canvas,...animePortrait(Number(canvas.dataset.animePortrait)),'none',true);
}
