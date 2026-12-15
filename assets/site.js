/* Môre, Liefie: shared behaviour for every daily page. Do not edit from the daily run.
   Reads: #wx-data (weather sections), #share-data (share panel), [data-wiki]/[data-file] photos, .bird[data-sci] call,
   .upd[data-next] (update times), body[data-date] (honey badger spot). */
(function(){
"use strict";
var IMG='/assets/img/';
var IC={
sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6" fill="#d9a441"/><g stroke="#d9a441" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></g></svg>',
part:'<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="4.2" fill="#d9a441"/><path d="M7 19h11a3.5 3.5 0 0 0-.8-6.9A4.6 4.6 0 0 0 8.5 13.5 2.8 2.8 0 0 0 7 19z" fill="#b8bdb2" stroke="#8b9183" stroke-width=".6"/></svg>',
cloud:'<svg viewBox="0 0 24 24"><path d="M5 17h13a4 4 0 0 0-1-7.9A5 5 0 0 0 7.4 11 3 3 0 0 0 5 17z" fill="#a3a99f"/></svg>',
storm:'<svg viewBox="0 0 24 24"><path d="M5 15h13a4 4 0 0 0-1-7.9A5 5 0 0 0 7.4 9 3 3 0 0 0 5 15z" fill="#6f776c"/><path d="M12.5 14l-2.4 4.6h2.6l-1.3 4" stroke="#c9a14a" stroke-width="1.7" fill="none" stroke-linejoin="round"/></svg>',
rain:'<svg viewBox="0 0 24 24"><path d="M5 13h13a4 4 0 0 0-1-7.9A5 5 0 0 0 7.4 7 3 3 0 0 0 5 13z" fill="#8b9488"/><g stroke="#4f7c99" stroke-width="1.8" stroke-linecap="round"><path d="M8 16l-1 3M12 16l-1 3M16 16l-1 3"/></g></svg>',
wind:'<svg viewBox="0 0 24 24"><g stroke="#7f8b78" stroke-width="2" fill="none" stroke-linecap="round"><path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 14h15a3 3 0 1 1-3 3"/></g></svg>',
moon:'<svg viewBox="0 0 24 24"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 15.2A7 7 0 0 1 15.5 3.5z" fill="#9aa7c2"/></svg>',
mstorm:'<svg viewBox="0 0 24 24"><path d="M14 2.5a6 6 0 1 0 4 10.5A5 5 0 0 1 14 2.5z" fill="#9aa7c2"/><path d="M4 19h12a3.5 3.5 0 0 0-.9-6.9A4.4 4.4 0 0 0 6.4 13 2.8 2.8 0 0 0 4 19z" fill="#6f776c"/><path d="M11 18l-2 3.6h2.2l-1 3" stroke="#c9a14a" stroke-width="1.5" fill="none"/></svg>'};
var SKY={sun:'sky-clear',part:'sky-partly',cloud:'sky-partly',wind:'sky-partly',storm:'sky-storm',mstorm:'sky-storm',rain:'sky-rain',moon:'sky-night',clear:'sky-clear',partly:'sky-partly',night:'sky-night'};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ic(k){return IC[k]||IC.part;}

/* Weather sections. The morning run writes #wx-data; the Refresh button replaces the numbers with a live
   forecast from Open-Meteo (free, no key). Optional per place: "lat","lon" (else looked up by name), "sel" (day chip to open on). */
(function(){
  var el=document.getElementById('wx-data'),root=document.getElementById('wx'); if(!el||!root) return;
  var data; try{data=JSON.parse(el.textContent);}catch(e){return;}
  var P=data.places||[], SEL=P.map(function(p){return +p.sel||0;}), stamp='';
  var KNOWN={upington:[-28.45,21.25]};
  function render(){
    root.innerHTML=P.map(function(p,pi){
      var d0=(p.days||[])[0]||{}, sky=SKY[p.sky]||SKY[d0.ic]||'sky-partly';
      return '<section class="card wx" data-p="'+pi+'"><img class="skyimg" src="'+IMG+sky+'.webp" alt="" loading="'+(pi?'lazy':'eager')+'">'+
      (p.eyebrow?'<p class="eyebrow">'+esc(p.eyebrow)+'</p>':'')+'<h2>'+esc(p.heading||p.name)+'</h2>'+
      (pi===0?'<p class="sub">Tap a day, then swipe through the day.</p>':'')+
      '<div class="now"><span class="big">'+esc(p.now)+'°</span><span class="lbl">'+esc(p.line)+'</span></div>'+
      '<div class="tiles">'+(p.tiles||[]).map(function(t){return '<div><b>'+esc(t[0])+'</b><span>'+esc(t[1])+'</span></div>';}).join('')+'</div>'+
      '<div class="days" role="tablist" aria-label="'+esc(p.name)+' days">'+(p.days||[]).map(function(d,i){return '<button type="button" class="chip" role="tab" aria-selected="false" data-i="'+i+'"><b>'+esc(d.d)+'</b><span class="dt">'+esc(d.dt)+'</span>'+ic(d.ic)+'<span class="t">'+esc(d.hi)+'° <i>/ '+esc(d.lo)+'°</i></span></button>';}).join('')+'</div>'+
      '<div class="parts"></div><p class="desc"></p>'+(p.extra?'<p class="extra">'+esc(p.extra)+'</p>':'')+
      (p.source?'<p class="src">Forecast: '+esc(p.source)+'</p>':'')+
      (pi===P.length-1?'<div class="wxr"><button type="button" class="btn alt" id="wxbtn">↻ Refresh weather</button><span class="wxs-st" id="wxst" aria-live="polite">'+esc(stamp)+'</span></div>':'')+
      '</section>';
    }).join('');
    root.querySelectorAll('.wx').forEach(function(sec){
      var days=sec.querySelector('.days');
      days.addEventListener('click',function(e){var c=e.target.closest('.chip'); if(c){show(sec,+c.dataset.i); c.scrollIntoView({behavior:'smooth',inline:'nearest',block:'nearest'});}});
      days.addEventListener('keydown',function(e){var n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(!n) return; var cur=+sec.querySelector('.chip[aria-selected=true]').dataset.i, nx=sec.querySelector('.chip[data-i="'+(cur+n)+'"]'); if(nx){e.preventDefault(); nx.focus(); show(sec,cur+n);}});
      var s=SEL[+sec.dataset.p]||0; show(sec,s);
      if(s){var c=sec.querySelector('.chip[data-i="'+s+'"]'); if(c) days.scrollLeft=Math.max(0,c.offsetLeft-days.offsetLeft-8);}
    });
    var b=document.getElementById('wxbtn'); if(b) b.addEventListener('click',refresh);
  }
  function show(sec,i){var d=((P[+sec.dataset.p]||{}).days||[])[i]; if(!d) return; SEL[+sec.dataset.p]=i;
    sec.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-selected',String(+c.dataset.i===i));});
    sec.querySelector('.parts').innerHTML=(d.parts||[]).map(function(x){return '<div class="part"><div class="when">'+esc(x[0])+'</div>'+ic(x[1])+'<div class="tt">'+esc(x[2])+'°</div><div class="rn">'+esc(x[3])+'% rain</div><div class="wd">'+esc(x[4])+(/\d/.test(String(x[4]))?' km/h':'')+'</div></div>';}).join('');
    sec.querySelector('.desc').textContent=d.desc||''; sec.querySelector('.parts').scrollLeft=0;}

  /* ---- live refresh ---- */
  var DAYN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],CMP=['N','NE','E','SE','S','SW','W','NW'];
  function icon(c,night){if(c>=95) return night?'mstorm':'storm'; if((c>=51&&c<=67)||(c>=80&&c<=82)) return 'rain'; if(c===3||c===45||c===48) return 'cloud'; if(c===2) return 'part'; return night?'moon':'sun';}
  function words(c){if(c>=95) return 'Thunderstorms possible'; if(c>=80) return 'Showers'; if(c>=61) return 'Rain'; if(c>=51) return 'Drizzle'; if(c===45||c===48) return 'Foggy'; if(c===3) return 'Cloudy'; if(c===2) return 'Partly cloudy'; if(c===1) return 'Mostly sunny'; return 'Sunny';}
  function feel(t){return t>=35?'hot':t>=30?'warm':t>=22?'pleasant':t>=15?'mild':'cool';}
  function dir(deg){return CMP[Math.round(((deg%360)+360)%360/45)%8];}
  function R(x){return Math.round(x);}
  function hm(s){return String(s).slice(11,16);}
  function coords(p){
    if(p.lat!=null&&p.lon!=null) return Promise.resolve([+p.lat,+p.lon]);
    var k=String(p.name||'').toLowerCase(); if(KNOWN[k]) return Promise.resolve(KNOWN[k]);
    return fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&countryCode=ZA&name='+encodeURIComponent(p.name)).then(function(r){return r.json();})
      .then(function(j){var g=(j.results||[])[0]; if(!g) throw 0; return [g.latitude,g.longitude];});
  }
  function block(H,day,from,to,mode,night){ /* hours [from,to) of day index (to may pass 24) */
    var idx=[]; for(var h=from;h<to;h++){var k=day*24+h; if(k<H.time.length) idx.push(k);} if(!idx.length) return null;
    var t=idx.map(function(k){return H.temperature_2m[k];}), pr=idx.map(function(k){return H.precipitation_probability[k]||0;}),
        cd=idx.map(function(k){return H.weather_code[k];}), ws=idx.map(function(k){return H.wind_speed_10m[k];}), gs=idx.map(function(k){return H.wind_gusts_10m[k]||0;});
    var temp=mode==='min'?Math.min.apply(0,t):mode==='max'?Math.max.apply(0,t):t[Math.floor(t.length/2)];
    var ws_=R(ws.reduce(function(a,b){return a+b;},0)/ws.length), g=R(Math.max.apply(0,gs)), mid=idx[Math.floor(idx.length/2)];
    var wind=g>=45?'gusts '+g:ws_<6?'calm':ws_<11?'light':dir(H.wind_direction_10m[mid])+' '+ws_;
    return {ic:icon(Math.max.apply(0,cd),night),t:R(temp),rn:R(Math.max.apply(0,pr)),wd:wind};
  }
  function build(p,j){
    var D=j.daily,H=j.hourly,C=j.current,days=[];
    for(var i=0;i<D.time.length&&i<10;i++){
      var dt=new Date(D.time[i]+'T12:00:00'), c=D.weather_code[i], hi=R(D.temperature_2m_max[i]), lo=R(D.temperature_2m_min[i]), pp=R(D.precipitation_probability_max[i]||0), wm=R(D.wind_speed_10m_max[i]), gm=R(D.wind_gusts_10m_max[i]||0);
      var parts=[];
      if(i<3){[['Early hours',0,6,'min',1],['Morning',6,12,'mid',0],['Afternoon',12,18,'max',0],['Evening',18,24,'mid',1]].forEach(function(b){var x=block(H,i,b[1],b[2],b[3],b[4]); if(x) parts.push([b[0],x.ic,x.t,x.rn,x.wd]);});}
      else{var a=block(H,i,6,18,'max',0),n=block(H,i,18,30,'min',1); if(a) parts.push(['Day',a.ic,a.t,a.rn,a.wd]); if(n) parts.push(['Night',n.ic,n.t,n.rn,n.wd]);}
      var desc=words(c)+'. '+feel(hi).charAt(0).toUpperCase()+feel(hi).slice(1)+', a high of '+hi+'° and a low of '+lo+'°. '+(pp>=10?pp+'% chance of '+(c>=95?'a storm':'rain')+'. ':'')+'Wind up to '+wm+' km/h'+(gm>=45?', gusts '+gm:'')+'.'+(i>=7?' Low confidence.':'');
      days.push({d:DAYN[dt.getDay()],dt:dt.getDate()+' '+MON[dt.getMonth()],ic:icon(c,0),hi:hi,lo:lo,desc:desc,parts:parts});
    }
    var s=+p.sel||0, d0=days[s]||days[0], c0=D.weather_code[s], night=!s&&!C.is_day, hw=H.wind_speed_10m.slice(s*24,s*24+24);
    var minW=R(Math.min.apply(0,hw)), maxW=R(D.wind_speed_10m_max[s]);
    if(s){p.now=d0.hi; p.line='Tomorrow: '+words(c0).toLowerCase()+', '+feel(d0.hi)+', a high of '+d0.hi+'°.';}
    else{p.now=R(C.temperature_2m); p.line=words(C.weather_code)+(night?' tonight':' now')+', '+feel(d0.hi)+' today with a high of '+d0.hi+'°.';}
    p.sky=night?'night':c0>=95?'storm':(c0>=51&&c0<=82)?'rain':c0>=2?'partly':'clear';
    p.tiles=[[d0.hi+'° / '+d0.lo+'°','high / low'],[R(D.precipitation_probability_max[s]||0)+'%',c0>=95?'storm chance':'rain'],[minW+'–'+maxW,'wind, km/h'],[hm(D.sunrise[s])+' · '+hm(D.sunset[s]),'sunrise · sunset']];
    p.days=days;
    p.source='Open-Meteo, refreshed '+hm(j.current.time);
  }
  function refresh(){
    var b=document.getElementById('wxbtn'),st=document.getElementById('wxst'); if(b){b.disabled=true;b.textContent='Refreshing…';} if(st) st.textContent='';
    Promise.all(P.map(function(p){
      return coords(p).then(function(ll){
        return fetch('https://api.open-meteo.com/v1/forecast?latitude='+ll[0]+'&longitude='+ll[1]+'&timezone=Africa%2FJohannesburg&forecast_days=11&wind_speed_unit=kmh'+
          '&current=temperature_2m,weather_code,is_day'+
          '&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m'+
          '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset');
      }).then(function(r){if(!r.ok) throw 0; return r.json();}).then(function(j){build(p,j); return 1;}).catch(function(){return 0;});
    })).then(function(ok){
      var n=ok.reduce(function(a,b){return a+b;},0), t=new Date();
      stamp=n?'Updated '+('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)+(n<P.length?' (one place could not refresh)':''):'Could not refresh just now. Try again in a little while.';
      render();
    });
  }
  render();
})();

/* Update times */
(function(){var u=document.querySelector('.upd'); if(!u) return; try{var n=new Date(u.dataset.next); if(Date.now()>n.getTime()+90*60000) u.querySelector('.nx').textContent='Next update: due now, check back a little later';}catch(e){}})();

/* The hidden honey badger: one spot a day, some days none */
(function(){
  var ds=document.body.dataset.date; if(!ds) return;
  var d=new Date(ds+'T12:00:00'); var doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);
  var slot=doy%7; if(slot===3||slot===6) return;
  var spots=[['.foot','walk','walking'],['.supper','peek','peeking'],['.moment','sleep','sleeping'],null,['.good','peek','peeking'],['.malan','walk','walking'],null];
  var s=spots[slot]; if(!s) return; var host=document.querySelector(s[0]); if(!host) return;
  var img=document.createElement('img'); img.className='badger '+s[1]; img.alt=''; img.loading='lazy'; img.src=IMG+'badger-'+s[2]+'.webp';
  if(s[0]!=='.foot') host.classList.add('has-badger'); else {img.classList.add('in-grass');}
  host.appendChild(img);
})();
})();

