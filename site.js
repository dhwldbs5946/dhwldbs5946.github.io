(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
  let config, destroyGame, copiedTimer;
  const blankDocument=(el,url)=>{
    el.href=url;
    el.target='_blank';el.rel='noopener noreferrer';
  };
  function node(tag,parent,txt='',cls='') {
    const el=document.createElement(tag);
    el.textContent=txt;el.className=cls;parent.append(el);return el;
  }
  function publication(paper,index,isPaper) {
    const body=node('article',$('#papers'),'','paper'),title=node('h3',body);
    const url=Study.link(paper.url);
    const doi=paper.doi && ('https://doi.org/'+paper.doi.trim().replace(/^https?:\/\/doi\.org\//i,''));
    if(url||doi)blankDocument(node('a',title,paper.title),url||doi);
    else title.textContent=paper.title;
    const citation=[paper.journal,paper.year].filter(Boolean).join(', ');
    if(paper.authors||citation) {
      const meta=node('p',body,'','byline');
      if(paper.authors)node('span',meta,paper.authors);
      if(paper.authors&&citation)node('span',meta,' · ','divider');
      if(citation)node('span',meta,citation);
    }
    const links=node('div',body,'','paper-links');
    const text=paper.text;
    if(text) {
      const button=node('button',links,isPaper?'Abstract':'Details');
      const paragraph=node('p',body,text,'abstract');
      paragraph.hidden=true;paragraph.id='abstract-'+index;
      button.setAttribute('aria-controls',paragraph.id);button.setAttribute('aria-expanded','false');
      button.onclick=()=>{paragraph.hidden=!paragraph.hidden;button.setAttribute('aria-expanded',String(!paragraph.hidden));};
    }
    for(const [label,dest] of [['PDF',url],['DOI',doi]]) if(dest) {
      blankDocument(node('a',links,label),dest);
    }
  }
  const mail=()=> 'mailto:'+encodeURIComponent(config.site.email.trim()).replace(/%40/g,'@');
  const root=document.documentElement;
  function paint() {
    const s=config.site;
    const name=s.name;
    const aff=s.affiliation;
    document.title=name+' — '+'Economics';
    $('meta[name=theme-color]').content=s.background;
    $('meta[name=description]').content=[name,aff,s.bio].join(' · ');
    const rgb=[1,3,5].map(i=>parseInt(s.background.slice(i,i+2),16));
    const dark=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114<146;
    for(const [key,val] of Object.entries({paper:s.background,accent:s.accent,serif:Study.fonts[s.font],
        ink:dark?'#f2f3f4':'#202327',soft:dark?'#c2c8ce':'#5f666d',line:dark?'#ffffff38':'#20232724'}))root.style.setProperty('--'+key,val);
    $('#name').textContent=name;$('#affiliation').textContent=aff;
    $('#bio').textContent=s.bio;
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
    $('#research')?.remove();
    if(s.showResearch) {
      const research=node('section',$('main'));
      research.id='research';
      research.setAttribute('aria-labelledby','research-title');
      node('h2',research,'Research').id='research-title';
      node('div',research).id='papers';
      const list=s.papers.filter(p=>p.title.trim());
      (list.length ? list : s.fields).forEach((p,i)=>publication(p,i,list.length>0));
    }
    all('[data-mail]').forEach(el=>{el.href=mail();el.hidden=!s.email;});
    all('[data-email]').forEach(el=>el.textContent=s.email);
    $('.email').hidden=!s.email;$('#copied').textContent='';
    $('#other').hidden=!s.github;
    if(s.github)blankDocument($('#other'),Study.link(s.github));
    all('[data-cv]').forEach(el=>{el.href=Study.link(s.cv)||'#cv';});
    $('#request').href=mail()+'?subject='+encodeURIComponent('CV request');
    $('#request').hidden=!s.email;
    $('#cv-message').textContent=s.email?'Please email me for a copy of my CV.':'My CV is currently unavailable.';
    const room=$('#night');
    destroyGame?.();
    destroyGame=NightGame.mount(room,config.game);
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
  $('#copy').onclick=async()=>{
    clearTimeout(copiedTimer);
    try {
      await navigator.clipboard.writeText(config.site.email);
      $('#copied').textContent='Copied';
    }catch {
      const range=document.createRange();range.selectNodeContents($('#contact [data-email]'));
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      $('#copied').textContent='Select Copy';
    }
    copiedTimer=setTimeout(()=>$('#copied').textContent='',2000);
  };
  all('[data-cv]').forEach(el=>el.addEventListener('click',cv));
  function show(data) {
    config=data;paint();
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
