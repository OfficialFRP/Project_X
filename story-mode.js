const chapters=[
  {title:'Glassworks',district:'Industrial quarter',color:'#77dfca',x:27,y:71,activity:'Narcotics manufacturing and distribution',mini:0,
   intro:'X used to break into buildings like this for a living. Emmy was the first person to ask what he could do with that skill besides take things. When the syndicate kidnapped her, she left a freight receipt at her door for him to find.',
   dialogue:[['X','That’s Emmy’s handwriting on the duplicate. She left this here for me.'],['X','The lab is Vex’s. If they moved her through here, someone at the docks signed for the transfer.']],
   outro:'Vex’s ledger points to a freighter unloading at the east docks.',
   enemy:{name:'Lab Courier',hp:73,hit:16,speed:103,reach:45,weakness:2,desc:'Carries sealed shipments between the lab and the syndicate’s street distributors.'},
   boss:{name:'Vex',hp:620,hit:34,ranged:23,area:35,speed:115,reach:75,height:158,weakness:2,desc:'Runs the syndicate’s drug labs and distribution routes. Works with Rime.'}},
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
for(const [i,chapter] of chapters.entries()){
  Object.assign(chapter.enemy,{storySprite:i,color:chapter.color});
  Object.assign(chapter.boss,{mainSprite:i,color:chapter.color,windup:.42,strikeTime:.24,recovery:.52,lunge:235});
}
const storyBackgrounds=chapters.map(()=>new Image());
const storyComic=new Image(),storyEnding=new Image(),storyMapArt=new Image(),storySpriteArt=new Image(),storyBossArt=new Image(),storyWalkArt=new Image();
const storyLoads=()=>[
  ...storyBackgrounds.map((image,i)=>()=>preload(image,chapterAssets[i])),
  ()=>preload(storyComic,comicAsset),()=>preload(storyEnding,endingAsset),()=>preload(storyMapArt,mapAsset),
  ()=>preload(storySpriteArt,storySpriteAsset),()=>preload(storyBossArt,storyBossAsset),()=>preload(storyWalkArt,storyWalkAsset)
];
function storyUnlocked(i){return i===0||king()||profile.storyCleared.includes(i-1);}
function storyMap(){
  mode='menu';page='story';
  const panel=$('panel');
  panel.className='story-map';
  panel.style.backgroundImage='linear-gradient(#10091b44,#10091bb0),url("'+mapAsset+'")';
  panel.innerHTML='<h2>Story Mode</h2><div class="map-sites">'+chapters.map((chapter,i)=>
    '<button style="--map-x:'+chapter.x+'%;--map-y:'+chapter.y+'%;--map-color:'+chapter.color+'" data-chapter="'+i+'" '+(storyUnlocked(i)?'':'disabled')+'><b>'+chapter.title+'</b><small>'+chapter.district+(profile.storyCleared.includes(i)?' · Cleared':storyUnlocked(i)?'':' · Locked')+'</small></button>').join('')+'</div><button data-go="menu">Back to title</button>';
}
function storyPanel(kind){
  const s=run.story,c=chapters[s.index], panel=$('panel');
  mode='story-dialogue';page=kind;keys.clear();
  run.crowHold=null;run.crowGuard=false;
  $('hud').hidden=true;$('touch').hidden=true;$('bossHud').hidden=true;
  panel.hidden=false;panel.className='story-panel';
  panel.style.backgroundImage='';
  panel.style.setProperty('--chapter-color',c.color);
  if(kind==='prologue'){
    const entry=extraScenes[s.dialogue];
    panel.innerHTML=sceneArt(entry)+'<div class="story-copy"><p class="tag">Prologue</p><h2>'+entry.speaker+'</h2><p>'+entry.text+'</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='chapter-title'){
    panel.innerHTML='<img src="'+chapterAssets[s.index]+'" alt="'+c.district+' at night"><div class="story-copy"><p class="tag">Chapter '+(s.index+1)+' · '+c.district+'</p><h2>'+c.title+'</h2><p>'+c.intro+'</p><button class="primary" data-go="story-continue">Enter chapter</button></div>';
  }else if(kind==='comic'){
    const line=c.dialogue[s.dialogue];
    panel.innerHTML='<div class="comic-image" role="img" aria-label="Chapter investigation panel" style="background-image:url('+comicAsset+');background-position:'+((s.index%2)*100)+'% '+(Math.floor(s.index/2)*100)+'%"></div><div class="story-copy"><h2>'+line[0]+'</h2><p>'+line[1]+'</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='reunion'){
    const entry=extraScenes[6+s.dialogue];
    panel.innerHTML=sceneArt(entry)+'<div class="story-copy"><h2>'+entry.speaker+'</h2><p>'+entry.text+'</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='ending'){
    panel.innerHTML='<img src="'+endingAsset+'" alt="X and Emmy embrace a safe distance from a burning building"><div class="story-copy"><h2>Found You</h2><p>Emmy pulls X close as sirens approach. Behind them, flames light the sky over the data campus.</p><button class="primary" data-go="story-continue">Continue</button></div>';
  }else if(kind==='thanks'){
    panel.innerHTML='<div class="story-copy story-thanks"><h2>Thank you for playing</h2><button class="primary" data-go="story">Return to the city map</button></div>';
  }else{
    panel.innerHTML='<img src="'+chapterAssets[s.index]+'" alt="'+c.district+' skyline"><div class="story-copy"><h2>'+c.title+' cleared</h2><p>'+c.outro+'</p><button class="primary" data-go="story">Return to the city map</button></div>';
  }
}
function beginStory(index){
  if(!storyUnlocked(index))return;
  if(!slots[slot]){
    pendingChapter=index;
    show('saves');
    return;
  }
  play();
  run.story={index,section:1,phase:'search-mini',kills:0,cores:0,dialogue:0,hazards:[],supportAt:0,supports:0,boss:null};
  storyPanel(index===0?'prologue':'chapter-title');
}
function continueStory(){
  const s=run.story;
  if(page==='prologue'){
    s.dialogue++;
    if(s.dialogue<2)storyPanel('prologue');
    else {s.dialogue=0;storyPanel('chapter-title');}
  }else if(page==='chapter-title'){
    resume();
  }else if(page==='comic'){
    s.dialogue++;
    if(s.dialogue<chapters[s.index].dialogue.length)storyPanel('comic');
    else resume();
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
  unlock('core');
  if(s.cores===4){unlock('fourcores');return;}
  if(s.phase==='search-mini'&&s.cores===1){
    s.section=2;s.dialogue=0;storyPanel('comic');
  }else if(s.phase==='search-mini'&&s.cores===2){
    s.section=3;
    speech({speaker:'X',text:chapters[s.index].outro,panel:s.index,original:true});
  }
}
function enterStoryBoss(main){
  const r=run,s=r.story,c=chapters[s.index],kind=main?c.boss:bosses[c.mini];
  s.phase=main?'main':'mini';s.hazards.length=0;
  r.loot=r.loot.filter(item=>item.type!=='core');
  const ahead=r.cam+W-97;
  const boss=makeEnemy(kind,clearStreetPosition(Math.max(r.x+184,ahead),r.cam+60,r.cam+W+135),true);
  Object.assign(boss,{boss:true,mainBoss:main,maxHp:kind.hp,travel:0,attack:null,cool:.95,areaAt:r.time+4.1});
  s.boss=boss;
  if(main){s.supportAt=r.time+1.65;s.supports=5;}
  speech(main?extraScenes[s.index+2]:{speaker:kind.name,text:c.boss.name+' wants that data back. You’ll have to get past me first.',panel:s.index,original:true});
  r.notice={text:(main?'Main boss · ':'Mini-boss · ')+kind.name,t:3};
}
function onStoryKill(enemy){
  const r=run,s=r.story;
  if(enemy.mainBoss){s.phase='clear';s.boss=null;s.hazards.length=0;return;}
  if(enemy.boss){
    s.phase='search-main';s.boss=null;s.kills=0;s.cores=0;s.hazards.length=0;
    r.ammo+=18;
    speech({speaker:'X',text:'That bought me an opening. Four more fragments and I can trace '+chapters[s.index].boss.name+' directly.',panel:s.index,original:true});
    return;
  }
  if(!s.phase.startsWith('search'))return;
  s.kills++;
  if(s.kills%12===0)spawnLoot(enemy.x,enemy.y,'core');
}
function updateStory(){
  const r=run,s=r.story;
  if(s.phase==='clear'){
    if(!profile.storyCleared.includes(s.index))profile.storyCleared.push(s.index);
    unlock(['glass','iron','neon','ledger'][s.index]);
    profile.cash+=r.cash;r.cash=0;save();
    $('speech').hidden=true;
    s.dialogue=0;
    storyPanel(s.index===3?'reunion':'chapter-clear');
    return;
  }
  if(s.phase==='main'){
    if(s.supports>0&&r.time>=s.supportAt&&r.enemies.filter(enemy=>enemy.hp>0&&Math.abs(enemy.x-r.x)<540).length<5){
      const kind=chapters[s.index].enemy;
      const x=clearStreetPosition(r.cam+W-58,r.cam+45,r.cam+W+55);
      r.enemies.push(makeEnemy(kind,x,Boolean(kind.gun)));
      s.supports--;s.supportAt=r.time+3.2;
    }
    return;
  }
  if(s.phase.startsWith('search')&&s.cores>=4)enterStoryBoss(s.phase==='search-main');
}
function mainBossHazard(enemy,dt){
  const r=run,s=r.story;
  if(r.time>=enemy.areaAt){
    enemy.areaAt=r.time+4.6;
    const style=enemy.kind.mainSprite;
    const pattern=style===0?[[0,115,.72,.65]]:style===1?[[-104,78,.78,.38],[104,78,.97,.38]]:
      style===2?[[0,93,.57,.32],[-130,61,.88,.32]]:[[-146,67,.78,.40],[0,67,.98,.40],[146,67,1.18,.40]];
    for(const [offset,width,left,hot] of pattern){
      s.hazards.push({x:clamp(r.x+offset,r.cam+30,r.cam+W-30),y:clamp(r.y,-125,street),width,left,hot,hit:false,owner:enemy});
    }
  }
  for(const hazard of s.hazards){
    if(hazard.left>0){hazard.left-=dt;continue;}
    hazard.hot-=dt;
    if(!hazard.hit&&Math.abs(r.x-hazard.x)<hazard.width&&Math.abs(r.y-hazard.y)<65){
      hazard.hit=true;damageX(enemy.kind.area);
    }
  }
  s.hazards=s.hazards.filter(hazard=>hazard.hot>0);
}
function drawStoryHazards(){
  for(const h of run.story?.hazards||[]){
    const color=h.owner.kind.color, active=h.left<=0;
    ctx.fillStyle=active?color+'64':color+'24';ctx.strokeStyle=color;ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(h.x,h.y-2,h.width,25,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.save();
    const intensity=active?Math.min(1,h.hot*5):1-clamp(h.left,0,1);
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
  if(s.phase==='mini')return 'Defeat '+bosses[chapters[s.index].mini].name;
  if(s.phase==='main')return 'Defeat '+chapters[s.index].boss.name;
  return chapterLayouts[s.index].sections[s.section-1]+' · Core '+s.cores+'/4 · Next drop '+(12-s.kills%12)+' KOs';
}
function rosterMenu(){
  mode='menu';page='characters';
  const panel=$('panel');
  panel.className='roster-panel';
  const people=[
    {name:'X',hp:MAX_HEALTH,damage:'Punch '+unarmed.punch.damage+' · Kick '+unarmed.kick.damage+' · Cards 25 / 44 · Weapons 36–88',weak:'Incoming damage outside the crow block',desc:'A former thief searching for Emmy through the city’s underworld.'},
    {name:'Emmy',hp:null,damage:'Non-combatant',weak:'No combat matchup',desc:'X’s love interest. Short blonde hair with blue tips, blue eyes, and glasses. She leaves clues and helps other captives escape.'},
    {name:'Primary crow',hp:CROW_HP,damage:'48 dive',weak:'Rooftop hunters. Returns after 10 seconds if the flock is wiped out.',desc:'X’s closest scout and shield bird.'},
    {name:'Recruited crow',hp:CROW_HP,damage:'34 dive · 78 detonation',weak:'Rooftop hunters',desc:'Joins the flock after a normal crow defeat. A flock of ten can spend its recruits in a coordinated blast.'}
  ];
  const regular=[...foes,...roofFoes,...chapters.map(c=>c.enemy)].map(e=>({
    name:e.name,hp:e.hp,damage:e.hit+' melee'+(e.gun||e.weapon||e===foes[1]?' · '+(e.weapon==='knife'?11:13)+' ranged':''),
    weak:e.weakness===undefined?'Standard damage and charged card effects':decks[e.weakness].power+' charged cards',
    desc:e.desc||({Gangster:'Street-level syndicate muscle.','Armed bully':'An armed street enforcer who fires between advances.',Pickpocket:'A fast fighter who can steal run cash.','Alley lookout':'A patrol spotter with a quick close-range strike.','Feral pit bull':'A low target. Crouched punches and kicks can reach it.','Knife Stalker':'A hooded rooftop hunter who prioritizes crows.','Crossbow Watcher':'A hooded rooftop marksman who prioritizes crows.'}[e.name])
  }));
  const bossesInfo=[...bosses,...chapters.map(c=>c.boss)].map((e,i)=>({
    name:e.name,hp:e.hp,damage:e.hit+' melee · '+(e.ranged??21)+' projectile'+(e.area?' · '+e.area+' area':''),
    weak:decks[e.weakness].power+' charged cards',
    desc:e.desc||('Mini-boss serving '+chapters[i].boss.name+'.')
  }));
  panel.innerHTML='<h2>Characters</h2><button data-go="menu">Back to title</button><div class="roster-grid">'+[...people,...regular,...bossesInfo].map((p,i)=>
    '<article><button class="portrait-button" data-view-roster="'+i+'" aria-label="View '+p.name+' sprite"><canvas class="portrait" data-roster-portrait="'+i+'" width="144" height="138" aria-hidden="true"></canvas></button><h3>'+p.name+'</h3><p>'+p.desc+'</p><small>Health '+(p.hp??'—')+' · '+p.damage+'</small><small>Susceptible to '+p.weak+'</small></article>').join('')+'</div>';
  panel.insertAdjacentHTML('beforeend','<h2>Skins</h2>'+skinList());
  paintSkinPreviews();
  for(const canvas of panel.querySelectorAll('[data-roster-portrait]'))rosterPortrait(canvas,Number(canvas.dataset.rosterPortrait));
}
