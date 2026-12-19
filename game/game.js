// Path finding and interactions use the same footprint data as the editor.
(() => {
  'use strict';
  const directions=[[0,1],[-1,0],[1,0],[0,-1]];
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  function navigation(g) {
    const id=p=>p.y*g.cols+p.x;
    const cells=Array.from({length:g.rows*g.cols},(_,i)=>({x:i%g.cols,y:Math.floor(i/g.cols)}));
    const open=cells.map(({x,y})=>Study.walkable(g,x,y));
    const at=(x,y)=> Study.inside(g,x,y) && open[y*g.cols+x] ? cells[y*g.cols+x]:null;
    function explore(start) {
      const order=[start], prev=new Map([[id(start),null]]);
      for(const tile of order) {
        for(const [dx,dy] of directions) {
          const n=at(tile.x+dx,tile.y+dy);
          if(!n||prev.has(id(n)))continue;
          prev.set(id(n),tile);order.push(n);
        }
      }
      function path(stop) {
        const result=[];
        if(prev.has(id(stop))) {
          for(let p=stop;prev.get(id(p));p=prev.get(id(p)))result.unshift(p);
        }
        return result;
      }
      return {order,path,has:p=>prev.has(id(p))};
    }
    const player=at(g.player.x,g.player.y),cat=at(g.cat.x,g.cat.y);
    if(!player||!cat)return {error:'연구자와 고양이를 가구가 없는 바닥 위에 배치하세요.'};
    if(id(player)===id(cat))return {error:'연구자와 고양이의 시작 위치를 분리하세요.'};
    const reachable=explore(player);
    if(!reachable.has(cat))return {error:'연구자가 고양이에게 갈 수 있는 길을 열어 주세요.'};
    const spots=reachable.order.filter(p=>distance(p,player)>1&&distance(p,cat)>1);
    if(spots.length<3)return {error:'걸어갈 수 있는 바닥을 늘려 원고 세 장을 놓을 자리를 확보하세요.'};
    const notes=[];
    for(const [px,py] of [[.18,.64],[.49,.36],[.84,.80]]) {
      const target={x:Math.floor(px*g.cols),y:Math.floor(py*g.rows)};
      const score=p=>distance(target,p)+notes.reduce((n,o)=>n+Math.max(0,4-distance(p,o))*2,0);
      const best=spots.reduce((a,b)=>score(a)<=score(b)?a:b);
      notes.push({...best,found:false});
      spots.splice(spots.indexOf(best),1);
    }
    return {player,cat,notes,explore,at};
  }

  // All audio is synthesised locally, and only after the sound button is pressed.
  function ambience() {
    let ac;
    function note(n) {
      if(!ac || ac.state!=='running')return;
      const osc=ac.createOscillator(), gain=ac.createGain(), now=ac.currentTime;
      osc.frequency.value=[329.63,440,493.88,659.25,880][n];
      gain.gain.setValueAtTime(.001,now);
      gain.gain.exponentialRampToValueAtTime(.052,now+.035);
      gain.gain.exponentialRampToValueAtTime(.001,now+1.6);
      osc.connect(gain);gain.connect(ac.destination);osc.start(now);osc.stop(now+1.65);
    }
    async function toggle() {
      if(ac) {if(ac.state==='running')await ac.suspend();else await ac.resume();return ac.state==='running';}
      ac=new AudioContext();
      const buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);
      const data=buffer.getChannelData(0);
      let last=0;
      for(let i=0;i<data.length;i++) {
        last=.88*last+.12*(Math.random()*2-1);data[i]=last*.18;
      }
      const rain=ac.createBufferSource();rain.buffer=buffer;rain.loop=true;rain.connect(ac.destination);rain.start();
      await ac.resume();note(0);return true;
    }
    return {note,toggle,stop:()=>ac?.close(),pause:()=>ac?.suspend()};
  }
  function mount(host,g,ko=false) {
    const lang=(en,kr)=>ko?kr:en;
    const world=navigation(g);
    if(world.error) {host.textContent=lang('This room needs a clear path.',world.error);return ()=>{};}
    const {cat,notes,at,explore}=world;
    const sound=ambience();
    host.replaceChildren();
    const make=(tag,cls,parent,txt='')=>{
      const el=document.createElement(tag);
      el.className=cls;el.textContent=txt;parent.append(el);return el;
    };
    host.style.setProperty('--room-size',g.width+'px');
    const frame=make('div','night-frame',host), bar=make('div','night-bar',frame);
    make('span','night-title',bar,lang('After hours','불 꺼진 연구실'));
    const count=make('span','night-count',bar);
    const volume=make('button','night-button',bar,lang('Sound off','소리 끔'));
    volume.setAttribute('aria-pressed','false');
    const replay=make('button','night-button',bar,lang('Restart','다시 시작'));
    const canvas=make('canvas','night-canvas',frame);
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label',lang('Explore the study. Move with the arrow keys or tap a spot.','연구실 탐색. 방향키로 이동하거나 원하는 곳을 누르세요.'));
    const text=make('p','night-message',frame);
    text.setAttribute('role','status');
    make('p','night-help',host,lang('Click or tap to walk and inspect  ·  Arrow keys or WASD to move  ·  Space to interact','클릭 또는 터치로 이동하고 조사하기  ·  방향키나 WASD로 이동  ·  스페이스로 조사'));
    const paint=NightArt.scene(canvas,g);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const keys={arrowdown:0,s:0,arrowleft:1,a:1,arrowright:2,d:2,arrowup:3,w:3};
    const held=new Set();
    let pos,target,stepStart,queue,action,dir,stride,lastMove,happyUntil,finished,raf,last=0,visible=true;
    const total=()=>notes.filter(n=>n.found).length;
    const say=str=>{text.textContent=str;};
    function score() {
      count.textContent=lang('Pages ','원고 ')+total()+' / 3';
    }
    function reset() {
      notes.forEach(n=>n.found=false);
      pos=world.player;dir=0;stride=1;target=null;lastMove=-500;
      queue=[];held.clear();action=null;happyUntil=0;finished=false;
      say(lang('A draft scattered in the night. Find three glimmers, then visit the cat.','밤사이 원고가 흩어졌다. 반짝이는 세 장을 모아 고양이에게 돌아가자.'));
      score();replay.textContent=lang('Restart','다시 시작');
    }
    reset();
    function inspect(p) {
      if(finished)return;
      const item=notes.find(n=>!n.found && distance(n,pos)<=1 && (!p||distance(n,p)===0));
      if(item) {
        item.found=true;score();sound.note(total());
        say([
          lang('A paw print in the margin. Two pages left.','여백에 작은 발자국이 있다. 두 장 남았다.'),
          lang('The ink is still damp. One more page.','잉크가 아직 마르지 않았다. 이제 한 장만 더.'),
          lang('The draft is complete. The black cat is waiting.','원고를 모두 찾았다. 검은 고양이가 기다리고 있다.')
        ][total()-1]);
      } else if(distance(pos,cat)<=1 && (!p||distance(cat,p)===0)) {
        happyUntil=performance.now()+1700;
        if(total()===3) {
          finished=true;dir=0;held.clear();queue=[];sound.note(3);sound.note(4);
          say(lang('The cat curls up on the last page. The rain softens. Time to go home.','고양이가 마지막 장 위에 웅크렸다. 빗소리가 잦아든다. 이제 집에 갈 시간이다.'));
          replay.textContent=lang('Play again','한 번 더');
        } else {
          sound.note(0);say(lang('A quiet purr. Its eyes follow the glints of paper.','얕게 가르랑거린다. 고양이의 시선이 반짝이는 종잇조각을 쫓는다.'));
        }
      } else {
        const [dx,dy]=directions[dir];
        const aim=p||{x:pos.x+dx,y:pos.y+dy};
        const obj=g.objects.find(o=>Study.info(g,o.type).layer!=='mat'&&Study.contains(g,o,aim.x,aim.y));
        const words={
          window:lang('A single window is lit across the courtyard.','맞은편 건물에 불 켜진 창이 하나 있다.'),
          computer:lang('The cursor blinks at the end of a very long sentence.','긴 문장 끝에서 커서만 깜박인다.'),
          desk:lang('The tea has gone cold. A moth circles the lamp.','차는 이미 식었다. 작은 나방이 스탠드 주위를 맴돈다.'),
          shelf:lang('Someone left a pressed leaf between two old journals.','오래된 학술지 사이에 납작해진 나뭇잎이 있다.'),
          door:lang('The corridor beyond the door is silent.','문 너머 복도는 조용하다.'),
          sofa:lang('A warm hollow in the cushion, just the size of a cat.','고양이만큼 폭 꺼진 자리에 온기가 남아 있다.')
        };
        say(words[obj?.type]||lang('Only the ticking of a clock and the sound of rain.','시계 초침과 창밖의 빗소리만 들린다.'));
      }
    }
    function go(event) {
      canvas.focus({preventScroll:true});
      if(finished)return;
      const box=canvas.getBoundingClientRect(), x=Math.floor((event.clientX-box.left)*g.cols/box.width),y=Math.floor((event.clientY-box.top)*g.rows/box.height);
      const aim={x,y};
      let select=notes.find(n=>!n.found && distance(n,aim)===0);
      if(!select && (distance(cat,aim)===0||(x===cat.x&&y===cat.y-1)))select=cat;
      if(!select && (event.pointerType==='touch' || event.width>1))select=notes.find(n=>!n.found&&distance(n,aim)<=1);
      const source=target||pos, flood=explore(source);
      held.clear();queue=[];action=null;
      let end=select||aim;
      if(select===cat) {
        end=flood.order.find(p=>distance(p,cat)===1&&p.y===cat.y)||
          flood.order.find(p=>distance(p,cat)<=1);
        action=cat;
      } else if(!flood.has(end)) {
        const nearest=flood.order.reduce((a,b)=>distance(a,aim)<=distance(b,aim)?a:b);
        end=nearest;
        action=aim;
      }
      queue=flood.path(end);
      if(!target&&!queue.length && action){inspect(action);action=null;}
    }
    function keyDown(e) {
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const key=e.key.toLowerCase();
      if(Object.hasOwn(keys,key)) {
        e.preventDefault();if(finished||e.repeat)return;
        queue=[];action=null;held.add(key);
        if(!target)start(keys[key],performance.now());
      } else if([' ','enter','e'].includes(key)) {
        e.preventDefault();if(!e.repeat&&!target)inspect(null);
      }
    }
    function start(direction,now) {
      dir=direction;
      const [dx,dy]=directions[direction],p=at(pos.x+dx,pos.y+dy);
      if(p) {target=p;stepStart=now;stride=-stride;}
      else if(now-lastMove>450) {inspect({x:pos.x+dx,y:pos.y+dy});lastMove=now;}
    }
    function tick(now) {
      raf=requestAnimationFrame(tick);
      if(!visible||document.hidden||now-last<30)return;
      last=now;
      if(target&&now-stepStart>=125) {
        pos=target;target=null;
        if(notes.some(n=>!n.found&&distance(pos,n)===0))inspect(pos);
        else if(distance(pos,cat)===0)inspect(cat);
        if(!queue.length && action){inspect(action);action=null;}
      }
      if(!target&&!finished) {
        if(queue.length) {
          const n=queue.shift();
          start(directions.findIndex(([dx,dy])=>pos.x+dx===n.x&&pos.y+dy===n.y),now);
        } else if(held.size)start(keys[Array.from(held).at(-1)],now);
      }
      const f=target?Study.clamp((now-stepStart)/125,0,1):0;
      const player=target?{x:pos.x+(target.x-pos.x)*f,y:pos.y+(target.y-pos.y)*f}:pos;
      paint(reduced?0:now,{player,direction:dir,step:f>.16&&f<.8?stride:0,notes,
        cat,happy:now<happyUntil||finished,ready:total()===3,finished,ping:queue.at(-1)});
    }
    function updateSound(on) {
      volume.textContent=on?lang('Sound on','소리 켬'):lang('Sound off','소리 끔');
      volume.setAttribute('aria-pressed',String(on));
    }
    volume.onclick=async()=>{try {updateSound(await sound.toggle());}catch {volume.disabled=true;}};
    replay.onclick=()=>{reset();canvas.focus({preventScroll:true});};
    canvas.addEventListener('click',go);canvas.addEventListener('keydown',keyDown);
    canvas.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
    canvas.addEventListener('blur',()=>held.clear());
    const pause=()=>{if(document.hidden||!visible){held.clear();sound.pause();updateSound(false);}};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;pause();});
    observer.observe(canvas);document.addEventListener('visibilitychange',pause);
    paint(0,{notes});raf=requestAnimationFrame(tick);
    return ()=>{observer.disconnect();cancelAnimationFrame(raf);sound.stop();document.removeEventListener('visibilitychange',pause);host.replaceChildren();};
  }
  window.NightGame={navigation,mount};
})();
