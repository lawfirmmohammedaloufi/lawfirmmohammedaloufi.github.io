(() => {
  'use strict';
  const id = 'G-D74NT8YP8H', key = 'office.metrics.v1';
  const panel = document.getElementById('office-consent');
  const manage = document.getElementById('office-preferences');
  const yes = panel.querySelector('[data-yes]'), no = panel.querySelector('[data-no]');
  const read = () => {try {return localStorage.getItem(key)} catch {return null}};
  const startChoice = read();
  let active = false;
  // Keep specific legal interests, query strings and contact destinations out of reports.
  const path = location.pathname;
  const group = path === '/' || path === '/index.html' ? 'home' : path === '/en.html' ? 'english' :
    ['/claim.html','/debt.html','/wages.html'].includes(path) ? 'guide' : 'service';
  const info = {page_location:location.origin + ({home:'/',english:'/en.html',guide:'/guides',service:'/services'})[group],
    page_title:'Aloufi | '+group, page_referrer:'', allow_google_signals:false, allow_ad_personalization_signals:false};
  function tag(){window.dataLayer.push(arguments)}
  function start(){
    if(active)return;
    active = true;
    window['ga-disable-'+id] = false;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_personalization:'denied',ad_user_data:'denied'});
    tag('js',new Date());
    tag('set',info);
    tag('config',id,{...info,send_page_view:false,cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure'});
    tag('event','page_view',{...info,send_to:id});
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
  }
  function stop(){
    window['ga-disable-'+id] = true;
    const reload = active;
    active = false;
    try {
      for(const item of document.cookie.split(';')){
        const name = item.trim().split('=')[0];
        if(name === '_ga' || name === '_ga_'+id.slice(2))
          document.cookie = name+'=; Path=/; Max-Age=0; SameSite=Lax; Secure';
      }
    } catch {}
    if(reload)location.reload();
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
    if(method)tag('event','contact_click',{...info,send_to:id,method});
  },true);
  if(startChoice==='yes')start();
  else if(startChoice!=='no')panel.hidden=false;
})();