/* Share panel */
try{
{
const D=JSON.parse(document.getElementById('share-data').textContent),box=document.getElementById('sopts'),ta=document.getElementById('smsg'),wa=document.getElementById('swa'),done=document.getElementById('sdone');
let lastG=null;
function mk(it){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=it.id;c.checked=!!it.on;
  c.addEventListener('change',build);l.appendChild(c);l.appendChild(document.createTextNode(it.label));return l;}
D.items.forEach(function(it){
  if(it.group&&it.group!==lastG){const g=document.createElement('div');g.className='grp';g.textContent='Born today (pick any)';box.appendChild(g);}
  lastG=it.group||null; box.appendChild(mk(it));
});
/* lets other parts of the page add an item (the movie quote) just before the prayer */
window.mlAddShare=function(it){if(D.items.some(function(x){return x.id===it.id;}))return;
  var pi=D.items.findIndex(function(x){return x.id==='prayer';}); var ref=pi<0?null:box.querySelector('input[value="prayer"]');
  if(pi<0)D.items.push(it);else D.items.splice(pi,0,it);
  var l=mk(it); if(ref)box.insertBefore(l,ref.parentNode);else box.appendChild(l); build();};
function build(){
  const on=new Set([...box.querySelectorAll('input:checked')].map(function(c){return c.value;}));
  const parts=[];let grp=null,gl=[];
  D.items.forEach(function(it){if(!on.has(it.id))return;
    if(it.group){if(grp!==it.group){if(gl.length)parts.push(grp+'\n'+gl.join('\n'));grp=it.group;gl=[];}gl.push(it.text);}
    else{if(gl.length){parts.push(grp+'\n'+gl.join('\n'));gl=[];grp=null;}parts.push(it.text);}
  });
  if(gl.length)parts.push(grp+'\n'+gl.join('\n'));
  ta.value=parts.length?D.title+'\n\n'+parts.join('\n\n'):'';
  sync();done.textContent='';
}
function sync(){wa.href='https://wa.me/?text='+encodeURIComponent(ta.value);}
ta.addEventListener('input',sync);
document.getElementById('scopy').addEventListener('click',function(){
  const ok=function(){done.textContent='Copied';};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(ta.value).then(ok,function(){ta.select();try{document.execCommand('copy');ok();}catch(e){}});}
  else{ta.select();try{document.execCommand('copy');ok();}catch(e){}}
});
build();
}
}catch(e){}


