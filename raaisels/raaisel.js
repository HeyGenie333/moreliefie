/* Môre, Liefie: "Raaisel van die dag", 19 to 24 December 2026 (and yesterday's answer on 25 December).
   Shown only when body[data-date] is one of those days, so earlier and later pages show nothing.
   Everything runs in her browser: answers are checked here, nothing is sent anywhere.
   Progress is kept in this browser (localStorage) so she can come back to a half-solved grid. */
(function(){
  var ds=document.body&&document.body.dataset.date; if(!ds) return;
  var DAYS=['2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25'];
  var idx=DAYS.indexOf(ds); if(idx<0) return;
  var ROMAN=['I','II','III','IV','V','VI'];
  var CHK=['7823c055','ac7b4869','24ff1d6a','c9e5c872','397d1700','83df2ba1'];
  var YA=[86,83,95,92,83,95]; /* scrambled answers, only used to show yesterday's */

  function fnv(s){var h=0x811c9dc5;var b=unescape(encodeURIComponent(s));for(var i=0;i<b.length;i++){h^=b.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return ('0000000'+h.toString(16)).slice(-8);}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var SHARE=document.body.dataset.share==='1'; /* standalone page /raaisels/deel.html */
  var KEY=(SHARE?'raaisel-deel-':'raaisel-')+ds;
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}}
  function save(st){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
  var st=load();
  var NEST='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 18c4 8 22 8 26 0" fill="none" stroke="#B29460" stroke-width="2.4" stroke-linecap="round"/><path d="M4 18c5 3 19 3 24 0" fill="none" stroke="#B29460" stroke-width="1.6"/><ellipse cx="13" cy="15" rx="3.6" ry="4.6" fill="#FBF8F1" stroke="#302D26" stroke-width="1.4"/><ellipse cx="19.5" cy="15.5" rx="3.6" ry="4.6" fill="#FBF8F1" stroke="#302D26" stroke-width="1.4"/></svg><span class="sr">nes</span>';

  var css=document.createElement('link'); css.rel='stylesheet'; css.href='/raaisels/raaisel.css'; document.head.appendChild(css);

  var host=document.getElementById('raaisel-host');
  var left=host||document.querySelectorAll('.grid>section')[0]; if(!left) return;
  var card=document.createElement('div'); card.className='card raaisel o2';
  var wx=document.getElementById('wx');
  if(host) host.appendChild(card);
  else if(wx&&wx.parentNode===left) left.insertBefore(card,wx.nextSibling); else left.insertBefore(card,left.firstChild);

  /* Christmas birds strip at the bottom of the card: /raaisels/kersvoels.png. Hidden until that file exists. */
  function addBirds(){
    var im=document.createElement('img'); im.className='rs-birds'; im.alt=''; im.decoding='async';
    im.addEventListener('error',function(){im.remove();});
    im.src='/raaisels/kersvoels.png'; card.appendChild(im);
  }

  var yesterday=(idx>0&&!SHARE)?'<p class="rs-gister">Gister se antwoord: <b>'+(YA[idx-1]^0x5a)+'</b></p>':'';

  /* Christmas Day: only yesterday's answer */
  if(idx===6){
    card.innerHTML='<p class="rs-eye">Raaisel VI van VI</p>'+yesterday;
    addBirds();
    return;
  }

  /* ---------- the six puzzles ---------- */
  var P=[
    {t:'Sesdoku',type:'grid',n:6,box:[2,3],
     rules:'Elke ry, elke kolom en elke blok van 2 × 3 bevat die syfers 1 tot 6, elk net een keer.',
     q:'Tel die syfers in die drie ★-blokkies bymekaar.',
     giv:['...14.','2...6.','6..3.5','.5.4.6','36....','...6..'],star:[[0,0],[1,2],[5,4]]},
    {t:'Geheimskrif',type:'cipher',
     rules:'Elke getal staan vir \'n letter. Die sleutel begin by <b>1 = A</b>.',
     q:'Ontsyfer die vraag en beantwoord dit met \'n getal. (Galasiërs 5:22 kan help.)',
     words:[[8,15,5,22,5,5,12],[22,18,21,7,20,5],[22,1,14],[4,9,5],[7,5,5,19]]},
    {t:'Hoenders en neste',type:'hens',
     rules:'Ses hoenders soek elkeen haar eie nes. \'n Hen sit reg langs haar nes: bo, onder, links of regs, nie skuins nie. Hoenders raak mekaar nooit, ook nie skuins nie. Die getalle sê hoeveel hoenders in elke ry en kolom sit.',
     tip:'Tik op \'n blokkie: een keer vir \'n hen, twee keer vir \'n kruisie (hier is beslis niks), drie keer om dit leeg te maak.',
     q:'In watter kolom sit die hen in die boonste ry?',
     nests:[[0,1],[0,5],[2,3],[2,5],[4,1],[5,1]],rows:[1,1,0,2,1,1],cols:[1,1,1,1,1,1]},
    {t:'Blokkiesom',type:'grid',n:4,
     rules:'Vul die syfers 1 tot 4 in, elk net een keer in elke ry en elke kolom. Elke dik omlynde groep se syfers lewer die getal in sy hoek: opgetel (+), afgetrek (−), gedeel (÷), of net self as die groep een blokkie is.',
     q:'Tel die syfers in die twee groen blokkies bymekaar.',
     cages:[[[[0,0],[0,1]],'2−'],[[[2,3]],'1'],[[[0,2],[0,3],[1,3]],'8+'],[[[1,0],[1,1],[1,2]],'6+'],[[[2,0],[3,0]],'4÷'],[[[2,2]],'3'],[[[2,1],[3,1]],'5+'],[[[3,2],[3,3]],'2−']],
     shade:[[0,1],[3,3]]},
    {t:'Groter of kleiner',type:'grid',n:5,
     rules:'Vul die syfers 1 tot 5 in, elk net een keer in elke ry en elke kolom. Die tekens tussen blokkies sê watter een groter is: die punt wys altyd na die kleiner syfer.',
     q:'Tel die syfers in die twee groen blokkies bymekaar.',
     givn:[[2,2,1],[3,1,3],[4,1,4]],
     hs:[[2,3,'<'],[1,0,'<'],[4,3,'>'],[3,1,'>'],[1,3,'>'],[4,1,'<']],
     vs:[[1,0,'∨'],[0,1,'∧'],[0,2,'∨']],
     shade:[[0,3],[1,0]]},
    {t:'Kersaand',type:'logic',
     rules:'Vyf bure in Rooistraat woon in huise 1 tot 5, van links na regs. Elke huis het \'n ander van, voël in die tuin, versiering by die deur en lekkerny op Kersaand. "Langs" beteken net een huis weg, aan enige kant.',
     cats:[['Van',['Botha','De Wet','Fourie','Nel','Smit']],['Voël',['hadeda','mossie','suikerbekkie','tortelduif','uil']],['Versiering',['engel','krans','liggies','rendier','ster']],['Lekkerny',['beskuit','gemmerkoekies','koeksisters','melktert','trifle']]],
     clues:['Die Bothas het die rendier.','Die huis met die engel het die hadeda.','Koeksisters word in die middelste huis bedien.','Die rendier is direk links van die Fouries.','Die liggies is direk links van die De Wets.','Die krans is direk links van die suikerbekkie.','Die Smits woon direk links van die uil.','Die krans is langs die Smits.','Die koeksisters is langs die suikerbekkie.','Die ster is langs die melktert.','Die beskuit is langs die Bothas.','Die trifle is langs die De Wets.','Die trifle is langs die mossie.'],
     q:'In watter huis woon die hadeda?'}
  ];
  var p=P[idx];
  var body='';

  if(p.type==='grid'){
    var n=p.n; st.g=st.g||[];
    var giv={};
    if(p.giv) p.giv.forEach(function(row,r){row.split('').forEach(function(ch,c){if(ch!=='.')giv[r+','+c]=ch;});});
    if(p.givn) p.givn.forEach(function(x){giv[x[0]+','+x[1]]=String(x[2]);});
    var star={},shade={},cage={},lab={};
    (p.star||[]).forEach(function(x){star[x[0]+','+x[1]]=1;});
    (p.shade||[]).forEach(function(x){shade[x[0]+','+x[1]]=1;});
    (p.cages||[]).forEach(function(cg,i){cg[0].forEach(function(x){cage[x[0]+','+x[1]]=i;});var tl=cg[0].slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];})[0];lab[tl[0]+','+tl[1]]=cg[1];});
    var hs={},vs={};
    (p.hs||[]).forEach(function(x){hs[x[0]+','+x[1]]=x[2];});
    (p.vs||[]).forEach(function(x){vs[x[0]+','+x[1]]=x[2];});
    var fut=!!p.hs;
    var g='';
    if(fut){
      g='<div class="rs-board rs-fut" style="grid-template-columns:repeat('+(2*n-1)+',auto)">';
      for(var R=0;R<2*n-1;R++)for(var C=0;C<2*n-1;C++){
        var r=R>>1,c=C>>1;
        if(R%2===0&&C%2===0) g+=cellBtn(r,c,'rs-fcell');
        else if(R%2===0) g+='<span class="rs-sign" aria-hidden="true">'+(hs[r+','+c]||'')+'</span>';
        else if(C%2===0) g+='<span class="rs-sign v" aria-hidden="true">'+(vs[r+','+c]||'')+'</span>';
        else g+='<span></span>';
      }
      g+='</div>';
    } else {
      g='<div class="rs-board rs-n'+n+'" style="grid-template-columns:repeat('+n+',1fr)">';
      for(var r2=0;r2<n;r2++)for(var c2=0;c2<n;c2++) g+=cellBtn(r2,c2,'');
      g+='</div>';
    }
    function cellBtn(r,c,extra){
      var k=r+','+c, cls='rs-cell '+extra, style='';
      if(p.box){ if(r%p.box[0]===0)cls+=' bt'; if(c%p.box[1]===0)cls+=' bl'; if(r===n-1)cls+=' bb'; if(c===n-1)cls+=' br'; }
      if(p.cages){ var me=cage[k];
        if(r===0||cage[(r-1)+','+c]!==me)cls+=' bt'; if(c===0||cage[r+','+(c-1)]!==me)cls+=' bl';
        if(r===n-1)cls+=' bb'; if(c===n-1)cls+=' br'; }
      if(star[k])cls+=' star'; if(shade[k])cls+=' shade';
      var inner=(lab[k]?'<span class="rs-lab">'+esc(lab[k])+'</span>':'')+(star[k]?'<span class="rs-star" aria-hidden="true">★</span>':'');
      if(giv[k]) return '<span class="'+cls+' given" aria-label="Ry '+(r+1)+', kolom '+(c+1)+': '+giv[k]+'">'+inner+'<span class="v">'+giv[k]+'</span></span>';
      var v=(st.g[r]&&st.g[r][c])||'';
      var lbl='Ry '+(r+1)+', kolom '+(c+1)+(star[k]?', ster':'')+(shade[k]?', groen':'');
      return '<button type="button" class="'+cls+'" data-r="'+r+'" data-c="'+c+'" aria-label="'+lbl+'">'+inner+'<span class="v">'+v+'</span></button>';
    }
    var keys='';
    for(var i=1;i<=n;i++) keys+='<button type="button" class="rs-key" data-k="'+i+'">'+i+'</button>';
    keys+='<button type="button" class="rs-key wide" data-k="">Vee uit</button>';
    body=g+'<div class="rs-keys" role="group" aria-label="Kies \'n syfer">'+keys+'</div><p class="small rs-tip">Tik op \'n blokkie en dan op \'n syfer.</p>';
  }

  if(p.type==='cipher'){
    st.l=st.l||{};
    var w='<div class="rs-cipher">',pos=0;
    p.words.forEach(function(word){
      w+='<div class="rs-word">';
      word.forEach(function(num){
        w+='<label class="rs-let"><input type="text" maxlength="1" autocomplete="off" autocapitalize="characters" data-i="'+pos+'" value="'+esc(st.l[pos]||'')+'" aria-label="Letter vir '+num+'"><span>'+num+'</span></label>';
        pos++;
      });
      w+='</div>';
    });
    body=w+'<span class="rs-q" aria-hidden="true">?</span></div>';
  }

  if(p.type==='hens'){
    st.h=st.h||{};
    var nest={}; p.nests.forEach(function(x){nest[x[0]+','+x[1]]=1;});
    var h='<div class="rs-board rs-hens"><span></span>';
    for(var c3=0;c3<6;c3++) h+='<span class="rs-hd">'+(c3+1)+'</span>';
    h+='<span></span>';
    for(var r3=0;r3<6;r3++){
      h+='<span></span>';
      for(var c4=0;c4<6;c4++){
        var k3=r3+','+c4;
        if(nest[k3]) h+='<span class="rs-hcell nest" aria-label="Nes">'+NEST+'</span>';
        else h+='<button type="button" class="rs-hcell" data-h="'+k3+'" aria-label="Ry '+(r3+1)+', kolom '+(c4+1)+'">'+hen(st.h[k3])+'</button>';
      }
      h+='<span class="rs-cnt">'+p.rows[r3]+'</span>';
    }
    h+='<span></span>';
    for(var c5=0;c5<6;c5++) h+='<span class="rs-cnt">'+p.cols[c5]+'</span>';
    h+='<span></span></div>';
    body=h+'<p class="small rs-tip">'+p.tip+'</p>';
  }

  if(p.type==='logic'){
    st.s=st.s||{};
    var cl='<ol class="rs-clues">'+p.clues.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>';
    var tb='<div class="rs-tablewrap"><table class="rs-table"><thead><tr><th scope="col"></th>';
    for(var hn=1;hn<=5;hn++) tb+='<th scope="col">Huis '+hn+'</th>';
    tb+='</tr></thead><tbody>';
    p.cats.forEach(function(cat,ci){
      tb+='<tr><th scope="row">'+cat[0]+'</th>';
      for(var hh=0;hh<5;hh++){
        var key=ci+','+hh, cur=st.s[key]||'';
        tb+='<td><select data-s="'+key+'" aria-label="'+cat[0]+', huis '+(hh+1)+'"><option value=""></option>'+cat[1].map(function(o){return '<option'+(o===cur?' selected':'')+'>'+esc(o)+'</option>';}).join('')+'</select></td>';
      }
      tb+='</tr>';
    });
    tb+='</tbody></table></div>';
    body=cl+'<p class="small rs-tip">Werkblad (as jy wil):</p>'+tb;
  }

  var solved=!!st.ok;
  card.innerHTML=
    '<p class="rs-eye">Raaisel '+ROMAN[idx]+' van VI</p>'+
    '<h2>'+esc(p.t)+'</h2>'+yesterday+
    '<p>'+p.rules+'</p>'+body+
    '<p class="rs-ask">'+p.q+'</p>'+
    '<form class="rs-answer" novalidate><label for="rs-in">Jou antwoord</label>'+
    '<input id="rs-in" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="'+(st.ans?esc(st.ans):'')+'">'+
    '<button type="submit" class="btn">Kyk</button></form>'+
    '<p class="rs-fb" aria-live="polite"></p>';

  if(!SHARE){
    var sb=document.createElement('button'); sb.type='button'; sb.className='btn alt rs-share'; sb.textContent='Deel hierdie raaisel';
    sb.addEventListener('click',function(){
      var url=location.origin+'/raaisels/deel.html#'+ds;
      var data={title:'Raaisel van die dag',text:'Kan jy hierdie een oplos?',url:url};
      if(navigator.share){ navigator.share(data).catch(function(){}); }
      else { window.open('https://wa.me/?text='+encodeURIComponent(data.text+' '+url),'_blank'); }
    });
    card.appendChild(sb);
  }
  addBirds();
  var fb=card.querySelector('.rs-fb');
  function showOk(){fb.className='rs-fb ok';fb.textContent=SHARE?'Reg! Mooi so.':'Reg! Mooi so, Liefie. Onthou hierdie getal.';card.classList.add('done');}
  if(solved) showOk();
  card.querySelector('.rs-answer').addEventListener('submit',function(e){
    e.preventDefault();
    var v=card.querySelector('#rs-in').value.replace(/\D/g,'');
    if(!v){fb.className='rs-fb';fb.textContent='Tik eers \'n getal in.';return;}
    st.ans=v;
    if(fnv('lf|'+ds+'|'+parseInt(v,10))===CHK[idx]){st.ok=1;save(st);showOk();}
    else{st.ok=0;save(st);card.classList.remove('done');fb.className='rs-fb no';fb.textContent='Nog nie. Kyk weer, en probeer gerus weer.';}
  });

  /* grid input */
  if(p.type==='grid'){
    var sel=null;
    card.querySelectorAll('button.rs-cell').forEach(function(b){
      b.addEventListener('click',function(){ if(sel)sel.classList.remove('sel'); sel=b; b.classList.add('sel'); });
    });
    card.querySelectorAll('.rs-key').forEach(function(k){
      k.addEventListener('click',function(){
        if(!sel) return;
        var r=+sel.dataset.r,c=+sel.dataset.c;
        st.g[r]=st.g[r]||[]; st.g[r][c]=k.dataset.k;
        sel.querySelector('.v').textContent=k.dataset.k; save(st);
      });
    });
    card.addEventListener('keydown',function(e){
      if(!sel||!e.target.classList||!e.target.classList.contains('rs-cell')) return;
      var key=e.key;
      if(/^[1-9]$/.test(key)&&+key<=p.n){var r=+sel.dataset.r,c=+sel.dataset.c;st.g[r]=st.g[r]||[];st.g[r][c]=key;sel.querySelector('.v').textContent=key;save(st);}
      else if(key==='Backspace'||key==='Delete'){var r2=+sel.dataset.r,c2=+sel.dataset.c;st.g[r2]=st.g[r2]||[];st.g[r2][c2]='';sel.querySelector('.v').textContent='';save(st);}
    });
  }
  if(p.type==='cipher'){
    var ins=card.querySelectorAll('.rs-let input');
    ins.forEach(function(inp,i){
      inp.addEventListener('input',function(){
        inp.value=inp.value.toUpperCase().replace(/[^A-ZÊËÉÈÔÎÛ]/g,'').slice(0,1);
        st.l[inp.dataset.i]=inp.value; save(st);
        if(inp.value&&ins[i+1]) ins[i+1].focus();
      });
    });
  }
  if(p.type==='hens'){
    card.querySelectorAll('button.rs-hcell').forEach(function(b){
      b.addEventListener('click',function(){
        var k=b.dataset.h, v=st.h[k]||'', nv=v===''?'h':(v==='h'?'x':'');
        st.h[k]=nv; b.innerHTML=hen(nv); save(st);
      });
    });
  }
  if(p.type==='logic'){
    card.querySelectorAll('select[data-s]').forEach(function(s){
      s.addEventListener('change',function(){st.s[s.dataset.s]=s.value;save(st);});
    });
  }

  function hen(v){
    if(v==='h') return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 22c0-6 4-10 9-10 2-4 7-4 8 0l3 1-3 2c1 6-3 10-9 10H12c-2 0-4-1-4-3z" fill="#B5543B"/><path d="M21 10l1-3 2 2" fill="none" stroke="#B5543B" stroke-width="2" stroke-linecap="round"/><circle cx="22.5" cy="13" r="1.2" fill="#302D26"/><path d="M12 26v3M17 26v3" stroke="#B29460" stroke-width="2" stroke-linecap="round"/></svg><span class="sr">hen</span>';
    if(v==='x') return '<span class="rs-x" aria-hidden="true">×</span><span class="sr">leeg</span>';
    return '';
  }
})();
