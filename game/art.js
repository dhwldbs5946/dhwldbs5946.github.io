// Original 16-bit room, painted at native resolution without external art.
(() => {
  'use strict';
  const {info, clamp, asset} = Study;
  const S = 16, night = '#10101f', edge = '#181624', ink = '#0d101d';
  const round = Math.round, floor = Math.floor;
  const images = new Map();
  function picture(src) {
    if (!src) return null;
    if (!images.has(src)) {
      if(!asset(src))return null;
      const pic = new Image();
      pic.src = src;
      images.set(src,pic);
      if (images.size > 90) images.delete(images.keys().next().value);
    }
    const pic = images.get(src);
    return pic.complete && pic.naturalWidth ? pic : null;
  }
  function mix(a, b, k) {
    const v = parseInt(a.slice(1),16), u = parseInt(b.slice(1),16);
    const c = i => round((v >> i & 255) * (1-k) + (u >> i & 255) * k);
    return '#' + (0x1000000 + (c(16)<<16) + (c(8)<<8) + c(0)).toString(16).slice(1);
  }
  const dark = (c, n) => mix(c, '#08091a', n);
  const lit = (c, n) => mix(c, '#ffe2b4', n);
  function randomizer(seed) {
    let v = seed + 31;
    return () => {v = (v * 16807) % 2147483647; return v / 2147483647;};
  }
  function layer(w,h) {
    const el = document.createElement('canvas');
    el.width=w; el.height=h;
    const ctx = el.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return ctx;
  }
  function tools(c) {
    function r(x,y,w,h,col) {
      c.fillStyle=col;
      c.fillRect(round(x),round(y),round(w),round(h));
    }
    function line(x,y,u,v,col) {
      const n = Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for(let i=0;i<=n;i++) r(x+(u-x)*i/n,y+(v-y)*i/n,1,1,col);
    }
    function oval(x,y,a,b,col) {
      for(let j=-b; j<=b; j++) {
        const i = round(Math.sqrt(1-j*j/(b*b))*a);
        r(x-i,y+j,i*2+1,1,col);
      }
    }
    function stamp(rows, colors, x, y, flip=false) {
      rows.forEach((row,j) => {
        for (let i=0;i<row.length;i++) {
          const col=colors[row[flip ? row.length-1-i : i]];
          if(col) r(x+i,y+j,1,1,col);
        }
      });
    }
    return {r,line,oval,stamp};
  }
  function pool(c,x,y,w,h,color,alpha) {
    c.save();
    c.translate(x,y); c.scale(w,h);
    const grad = c.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,color);
    grad.addColorStop(.3,color+'99');
    grad.addColorStop(.68,color+'33');
    grad.addColorStop(1,color+'00');
    c.globalAlpha=clamp(alpha,0,1);
    c.fillStyle=grad;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  function ground(g,w,h) {
    const ctx=layer(w,h), {r,line}=tools(ctx);
    const rand=randomizer(1893), pick=n=>floor(rand()*n);
    r(0,0,w,h,'#0a0b16');
    for(let y=0;y<g.rows;y++) for (let x=0;x<g.cols;x++) {
      const tile=g.tiles[y][x], l=x*S, t=y*S;
      ctx.save(); ctx.translate(l,t);
      if(tile==='W') {
        const a=g.wall, b=dark(a,.38), trim=dark(a,.57);
        const top=g.tiles[y-1]?.[x]!=='W', low=g.tiles[y+1]?.[x]!=='W';
        r(0,0,16,16,a);
        for(let i=0;i<16;i+=4) {
          r(i,0,1,16,dark(a,.11));
          r(i+1,0,1,16,lit(a,.025));
          for (const j of [2,10]) {
            r(i+2,j+(i%8),1,2,dark(a,.12));
          }
        }
        for(let i=0;i<5;i++) r(pick(16),pick(12),1,pick(5),dark(a,.14));
        if(top) {
          r(0,0,16,8,trim);r(0,1,16,2,b);r(0,5,16,1,lit(b,.15));
          r(0,8,16,2,'#090b1a77');
        }
        if(low) {
          r(0,0,16,16,trim);r(0,0,16,1,lit(b,.18));r(0,1,16,2,dark(a,.42));
          r(2,4,12,8,b);r(2,4,1,8,lit(b,.08));r(3,5,10,1,dark(b,.3));
          r(0,13,16,1,a);r(0,15,16,1,ink);
        }
      } else if(tile==='F') {
        // Staggered, individually grained oak planks.
        for(let j=0;j<2;j++) {
          const row=y*2+j, off=(row*19)%51, v=j*8;
          for(let u=0;u<16;u++) {
            const index=floor((l+u+off)/51), at=(l+u+off)%51;
            const grain=randomizer((row*41+index)*17393+99);
            const a=dark(g.floor,grain()*.29);
            r(u,v,1,8,at===0 ? dark(a,.47):a);
            if(at>0) {
              r(u,v,1,1,lit(a,.07));
              r(u,v+7,1,1,dark(a,.36));
              if(at===1 || at===49) r(u,v+2,1,1,dark(a,.48));
            }
          }
          for(let i=0;i<6;i++) {
            const xx=pick(14);
            r(xx,v+1+pick(6),1+pick(Math.min(16-xx,9)),1,i%2 ? '#fec0970c':'#06081623');
          }
        }
      } else if(tile==='T') {
        const m=mix(g.floor,g.wall,.6);
        r(0,0,16,16,dark(m,.56));r(0,0,15,15,lit(m,.12));
        r(1,1,14,14,dark(m,pick(3)*.07));r(0,0,2,2,night);r(13,13,2,2,night);
      } else if(tile==='R') {
        r(0,0,16,16,mix(g.floor,'#763748',.58));
        for(let i=0;i<32;i++) r(pick(16),pick(16),1,1,'#150d263b');
      }
      if(!'XW'.includes(tile)) {
        if(g.tiles[y-1]?.[x]==='W') {
          for(let i=0;i<9;i++) r(0,0,16,i+1,'#05061919');
        }
        if(g.tiles[y][x-1]==='W') r(0,0,3,16,'#0d0a2544');
      }
      ctx.restore();
    }
    for (const o of g.objects) if(info(g,o.type).layer==='mat') {
      const {w,h,src}=info(g,o.type);
      if(!src) rug(ctx,o.x*16,o.y*16,w*16,h*16);
    }
    // Bars of moonlight, sheared across the floor away from each sill.
    for (const o of g.objects) if(o.type==='window') {
      const x=o.x*16+6, y=(o.y+1)*16;
      ctx.save();ctx.globalCompositeOperation='screen';
      pool(ctx,x+38,y+14,88,83,g.moon,.26*g.lighting/100);
      for(let i=0;i<94;i++) {
        if(i===27 || i===28 || i===29) continue;
        ctx.globalAlpha=.22 * ((94-i)/94)**1.5 * (i%8===7 ? .28:1)*g.lighting/100;
        for(let j=0;j<4;j++) r(x+j*17+floor(i*.42),y+i,14,1,g.moon);
      }
      ctx.restore();
    }
    for (const o of g.objects) {
      const {w:tw,h:th,layer}=info(g,o.type);
      if(layer!=='solid') continue;
      const x=o.x*S,y=(o.y+th)*S;
      pool(ctx,x+tw*8,y,tw*10+9,13,ink,.82);
      for(let i=0;i<6;i++) r(x-2+i,y+i-4,tw*16+5,1,'#08071a62');
    }
    return ctx.canvas;
  }
  function rug(ctx,x,y,w,h) {
    const {r,line}=tools(ctx);
    const red='#683744', blue='#3d3244', gold='#ad805e', pale='#946052';
    const rand=randomizer(5);
    for(let j=3;j<h-2;j+=2) r(x-2,y+j,w+4,1,'#866d60');
    [ink,red,pale,blue,blue,blue,blue,blue,gold,blue,red].forEach((c,i)=>r(x+i,y+i,w-2*i,h-2*i,c));
    function diamond(a,b,n,col) {
      for(let i=-n;i<=n;i++) r(a-n+Math.abs(i),b+i,(n-Math.abs(i))*2+1,1,col);
    }
    for(let i=6;i<w-5;i+=8) for(let j of [5,h-6]) {diamond(x+i,y+j,2,pale);r(x+i,y+j,1,1,gold);}
    for(let j=13;j<h-8;j+=8) for(let i of [5,w-6]) {diamond(x+i,y+j,2,pale);r(x+i,y+j,1,1,gold);}
    if(h>40) {
      for(let a=16;a<w-12;a+=16) for(let b=16;b<h-12;b+=16){
        diamond(x+a,y+b,2,pale);diamond(x+a+8,y+b+8,2,blue);
      }
      for(let i=0;i<3;i++) {
        const a=x+w/2+(i-1)*39,b=y+h/2, n=i===1?25:14;
        for(const [k,col] of [[0,blue],[1,pale],[3,blue],[6,red],[8,pale],[10,blue]]) diamond(a,b,n-k,col);
        diamond(a,b,4,gold);diamond(a,b,2,red);
      }
      for(let i of [0,1]) for(let j of [0,1]) {
        const a=x+(i ? w-13:12), b=y+(j ? h-13:12);
        line(a,b,a+(i?-12:12),b,pale);line(a,b,a,b+(j?-12:12),pale);
      }
    }
    for(let i=0;i<w*h/9;i++) r(x+floor(rand()*w),y+floor(rand()*h),1,1,'#0e091936');
    r(x,y,w,h,'#1b14274a');
  }
  function drawObject(g,o) {
    const def=info(g,o.type);
    const w=def.w*16, h=def.height, c=layer(w,h);
    const {r,line,oval,stamp}=tools(c);
    const rand=randomizer(o.x*739+o.y*13), pick=n=>floor(rand()*n);
    const wood='#704741', mid='#4d3335', hi='#a06e50', brass='#d7a35d', gold='#956845', paper='#ddc9a5';
    const books=['#935451','#655c72','#496465','#a97f61','#633546','#635361','#475270','#394854','#756044','#955953'];
    function plank(x,y,a,b,col) {
      r(x,y,a,b,edge);r(x+1,y+1,a-2,b-2,col);r(x+1,y+1,a-2,1,lit(col,.26));
      for(let i=0;i<a*b/23;i++) {
        const u=x+1+pick(a-3);
        r(u,y+2+pick(b-3),Math.min(x+a-1-u,pick(7)+1),1,rand()<.5?'#130f243e':'#f7bf811c');
      }
    }
    function drawer(x,y,a,b) {
      plank(x,y,a,b,mid);r(x+2,y+2,a-4,b-4,wood);
      r(x+floor(a/2)-2,y+floor(b/2),5,2,edge);
      r(x+floor(a/2)-2,y+floor(b/2),4,1,brass);
    }
    function pile(x,y,n) {
      for(let i=0;i<n;i++) {
        const u=x+pick(3)-1, a=10+pick(4),v=y-i*3;
        r(u,v-3,a,4,edge);r(u+1,v-2,a-2,2,books[pick(books.length)]);
        r(u+2,v-1,a-4,1,'#b4a28c');r(u+1,v-3,a-2,1,books[pick(books.length)]);
      }
    }
    function sheet(x,y,a,b,col=paper) {
      r(x,y+1,a,b,mid);r(x,y,a,b,col);
      for(let i=2;i<b-1;i+=2) r(x+1,y+i,a-2-pick(3),1,dark(col,.25));
    }
    function mug(x,y) {
      r(x+1,y+1,7,4,edge);r(x+4,y+2,3,2,'#bea280');
      r(x,y,6,5,'#b99781');r(x,y,6,1,paper);r(x+1,y+1,4,1,mid);r(x,y+2,1,3,paper);
    }
    function lamp(x,y,stand) {
      oval(x,y,6,2,edge);r(x-4,y-1,8,1,brass);
      r(x-1,12,3,y-12,edge);r(x-1,12,1,y-14,brass);r(x,13,1,y-14,gold);
      if(stand) {
        for(let i=0;i<13;i++) {
          const a=4+floor(i*.32);
          r(x-a,i+1,2*a+1,1,'#8b5850');
          r(x-a+1,i+1,2*a-2,1,i<11?'#e9ae75':'#f8da91');
          r(x+2,i+1,2,1,'#cc8259');
        }
      } else {
        r(x-7,6,15,1,edge);r(x-6,5,13,6,edge);
        r(x-4,4,9,1,brass);r(x-6,6,12,4,'#346056');
        r(x-4,6,7,1,'#83a279');r(x-7,9,15,1,brass);
        r(x+5,10,1,7,brass);r(x+5,16,2,2,gold);
      }
      r(x-5,stand?14:10,11,2,'#fff1ac');r(x-3,stand?16:12,6,1,'#fffdd0');
    }
    switch(o.type) {
      case 'window': {
        const blue=g.moon;
        r(1,0,78,64,ink);r(3,2,74,59,dark(blue,.66));
        for(let j=5;j<56;j++) r(5,j,70,1,dark(blue,.68-j*.008));
        const gradient=c.createRadialGradient(36,20,0,36,20,37);
        gradient.addColorStop(0,blue+'78');gradient.addColorStop(1,blue+'00');
        c.fillStyle=gradient;c.fillRect(5,4,70,52);
        for(let i=0;i<54;i++) r(6+pick(67),7+pick(31),pick(7),1,'#d2edfc12');
        for(let k=0;k<2;k++) for(let x=5;x<73;) {
          const u=5+pick(11), v=24+pick(17)+k*12;
          r(x,v,u,58-v,dark(blue,k?.79:.55));
          if(rand()<.4) r(x+3,v-pick(9),1,12,dark(blue,.62));
          for(let i=2;i<u-1;i+=3) for(let j=v+2;j<56;j+=4) {
            if(rand()>.54) r(x+i,j,1+pick(2),2,rand()>.8?'#f7c687':dark(blue,.26));
          }
          x+=u+1;
        }
        // Dark branches against the distant campus.
        for(let j=0;j<17;j++) {
          const a=pick(70)+5,b=39+pick(15);
          line(a,56,a-3,b,ink);line(a-2,b+4,a+2,b,ink);
          for(let i=0;i<22;i++) r(a-6+pick(10),b+pick(8),2,2,'#192439');
        }
        for(let i=0;i<37;i++) {
          const x=pick(63)+8, y=pick(43)+9;
          r(x,y,1,pick(6)+1,'#ddf7ff40');
          r(x,y+1,1,1,'#e3f7ff6b');
        }
        for(const x of [4,21,38,55,72]) {
          r(x,3,3,55,'#111626');r(x+3,4,1,54,dark(blue,.34));
        }
        for(const y of [4,25,55]) {
          r(4,y,72,3,'#171929');r(5,y,69,1,dark(blue,.38));
        }
        r(0,58,80,4,ink);r(1,58,78,1,lit(blue,.08));
        r(3,59,74,2,dark(blue,.54));r(2,62,76,2,'#0d122177');
        for(let i=0;i<2;i++) for(let j=0;j<57;j++) {
          const a=round(5+Math.abs(j-36)*.23);
          const x=i===0 ? 0:w-a;
          r(x,j,a,1,'#14152a');
          r(x+1,j,a-2,1,'#2a324b');
          r(x+floor(a*.5),j,2,1,'#1a2035');
          r(i?x:x+a-1,j,1,1,dark(blue,.37));
          if(j===37 || j===38) r(x,j,a,1,gold);
        }
        r(0,0,80,3,ink);r(1,1,78,1,wood);
        break;
      }
      case 'shelf':
        plank(1,2,46,65,mid);r(4,4,40,59,ink);
        for(let j=0;j<4;j++) {
          const v=17+j*14;
          let u=6;
          while(u<40) {
            const b=6+pick(6), a=Math.min(43-u,2+pick(4)), col=books[pick(books.length)];
            if(rand()>.9 && u<31) {pile(u,v-1,3);u+=14;continue;}
            r(u,v-b,a,b,dark(col,.32));r(u,v-b,a-1,b,col);
            r(u,v-b,1,b,lit(col,.14));r(u,v-b+1,a-1,1,dark(col,.27));
            if(b>7) r(u,v-3,a-1,1,rand()>.4 ? '#c39765':mid);
            if(a>3) r(u+1,v-b+3,2,2,'#c3a386');
            u+=a+pick(2);
          }
          r(3,v,42,3,mid);r(3,v,42,1,hi);r(4,v+2,40,1,edge);
        }
        for(let u of [2,43]) {r(u,4,3,58,wood);r(u,4,1,58,hi);}
        plank(0,0,48,5,wood);plank(0,62,48,5,mid);
        break;
      case 'door':
        plank(0,1,32,64,mid);plank(3,4,26,60,wood);
        plank(6,9,20,21,dark(g.wall,.52));r(7,10,18,1,'#817678');
        for(let x=8;x<25;x+=3) r(x,11,1,18,'#314052');
        plank(6,37,20,23,mid);r(10,32,12,3,gold);r(12,33,7,1,mid);
        r(22,39,4,6,edge);r(22,40,3,2,brass);r(5,63,22,1,'#af815b');
        break;
      case 'clock':
        plank(2,6,12,21,wood);r(5,8,6,15,edge);r(7,11,1,10,gold);oval(7,21,2,2,brass);
        oval(7,8,7,7,mid);oval(7,8,6,6,hi);oval(7,8,5,5,paper);
        line(7,8,6,4,ink);line(7,8,10,6,ink);r(7,8,1,1,wood);
        break;
      case 'lamp':
        r(7,2,2,17,gold);r(4,11,8,2,brass);r(2,4,12,6,hi);r(3,5,10,5,'#ffe6ac');
        break;
      case 'board':
        plank(0,1,48,35,wood);r(3,4,42,29,'#8e5d47');
        for(let i=0;i<8;i++) {
          const x=4+pick(31), y=5+pick(14);
          sheet(x,y,7+pick(6),8+pick(6),['#cab89f','#ac9d96','#a18470','#c4a786'][i%4]);
          r(x+3,y,2,2,i%2?'#843b3b':mid);
        }
        break;
      case 'computer': case 'desk': {
        const pc=o.type==='computer';
        plank(2,h-18,60,13,mid);r(3,h-12,58,12,ink);
        for(let x of [2,47]) {
          plank(x,h-17,15,17,mid);
          drawer(x+1,h-14,13,6);drawer(x+1,h-8,13,6);
        }
        plank(0,h-32,64,19,wood);r(1,h-16,62,2,mid);r(1,h-17,62,1,hi);
        if(pc) {
          r(21,23,23,6,edge);r(23,24,19,4,'#948781');
          r(19,5,27,21,edge);r(20,5,25,20,'#93857d');r(21,5,23,2,'#c4b3a1');
          r(21,8,23,14,ink);r(22,9,21,12,'#385d61');r(23,10,19,10,'#487477');
          for(let i=0;i<4;i++)r(24,11+i*2,3+pick(13),1,'#94d2bd');
          r(40,23,2,1,'#98f4bd');r(20,30,25,4,'#ac9a85');
          for(let i=22;i<44;i+=2)r(i,31,1,2,mid);
          pile(3,30,4);mug(48,25);sheet(51,28,10,6);
        } else {
          lamp(11,28,false);pile(46,29,4);mug(18,24);
          sheet(34,23,10,9);sheet(23,26,10,8);sheet(32,27,10,8);
          r(32,27,1,8,hi);line(39,33,44,28,edge);r(44,28,1,1,brass);
        }
        break;
      }
      case 'tea':
        for(let u of [2,25]) plank(u,9,5,15,wood);
        plank(0,4,32,15,wood);plank(2,6,28,10,mid);
        pile(3,12,3);mug(19,9);
        break;
      case 'chair':
        for(let x of [2,11]) plank(x,9,3,18,wood);
        plank(0,9,16,11,wood);r(2,10,12,7,'#813d44');
        r(1,2,2,18,hi);r(13,2,2,18,mid);plank(0,1,16,8,wood);r(3,5,10,2,mid);
        break;
      case 'cabinet':
        plank(1,8,30,30,mid);drawer(3,15,26,10);drawer(3,25,26,11);
        plank(0,6,32,10,wood);pile(3,11,3);sheet(18,8,10,5);
        break;
      case 'stack':pile(1,13,4);break;
      case 'box':
        for(let x of [0,14]) {
          const y=x?7:11;
          for(let i=0;i<4;i++) sheet(x+1+pick(6),y-6+pick(5),9,7);
          plank(x,y,17,24-y,'#846051');r(x+1,y+2,15,2,hi);r(x+4,y+6,9,4,'#c8ad86');r(x+5,y+7,6,1,mid);
        }
        break;
      case 'sofa':
        for(let u of [3,55]) r(u,23,5,9,ink);
        plank(1,0,62,28,mid);plank(3,2,58,20,'#5c3b4a');
        for(let i=0;i<3;i++){
          plank(6+18*i,3,17,12,'#674250');
          r(13+18*i,7,2,2,'#3a293a');
          plank(6+18*i,14,18,10,'#784854');
        }
        for(let x of [0,56])plank(x,9,8,18,wood);
        r(2,26,60,2,mid);sheet(42,13,10,8);
        break;
      case 'light': lamp(8,50,true);break;
      case 'plant': {
        for(let j=0;j<13;j++){
          const a=1+pick(14), b=2+pick(22);
          const col=['#435f51','#577360','#325051','#233f42'][j%4];
          line(8,31,a,b,'#395246');
          line(8,30,a+1,b+1,'#2a4240');
          for(let i=0;i<6;i++) {
            const left=a+(a>8?1:-1)*floor(i/2);
            r(left-1,b+i,3,1,col);r(left,b+i,1,1,lit(col,.19));
          }
        }
        r(2,27,12,4,edge);r(3,28,10,3,'#a36955');plank(3,30,10,9,wood);r(5,31,2,6,hi);
        break;
      }
    }
    return c.canvas;
  }

  const face=[
    '.....oooooooo.....',
    '...oohhhhhhhhoo...',
    '..ohhhhmmhhhhhoo..',
    '.ohhmmhhhhhhhhhho.',
    '.ohhmhhmmhhhmmhho.',
    'ohhhmhhhhhhhhhhhho',
    'ohhhdhhdhhhdhdhhho',
    'ohhdhhdphhdphhdhho',
    'ohhdhdpphdppphdhho',
    'ohhdppppppppppdhho',
    'ohhdpddppppddpdhho',
    'ohhspondppdnnpshho',
    'ohhdpnwppppnwpdhho',
    'ohhdrrpppppprrdhho',
    'ohhhdppppppppdhhho',
    'ohhhhdssssssdhhhho',
    'ohhhdttsppsttdhhho',
    'ohhdttttvvttttdhho',
    'ohhdttltvvtlttdhho',
    'ohhdtltltvltltdhho',
    'ohhdttllllllttdhho',
    '.ohdlsvvvvvvsldho.',
    '.ohdpsvavvavspdho.',
    '..oddvavvvvavddo..',
    '...odvavvvvavdo...',
    '....oddddddddo....'
  ];
  const rear=[
    '.....oooooooo.....',
    '...oohhhhhhhhoo...',
    '..ohhhhmmhhhhhoo..',
    '.ohhmmhhhhhhhhhho.',
    '.ohhmhhmmhhhmmhho.',
    'ohhhmhhhhhhhhhhhho',
    'ohmhhhhhhhhhhmhhho',
    'ohhhmhhhhhhhhhmhho',
    'ohhhhhhhhhhhhhhhho',
    'ohhhhhhhhhhhhhhhho',
    'ohhhhhhhhhhhhhhhho',
    'ohhhhhdhhhhhdhhhho',
    'ohhhhhdhhhhhdhhhho',
    'ohhhhhdhhhhhdhhhho',
    'ohhhhhdhhhhhdhhhho',
    'ohhhhhdhhhhhdhhhho',
    'ohhhhhdhhhhhdhhhho',
    'ohhdhhdhhhhhdhdhho',
    'ohhdtddhhhhdttdhho',
    'ohhdtltdhhdlltdhho',
    'ohhdttllddllttdhho'
  ];
  const side=[
    '.....oooooooo.....',
    '...oohhhhhhhhoo...',
    '..ohhhhmmhhhhhoo..',
    '.ohhmmhhhhhhhhho..',
    '.ohhmhhmmhhmmhho..',
    'ohhhmhhhhhhhhhhho.',
    'ohhhhhhhhhhhdhhho.',
    'ohhhhhhhhhhhhdhho.',
    'ohhhdhhhhhhdphdo..',
    'ohhhdhhhhhhdpppo..',
    'ohhhdhhhhhdpddpo..',
    'ohhhdhhhhhdpnopo..',
    'ohhhdhhhhhdpnwpo..',
    'ohhhdhhhhhdsrrpo..',
    'ohhhdhhhhhdpppo...',
    'ohhhdhhhhhdsoo....',
    'ohhhdhhhhhdsto....',
    'ohhhdhhhhdttvdo...',
    'ohhhdhhhhdttvdo...',
    'ohhhdhhhdttltdo...',
    'ohhhdhhdtlltldo...',
    '.ohhdhhdtltvvo....',
    '.ohhdhhdpsvvvo....',
    '..oddhdvpsavvdo...',
    '...oddvvavavvdo...',
    '....oddddddddo....'
  ];
  function person(ctx,settings,x,y,direction,step,t) {
    const {r,stamp,oval}=tools(ctx);
    const {hair,shirt,skirt}=settings;
    oval(x,y-1,9,3,'#060611aa');
    const img=picture(settings.src), bob=step?1:0;
    if(img) {
      const multi=settings.sheet, w=floor(img.width/(multi?3:1)),h=floor(img.height/(multi?4:1));
      const width=clamp(round(32*w/h),5,36);
      ctx.drawImage(img,multi?(step+1)*w:0,multi?direction*h:0,w,h,x-floor(width/2),y-32+bob,width,32);
      return;
    }
    const palette={o:'#090914',d:dark(hair,.47),h:hair,m:mix(hair,'#9793b6',.35),
      p:'#f4c79e',s:'#b07163',r:'#ce826f',n:'#39212c',w:'#ffc989',
      t:shirt,l:dark(shirt,.22),v:skirt,a:lit(skirt,.25)};
    for(let i=0;i<2;i++) {
      const offset=step*(i?1:-1), u=x+(i?1:-4)+(direction===1?-1:direction===2?1:0)*offset;
      r(u,y-8,3,7+offset,ink);r(u+1,y-6,1,3,'#785764');r(u-(i?0:1),y-2+offset,4,2,ink);
    }
    const rows=direction===0?face:direction===3?[...rear,...face.slice(rear.length)]:side;
    stamp(rows,palette,x-9,y-31+bob,direction===1);
    if(settings.long){
      r(x-6,y-7+bob,12,4,skirt);r(x-7,y-4+bob,14,1,ink)
    }else if(settings.uniform&&direction===0){
      r(x-3,y-15+bob,7,2,skirt);r(x,y-14+bob,2,4,'#953047')
    }
    if(t%5300>5110 && direction===0) for(const a of [-4,2]){
      r(x+a,y-20+bob,2,2,palette.p);r(x+a,y-19+bob,2,1,ink);
    }
  }
  function cat(ctx,settings,x,y,t,happy=false,asleep=false) {
    const {stamp,r,line,oval}=tools(ctx);
    const img=picture(settings.src);
    oval(x,y-1,9,2,'#060611aa');
    if(asleep) {
      r(x-8,y-4,17,6,'#302430');
      r(x-8,y-5,16,6,'#e4cc9a');
      r(x-7,y-3,13,1,'#9e806a');r(x-7,y-1,11,1,'#9e806a');
    }
    if(img) {ctx.drawImage(img,x-9,y-18,18,18);return;}
    const blink= t%3900>3610 || happy;
    const pal={b:'#080811',h:'#171727',l:'#403b54',g:blink?'#171727':'#ffdb73',p:'#cb7365',s:'#a55248',a:'#ffe592'};
    const tail=round(Math.sin(t*.003)*2);
    if(asleep) {
      const dy=round(Math.sin(t*.003)*.55);
      oval(x+2,y-6,7,4+dy,pal.b);oval(x+2,y-6,6,3+dy,pal.h);
      stamp([
        'b.......b....',
        'bl.....lb....',
        'bblbhblbb....',
        'bhhhhhhhb...b',
        'bhhhhhhhb..lb',
        'bllhhhllb.lbb',
        'bbhhphhbhlhbb',
        '.bbbhbbhhbbb.',
        '...bbbbbbb...'
      ],pal,x-7,y-10);
      stamp(['.pp.pp.','ppppppp','ppppppp','.ppppp.','..ppp..','...p...'],{p:'#f49c8c'},x-4,y-22+tail);
      return;
    }
    line(x+2,y-2,x+9,y-2,pal.b);line(x+2,y-1,x+9,y-1,pal.b);
    line(x+10,y-2,x+11+tail,y-8,pal.b);line(x+9,y-2,x+10+tail,y-8,pal.h);
    r(x+10+tail,y-9,2,2,pal.l);
    stamp([
      '.b.......b.',
      '.bl.....lb.',
      '.bhlblblhb.',
      '.bplhhhphb.',
      'blhhhhhhhhb',
      'bhhhhhhhhhb',
      'bhgghhhgghb',
      'bbhhhphhhbb',
      '.bbhhhhhbb.',
      '..bsssssb..',
      '..bhhahhb..',
      '.blhhhhhhb.',
      '.bhhhhhhhb.',
      '.bhhbhbhhb.',
      '.bbhbhbhbb.',
      '..bbb.bbb..'
    ],pal,x-5,y-16);
    if(blink){r(x-3,y-10,2,1,pal.l);r(x+2,y-10,2,1,pal.l);}
    if(happy) stamp(['.pp.pp.','ppppppp','ppppppp','.ppppp.','..ppp..','...p...'],{p:'#f49c8c'},x-4,y-26+tail);
  }
  function lightMap(g,w,h,items) {
    const lights=layer(w,h);
    lights.globalCompositeOperation='screen';
    for(const i of items) {
      const {type}=i.obj, x=i.x,y=i.y;
      if(type==='window') {
        pool(lights,x+40,y+35,85,72,g.moon,.22);
      } else if(type==='desk' || type==='light' || type==='lamp') {
        const a=x+(type==='desk'?11:8), b=y+12;
        const big=type!=='lamp';
        pool(lights,a,b+13,big?77:36,big?63:38,g.glow,.45);
        pool(lights,a,b+12,big?40:22,big?29:24,g.glow,.34);
        pool(lights,a,b,20,15,g.glow,.5);
        pool(lights,a,b,8,7,lit(g.glow,.6),.7);
        if(big) {
          for(let j=1;j<30;j++) {
            const l=round(5+j*.6);
            lights.fillStyle=g.glow+'13';lights.fillRect(a-l,b+j,l*2,1);
          }
          pool(lights,a,b+26,37,11,g.glow,.3);
        }
      } else if(type==='computer') {
        pool(lights,x+33,y+18,55,43,'#79e9d4',.33);
        pool(lights,x+33,y+18,21,16,'#84c3bd',.26);
      }
    }
    return lights.canvas;
  }
  function scene(canvas,g) {
    const w=g.cols*S, h=g.rows*S;
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    const base=ground(g,w,h), items=[];
    for(const obj of g.objects) {
      const d=info(g,obj.type), z=(obj.y+d.h)*S;
      if(d.layer==='mat'&&!d.src)continue;
      items.push({obj, def:d, z:d.layer==='mat'?-1:z, x:obj.x*S,y:z-d.height,art:d.src?null:drawObject(g,obj)});
      if(d.src) picture(d.src);
    }
    items.sort((a,b)=>a.z-b.z);
    const lights=lightMap(g,w,h,items);
    const shade=layer(w,h);
    const grad=shade.createRadialGradient(w/2,h*.49,w*.18,w/2,h*.5,w*.59);
    grad.addColorStop(0,'#090a1a05');grad.addColorStop(.64,'#09082036');grad.addColorStop(1,'#060616bd');
    shade.fillStyle=grad;shade.fillRect(0,0,w,h);
    for(let j=0;j<8;j++) {
      shade.strokeStyle='#08061619';
      shade.strokeRect(j+.5,j+.5,w-1-2*j,h-1-2*j);
    }
    const {r,line,stamp}=tools(c);
    function rain(x,y,t,soft) {
      if(!g.rain)return;
      const rand=randomizer(8+x*11);
      c.save(); c.beginPath();c.rect(x+7,y+6,65,49);c.clip();
      for(let i=0;i<g.rain*(soft ? .19 : .67);i++) {
        const u=rand()*66, v=(t*(.035+rand()*.13)+rand()*60)%56, a=round(x+9+u-v*.12),b=round(y+v);
        if([21,38,55].some(n=>a-x>=n && a-x<=n+3)) continue;
        c.globalAlpha=.18+rand()*.36;
        line(a,b,a-1,b+2+floor(rand()*6),'#a5dafa');
      }
      c.restore();
    }
    function sparkle(x,y,t,idx) {
      const beat=(Math.sin(t*.004+idx*2)+1)*.5;
      pool(c,x,y,15,15,'#ffe591',.28+beat*.32);
      const a=1+round(beat*2);
      r(x-a,y,1+a*2,1,'#ebbb67');r(x,y-a-1,1,2*a+3,'#ffe3a0');
      r(x-1,y-1,3,3,'#fff9d3');
      r(x-5,y+round(beat*4)-4,1,1,'#ffdd7e');r(x+4,y+3-round(beat*3),1,1,'#fff9d3');
    }
    return function paint(t,state={}) {
      c.drawImage(base,0,0);
      const p=state.player || g.player, k=state.cat||g.cat;
      const overlap=Math.abs(p.x-k.x)<.75&&k.y<=p.y&&p.y-k.y<1.55;
      const kx=round(k.x*S+8)+(overlap?(p.x>g.cols-2?-13:13):0);
      const ky=round((k.y+1)*S);
      const actors=[
        {z:(p.y+1)*S,draw:()=>!state.hide && person(c,g.player,round(p.x*S+8),round((p.y+1)*S),state.direction||0,state.step||0,t)},
        {z:ky,draw:()=>cat(c,g.cat,kx,ky,t,state.happy,state.finished)}
      ].sort((a,b)=>a.z-b.z);
      let actor=0;
      for(const item of items) {
        while(actor<2 && actors[actor].z<item.z) actors[actor++].draw();
        const {art,obj,def,x,y}=item;
        const sprite=art || picture(def.src);
        const behind=a=>a.y+1<item.z/S && a.y+1>y/S && a.x>=obj.x && a.x<obj.x+def.w;
        if(behind(p)||behind(k))c.globalAlpha=.39;
        if(sprite) c.drawImage(sprite,x,y,def.w*16,def.height);
        else {r(x,y,def.w*16,def.height,'#a05c7733');r(x+2,y+2,4,4,'#d69387');}
        if(obj.type==='window') rain(x,y,t,state.finished);
        if(obj.type==='computer' && t%1200<600) r(x+24,y+18,2,1,'#d1fde0');
        c.globalAlpha=1;
      }
      while(actor<2)actors[actor++].draw();
      c.save();
      c.globalCompositeOperation='screen';
      c.globalAlpha=clamp(g.lighting/100*(.965+Math.sin(t*.002)*.025),0,1);
      c.drawImage(lights,0,0);
      if(g.lighting>100){c.globalAlpha=(g.lighting-100)/80;c.drawImage(lights,0,0);}
      c.restore();
      c.drawImage(shade.canvas,0,0);
      if(g.brightness<100) {
        c.globalAlpha=(100-g.brightness)/79;r(0,0,w,h,'#07071a');
      } else if(g.brightness>100) {
        c.globalAlpha=(g.brightness-100)/220;r(0,0,w,h,'#fff2dd');
      }
      c.globalAlpha=1;
      if(state.finished) pool(c,k.x*S,k.y*S,115,89,'#ffbf7d',.23);
      const rand=randomizer(9421);
      for(let i=0;i<(state.finished?55:18);i++) {
        const xx=rand()*w+Math.sin(t*.0006+i)*8;
        const yy=(rand()*h+h-(t*(.001+rand()*.005))%h)%h;
        r(xx,yy,1,1,state.finished?'#ffde92c9':'#f0d2b354');
      }
      if(state.notes) state.notes.forEach((note,i)=>{
        if(note.found)return;
        const x=note.x*S+8,y=note.y*S+8;
        r(x-5,y-2,11,7,'#191727aa');
        r(x-5,y-3,9,7,'#c9ae85');r(x-4,y-3,7,6,'#e2d4b4');
        r(x-3,y-1,5,1,'#997e72');r(x-3,y+1,3,1,'#997e72');
        sparkle(x+3,y-4,t,i);
      });
      if(state.ready&&!state.finished) sparkle(kx,ky-22,t,1);
      if(state.ping) {
        const {x,y}=state.ping;
        c.strokeStyle='#fbe7a280';c.strokeRect(x*16+2.5,y*16+2.5,11,11);
      }
    };
  }

  function preview(canvas,g,type) {
    const c=canvas.getContext('2d'), def=info(g,type);
    c.imageSmoothingEnabled=false;
    c.clearRect(0,0,canvas.width,canvas.height);
    if(type==='player'){person(c,g.player,24,34,0,0,0);return;}
    if(type==='cat'){cat(c,g.cat,23,27,0);return;}
    let art;
    if(Study.tiles[type]) {
      art=ground({...g,objects:[],tiles:[type.repeat(2),type.repeat(2)],cols:2,rows:2},32,32);
    } else if(def?.layer==='mat'&&!def.src) {
      const temp=layer(def.w*16,def.h*16);
      rug(temp,0,0,temp.canvas.width,temp.canvas.height); art=temp.canvas;
    } else if(def?.src) {
      art=picture(def.src);
      if(!art) {const img=images.get(def.src); if(img && !img.complete)img.addEventListener('load',()=>preview(canvas,g,type),{once:true});return;}
    } else if(def) art=drawObject(g,{x:3,y:2,type});
    if(!art)return;
    const scale=Math.min(46/art.width,32/art.height,2);
    const w=round(art.width*scale), h=round(art.height*scale);
    c.drawImage(art,floor((48-w)/2),floor((36-h)/2),w,h);
  }
  window.NightArt={scene,preview,cat,person};
})();
