// Coordinates are in the same local space as the 84px player. Every pose uses
// the equipped portrait for its head and chest, including aerial transitions.
const emmyUltra=new Image();
const ultraCells=[[101,6,87,235],[327,6,88,232],[551,6,143,235],
  [83,257,96,240],[307,266,152,229],[541,285,141,190]];
function stormStance(r){
  if(r.thunderDive)return 5;
  if(r.skyStart!=null)return 3;
  if(r.skyPose>r.time)return 4;
  if(r.arcStart!=null)return 1;
  if(r.handPose>r.time)return 2;
  return 0;
}
function dressedStorm(r){
  const emmy=profile.avatar==='emmy'&&emmyAvailable();
  if(!emmy&&profile.skin<3)return false;
  const pose=stormStance(r);
  if(pose===0&&(r.attack||r.throwAnim||r.grapple||r.climbing||r.flagPose||r.crawling||r.slam)){
    drawPlayer(r);return true;
  }
  if(profile.skin>=3||!emmyUltra.naturalWidth||r.masked)return dressedPose(r,pose);
  ctx.save();
  ctx.translate(r.x,r.y+(pose?0:Math.sin(r.time*5)*3));
  ctx.scale(pose===4?r.castFace||r.face:r.face,1);
  ctx.shadowColor='#e3ccff';ctx.shadowBlur=7;
  art(emmyUltra,ultraCells,pose,[0,0,12,0,10,0][pose],0,[100,100,100,107,101,78][pose]);
  if(pose===1)silverArcs(11,-61,8+14*clamp((r.time-r.arcStart)/CHAIN_TIME,0,1),r.time,1);
  ctx.restore();return true;
}
// Centerline, head height, belt height and face position on 180-unit shop portraits.
const tailoring=[
  [100,42,92,18,27],[108,54,96,16,32],[105,48,91,10,34],[102,68,98,12,49],
  [104,60,108,13,44],[123,52,92,10,35],[94,37,85,12,23],[98,36,83,13,22],[102,37,87,11,23],
  [103,40,83,11,27],[106,46,84,9,30],[107,43,86,11,30],[104,44,84,10,30],
  [105,53,93,14,37],[111,40,84,11,27],[111,41,83,9,27],[105,40,83,10,27],[108,42,86,10,29]
];
// Jacket, sleeve, trousers, trim, footwear.
const fabrics={
  0:['#282334','#e4ddec','#39344f','#9891ac','#241f32'],
  3:['#dadfee','#e3e4f2','#c2c6dc','#60def6','#f4eafa'],
  4:['#33283d','#48364c','#272132','#b07a56','#2c2130'],
  5:['#86412d','#984124','#5e403a','#f7bb59','#673327'],
  6:['#ef80b3','#f389bd','#ec76ab','#ffeff6','#ffb5d2'],
  7:['#2a203c','#392d50','#261d35','#816599','#271e31'],
  8:['#26274c','#383669','#2b2850','#c39657','#29213d'],
  9:['#83173e','#892143','#361b3b','#ffcb7d','#45182b'],
  10:['#282035','#392947','#302539','#f4b446','#362331']
};
function dressedPose(r,storm=-1){
  const emmy=profile.avatar==='emmy'&&emmyAvailable(),s=profile.skin;
  if(!emmy&&s<3)return false;
  const [im,frames,j]=avatarSprite(s,emmy);
  if(!im?.naturalWidth)return false;
  const [ix,iy,iw,ih]=frames[j];
  const row=(emmy?9:0)+(s>=3?s-2:0);
  const punch=costumeAction(s,emmy,0),kick=costumeAction(s,emmy,1);
  const sleeveY=[0,69,72,80,72,73,69,70,73,0,63,65,72,65,60,62,63,65][row];
  const kneeY=[0,99,100,106,101,98,103,99,100,0,85,85,92,83,85,85,87,88][row];
  const toe=[0,137,143,137,137,154,132,134,141,133,132,137,132,137,145,143,137,138][row];
  // Sample a horizontal piece of the costume's extended limb and place it
  // between two animated joints. Keep each cuff and glove on its own side.
  function cloth(source,a,b,right,length,center,depth,width,overlap){
    if(!source)return;
    const [sheet,rects,id]=source,[sx,sy,sw,sh]=rects[id],k=sh/180;
    ctx.save();ctx.translate(...a);
    ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
    ctx.drawImage(sheet,sx+sw-(right+length)*k,sy+(center-10-depth/2)*k,length*k,depth*k,
      -1,-width/2,Math.hypot(b[0]-a[0],b[1]-a[1])+overlap,width);
    ctx.restore();
  }
  const [cx,head,belt,eyeX,eyeY]=tailoring[(emmy?9:0)+(s>=3?s-2:0)];
  const [coat,sleeve,pants,trim,boot]=fabrics[s]||fabrics[0];
  const ink='#160f24',skin=emmy?'#efad90':'#b86a46',glove=s===3||s===6?boot:s===5?skin:'#342638';
  const t=r.time,ultra=storm>=0||silverActive(r);
  const flag=r.flagPose&&onMoon(r)?t-r.flagPose.start:-1;
  const rope=storm<0&&r.grapple, climb=storm<0&&!rope&&r.climbing;
  const atk=r.attack,cast=r.throwAnim,air=r.jumps>0;
  const low=r.crawling||atk?.low||cast?.low;
  const charging=r.crowBurst||r.gather,burst=r.crowBurstPose?.until>t;
  const moving=(r.depthWalk||Math.abs(r.vx)>15)&&!air&&!atk&&!cast;
  const fast=r.sprint===r.face&&Math.abs(r.vx)>=305;
  const phase=r.step*Math.PI/2, stride=Math.sin(phase),lift=Math.cos(phase);
  const flip=r.flip>0&&!cast&&!climb&&!rope&&storm<0;
  const face=storm===4?r.castFace:cast?.face||atk?.face||charging?.face||(burst&&r.crowBurstPose.face)||r.face;
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(face||r.face,1);
  if(charging)ctx.translate(0,-12);
  ctx.lineJoin='round';ctx.lineCap='round';ctx.imageSmoothingEnabled=false;
  if(r.inv>0&&!r.respawn&&Math.floor(clock*22)%2)ctx.globalAlpha*=.5;
  const stroke=(color,w,...a)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();for(const [x,y] of a)ctx.lineTo(x,y);ctx.stroke()};
  const shape=(fill,...a)=>{ctx.beginPath();for(const [x,y] of a)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=ink;ctx.stroke()};
  const dot=(x,y,size,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill()};
  // Hip and shoulder centers; limbs use knee/ankle and elbow/wrist pairs.
  let x=0,y=-40,u=1,v=-58+Math.sin(t*4)*.55;
  let legs=[[12,-22,16,-4],[-7,-21,-15,-4]],arms=[[13,-42,20,-54],[-12,-42,4,-49]];
  let flagY=0;
  if(rope){
    const h=ropeGrip(r);
    ctx.translate((h.x-r.x)*r.face,h.y-r.y);ctx.rotate(h.angle*r.face);
    const swing=clamp(-r.vx*r.face/460,-1,1);
    ctx.rotate(-swing*.53);ctx.translate(0,78);
    x=-6;y=-35;u=-3;v=-55;
    legs=[[12,-30,1,-12],[-1,-17,-17,-8]];
    arms=[[6,-66,0,-78],[-10,-67,0,-76]];
    if(cast)arms[1]=[10,-44,cast.released?31:14,-51];
  }else if(climb){
    const a=Math.sin(r.step*Math.PI);
    y+=2*a;v+=2*a;u=0;
    legs=[[-13,-23+7*a,-9,-10+8*a],[13,-23-7*a,9,-10-8*a]];
    arms=[[-17,-60-10*a,-14,-72-13*a],[17,-60+10*a,14,-72+13*a]];
  }else if(flag>=0){
    const plant=clamp((flag-.28)/.28,0,1),bend=plant*clamp((1.1-flag)/.4,0,1);
    flagY=-24*(1-plant);y+=10*bend;u=6+8*bend;v+=13*bend;
    legs=[[17,-24,18,-4],[-6,-18,-19,-4]];
    arms=flag<.94?[[20,v+6,33,-42+flagY],[20,v+13,33,-29+flagY]]:[[14,-41,20,-36],[-10,-41,-6,-30]];
  }else if(storm>=0){
    const float=Math.sin(t*5)*3;
    y=-48+float;v=y-18;u=0;
    legs=[[15,y+11,6,y+30],[-2,y+21,-9,y+42]];
    arms=[[12,v+12,16,v+23],[-13,v+12,-18,v+22]];
    if(storm===1)arms=[[11,v+13,13,-61],[-6,v+10,9,-61]];
    if(storm===2)arms=[[20,-65,40,-66],[17,-60,38,-61]];
    if(storm===3)arms[0]=[7,-81,10,-103];
    if(storm===4){u=6;arms[0]=[21,-59,42,-52]}
    if(storm===5){y=-42;u=14;v=-50;legs=[[20,-32,4,-14],[-12,-26,-16,-11]];arms=[[-10,-60,-25,-46],[14,-26,14,-4]]}
  }else if(charging||flip||r.kneeHeld||r.knee>t||r.slam){
    if(flip)rotatePlayerPose(flipRotation(r));
    y=-31;u=7;v=-43;
    legs=[[18,-39,5,-18],[10,-30,-9,-14]];arms=[[20,-39,16,-29],[-3,-24,9,-23]];
    if(r.slam){y=-45;v=-60;legs=[[11,-24,12,-3],[-4,-24,-4,-3]];arms=[[9,-73,0,-89],[-9,-73,0,-89]]}
  }else if(low){
    const rise=r.crouchLift??(moving?1:0),a=moving?stride:0;
    y=-16-rise*6;u=9;v=y-11;
    legs=[[15+a*5,y-2,9+a*11,-4],[-6-a*7,-8,-14-a*10,-4]];
    arms=[[22,v+5,25,v+18],[-4,v+11,4,-5]];
  }else if((air&&!atk&&!cast)||burst){
    rotatePlayerPose(airLean(r));y=-36;v=-52;
    legs=[[20,-36,1,-17],[9,-29,-8,-13]];arms=[[20,-51,39,-50],[-19,-52,-37,-55]];
  }else if(moving){
    const reach=fast?23:17;
    y-=Math.abs(stride)*(fast?3:2);u=fast?12:5;v=y-(fast?15:18);
    for(let i=0;i<2;i++){
      const k=i?-1:1,a=k*stride,b=Math.max(0,k*lift);
      legs[i]=[4+a*10+b*9,y+19-b*(fast?14:6),a*reach-b*8,-4-b*(fast?17:8)];
      arms[i]=[u-a*14,v+14-Math.abs(a)*3,u+9-a*16,v+(fast?3:10)+a*7];
    }
  }
  const free=storm<0&&!burst&&!climb&&!rope&&!flip&&!charging&&flag<0&&!r.slam;
  const equipped=free&&!atk&&!cast&&!air&&!low&&!moving&&r.weapon>=0;
  const held=equipped?{weaponIndex:r.weapon,elapsed:0,weapon:{windup:.12,delay:.4}}:atk;
  const weapon=free&&(equipped||atk?.type==='weapon');
  if(free&&(held||cast)){
    const hit=held?.landed||cast?.released;
    if(atk?.type==='kick'){
      legs[0]=hit?[23,low?-18:-39,45,low?-15:-43]:[16,y-6,12,y+13];
      u=-5;arms[1]=[-18,v+12,-27,v+9];
    }else if(!weapon){
      const target=low?-22:-53;
      arms[1]=hit?[21,target,42,target]:[-12,v+15,10,v+6];
      u+=hit?6:0;
    }else{
      const {reach}=weaponStroke(held);
      arms[1]=[7+reach*10,v+12,13+19*reach,low?-24:-48];
    }
  }
  // Back layer: flexible tails, scarf and wings follow movement, not collision bounds.
  if(!ultra&&!moving&&!low&&!air&&!atk&&!cast&&!rope&&!climb&&!charging&&!burst&&flag<0&&storm<0&&!r.masked&&r.charge==null&&!r.slam&&!r.kneeHeld&&!(r.knee>t)&&!(r.weapon>=0)){
    art(im,frames,j,0,0,84+Math.sin(clock*3)*.9);
    ctx.restore();return true;
  }
  const trail=moving?9+5*stride:air?12:1;
  if(s===7){
    const flap=air&&r.jumps>1?Math.sin((t-(r.wingStart??0))*22):.4;
    for(const side of climb?[-1,1]:[-1]){
      for(let i=0;i<6;i++){
        const dx=side*(29+trail-i*3),dy=flap*21+i*5;
        shape(i%2?'#483b66':'#30284d',[u,v],[u+dx*.64,v-10+i*4],[u+dx,v+dy],[u+dx*.5,v+dy-3],[x,y]);
      }
    }
  }
  if([4,5,7,9,10].includes(s)){
    const end=Math.min(-7,y+(low?11:30));
    shape(coat,[u-7,v],[x+8,y],[x+1,end],[x-8,end-5],[x-15-trail,end],[x-24-trail,end-4],[x-10,y]);
    stroke(trim,1,[x-23-trail,end-5],[x-15-trail,end-1],[x-8,end-6]);
    if(s===10||s===9)dot(x-13-trail,end-6,1.7,trim);
  }
  if(s===8&&emmy)shape('#414785',[u,v],[u-21,v-3],[u-35-trail,v+6],[u-19,v+2],[u,v+6]);
  if(s===3)shape('#abaabe',[u-13,v-5],[u-4,v-6],[x-6,y],[x-14,y-2]);
  if(s===6){dot(x-10,y+2,5,ink);dot(x-10,y+2,4,'#fff1ef')}
  function segment(a,b,w,col){
    stroke(ink,w+2,a,b);stroke(col,w,a,b);
    stroke('#0004',w*.32,[a[0]-w*.27,a[1]],[b[0]-w*.27,b[1]]);
    stroke('#fff3',w*.17,[a[0]+w*.22,a[1]],[b[0]+w*.22,b[1]]);
  }
  function band(a,b,k,w,color){
    const dx=b[0]-a[0],dy=b[1]-a[1],scale=w/(Math.hypot(dx,dy)||1);
    const px=a[0]+dx*k,py=a[1]+dy*k;
    stroke(color,1.6,[px-dy*scale,py+dx*scale],[px+dy*scale,py-dx*scale]);
  }
  function leg(i){
    const [kx,ky,ax,ay]=legs[i],hip=[x+(i?-4:4),y],k=[kx,ky],ankle=[ax,ay];
    const w=emmy?8:10;
    segment(hip,k,w,pants);segment(k,ankle,w-1,s===10||s===9?boot:pants);
    if([0,3,8,10].includes(s)){dot(kx,ky,4.5,ink);dot(kx,ky,3.6,coat);stroke(trim,1,[kx,ky-2],[kx+2,ky-2])}
    if(s!==6&&s!==9&&s!==5){
      cloth(kick,hip,k,39,20,kneeY+4,19,w+1,2);
      cloth(kick,k,ankle,23,19,kneeY,18,w,1);
    }
    if(s===5){
      for(let k=-2;k<=2;k++)stroke(trim,1.3,[ax+k*1.6,ay-6],[ax+k*2.6,ay-2+Math.abs(k)%2]);
      band(hip,[kx,ky],.55,3,'#c34426');
    }
    if(s===6&&emmy)stroke('#ffe2f0',1.2,[hip[0]+2,y],k,ankle);
    band(k,ankle,.74,4,s===5||s===10||s===3?trim:ink);
    ctx.save();ctx.translate(ax,ay);
    if(atk?.type==='kick'&&!i&&atk.landed)ctx.rotate(-1.3);
    else if(rope||storm>=0||air)ctx.rotate(.52);
    shape(boot,[-4,-4],[3,-4],[5,-1],[9,0],[10,3],[-4,3]);
    stroke(s===8||s===0||s===3||s===6?'#eee4ee':ink,1.4,[-3,3],[9,3]);
    stroke(trim,1,[2,-2],[5,-1]);
    if(row===13){stroke('#fff',2,[0,0],[4,-2]);stroke('#ffdfec',2,[-3,3],[9,3])}else patch(toe-17,166,34,24,-6,-7,17,11);
    ctx.restore();
  }
  function arm(i){
    const [ex,ey,wx,wy]=arms[i],shoulder=[u+(i?-5:5),v],elbow=[ex,ey],hand=[wx,wy];
    segment(shoulder,elbow,emmy?6:8,s===0?coat:sleeve);
    segment(elbow,hand,emmy?5:7,s===8&&emmy?skin:sleeve);
    band(elbow,hand,.77,3.3,trim);
    dot(wx,wy,4.6,ink);dot(wx,wy,3.5,glove);stroke('#fff6',1,[wx-1,wy-2],[wx+1,wy-2]);
    if(punch&&!(s===6&&!emmy)){
      const wide=s===5?29:23;
      cloth(punch,shoulder,elbow,37,20,sleeveY+3,wide,emmy?8:10,2);
      cloth(punch,elbow,hand,0,41,sleeveY,wide,emmy?9:11,5);
    }
    if(s===6&&!emmy){dot(wx,wy,4,'#fff1ee');band(shoulder,elbow,.55,3,'#ffcadd')}
    if(!s){band(elbow,hand,.65,2,'#aaa4bf');stroke('#665677',1,[wx-1,wy-1],[wx+2,wy+1])}
    if((storm===4&&!i)||storm===2||cast?.released&&i){
      for(let n=-1;n<=1;n++)stroke(glove,1.6,[wx,wy+n],[wx+6,wy+n*2+(storm===4?2:0)]);
    }
    if(storm===3&&!i)stroke(glove,2.4,[wx,wy],[wx,wy-8]);
  }
  if(flag>=0)drawLunarFlag({x:33,y:flagY});
  if(!climb&&(!weapon||held.weaponIndex<2))arm(0);
  leg(1);leg(0);
  shape(coat,[u-9,v-4],[u+8,v-4],[x+9,y+3],[x-9,y+3]);
  // Source windows use the 200x200 preview coordinate system.
  function patch(l,top,w,h,dx,dy,dw,dh){
    const scale=ih/180;
    const sx=ix+iw/2+(l-100)*scale,sy=iy+(top-10)*scale;
    const left=Math.max(ix,sx),right=Math.min(ix+iw,sx+w*scale);
    if(right>left)ctx.drawImage(im,left,sy,right-left,h*scale,dx+(left-sx)*dw/(w*scale),dy,dw*(right-left)/(w*scale),dh);
  }
  if(!climb){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(u-x,y-v));
    patch(cx-16,head+10,32,belt-head,-8,-Math.hypot(u-x,y-v)-3,16,Math.hypot(u-x,y-v)+4);
    ctx.restore();
  }else stroke(trim,1,[u,v],[x,y]);
  stroke(ink,3,[x-8,y],[x+8,y]);stroke(trim,2,[x+2,y],[x+5,y]);
  if(s===10||s===4||s===9){
    for(let i=0;i<3;i++)dot(x+(u-x)*(i+1)/4,y+(v-y)*(i+1)/4,1,trim);
    stroke(trim,1,[x-9,y],[x-14-trail*.6,Math.min(-8,y+20)]);
  }
  if(s===9){shape('#f3e8db',[x-9,y],[x+2,y+4],[x-14,y+19]);dot(x-7,y+7,2,'#a51c42')}
  const size=s===6?.44:s===5&&!emmy?.42:s===3?.48:.54;
  const headY=v+3-head*size;
  ctx.save();ctx.translate(u,headY);
  if(s===6)ctx.rotate(.055*Math.sin(phase*2));
  if(ultra){ctx.shadowBlur=5;ctx.shadowColor='white';ctx.filter='brightness(1.24)'}
  if(climb){
    const cap=s===3?'#d6d9f2':s===6?'#ed82ac':s===7?coat:emmy?'#e3ae72':'#231928';
    dot(0,head*size-7,10,ink);dot(0,head*size-7,9,cap);
    
    if(s!==3&&punch){
      const [src,fr,id]=costumeAction(s,emmy,3),[a,b,w,h]=fr[id];
      const left=[0,0,66,56,42,64,74,74,65,0,0,62,59,48,72,65,71,61][row];
      const span=[0,0,66,74,95,68,48,49,67,0,0,58,56,84,46,47,46,58][row];
      const start=emmy?21:13;
      ctx.drawImage(src,a+w/2+(left-100)*h/180,b+(start-10)*h/180,span*h/180,(58-start)*h/180,
        -span*.235,head*size-(58-start)*.46,span*.47,(58-start)*.46);
      ctx.drawImage(src,a+w/2-21*h/180,b+48*h/180,36*h/180,40*h/180,-9,head*size-1,18,19);
    }
    if(!s&&emmy){
      for(let i=-7;i<=7;i+=3){
        const base=head*size-Math.abs(i)*.35;
        stroke(i%2?'#f9ce89':'#c18e6e',2.6,[i*.7,head*size-12],[i,base-3]);
        stroke('#597abd',2.6,[i,base-4],[i-2,base-1]);
      }
    }
    if(s===3){
      shape('#cad3e4',[-10,head*size+1],[9,head*size+1],[9,head*size+19],[-10,head*size+19]);
      stroke('#797797',6,[-5,head*size+8],[4,head*size+8]);
      dot(2,head*size+8,1.5,trim);
    }
    if(s===3)stroke(trim,2,[-7,head*size-6],[7,head*size-6]);
  }else{
    const span=s===3?31:s===7?34:58;
    patch(cx-span,10,span*2,head,-span*size,0,span*2*size,head*size);
    if(ultra&&([8,9].includes(s)||emmy&&(!s||s===7))){
      ctx.save();ctx.filter='grayscale(1) brightness(3.4)';
      patch(cx-span,10,span*2,eyeY-5,-span*size,-1,span*2*size,(eyeY-5)*size+1);
      ctx.restore();
    }
    if(r.masked){stroke(ink,6,[eyeX*size-6,eyeY*size+5],[eyeX*size+2,eyeY*size+4]);stroke('#655781',1,[eyeX*size-5,eyeY*size+4],[eyeX*size,eyeY*size+4])}
    if(ultra){ctx.filter='none';stroke('#fff',1.8,[eyeX*size-2,eyeY*size],[eyeX*size+1,eyeY*size])}
  }
  ctx.restore();
  if(climb)arm(0);
  if(!weapon||held.weaponIndex<2)arm(1);
  if(weapon)drawWeaponStroke(held,sleeve,glove,(i,elbow,hx,hy)=>{
    arms[i]=[...elbow,hx,hy];arm(i);
  });
  if(cast&&!cast.released)box(arms[1][2],arms[1][3]-6,6,9,'#f7e8ff',null);
  if(storm===1)silverArcs(12,-61,8+14*clamp((t-r.arcStart)/CHAIN_TIME,0,1),t,1);
  if(r.charge!=null&&flag<0){
    ctx.strokeStyle=decks[profile.deck].color;ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(20,-46,10,0,clamp((t-r.charge)/CHARGE_TIME,0,1)*Math.PI*2);ctx.stroke();
  }
  ctx.restore();return true;
}
