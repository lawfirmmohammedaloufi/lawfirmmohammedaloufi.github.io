(() => {
  'use strict';
  const id = 'G-D74NT8YP8H', key = 'office.metrics.v1';
  const panel = document.getElementById('office-consent');
  const manage = document.getElementById('office-preferences');
  const privacyLink=()=>{
    const a=document.createElement('a');
    a.href='/privacy.html';a.className='site-map';
    a.textContent=document.documentElement.lang==='en'?'Privacy policy':'سياسة الخصوصية';
    return a;
  };
  const footer=document.querySelector('footer .office-info,footer .foot-links');
  if(footer&&!footer.querySelector('a[href="/privacy.html"]'))footer.append(privacyLink());
  document.querySelectorAll('aside a,nav a').forEach(a=>a.childNodes.forEach(n=>{if(n.nodeType===3&&/وساعات العمل/.test(n.textContent))n.textContent=n.textContent.replace(/(الموقع|موقع المكتب) وساعات العمل/,'موقع المكتب')}));
  document.querySelectorAll('.hrs,p.hours').forEach(x=>x.remove());
  if(!panel||!manage)return;
  const note=panel.querySelector('p');
  if(note){
    note.querySelectorAll('a[href*="policies.google.com"]').forEach(x=>x.remove());
    note.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent=n.textContent.replace('ملفات ارتباط Google Analytics','ملفات الارتباط').replace('Google Analytics uses cookies','we use cookies').replace(/\s+$/,'')});
  }
  const policy=privacyLink();
  policy.style.cssText='color:inherit;text-decoration:underline;margin-inline-start:.6em';
  panel.querySelector('p')?.append(' ',policy);
  const yes = panel.querySelector('[data-yes]'), no = panel.querySelector('[data-no]');
  const read = () => {try {return localStorage.getItem(key)} catch {return null}};
  const startChoice = read();
  let active = false;
  // Keep specific legal interests, query strings and contact destinations out of reports.
  const path = location.pathname;
  const article = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some(node=>{
    try {
      const data=JSON.parse(node.textContent);
      return [data].concat(data?.['@graph'] || []).some(item=>['Article','BlogPosting'].includes(item?.['@type']));
    } catch { return false; }
  });
  const group = path === '/' || path === '/index.html' ? 'home' : path === '/en.html' ? 'english' :
    path === '/blog.html' ? 'blog' : article ? 'guide' : 'service';
  let frame=null,ready=false,pending=[];
  function send(event){
    if(!active)return;
    if(!ready){pending.push(event);return}
    frame.contentWindow.postMessage(event,location.origin);
  }
  function start(){
    if(active)return;
    active = true;
    // Load the tag in a document with a neutral URL and title, and no referring URL.
    frame=document.createElement('iframe');
    frame.hidden=true;
    frame.title='Analytics';
    frame.referrerPolicy='no-referrer';
    frame.src='/metrics-frame.html?v=contact2#'+group;
    document.body.append(frame);
  }
  window.addEventListener('message',e=>{
    if(active&&frame&&e.origin===location.origin&&e.source===frame.contentWindow&&e.data==='metrics-ready'){
      ready=true;
      pending.splice(0).forEach(send);
    }
  });
  function stop(){
    active=false;
    ready=false;
    pending=[];
    if(frame){
      try { frame.contentWindow['ga-disable-'+id]=true; } catch {}
      frame.remove();
      frame=null;
    }
    try {
      for(const item of document.cookie.split(';')){
        const name = item.trim().split('=')[0];
        if(name === '_ga' || name === '_ga_'+id.slice(2))
          document.cookie = name+'=; Path=/; Max-Age=0; SameSite=Lax; Secure';
      }
    } catch {}

  }
  function choose(value,save=true){
    if(save){try{localStorage.setItem(key,value)}catch{}}
    panel.hidden=true;
    if(value==='yes')start();else stop();
  }
  yes.onclick=()=>choose('yes');
  no.onclick=()=>choose('no');
  manage.onclick=()=>{panel.hidden=false;no.focus({preventScroll:true})};
  panel.onkeydown=e=>{if(e.key==='Escape'){panel.hidden=true;manage.focus({preventScroll:true})}};
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)choose(read(),false)});
  window.addEventListener('pageshow',e=>{if(e.persisted&&active&&read()!=='yes')stop()});
  document.addEventListener('click',e=>{
    if(!active)return;
    const a=e.target.closest('a[href]');
    if(!a)return;
    const method=a.protocol==='tel:'?'phone':a.protocol==='mailto:'?'email':a.hostname==='wa.me'?'whatsapp':null;
    if(!method||!e.isTrusted||e.button!==0||read()!=='yes')return;
    const placement=a.closest('.quick-book')?'intro':a.closest('.dock')?'dock':
      a.closest('.floating-links')?'floating':a.closest('header,.bar,.topbar')?'header':
      a.closest('.booking,#consult')?'booking':a.closest('#contact,.ban')?'contact':'body';
    send({method,placement});
  },true);
  if(startChoice==='yes')start();
  else if(startChoice!=='no')panel.hidden=false;
})();