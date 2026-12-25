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
    const player=at(g.player.x,g.player.y);
    if(!player)throw Error('Blocked starting tile.');
    return {player,explore,at};
  }

  const pt=([x,y])=>({x,y})
  function mount(host,base,D=window.story,start='lab'){
    // Keep the original story file compatible; remove the holy-water quest.
    D=JSON.parse(JSON.stringify(D));
    D.rooms.entry.events=D.rooms.entry.events.filter(e=>!['bottle','water'].includes(e[0]));
    delete D.actions.spray; delete D.actions.bottle; delete D.actions.water;
    const T=D.timing,B=D.trap
    host.style.setProperty('--room-size','1152px')
    host.innerHTML='<div class="night-frame"><canvas class="night-canvas" tabindex="0" aria-label="Explore"></canvas><div class="night-dialog"><output aria-live="polite"></output><div class="night-options"><button>Inspect</button><button hidden></button><button hidden>Leave</button></div></div><div class="night-bar"><span style="flex:1"></span><button class="night-button">Sound on</button><button class="night-button">↻</button></div></div>'
    const canvas=host.querySelector('canvas'), c=canvas.getContext('2d'), bag=host.querySelector('span')
    const [use,second,leave,sound,retry]=host.querySelectorAll('button')
    retry.title='Restart from checkpoint'
    const prompt=host.querySelector('output')
    let pending=null
    function menu(e=null){
      pending=e
      const id=e?.[0]
      const lines=!e?['','Inspect']:D.actions[id==='drawer'&&f.cd?'empty':id]||D.actions.door
      prompt.textContent=lines[0]
      use.textContent=lines[1]||''
      use.hidden=!lines[1]
      use.disabled=id==='cut'&&!f.scissors
      second.hidden=!lines[2];second.textContent=lines[2]||''
      leave.hidden=!e
    }
    function closeMenu(){menu();canvas.focus({preventScroll:true})}
    leave.onclick=closeMenu
    second.onclick=()=>{
      if(pending?.[0]!=='cut'||dead||end)return
      closeMenu();die('hair')
    }
    const tracks={}
    for(const [id,path] of Object.entries(D.audio)){
      if(!/^assets\/audio\/[\w .가-힣-]+$/u.test(path))continue
      const a=tracks[id]=new Audio()
      a.preload='none';a.loop=true;a.src=path;a.volume=0
    }
    let enabled=false,ac,rain,active
    function sync(){
      const next=enabled&&!dead?(played&&!f.saved?(t-played>=T.silence?'box':null):room==='church'&&!f.saved?'piano':null):null
      if(active===next)return
      if(active==='piano')tracks.piano?.pause()
      active=next
      if(next&&tracks[next]){
        const a=tracks[next];a.currentTime=0;a.volume=.55;a.play().catch(()=>{})
      }
    }
    sound.onclick=()=>{
      enabled=!enabled
      sound.textContent=enabled?'Sound off':'Sound on'
      if(enabled&&window.AudioContext&&!ac){
        ac=new AudioContext()
        const buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
        const data=buf.getChannelData(0)
        for(let i=1;i<data.length;i++)data[i]=.78*data[i-1]+.22*(Math.random()*2-1)
        const src=ac.createBufferSource();src.buffer=buf;src.loop=true
        rain=ac.createGain();rain.gain.value=0;src.connect(rain).connect(ac.destination);src.start()
      }
      ac?.resume();sync()
    }
    let f={},room,g,nav,paint,p,k,n,events,props,path=[],action,dir=0,t=1,entered,played,dead,end,mirror,open,reason,last=0,hunt=0,raf,prev=0,held,checkpoint
    let bladeStarted=null,lastBlade=-Infinity;
    let followAt=0, followDoor=null;
    const uniform={...base.player,...D.uniform}
    function enter(id,spawn){
      const r=D.rooms[id],back=room
      menu();room=id;entered=t;bladeStarted=null;lastBlade=-Infinity;hunt=0;dead=mirror=open=0;held=action=null;path=[]
      events=r.events.filter(e=>!["bottle","water","spray"].includes(e[0]));props=r.props.filter(e=>e[0]!=='font')
      const door=events.find(e=>e[0]===back)
      p=spawn||(door&&id==='lab'?{x:door[1]-1,y:door[2]}:door?{x:door[1],y:door[2]+2}:pt(r.start))
      k=id==='lab'?pt(D.cat):{x:-10,y:-10}
      n=pt(props.find(e=>e[0]==='twin')?.slice(1)||[-10,-10])
      if(id!=='lab')f.changed=true
      const {cols=36,rows=19}=r
      g={...base,cols,rows,brightness:110,floor:r.floor,wall:id==='church'?'#382c48':'#524753',
        tiles:Array.from({length:rows},(_,i)=>(i<5?'W':'F').repeat(cols)),
        objects:r.objects.map(([type,x,y])=>({type,x,y})),player:{...base.player,...(f.changed?D.uniform:D.home),...p},cat:{...base.cat,...k}}
      paint=NightArt.scene(canvas,g)
      const blocks={sink:2,font:2,piano:4,bench:8,altar:4,box:2}
      for(const [type,x,y] of props)if(blocks[type]&&y>=5)
        g.tiles[y]=g.tiles[y].slice(0,x)+'X'.repeat(blocks[type])+g.tiles[y].slice(x+blocks[type])
      if(id==='lab')g.tiles=g.tiles.map((line,i)=>i<5?line:'XX'+line.slice(2,-2)+'XX')
      nav=navigation(g)
      checkpoint={...p}
      followAt=0;followDoor=null;
      if(played&&!f.saved){
        if(id==='lab'&&f.bear){
          f.saved=true;played=0;
        }else if(back){
          followDoor={...p};
          followAt=Math.max(t+2000,played+T.silence+T.turn);
          n={x:-10,y:-10};
        }
      }
      sync()
    }
    function reset(){f={};end=0;played=0;room=null;enter(start)}
    reset()
    const locationOf=([id,x,y])=>({x,y})
    const available=([id,,,need])=>(!need||f[need])&&(D.rooms[id]||id==='mirror'||id==='drawer'&&f.cd||!f[id])&&!(id==='play'&&f.saved)
    const selectable=e=>available(e)||(e[0]==='cut'&&!f.cut)||(D.rooms[e[0]]&&e[3]&&!f[e[3]])
    function inspect(e){
      if(dead||end)return
      if(!e||distance(locationOf(e),p)>2)return
      held=null
      menu(!available(e)&&D.rooms[e[0]]?['locked']:e)
    }
    function perform(e){
      if(dead||end)return
      if(!available(e)||distance(locationOf(e),p)>2)return
      const id=e[0]
      if(D.rooms[id])return enter(id)
      if(id==='mirror'){mirror=t;return}
      if(id==='drawer'){
        open=t;f.drawer=true
        if(!f.cd)menu(events.find(a=>a[0]==='cd'))
        return
      }
      if(id==='cd')open=0
      if(id==='play'){played=t;hunt=t+T.silence+T.turn;sync()}
      if(id==='give'&&!f.saved)return;
      if(id==='give'){end=t;p={x:e[1]+2,y:e[2]-1}}
      f[id]=true
      if(id==='cut')menu(events.find(a=>a[0]==='key'))
    }
    function interact(){
      path=[];action=null
      inspect(events.filter(selectable).sort((a,b)=>distance(locationOf(a),p)-distance(locationOf(b),p))[0])
    }
    use.onclick=()=>{
      if(dead||end||use.disabled||use.hidden)return
      if(!pending)return interact()
      const chosen=pending
      closeMenu();perform(chosen)
    }
    retry.onclick=()=>end?reset():restore()
    function restore(){
      menu()
      if(played||room==='church'&&!f.saved){played=0;delete f.play;delete f.bear;room=null;enter('entry')}
      else if(!f.saved)enter(room,checkpoint)
      else {dead=0;p=checkpoint;path=[];action=null;held=null}
    }

    canvas.onclick=ev=>{
      if(dead||end)return
      menu()
      const rect=canvas.getBoundingClientRect()
      const q={x:Math.floor((ev.clientX-rect.left)*g.cols/rect.width),y:Math.floor((ev.clientY-rect.top)*g.rows/rect.height)}
      if(open&&t-open<2100&&q.x>=17&&q.x<=22&&q.y>=13&&q.y<=17)return interact()
      const score=e=>{
        if(room==='lab'&&e[0]==='hall'&&q.x>=19&&q.y>=3&&q.y<=8)return 0
        const a=locationOf(e)
        return Math.abs(q.x-a.x)+Math.max(0,q.y-a.y,a.y-q.y-(D.rooms[e[0]]||e[0]==='mirror'?3:2))
      }
      action=events.filter(selectable).sort((a,b)=>score(a)-score(b))[0]
      if(action&&score(action)>1)action=null
      const dest=action?locationOf(action):q
      const reach=nav.explore(p)
      path=action&&distance(p,dest)<=1?[]:reach.path(reach.order.reduce((a,b)=>distance(a,dest)<=distance(b,dest)?a:b))
      if(!path.length){inspect(action);action=null}
    }
    const keys={arrowdown:0,s:0,arrowleft:1,a:1,arrowright:2,d:2,arrowup:3,w:3}
    canvas.onkeydown=e=>{
      const key=e.key.toLowerCase()
      if(key===' '||key==='e'){e.preventDefault();if(!e.repeat&&!pending)interact()}
      if(key==='escape')menu()
      if(pending&&['1','2','3'].includes(key)&&!e.repeat){
        const option=[use,second,leave].filter(b=>!b.hidden)[Number(key)-1]
        if(option&&!option.disabled)option.onclick()
      }
      if(key in keys){menu();e.preventDefault();held=keys[key];action=null;path=[]}
    }
    canvas.onblur=()=>held=null
    canvas.onkeyup=e=>{if(keys[e.key.toLowerCase()]===held)held=null}
    function die(type){menu();dead=t;reason=type;held=null;path=[];action=null}
    function tick(){
      if(dead){if(t-dead>T.death)restore();return}
      if(end)return
      if(t-last>110&&(held!=null||path.length)){
        let next=path.shift()
        if(held!=null){dir=held;const [dx,dy]=directions[dir];next=nav.at(p.x+dx,p.y+dy)}
        if(next){
          dir=directions.findIndex(([x,y])=>p.x+x===next.x&&p.y+y===next.y)
          p=next;last=t
          if(room==='hall'&&!f.saved&&bladeStarted===null&&t-lastBlade>=B.period){
            bladeStarted=t;lastBlade=t;
          }
          if(!path.length&&action){const e=action;action=null;inspect(e)}
        }
      }
      if(f.saved)return
      if(room==='hall'){
        if(bladeStarted!==null&&t-bladeStarted>=B.flight)bladeStarted=null;
        if(bladeStarted!==null&&p.y===B.row&&Math.abs(p.x-blade())<1.1)return die('blade')
        if(!f.shock&&!distance(p,pt(B.shock))){f.shock=true;die('ear')}
      }
      if(played&&!f.saved&&t-played>=T.silence+T.turn){
        if(followAt){
          if(t<followAt)return;
          const reachable=nav.explore(p).order;
          n=reachable.reduce((a,b)=>distance(a,followDoor)<=distance(b,followDoor)?a:b);
          followAt=0;hunt=t;
        }
        if(!distance(p,n))return die('ear');
        if(t-hunt>=T.chaseStep){
          hunt=t;
          const origin=nav.at(n.x,n.y)||nav.explore(p).order.reduce((a,b)=>distance(a,n)<=distance(b,n)?a:b);
          n=nav.explore(origin).path(p)[0]||origin;
        }
        if(!distance(p,n))return die('ear');
      }
    }
    const blade=()=>bladeStarted===null?-100:(g.cols+3)*(t-bladeStarted)/B.flight
    const R=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
    const ink='#201a2a',gold='#efc078',red='#b81138',white='#fff5d8',blue='#8cdbea'
    function label(s,x,y,size=10){
      c.font='bold '+size+'px monospace';c.textAlign='center';c.fillStyle=white;c.fillText(s,x,y)
    }
    function bear(x,y,a=1){
      c.save();c.translate(x,y);c.scale(a,a)
      ;['bb...bb','bbbbbbb','b.bbb.b','bbwwwbb','.bbbbb.','bwwwwwb','.bb.bb.'].forEach((line,j)=>[...line].forEach((v,i)=>R(i-3,j-6,1,1,v==='b'?'#c18651':v==='w'?white:ink)))
      c.restore()
    }
    function rose(x,y,on){
      for(let i=0;i<8;i++){
        const a=Math.PI*i/4
        R(x+Math.cos(a)*8-3,y+Math.sin(a)*8-3,6,6,on?[blue,'#cd5e78'][i%2]:'#77707a')
      }
      R(x-3,y-3,6,6,on?gold:'#999298')
    }
    function draw(){
      const age=t-entered,ending=end?t-end:0,morn=Math.min(1,ending/3200),death=dead?t-dead:0
      const school=['hall','classroom'].includes(room)
      const seated=(x,y,d,playing)=>{
        NightArt.person(c,uniform,x,y+5,d,0,t)
        R(x-8,y-3,16,6,uniform.skirt)
        if(playing)for(const i of [-1,1])R(x+i*9,y-9+Math.sin(t/120*i)*2,4,4,'#ffd2ad')
      }
      if(end){
        Object.assign(g.player,D.home,{uniform:false})
        const seat=props.find(o=>o[0]==='seat')
        const progress=Math.min(1,ending/2600)
        k={x:D.cat[0]+(seat[1]-1-D.cat[0])*progress,y:D.cat[1]+(seat[2]-1-D.cat[1])*progress}
      }
      paint(t,{player:p,cat:k,direction:dir,step:t-last<85?(Math.floor(t/115)%2?1:-1):0,hide:!!dead,finished:!!end})
      if(end){
        for(const [type,x,y] of D.rooms.lab.objects)if(type==='window')R(x*16+6,y*16-41,68,45,'rgba(255,224,162,'+morn*.65+')')
        R(0,0,576,304,'rgba(255,210,129,'+morn*.25+')')
      }
      if(school){
        for(let i=0;i<5;i++){
          const x=26+i*116
          R(x,9,62,6,ink);R(x+2,10,58,3,f.saved||t%1900>150?'#edffff':'#767b84')
        }
        if(!f.saved&&t%1900<150)R(0,0,576,304,'#15152b66')
      }
      for(const [type,i,j] of props){
        let x=i*16+8,y=j*16+12
        switch(type){
          case 'panes':{
            const left=i*16,top=j*16,h=canvas.height-top-4
            R(left,0,32,canvas.height,ink)
            R(left+3,top,25,h,'#344f76')
            for(let a=0;a<6;a++)R(left+4+a*4,top+23+a*6,3,h-60,'#253552')
            for(let a=0;a<36;a++)R(left+4+(a*13)%23,top+(a*31+t*.08)% (h-5),1,4,'rgba(176,220,255,'+(1-morn)*.62+')')
            R(left+3,top,25,h,'rgba(255,217,149,'+morn*.9+')')
            R(left+5,top,2,h,'#b6d8ef60')
            for(let a=0;a<=4;a++){R(left,top+Math.floor(a*h/4),31,4,ink);R(left,top+Math.floor(a*h/4),31,1,'#a08478')}
            R(left+29,top,2,h,'#936953')
            break}
          case 'sideDoor':{
            const l=i*16,b=j*16-48
            R(l,0,32,canvas.height,'#392735');R(l,0,3,canvas.height,'#95644d')
            R(l,b,32,88,ink);R(l+3,b+3,27,82,'#996648')
            R(l+5,b+6,23,76,'#654032');R(l+7,b+8,19,32,'#344259')
            R(l+8,b+9,2,29,'#83a5ac');R(l+7,b+52,19,27,'#805339')
            R(l+5,b+44,9,3,gold);R(l+6,b+48,2,3,ink)
            if(f.key)R(l,b+3,2,82,white)
            else R(l+6,b+48,3,4,gold)
            break}
          case 'seat':
            R(x-9,y-3,18,6,'#513233')
            if(f.saved){seated(x,y,0,false);if(end)bear(x,y,2)}
            break
          case 'sink':
            R(x-6,y-47,28,43,ink);R(x-4,y-45,24,39,'#a2bcc8')
            if(mirror&&t-mirror<640)NightArt.person(c,uniform,x+8,y-8,0,0,t)
            R(x-8,y-9,32,10,white);R(x-5,y-8,26,4,'#688696');R(x+6,y-14,4,8,ink);break
          case 'pot':
            y-=17
            R(x-6,y-9,13,11,'#fdf8ed');R(x-7,y-10,15,3,white)
            for(let a=-1;a<=1;a++)R(x+4*a-1,y-9,3,f.cut?-4:-19+a*3,'#528951')
            if(f.cut){R(x-5,y-14,11,3,red);R(x+2,y-12,2,13,red)}
            if(f.cut&&!f.key){R(x-4,y-20,6,6,gold);R(x,y-18,9,2,gold);label('1-4',x,y-22)}
            break
          case 'charm':R(x,y-29,1,7,gold);bear(x,y-17);break
          case 'poster':
            R(x-13,y-53,38,42,ink);R(x-11,y-51,34,38,'#ecd5b4')
            rose(x+6,y-39,true)
            for(let a=0;a<7;a++){R(x-8+a*4,y-26,3,10,white);R(x-9+a*4,y-26,2,6,ink)}
            break
          case 'sign':
            R(x-1,18,19,11,ink);label('1-'+((i-1)/5),x+8,27,9);break
          case 'etch':
            bear(x,y-20);R(x+10,y-25,19,6,'#dfbe91');R(x+12,y-25,14,1,'#836250')
            if(f.drawer){R(x-3,y-10,36,12,ink);if(!f.cd)R(x+10,y-9,10,10,white)}
            break
          case 'font':
            R(x+2,y-17,12,18,'#c2a687');R(x-8,y-22,32,9,white);R(x-6,y-21,28,4,blue);break
          case 'rose':{
            const u=t%3000/3000
            rose(x+5,y-17,u>.32&&u<.9)
            if(u<.32)R(x-22+u*80,y-23-11*Math.sin(u*10),3,4,blue)
            break}
          case 'glass':
            R(x-6,7,44,69,ink)
            for(let a=0;a<5;a++)for(let b=0;b<8;b++)R(x-4+a*8,10+b*8,7,7,['#4769a2','#97435d','#669daa','#c37c67'][(a+b)%4])
            rose(x+15,39,true);break
          case 'bench':
            R(x-8,y-13,128,17,ink);R(x-7,y-12,126,7,'#804738');R(x-7,y-12,126,1,gold);R(x-7,y-3,126,4,'#ab6646');break
          case 'altar':
            R(x+19,y-62,4,35,gold);R(x+9,y-53,24,4,gold)
            R(x-8,y-22,64,24,'#94553d');R(x-8,y-24,64,13,white);R(x+15,y-24,14,22,'#942a4b')
            for(const a of [0,44]){R(x+a,y-36,3,12,white);R(x+a,y-40,3,4,gold)}
            break
          case 'piano':
            R(x-8,y-35,64,39,ink);R(x-5,y-32,58,18,'#443241');R(x-4,y-16,56,1,gold)
            for(let a=0;a<14;a++){R(x-4+a*4,y-10,3,9,white);if(a%4)R(x-5+a*4,y-10,2,5,ink)}
            break
          case 'box':
            R(x-6,y-35,28,36,gold);R(x-4,y-33,24,32,'#8a3348');rose(x+8,y-22,true)
            R(x,y-9,16,6,ink);R(x+2,y-8,12,1,played?blue:white);break
        }
      }
      for(const e of events){
        const [id]=e,a=locationOf(e),x=a.x*16+8,y=a.y*16+8
        if(id==='entry'&&room==='hall'){R(x-24,16,64,15,ink);label(f.cd?'CHAPEL':'EXIT',x+8,27)}
        if(!available(e)||end)continue
        if(id==='play'&&played)continue
        if(id==='scissors'){R(x-9,y-22,19,17,ink);label('✂',x,y-9,16)}
        if(['scissors','bottle','drawer','key','bear','water','play'].includes(id)&&!pending&&!dead){
          const h=y-(id==='bottle'||id==='bear'?23:36)
          const size=t%1600<380?3:1
          R(x-size,h,size*2+1,1,white);R(x,h-size,1,size*2+1,white)
        }
        if(id==='bear'){const u=Math.min(1,Math.max(0,(t-played)/450));bear(x,y-4-18*(1-u)*(1-u),2)}

      }
      if(open&&t-open<2100){
        R(208,212,160,76,ink);R(211,215,154,70,'#a17050');bear(238,260,4)
        R(218,266,46,10,'#dcb68e');R(220,266,40,2,'#805638')
        R(275,221,83,57,'#432c30')
        if(!f.cd){
          R(291,225,49,49,'#d3dfdb');R(299,247,32,20,'#796078')
          R(311,238,9,29,'#a25249');R(314,229,3,10,ink);R(311,232,9,2,ink);rose(315,255,true)
        }
      }
      if(room==='hall'&&!f.saved){
        const y=B.row*16-4
        if(bladeStarted!==null){
          R(blade()*16-26,y-2,29,4,white);R(blade()*16-36,y-2,10,5,ink)
        }
        R(B.shock[0]*16,B.shock[1]*16,8,3,f.shock?'#572234':red)
      }
      if(room==='church'&&!f.saved&&!followAt){
        const x=n.x*16+8,y=n.y*16+16,z=played?t-played-T.silence:-1;
        if(z<T.turn*.65)seated(x,y,z<0?3:z<T.turn*.3?2:0,!played);
        else NightArt.person(c,uniform,x,y,0,z>T.turn?Math.round(Math.sin(t/90)):0,t);
      }else if(played&&!f.saved&&!followAt&&n.x>=0){
        NightArt.person(c,uniform,n.x*16+8,n.y*16+16,0,Math.round(Math.sin(t/90)),t);
      }
      if(dead){
        const x=p.x*16+8,y=p.y*16+16,u=Math.min(1,death/850)
        c.save();c.translate(x,y)
        if(reason==='hair'){
          const lift=Math.min(1,death/510)
          c.save();c.rotate(Math.max(0,u-.55)*3)
          c.save();c.beginPath();c.rect(-10,-15,20,16);c.clip()
          NightArt.person(c,g.player,0,0,0,0,t);c.restore()
          R(-7,-26,14,11,'#e9aa8e');R(-5,-29,10,4,'#f2b69d')
          R(-4,-21,2,2,ink);R(2,-21,2,2,ink);R(-1,-18,3,2,ink)
          R(-6,-28,12,3,red)
          for(let i=0;i<6;i++)R(i*2-5,-27,1,lift*(5+i%3*4),red)
          c.restore()
          for(let i=-8;i<=8;i++){
            const drift=Math.sin(i*37)*lift*17
            const y=-31-lift*(36+Math.abs(i)*3)
            R(i+drift,y,2,Math.abs(i)>5?25:9+i%3,g.player.hair)
            R(i+drift,y+8,1,5*lift,red)
          }
        }else if(reason==='blade'){
          for(let part=0;part<2;part++){
            c.save();if(part)c.translate(15*u,16*u*u)
            NightArt.person(c,g.player,0,0,0,0,t);c.restore()
          }
          R(-4,-16,9,3,red);R(-2,-15,3,15*u,red)
        }else{
          c.rotate(Math.PI*.5*u*u);NightArt.person(c,g.player,0,0,0,0,t)
          for(const a of [-7,6])R(a,-19,2,3+u*13,red)
        }
        c.restore()
      }
      if(end||dead)R(0,0,576,304,'rgba(0,0,0,'+Math.max(0,Math.min(1,end?(ending-T.morning)/T.fade:death/T.death*2-1))+')')
      bag.textContent=end?'':Object.values(D.rooms).flatMap(r=>r.events).filter(([id,,,need,name])=>name&&f[id]&&!({bottle:f.water,water:f.saved,cd:f.play,scissors:f.cut,cut:true})[id]).map(e=>e[4]).join(' · ')

    }
    function frame(now){
      const dt=Math.min(70,now-prev);prev=now;t+=Math.max(0,dt)
      tick();sync()
      for(const [id,a] of Object.entries(tracks))if(active!==id&&!a.paused){
        a.volume=id==='box'&&enabled?Math.max(0,a.volume-dt/2000):0
        if(!a.volume)a.pause()
      }
      if(rain)rain.gain.value=enabled&&room==='lab'?.085*(end?Math.max(0,1-(t-end)/T.morning):1):0
      draw();raf=requestAnimationFrame(frame)
    }
    raf=requestAnimationFrame(frame)
    return ()=>{cancelAnimationFrame(raf);ac?.close();Object.values(tracks).forEach(a=>a.pause())}
  }
  window.NightGame={mount}
})()