/* Movie quote of the day: a flip card. The list is /assets/quotes.json (day 1 = 15 Dec 2026, then one a day, in order).
   site.js adds the card itself at the top of the right-hand column (after What to wear on the phone). */
(function(){
  function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var ds=document.body.dataset.date, right=document.querySelectorAll('.grid>section')[1]; if(!ds||!right) return;
  var CLAP='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="13" width="24" height="15" rx="2" fill="#354B39"/><path d="M4 9.5 26.5 4l1.2 5L5.2 14.5z" fill="#302D26"/><path d="M8.5 8.4l3.6 4.4M14.3 7l3.6 4.4M20.1 5.6l3.6 4.4" stroke="#E2DCCB" stroke-width="2"/><path d="M8 18h16M8 22.5h11" stroke="#B29460" stroke-width="1.6" stroke-linecap="round"/></svg>';
  fetch('/assets/quotes.json').then(function(r){return r.json();}).then(function(L){
    if(!L||!L.length) return;
    var day=Math.round((new Date(ds+'T12:00:00')-new Date('2026-12-15T12:00:00'))/864e5), q=L[((Math.max(0,day))%L.length)];
    var wiki='https://en.wikipedia.org/w/index.php?search='+encodeURIComponent(q.m+' '+q.y+' film');
    var card=document.createElement('div'); card.className='card quote o3';
    card.innerHTML='<div class="qhead">'+CLAP+'<h2>Who said it?</h2></div>'+
      '<div class="flip" role="button" tabindex="0" aria-pressed="false" aria-label="Movie quote. Tap to see which movie it is from.">'+
        '<div class="face front"><p class="qt">'+esc(q.q)+'</p><p class="tap">Tap to find out</p></div>'+
        '<div class="face back"><p class="mv">'+esc(q.m)+'</p><p class="yr">'+esc(q.y)+'</p><p class="who">'+esc(q.c)+', played by '+esc(q.a)+'</p>'+(q.t?'<p class="tv">'+esc(q.t)+'</p>':'')+'<p class="tap">Tap to see the quote again</p></div>'+
      '</div><div class="qfoot"><button type="button" class="hint">Need a hint?</button><span class="hinttxt" hidden>It came out in '+esc(q.y)+'.</span><a class="more" href="'+wiki+'" hidden>Read more on Wikipedia →</a></div>';
    right.insertBefore(card,right.firstChild);
    var f=card.querySelector('.flip'),h=card.querySelector('.hint'),ht=card.querySelector('.hinttxt'),mo=card.querySelector('.more');
    function flip(){var on=!f.classList.contains('on'); f.classList.toggle('on',on); f.setAttribute('aria-pressed',String(on)); mo.hidden=!on; if(on){h.hidden=true;ht.hidden=true;} else {h.hidden=false;}}
    f.addEventListener('click',flip); f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}});
    h.addEventListener('click',function(){h.hidden=true;ht.hidden=false;});
    if(window.mlAddShare) window.mlAddShare({id:'quote',label:'Guess the movie',text:'🎬 *Guess the movie*\n"'+q.q+'"\nWhich movie is it from? No googling!'});
  }).catch(function(){});
})();

