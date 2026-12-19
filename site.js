(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
  const labels={
    about:['About','소개'], research:['Research','연구'], contact:['Contact','연락처'],
    cv:['Curriculum Vitae','이력서'], request:['Request CV by email','이메일로 이력서 요청'],
    hours:['After hours','연구실의 밤'], top:['Back to top','맨 위로']
  };
  let config, ko=false, destroyGame, copiedTimer;
  const tr=(en,kr)=>ko?kr:en;
  const localized=(o,field)=>ko&&o[field+'Ko'] ? o[field+'Ko'] : o[field];
  const blankDocument=(el,url)=>{
    el.href=url;
    el.target='_blank';el.rel='noopener noreferrer';
  };
  function node(tag,parent,txt='',cls='') {
    const el=document.createElement(tag);
    el.textContent=txt;el.className=cls;parent.append(el);return el;
  }
  function icon(parent,id) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
    svg.setAttribute('class','arrow');svg.setAttribute('aria-hidden','true');
    use.setAttribute('href','#i-'+id);
    svg.append(use);parent.append(svg);
  }
  function publication(paper,index) {
    const item=node('article',$('#papers'),'','paper');
    node('div',item,paper.year||String(index+1).padStart(2,'0'),'year');
    const body=node('div',item),title=node('h3',body);
    const url=Study.link(paper.url);
    const doi=paper.doi && ('https://doi.org/'+paper.doi.trim().replace(/^https?:\/\/doi\.org\//i,''));
    if(url||doi)blankDocument(node('a',title,localized(paper,'title')),url||doi);
    else title.textContent=localized(paper,'title');
    if(paper.authors||paper.journal) {
      const meta=node('p',body,paper.authors,'byline');
      if(paper.authors&&paper.journal) node('span',meta,'·');
      if(paper.journal)node('em',meta,paper.journal);
    }
    const links=node('div',body,'','paper-links');
    const text=localized(paper,'text');
    if(text) {
      const button=node('button',links,paper.year||paper.authors?tr('Abstract','초록'):tr('Details','자세히'));
      const paragraph=node('p',body,text,'abstract');
      paragraph.hidden=true;paragraph.id='abstract-'+index;
      icon(button,'plus');
      button.setAttribute('aria-controls',paragraph.id);button.setAttribute('aria-expanded','false');
      button.onclick=()=>{paragraph.hidden=!paragraph.hidden;button.setAttribute('aria-expanded',String(!paragraph.hidden));};
    }
    for(const [label,dest] of [['PDF',url],['DOI',doi]]) if(dest) {
      const a=node('a',links,label);icon(a,'out');blankDocument(a,dest);
    }
  }
  const mail=()=> 'mailto:'+encodeURIComponent(config.site.email.trim()).replace(/%40/g,'@');
  const root=document.documentElement;
  function paint() {
    const s=config.site;
    root.lang=ko?'ko':'en';
    const name=localized(s,'name');
    const aff=localized(s,'affiliation');
    document.title=name+' — '+tr('Economics','경제학');
    $('meta[name=theme-color]').content=s.background;
    $('meta[name=description]').content=[name,aff,localized(s,'bio')].join(' · ');
    const rgb=[1,3,5].map(i=>parseInt(s.background.slice(i,i+2),16));
    const dark=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114<146;
    for(const [key,val] of Object.entries({paper:s.background,accent:s.accent,serif:Study.fonts[s.font],
        ink:dark?'#f3ece0':'#272621',soft:dark?'#d1c9bc':'#645f55',line:dark?'#ffffff38':'#54412836'}))root.style.setProperty('--'+key,val);
    $('.brand').setAttribute('aria-label',name);
    all('[data-label]').forEach(el=>el.textContent=labels[el.dataset.label][ko?1:0]);
    all('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===root.lang)));
    $('nav').setAttribute('aria-label',tr('Main','메뉴'));
    $('#name').textContent=name;$('#affiliation').textContent=aff;
    $('#bio').textContent=localized(s,'bio');
    $('#office').textContent=aff;
    $('#copyright').textContent='© '+new Date().getFullYear()+' '+name;
    const photo=$('#profile');
    const togglePhoto=enabled=>{
      $('.portrait').hidden=!enabled;
      $('.intro').classList.toggle('no-photo',!enabled);
    };
    photo.alt=name;
    photo.onerror=()=>togglePhoto(false);
    photo.onload=()=>togglePhoto(true);
    togglePhoto(!!s.photo);
    if(s.photo&&photo.getAttribute('src')!==s.photo)photo.src=Study.asset(s.photo);
    photo.style.transform='scale('+s.photoZoom/100+')';
    photo.style.objectPosition='50% '+s.photoY+'%';photo.style.transformOrigin='50% '+s.photoY+'%';
    $('#papers').replaceChildren();
    const list=s.papers.filter(p=>p.title.trim());
    (list.length ? list : s.fields).forEach(publication);
    all('[data-mail]').forEach(el=>{el.href=mail();el.hidden=!s.email;});
    all('[data-email]').forEach(el=>el.textContent=s.email);
    $('#copy').setAttribute('aria-label',tr('Copy email address','이메일 주소 복사'));
    $('#copy').hidden=!s.email;$('#copied').textContent='';
    $('#other').hidden=!s.github;
    if(s.github)blankDocument($('#other'),Study.link(s.github));
    all('[data-cv]').forEach(el=>{el.href=Study.link(s.cv)||'#cv';});
    $('#request').href=mail()+'?subject='+encodeURIComponent(tr('CV request','이력서 요청'));
    $('#request').hidden=!s.email;
    $('#cv-message').textContent=s.email?tr('Please email me for a copy of my CV.','이력서가 필요하시면 이메일로 연락해 주세요.'):tr('My CV is currently unavailable.','현재 등록된 이력서가 없습니다.');
    $('.close').setAttribute('aria-label',tr('Close','닫기'));
    $('#secret').hidden=false;
    const kitty=$('#kitten').getContext('2d');
    kitty.imageSmoothingEnabled=false;
    kitty.clearRect(0,0,28,22);
    NightArt.cat(kitty,{src:''},11,20,400);
    if(!$('#night').hidden)openGame(false);
  }
  async function cv(event) {
    event.preventDefault();
    const url=Study.link(config.site.cv);
    if(url) {
      const external=/^https?:\/\//i.test(url);
      if(external) {window.open(url,'_blank','noopener,noreferrer');return;}
      if(location.protocol!=='file:') {
        try {
          const r=await fetch(url,{method:'HEAD',cache:'no-store'});
          if(r.ok && !r.headers.get('content-type')?.includes('text/html')) {location.assign(url);return;}
        } catch { /* A missing optional CV is handled below. */ }
      }
    }
    $('#cv').showModal();
  }
  function openGame(scroll) {
    destroyGame?.();
    $('#night').hidden=false;$('#secret').setAttribute('aria-expanded','true');
    destroyGame=NightGame.mount($('#night'),config.game,ko);
    if(scroll) {
      $('#night').scrollIntoView({block:'nearest'});
      $('#night canvas')?.focus({preventScroll:true});
    }
  }
  $('#secret').onclick=()=>{
    if($('#night').hidden)openGame(true);
    else {
      destroyGame?.();destroyGame=null;$('#night').hidden=true;
      $('#secret').setAttribute('aria-expanded','false');
    }
  };
  $('#copy').onclick=async()=>{
    clearTimeout(copiedTimer);
    try {
      await navigator.clipboard.writeText(config.site.email);
      $('#copied').textContent=tr('Copied','복사됨');
    }catch {
      const range=document.createRange();range.selectNodeContents($('#contact [data-email]'));
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      $('#copied').textContent=tr('Select Copy','복사를 눌러 주세요');
    }
    copiedTimer=setTimeout(()=>$('#copied').textContent='',2000);
  };
  all('[data-cv]').forEach(el=>el.addEventListener('click',cv));
  all('[data-lang]').forEach(el=>el.onclick=()=>{
    if(!config || el.dataset.lang===root.lang)return;
    ko=el.dataset.lang==='ko';paint();
  });
  function currentNav() {
    let id='about';
    if(scrollY>24 && innerHeight+scrollY>=document.documentElement.scrollHeight-4)id=location.hash==='#research'?'research':'contact';
    else for(const key of ['research','contact']) if($('#'+key).getBoundingClientRect().top<innerHeight*.36)id=key;
    all('nav [data-label]').forEach(el=>{
      if(el.dataset.label===id)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll',currentNav,{passive:true});addEventListener('hashchange',currentNav);
  function show(data) {
    config=data;ko=config.site.language==='ko';paint();currentNav();
  }
  // A local preview frame can receive unsaved settings. Public pages never listen.
  const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname)||location.protocol==='file:';
  if(local && window.parent!==window) {
    addEventListener('message',e=>{
      const sameOrigin=e.origin===location.origin||(location.protocol==='file:'&&e.origin==='null');
      if(e.source!==window.parent||!sameOrigin||e.data?.type!=='study-preview')return;
      show(Study.validate(e.data.settings));
    });
  }
  Study.load().then(data=>{if(!config)show(data);}).catch(error=>{
    console.error(error);if(!config)show(Study.clone(Study.defaults));
  });
})();