/* Photos and bird call */
/* Photos: any element with data-wiki (English Wikipedia article: uses its lead photo) or data-file (an exact Wikimedia Commons file).
   It must contain <figure class="photo"><img><figcaption class="credit"></figcaption></figure>; a sibling svg.pic is the drawn fallback.
   Bird call: the .bird card's data-sci (scientific name) is looked up on xeno-canto; if no key or no recording, the player stays hidden. */
var XC_KEY='512398a5ee6a91774be7f240db8cb26f5ed999c4';
(function(){
  function strip(h){var d=document.createElement('div');d.innerHTML=h||'';return (d.textContent||'').trim().replace(/\s+/g,' ');}
  function meta(m,k){return m&&m[k]?strip(m[k].value):'';}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function showPhoto(box,file){
    return fetch('https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=1024&format=json&origin=*&titles=File:'+encodeURIComponent(file))
    .then(function(r){return r.json();}).then(function(c){
      var p=c.query.pages[Object.keys(c.query.pages)[0]], ii=p.imageinfo&&p.imageinfo[0]; if(!ii) return;
      var fig=box.querySelector('figure.photo'), img=fig.querySelector('img'), md=ii.extmetadata;
      img.onload=function(){fig.style.display='block';var svg=box.querySelector('svg.pic');if(svg)svg.style.display='none';};
      img.src=ii.thumburl||ii.url;
      fig.querySelector('figcaption').innerHTML='Photo: '+esc(meta(md,'Artist')||'unknown')+', '+esc(meta(md,'LicenseShortName'))+', via <a href="'+ii.descriptionurl+'">Wikimedia Commons</a>';
    });
  }
  document.querySelectorAll('[data-wiki],[data-file]').forEach(function(box){
    if(!box.querySelector('figure.photo')) return;
    if(box.dataset.file){showPhoto(box,box.dataset.file).catch(function(){});return;}
    fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(box.dataset.wiki)).then(function(r){return r.json();}).then(function(j){
      var t=j.originalimage||j.thumbnail; if(!t) return;
      var m=t.source.match(/\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^\/?#]+)/); if(!m) return;
      return showPhoto(box,decodeURIComponent(m[1]));
    }).catch(function(){});
  });
  var bird=document.querySelector('.bird[data-sci]'), call=document.getElementById('bcall');
  if(!bird||!call||!XC_KEY) return;
  fetch('https://xeno-canto.org/api/3/recordings?per_page=50&key='+XC_KEY+'&query='+encodeURIComponent('sp:"'+bird.dataset.sci+'" q:A'))
  .then(function(r){return r.json();}).then(function(j){
    var recs=(j.recordings||[]).filter(function(r){return r.file && /call|song/i.test(r.type||'') && !/^0:0[0-4]$/.test(r.length||'');});
    var za=recs.filter(function(r){return r.cnt==='South Africa'||r.cnt==='Namibia'||r.cnt==='Botswana';});
    var rec=(za[0]||recs[0]); if(!rec) return;
    var au=call.querySelector('audio'); au.src=rec.file;
    call.querySelector('.credit').innerHTML='Recording: '+esc(rec.rec)+', '+esc(rec.loc||rec.cnt)+', via <a href="https://xeno-canto.org/'+esc(rec.id)+'">xeno-canto</a> (XC'+esc(rec.id)+')';
    call.style.display='block';
  }).catch(function(){});
})();
