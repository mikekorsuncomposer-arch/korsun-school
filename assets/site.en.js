/* KORSUN Music School — shared script (draft v2) */
(function(){
const MAIL_USER='hello', MAIL_DOMAIN=['korsunmusicschool','com'].join('.');
const FORM_ENDPOINT='https://script.google.com/macros/s/AKfycbzQqop_u3FVb33QxCITSoai37GNxj8PMYvqQ8omMGQMal8Tq1ufSlR_Yniip08xgKqT-A/exec';

/* ---- bot protection for forms: Cloudflare Turnstile (invisible for most visitors) ---- */
const TS_KEY='0x4AAAAAAG5ECN1O2mKn3zYa';
let TSP=null;
function tsLoad(){return TSP||(TSP=new Promise((res,rej)=>{if(window.turnstile)return res(window.turnstile);window.__ksTsLoad=()=>res(window.turnstile);const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__ksTsLoad';s.async=true;s.onerror=()=>{TSP=null;rej(new Error('ts'))};document.head.appendChild(s)}))}
function tsToken(box){return tsLoad().then(ts=>new Promise((res,rej)=>{let b=box.querySelector(':scope > .ts-box');if(!b){b=document.createElement('div');b.className='ts-box';box.appendChild(b)}
  if(box._tsId!=null){try{ts.remove(box._tsId)}catch(x){}box._tsId=null}
  let fin=false;const ok=t=>{if(!fin){fin=true;res(t)}},no=()=>{if(!fin){fin=true;rej(new Error('ts'))}};
  box._tsId=ts.render(b,{sitekey:TS_KEY,appearance:'interaction-only',callback:ok,'error-callback':no,'timeout-callback':no});
  setTimeout(no,90000)}))}
window.ksTs=tsToken;
document.addEventListener('focusin',e=>{if(e.target.closest&&e.target.closest('form.lead,form.sub,.dg-send'))tsLoad().catch(()=>{})});

/* ---- prices: three tiers, currency by country ---- */
const T={
 pro:{usd:{single:'$35',p4:'$118',p4o:'$140',p4per:'$29.5',p8:'$212',p8o:'$280',p8per:'$26.5',mentor:'$295'},
      eur:{single:'€32',p4:'€108',p4o:'€128',p4per:'€27',p8:'€194',p8o:'€256',p8per:'€24',mentor:'€270'},
      rub:{single:'3 000 ₽',p4:'10 000 ₽',p4o:'12 000 ₽',p4per:'2 500 ₽',p8:'18 000 ₽',p8o:'24 000 ₽',p8per:'2 250 ₽',mentor:'25 000 ₽'},
      uah:{single:'1 600 ₴',p4:'5 400 ₴',p4o:'6 400 ₴',p4per:'1 350 ₴',p8:'9 800 ₴',p8o:'12 900 ₴',p8per:'1 225 ₴',mentor:'13 500 ₴'}},
 base:{usd:{single:'$30',p4:'$104',p4o:'$120',p4per:'$26',p8:'$184',p8o:'$240',p8per:'$23'},
      eur:{single:'€28',p4:'€96',p4o:'€112',p4per:'€24',p8:'€168',p8o:'€224',p8per:'€21'},
      rub:{single:'2 500 ₽',p4:'9 000 ₽',p4o:'10 000 ₽',p4per:'2 250 ₽',p8:'16 000 ₽',p8o:'20 000 ₽',p8per:'2 000 ₽'},
      uah:{single:'1 400 ₴',p4:'4 800 ₴',p4o:'5 500 ₴',p4per:'1 200 ₴',p8:'8 500 ₴',p8o:'11 000 ₴',p8per:'1 060 ₴'}},
 vocal:{usd:{m45:'$28',single:'$35',p4:'$118',p4o:'$140',p4per:'$29.5',p8:'$212',p8o:'$280',p8per:'$26.5',mentor:'$295'},
      eur:{m45:'€26',single:'€32',p4:'€108',p4o:'€128',p4per:'€27',p8:'€194',p8o:'€256',p8per:'€24',mentor:'€270'},
      rub:{m45:'1 500 ₽',single:'1 800 ₽',p4:'6 800 ₽',p4o:'7 200 ₽',p4per:'1 700 ₽',p8:'12 800 ₽',p8o:'14 400 ₽',p8per:'1 600 ₽',mentor:'20 000 ₽'},
      uah:{m45:'1 300 ₴',single:'1 600 ₴',p4:'5 400 ₴',p4o:'6 400 ₴',p4per:'1 350 ₴',p8:'9 800 ₴',p8o:'12 900 ₴',p8per:'1 225 ₴',mentor:'13 500 ₴'}}
};
/* UAH: курс 46 ₴/$, округление до ближайшей сотни */
let CUR='usd',GEO='';const LANG='en';
function renderPrices(){
  document.querySelectorAll('[data-p]').forEach(el=>{const tier=el.closest('[data-tier]');const tn=tier?tier.dataset.tier:'pro';const P=T[tn][T[tn][CUR]?CUR:'eur'];const k=el.dataset.p;const v=P&&P[k];el.textContent=v?(k.endsWith('per')?v+' per lesson':v):'—'});
  document.querySelectorAll('.curseg button').forEach(b=>{b.hidden=false});document.querySelectorAll('.curseg button').forEach(b=>{const c=b.dataset.cur;const noUah=!b.parentNode.querySelector('[data-cur=uah]:not([hidden])');b.setAttribute('aria-pressed',c===CUR||(CUR==='uah'&&noUah&&c==='eur'))});
}
document.querySelectorAll('.curseg button').forEach(b=>b.onclick=()=>{CUR=b.dataset.cur;renderPrices();try{localStorage.setItem('cur',CUR)}catch(e){}});
/* tier tabs on prices page */
document.querySelectorAll('.tiertabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tiertabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('.tierpane').forEach(p=>p.hidden=p.dataset.tier!==b.dataset.t);renderPrices();try{history.replaceState(null,'','#'+b.dataset.t)}catch(e){}});
(function(){const h=location.hash.slice(1);const b=document.querySelector('.tiertabs button[data-t="'+h+'"]');if(b)b.click()})();

const RUTZ=/^(Europe\/(Moscow|Samara|Kaliningrad|Volgograd|Saratov|Ulyanovsk|Astrakhan|Kirov)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr))$/;
const UATZ=/^Europe\/(Kiev|Kyiv|Uzhgorod|Zaporozhye|Simferopol)$/;
function applyGeo(cc){
  GEO=cc||'';
  const q=new URLSearchParams(location.search).get('cur');
  let saved=null;try{saved=localStorage.getItem('cur')}catch(e){}
  if(q&&T.pro[q])CUR=q;
  else if(saved&&T.pro[saved])CUR=saved;
  else if(GEO==='RU')CUR='rub';else if(GEO==='UA')CUR='uah';
  else{let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}CUR=/^Europe\//.test(tz)?'eur':'usd'}
  renderPrices();
}
(function(){
  let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  const guess=RUTZ.test(tz)?'RU':UATZ.test(tz)?'UA':'';
  applyGeo(guess);
  /* на домене за Cloudflare уточняем страну по IP */
  if(location.protocol.startsWith('http')&&location.hostname.endsWith('korsunmusicschool.com')){
    fetch('/cdn-cgi/trace').then(r=>r.ok?r.text():'').then(t=>{const m=/loc=([A-Z]{2})/.exec(t);if(m&&m[1]!==GEO)applyGeo(m[1])}).catch(()=>{});
  }
})();
window.LANG='ru';

/* ---- burger ---- */
const bg=document.querySelector('.burger'),mn=document.querySelector('.mnav');
if(bg&&mn)bg.onclick=()=>{const o=!mn.classList.contains('open');mn.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};

/* ---- accordion tracks ---- */
document.querySelectorAll('.trk>button').forEach(b=>b.addEventListener('click',()=>{const t=b.parentElement;const o=!t.classList.contains('open');t.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}));

/* ---- LCD bar counter ---- */
(function(){const el=document.getElementById('bar');if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let n=0;setInterval(()=>{n++;el.textContent=String(Math.floor(n/4)%16+1).padStart(3,'0')+' . '+(n%4+1)},625)})();

/* ---- mail link ---- */
document.querySelectorAll('.mail').forEach(m=>{const t=m.querySelector('small');if(t)t.textContent=MAIL_USER+'@'+MAIL_DOMAIN;m.href='mail'+'to:'+MAIL_USER+'@'+MAIL_DOMAIN});

/* ---- lead forms ---- */
document.querySelectorAll('form.lead').forEach(F=>{
  const ok=F.querySelector('.ok'),err=F.querySelector('.err');
  const q=new URLSearchParams(location.search);
  if(q.get('s')&&F.subject){[...F.subject.options].forEach(o=>{if(o.value===q.get('s'))F.subject.value=o.value})}
  if(q.get('plan')&&F.plan)F.plan.value=q.get('plan');
  F.addEventListener('submit',async e=>{
    e.preventDefault();ok.style.display='none';err.style.display='none';
    if(F.website&&F.website.value)return;
    if(!F.name.value.trim()||!F.contact.value.trim()){(F.name.value.trim()?F.contact:F.name).focus();return}
    const data={name:F.name.value.trim(),contact:F.contact.value.trim(),subject:F.subject?F.subject.value:'',plan:F.plan?F.plan.value:'',message:F.message?F.message.value.trim():'',lang:window.LANG,currency:CUR.toUpperCase(),page:location.href};
    try{
      if(!FORM_ENDPOINT)throw new Error('no endpoint');
      data.ts=await tsToken(F);
      await fetch(FORM_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data)});
      ok.style.display='block';F.reset();
    }catch(x){
      err.style.display='block';
      const body=`${data.name}\n${data.contact}\n${data.subject}${data.plan?' · '+data.plan:''}\n\n${data.message}`;
      location.href='mail'+'to:'+MAIL_USER+'@'+MAIL_DOMAIN+'?subject='+encodeURIComponent('Request: '+(data.subject||'school'))+'&body='+encodeURIComponent(body);
    }
  });
});

/* ---- quiz «С чего начать» (с вокальной веткой и кнопкой «Назад») ---- */
const QZ=document.getElementById('quiz');
if(QZ){
  const Q1={q:'Which is closest to your situation?',a:[['I\'m starting from scratch, no music education','zero'],['I write music in a DAW, but something is missing','daw'],['I have a music education and want to work in film and media','pro'],['I play or want to play the mandolin','mand'],['I want to learn to sing','voc']]};
  const MQ=[
    {q:'What do you want in the next 3 months?',a:[['Understand how music works','zero'],['Get my track to sound "pro"','daw'],['Write a soundtrack or an orchestral piece','pro'],['Mix and master my own material','mix']]},
    {q:'Which software do you use?',a:[['Logic Pro','daw'],['FL Studio / Ableton / other','daw'],['None yet','zero'],['I play an instrument, I don\'t need a DAW','mand']]},
    {q:'How do you prefer to learn?',a:[['With a mentor, one-to-one','mentor'],['On my own, with a course, at my own pace','course'],['Figure it out first, then decide','any'],['Prepare for admission','adm']]}];
  const VQ=[
    {q:'What\'s your singing experience?',a:[['I\'ve never sung, starting from scratch','vzero'],['I sing for myself and want to sing better','vself'],['I used to sing and want my voice back','vself'],['I\'m looking for a teacher for my child','vkid']]},
    {q:'What do you want in the next 3 months?',a:[['Sing a favourite song with confidence','vself'],['Stop being shy about my voice','vzero'],['Sing at a celebration or performance','vfest'],['Hit the notes and train my voice','vself']]},
    {q:'Which style is closer to you?',a:[['Pop, songs','vself'],['Classical singing','vacad'],['Not sure yet','vzero'],['I need a result by a specific date','vfest']]}];
  const R={
    zero:{t:'Start with the basics: music theory',p:'The course "Music theory for beginners" or one-to-one theory and ear training lessons will suit you. In 3 weeks you\'ll understand how sounds, notes, modes and chords work.',l:[['Beginner course','course-theory.html'],['Theory and ear training','theory.html']]},
    daw:{t:'Logic Pro X Production Mentorship is right for you',p:'You already write music; what\'s missing is a system: harmony, arrangement and sound. In mentorship we take your track from idea to release.',l:[['Mentorship','mentorship.html'],['Music production','logic-pro.html']]},
    pro:{t:'Composition and orchestration',p:'You need professional orchestration and film and trailer standards. We\'ll start with your material.',l:[['Orchestration','orchestration.html'],['Composition','composition.html']]},
    mix:{t:'Mixing and mastering',p:'We\'ll find out why your track sounds muddy and build your mixing process.',l:[['Mixing and mastering','mixing.html']]},
    mand:{t:'Mandolin',p:'From scratch or after domra, violin or guitar: technique, tremolo, repertoire.',l:[['Mandolin','mandolin.html']]},
    adm:{t:'Admission preparation',p:'We\'ll make a preparation plan: programme, theory, ear training, creative project.',l:[['Admission','admission.html']]},
    vzero:{t:'Singing from scratch',p:'We\'ll start with breathing and free sound, without complex techniques and without embarrassment. The first step is a free voice assessment with Alexandra: 20–30 minutes to hear your voice and set a goal.',l:[['Singing lessons','vocal.html'],['Breathing trainer','practicum.html#voice']],s:'Vocal Mentorship'},
    vself:{t:'Vocal Mentorship',p:'We\'ll train your voice, learn to hit the notes and prepare your favourite song all the way through. We\'ll start with a free voice assessment.',l:[['Vocal Mentorship','vocal.html'],['Warm-ups and tuner','practicum.html#warm']],s:'Vocal Mentorship'},
    vfest:{t:'Sing for a special occasion',p:'We\'ll prepare one song in 3–4 lessons: breathing, pitch, delivery and confidence in front of guests.',l:[['Singing lessons','vocal.html']],s:'Singing lessons'},
    vkid:{t:'Singing for children from age 9',p:'Voice training and competition preparation: Alexandra\'s students have become laureates. Write to us and we\'ll arrange an introduction and assessment.',l:[['Singing lessons','vocal.html']],s:'Singing lessons'},
    vacad:{t:'Classical singing',p:'Classical technique: cantilena, support, work on repertoire. Alexandra studied with Italian professors and sings with orchestra.',l:[['Vocal Mentorship','vocal.html']],s:'Vocal Mentorship'}
  };
  const hist=[];
  const body=QZ.querySelector('.qbody'),bar=QZ.querySelector('.prog i');
  const qs=()=>hist.length&&hist[0]==='voc'?[Q1,...VQ]:[Q1,...MQ];
  function result(){
    if(hist[0]==='voc'){if(hist.includes('vkid'))return 'vkid';if(hist.includes('vfest'))return 'vfest';if(hist.includes('vacad'))return 'vacad';const c={vzero:0,vself:0};hist.forEach(k=>{if(k in c)c[k]++});return c.vzero>c.vself?'vzero':'vself'}
    if(hist.includes('adm'))return 'adm';const sc={};hist.forEach(k=>sc[k]=(sc[k]||0)+1);return ['daw','zero','pro','mix','mand'].sort((a,b)=>(sc[b]||0)-(sc[a]||0))[0];
  }
  function draw(){
    const L=qs(),i=hist.length;
    bar.style.width=(Math.min(i,L.length)/L.length*100)+'%';
    const back=i?'<button class="qback" type="button">← Back</button>':'';
    if(i<L.length){
      body.innerHTML=`<div class="qtop">${back}<div class="qn">Question ${i+1} of ${L.length}</div></div><h3>${L[i].q}</h3><div class="opts">${L[i].a.map(a=>`<button data-k="${a[1]}">${a[0]}</button>`).join('')}</div>`;
      body.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{hist.push(b.dataset.k);draw()});
    }else{
      const r=R[result()];
      body.innerHTML=`<div class="res"><div class="qtop">${back}<div class="qn">Your result</div></div><h3>${r.t}</h3><p>${r.p}</p><div class="cta center" style="margin-top:18px">${r.l.map(x=>`<a class="btn line" href="${x[1]}">${x[0]}</a>`).join('')}<a class="btn fill" href="consultation.html?s=${encodeURIComponent(r.s||r.t)}">${r.s?'Book an assessment':'Discuss at a consultation'}</a></div><p class="note">Free, online. <a href="#" id="qre" style="color:var(--mu)">Start over</a></p></div>`;
      document.getElementById('qre').onclick=e=>{e.preventDefault();hist.length=0;draw()};
    }
    const bb=body.querySelector('.qback');if(bb)bb.onclick=()=>{hist.pop();draw()};
  }
  draw();
}

/* ---- ear trainer ---- */
const TR=document.getElementById('trainer');
if(TR){
  let ac=null;
  const IV={chord:[['Major',[0,4,7]],['Minor',[0,3,7]],['Diminished',[0,3,6]],['Augmented',[0,4,8]]],
    int:[['m2',1],['M2',2],['m3',3],['M3',4],['P4',5],['tritone',6],['P5',7],['m6',8],['M6',9],['m7',10],['M7',11],['octave',12]]};
  let mode='int',cur=null,ok=0,all=0,answered=false;
  const ans=TR.querySelector('.ans'),fb=TR.querySelector('.fb'),scoreEl=TR.querySelector('.score');
  function tone(f,t0,d){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain();o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;
    const g2=ac.createGain();g2.gain.value=.25;o2.connect(g2).connect(g);o.connect(g).connect(ac.destination);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.22,t0+.02);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.start(t0);o2.start(t0);o.stop(t0+d);o2.stop(t0+d)}
  const hz=m=>440*Math.pow(2,(m-69)/12);
  function play(){
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    const t=ac.currentTime+.05;
    if(mode==='int'){tone(hz(cur.root),t,1.2);tone(hz(cur.root+cur.v),t+.75,1.4)}
    else{cur.v.forEach((s,k)=>tone(hz(cur.root+s),t+k*.35,1.6));cur.v.forEach(s=>tone(hz(cur.root+s),t+1.3,1.8))}
  }
  function next(){
    const L=IV[mode];const pick=L[Math.floor(Math.random()*L.length)];
    cur={name:pick[0],v:pick[1],root:55+Math.floor(Math.random()*10)};answered=false;fb.textContent='Listen and choose an answer';
    ans.innerHTML=L.map(x=>`<button>${x[0]}</button>`).join('');
    ans.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      if(answered)return;answered=true;all++;
      if(b.textContent===cur.name){ok++;b.classList.add('ok');fb.textContent='Correct!'}
      else{b.classList.add('no');[...ans.children].find(x=>x.textContent===cur.name).classList.add('ok');fb.textContent='It was '+cur.name}
      scoreEl.textContent=ok+' / '+all;
    });
    play();
  }
  TR.querySelector('.play').onclick=()=>{if(!cur)next();else play()};
  TR.querySelector('.nxt').onclick=next;
  TR.querySelectorAll('.mode button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;TR.querySelectorAll('.mode button').forEach(x=>x.setAttribute('aria-pressed',x===b));cur=null;ans.innerHTML='';fb.textContent='Press "Listen"'});
}
})();

/* ===== practicum v3: shared audio ===== */
(function(){
let AC=null;const ac=()=>AC||(AC=new (window.AudioContext||window.webkitAudioContext)());
const hz=m=>440*Math.pow(2,(m-69)/12);
function pluck(f,t0,d,vol){const a=ac(),o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain(),g2=a.createGain();o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;g2.gain.value=.25;o2.connect(g2).connect(g);o.connect(g).connect(a.destination);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol||.18,t0+.02);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.start(t0);o2.start(t0);o.stop(t0+d);o2.stop(t0+d)}
const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

/* progression generator */
const PG=document.getElementById('progen');
if(PG){
  const MOODS={pop:{n:'Pop / bright',m:'maj',p:[[1,5,6,4],[1,6,4,5],[6,4,1,5],[1,4,6,5]]},
    cine:{n:'Film / minor',m:'min',p:[[1,6,3,7],[1,4,6,5],[1,7,6,7],[1,6,4,5]]},
    epic:{n:'Epic / trailer',m:'min',p:[[1,6,7,1],[1,3,7,4],[6,7,1,1],[1,6,3,7]]},
    dark:{n:'Dark / suspense',m:'min',p:[[1,2,1,5],[1,6,2,5],[1,4,2,5]]}};
  const SC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10]};
  const Q={maj:['','m','m','','','m','dim'],min:['m','dim','','m','m','','']};
  const RN={maj:['I','ii','iii','IV','V','vi','vii°'],min:['i','ii°','III','iv','v','VI','VII']};
  const out=PG.querySelector('.chords');let cur=[];
  function gen(){
    const key=+PG.querySelector('[name=key]').value,mood=MOODS[PG.querySelector('[name=mood]').value],m=mood.m;
    const p=mood.p[Math.floor(Math.random()*mood.p.length)];
    cur=p.map(d=>{const root=key+SC[m][d-1];let q=Q[m][d-1];const hv=(m==='min'&&d===5);if(hv)q='';
      const th=q==='m'?[0,3,7]:q==='dim'?[0,3,6]:[0,4,7];
      return {name:NN[root%12]+q,rn:hv?'V':RN[m][d-1],notes:th.map(x=>48+root+x)}});
    out.innerHTML=cur.map(c=>`<span><small>${c.rn}</small>${c.name}</span>`).join('');
  }
  function play(){const t=ac().currentTime+.05;cur.forEach((c,i)=>{c.notes.forEach(n=>pluck(hz(n),t+i*1.1,1.2,.12));pluck(hz(c.notes[0]-12),t+i*1.1,1.2,.14)})}
  PG.querySelector('.gen').onclick=()=>{gen();play()};PG.querySelector('.pl').onclick=()=>{if(!cur.length)gen();play()};gen();
}

/* frequency trainer */
const FT=document.getElementById('freq');
if(FT){
  const F=[100,250,500,1000,2000,4000,8000];const lab=f=>f>=1000?f/1000+' kHz':f+' Hz';
  let target=null,src=null,eq=null,ok=0,all=0,done=false;
  const ans=FT.querySelector('.ans'),fb=FT.querySelector('.fb'),sc=FT.querySelector('.score');
  ans.innerHTML=F.map(f=>`<button data-f="${f}">${lab(f)}</button>`).join('');
  function noise(){const a=ac(),b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b0=.99765*b0+w*.099;b1=.963*b1+w*.2965;b2=.57*b2+w*1.0526;d[i]=(b0+b1+b2+w*.1848)*.12}return b}
  function start(boost){stop();const a=ac();src=a.createBufferSource();src.buffer=noise();src.loop=true;eq=a.createBiquadFilter();eq.type='peaking';eq.Q.value=2;eq.frequency.value=target;eq.gain.value=boost?12:0;const g=a.createGain();g.gain.value=.5;src.connect(eq).connect(g).connect(a.destination);src.start();setTimeout(stop,2500)}
  function stop(){try{src&&src.stop()}catch(e){}src=null}
  function next(){target=F[Math.floor(Math.random()*F.length)];done=false;[...ans.children].forEach(b=>b.className='');fb.textContent='Which frequency is boosted by +12 dB?';start(true)}
  FT.querySelector('.play').onclick=()=>{if(!target)next();else start(true)};
  FT.querySelector('.flat').onclick=()=>{if(target)start(false)};
  FT.querySelector('.nxt').onclick=next;
  ans.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!target||done)return;done=true;all++;const f=+b.dataset.f;if(f===target){ok++;b.className='ok';fb.textContent='Correct!'}else{b.className='no';ans.querySelector(`[data-f="${target}"]`).className='ok';fb.textContent='It was '+lab(target)}sc.textContent=ok+' / '+all});
}

/* vocal warm-ups */
const VW=document.getElementById('warm');
if(VW){
  const PAT={five:[0,2,4,5,7,5,4,2,0],arp:[0,4,7,12,7,4,0],three:[0,2,4,2,0],oct:[0,12,0]};
  let timer=null;
  VW.querySelector('.go').onclick=()=>{
    if(timer){clearTimeout(timer);timer=null;VW.querySelector('.go').textContent='▶ Start warm-up';return}
    const p=PAT[VW.querySelector('[name=pat]').value],start=+VW.querySelector('[name=voice]').value,steps=+VW.querySelector('[name=steps]').value,bpm=+VW.querySelector('[name=tempo]').value;
    const beat=60/bpm;let k=0;const info=VW.querySelector('.fb');VW.querySelector('.go').textContent='■ Stop';
    (function rep(){if(k>=steps){timer=null;VW.querySelector('.go').textContent='▶ Start warm-up';info.textContent='Done! Take a rest and drink some water.';return}
      const root=start+k,t=ac().currentTime+.05;[0,4,7].forEach(x=>pluck(hz(root+x),t,beat*1.8,.08));
      p.forEach((s,i)=>pluck(hz(root+s),t+beat*2+i*beat,beat*1.1,.17));
      info.textContent='Key: '+NN[root%12]+Math.floor(root/12-1)+' · repeat '+(k+1)+' of '+steps;k++;
      timer=setTimeout(rep,(beat*2+p.length*beat+beat)*1000)})();
  };
}

/* vocal tuner (mic) */
const VT=document.getElementById('tuner');
if(VT){
  let run=false,raf=0,stream=null;
  const noteEl=VT.querySelector('.note'),needle=VT.querySelector('.cents i'),fb=VT.querySelector('.fb');
  function ac2(buf,sr){let n=buf.length,rms=0;for(let i=0;i<n;i++)rms+=buf[i]*buf[i];if(Math.sqrt(rms/n)<.01)return -1;
    let best=-1,bc=0;for(let lag=Math.floor(sr/1000);lag<Math.floor(sr/70);lag++){let c=0;for(let i=0;i<n-lag;i++)c+=buf[i]*buf[i+lag];if(c>bc){bc=c;best=lag}}return best>0?sr/best:-1}
  VT.querySelector('.go').onclick=async()=>{
    if(run){run=false;cancelAnimationFrame(raf);stream&&stream.getTracks().forEach(t=>t.stop());VT.querySelector('.go').textContent='🎤 Turn on microphone';return}
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){fb.textContent='No microphone access. Please allow it in your browser.';return}
    const a=ac(),s=a.createMediaStreamSource(stream),an=a.createAnalyser();an.fftSize=2048;s.connect(an);const buf=new Float32Array(an.fftSize);run=true;VT.querySelector('.go').textContent='■ Turn off';
    (function loop(){an.getFloatTimeDomainData(buf);const f=ac2(buf,a.sampleRate);if(f>0){const m=69+12*Math.log2(f/440),r=Math.round(m),c=Math.round((m-r)*100);noteEl.textContent=NN[(r%12+12)%12]+Math.floor(r/12-1);needle.style.left=(50+c)+'%';fb.textContent=Math.abs(c)<10?'Right on the note':c>0?'Slightly sharp by '+c+' cents':'Slightly flat by '+(-c)+' cents'}raf=requestAnimationFrame(loop)})();
  };
}

/* mandolin chords GDAE: гриф + табы + удары */
const MC=document.getElementById('mchords');
if(MC){
  const OPEN=[55,62,69,76],SN=['G','D','A','E'];
  const CH=[['G','0023','fingers 1 · 2'],['C','0230','fingers 2 · 3'],['D','2002','fingers 1 · 2'],['Am','2200','fingers 1 · 2'],['Em','0220','fingers 1 · 2'],['A','2245','1 · 2 · 3 · 4'],['E','1220','1 · 2 · 3'],['Dm','2001','1 · 2 · 3']];
  const fret=document.getElementById('mfret'),tab=document.getElementById('mtab');
  const play=f=>{const t=ac().currentTime+.05;f.split('').forEach((fr,i)=>{const n=OPEN[i]+(+fr);pluck(hz(n),t+i*.06,1.4,.12);pluck(hz(n),t+i*.06+.012,1.3,.08)})};
  function show(name,f){
    /* fretboard: 4 струны (сверху E, снизу G), 5 ладов */
    const W=310,H=120,x0=46,fw=(W-x0-8)/5,ys=[100,72,44,16];
    let g=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fingering ${name}"><rect x="${x0}" y="8" width="${W-x0-8}" height="100" rx="4" fill="rgba(255,255,255,.03)"/>`;
    for(let k=0;k<=5;k++)g+=`<path d="M${x0+k*fw} 8V108" stroke="${k?'rgba(255,255,255,.22)':'#e8e3d8'}" stroke-width="${k?1.5:4}"/>`;
    [3,5].forEach(k=>g+=`<circle cx="${x0+(k-.5)*fw}" cy="58" r="3.5" fill="rgba(255,255,255,.18)"/>`);
    ys.forEach((y,i)=>{g+=`<path d="M${x0} ${y}H${W-8}" stroke="rgba(255,255,255,.55)" stroke-width="${1+ (3-i)*.35}"/><text x="4" y="${y+4}" font-size="11" fill="#9a958c" font-family="JetBrains Mono,monospace">${SN[i]}</text>`;const fr=+f[i];g+=fr?`<circle cx="${x0+(fr-.5)*fw}" cy="${y}" r="9" fill="#de6b5f"/><text x="${x0+(fr-.5)*fw}" y="${y+4}" font-size="11" text-anchor="middle" fill="#14090a" font-weight="700">${fr}</text>`:`<circle cx="${x0-14}" cy="${y}" r="5" fill="none" stroke="#de6b5f" stroke-width="1.6"/>`});
    for(let k=1;k<=5;k++)g+=`<text x="${x0+(k-.5)*fw}" y="${H-1}" font-size="10" text-anchor="middle" fill="#6f6b64" font-family="JetBrains Mono,monospace">${k}</text>`;
    fret.innerHTML=g+'</svg>';
    const line=(s,fr)=>`${s}|--${fr}--|--${fr}--|--${fr}--|--${fr}--|`;
    tab.textContent=`${name}\n`+[3,2,1,0].map(i=>line(SN[i],f[i])).join('\n');
  }
  MC.innerHTML=CH.map(c=>`<button data-f="${c[1]}" data-n="${c[0]}"><b>${c[0]}</b><small>${c[1].split('').join(' ')}</small></button>`).join('');
  MC.querySelectorAll('button').forEach(b=>b.onclick=()=>{MC.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));show(b.dataset.n,b.dataset.f);play(b.dataset.f)});
  show('G','0023');MC.querySelector('button').classList.add('on');
  /* strumming exercise */
  const ST=document.getElementById('strum'),box=ST&&ST.closest('.tool');
  if(ST){
    const PAT={d4:['↓','↓','↓','↓'],du:['↓','↑','↓','↑','↓','↑','↓','↑'],mix:['↓','','↓','↑','','↑','↓','↑']};
    const sel=box.querySelector('[name=pat]'),bpm=box.querySelector('[name=bpm]'),go=box.querySelector('.go');let tm=null;
    const render=()=>{const p=PAT[sel.value];ST.innerHTML=p.map((x,i)=>`<span class="${x?'':'rest'}">${x||'·'}<small>${p.length===4?i+1:(i%2?'&':i/2+1)}</small></span>`).join('')};
    render();sel.onchange=()=>{render();if(tm){clearInterval(tm);tm=null;go.textContent='▶ Play'}};
    go.onclick=()=>{
      if(tm){clearInterval(tm);tm=null;go.textContent='▶ Play';ST.querySelectorAll('span').forEach(x=>x.classList.remove('hit'));return}
      const p=PAT[sel.value],step=60/(+bpm.value)/(p.length===4?1:2)*1000;let i=0;go.textContent='■ Stop';
      const f=(MC.querySelector('button.on')||MC.querySelector('button')).dataset.f;
      tm=setInterval(()=>{const sp=ST.querySelectorAll('span');sp.forEach((x,k)=>x.classList.toggle('hit',k===i));const t=ac().currentTime+.01,d=p[i];
        if(d){const ord=d==='↓'?[0,1,2,3]:[3,2,1,0];ord.forEach((s2,j)=>pluck(hz(OPEN[s2]+(+f[s2])),t+j*.012,.5,d==='↓'?.09:.06))}
        else{pluck(hz(OPEN[0]+(+f[0])),t,.08,.02)}
        i=(i+1)%p.length},step);
    };
  }
}
})();

/* ===== vocal breathing trainers ===== */
(function(){
let AC=null;const ac=()=>AC||(AC=new (window.AudioContext||window.webkitAudioContext)());
function beep(f,d){try{const a=ac(),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(.12,a.currentTime+.02);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
const BR=document.getElementById('breath');
if(BR){
  const MODES={calm:{n:'Calm breathing',ph:[['Inhale through the nose',4],['Hold',2],['Slow exhale',6]],r:6},
    sss:{n:'Long exhale on "ssss"',ph:[['Inhale',3],['Exhale on "ssss", evenly',10]],r:5},
    stair:{n:'Stepped exhale',ph:[['Inhale',4],['Exhale "s-s-s" in pulses',8],['Rest',3]],r:5},
    box:{n:'Box breathing before a performance',ph:[['Inhale',4],['Hold',4],['Exhale',4],['Hold',4]],r:4}};
  const circle=BR.querySelector('.bcircle'),lab=BR.querySelector('.bphase'),cnt=BR.querySelector('.bcount'),info=BR.querySelector('.fb'),go=BR.querySelector('.go');
  let timer=null,run=false;
  function stop(msg){run=false;clearTimeout(timer);go.textContent='▶ Start';circle.style.transitionDuration='1s';circle.style.transform='scale(.55)';lab.textContent='Done';cnt.textContent='';if(msg)info.textContent=msg}
  go.onclick=()=>{
    if(run)return stop('Stopped');
    const m=MODES[BR.querySelector('[name=mode]').value];run=true;go.textContent='■ Stop';let r=0,i=0;
    (function phase(){
      if(!run)return;
      if(i>=m.ph.length){i=0;r++}
      if(r>=m.r)return stop('Great! '+m.r+' rounds. Drink some water and rest for a minute.');
      const [name,sec]=m.ph[i];lab.textContent=name;info.textContent='Round '+(r+1)+' of '+m.r;
      const inh=/Inhale/.test(name),hold=/Hold|Rest/.test(name);
      circle.style.transitionDuration=sec+'s';circle.style.transform=inh?'scale(1)':hold?circle.style.transform:'scale(.55)';
      beep(inh?660:hold?520:440,.25);
      let left=sec;cnt.textContent=left;
      (function tick(){if(!run)return;timer=setTimeout(()=>{left--;if(left>0){cnt.textContent=left;tick()}else{i++;phase()}},1000)})();
    })();
  };
}
const EX=document.getElementById('exhale');
if(EX){
  const cv=EX.querySelector('canvas'),ctx=cv.getContext('2d'),info=EX.querySelector('.fb'),go=EX.querySelector('.go'),res=EX.querySelector('.res');
  let run=false,raf=0,stream=null,data=[],t0=0,active=false;
  function size(){cv.width=cv.clientWidth*devicePixelRatio;cv.height=cv.clientHeight*devicePixelRatio}size();addEventListener('resize',size);
  function draw(){const W=cv.width,H=cv.height;ctx.clearRect(0,0,W,H);ctx.fillStyle='rgba(148,199,163,.12)';ctx.fillRect(0,H*.35,W,H*.3);ctx.strokeStyle='#e7a3b8';ctx.lineWidth=2*devicePixelRatio;ctx.beginPath();const n=data.length,step=W/Math.max(300,n);data.forEach((v,k)=>{const y=H-Math.min(1,v*6)*H;k?ctx.lineTo(k*step,y):ctx.moveTo(0,y)});ctx.stroke()}
  go.onclick=async()=>{
    if(run){run=false;cancelAnimationFrame(raf);stream&&stream.getTracks().forEach(t=>t.stop());go.textContent='🎤 Start';return}
    try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){info.textContent='No microphone access. Please allow it in your browser.';return}
    const a=ac(),src=a.createMediaStreamSource(stream),an=a.createAnalyser();an.fftSize=2048;src.connect(an);const buf=new Float32Array(an.fftSize);
    run=true;data=[];active=false;go.textContent='■ Stop';info.textContent='Take a breath and hold an "ssss" evenly for as long as you can';res.textContent='';
    (function loop(){an.getFloatTimeDomainData(buf);let s=0;for(const x of buf)s+=x*x;const rms=Math.sqrt(s/buf.length);
      if(rms>.02&&!active){active=true;t0=performance.now();data=[]}
      if(active){data.push(rms);if(rms<.012&&data.length>20){active=false;const sec=((performance.now()-t0)/1000).toFixed(1);const tail=data.slice(5,-5);const mean=tail.reduce((p,c)=>p+c,0)/(tail.length||1);const sd=Math.sqrt(tail.reduce((p,c)=>p+(c-mean)**2,0)/(tail.length||1));const even=Math.max(0,Math.round(100-sd/mean*100));res.textContent='Exhale: '+sec+' s · evenness: '+even+'%';info.textContent=even>75?'Very even! Try going even longer.':'Try to keep the sound the same from start to finish.'}}
      draw();raf=requestAnimationFrame(loop)})();
  };
}
})();

/* ===== cookie consent + Яндекс Метрика (+ GA, если задан GA_ID) ===== */
(function(){
  const YM=window.YM_ID||115213631, GA=window.GA_ID;
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=1*new Date();
  const goal=n=>{try{ym(YM,'reachGoal',n)}catch(e){}};
  let loaded=false;
  const load=()=>{if(loaded)return;loaded=true;
    const s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.appendChild(s);
    ym(YM,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
    if(GA){const g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.appendChild(g);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA,{anonymize_ip:true})}};
  document.addEventListener('click',e=>{const a=e.target.closest('a,button');if(!a)return;const h=a.getAttribute('href')||'';
    if(/academy\.korsunmusicschool\.com/.test(h))goal('cabinet');
    else if(/tribute\.tg/.test(h))goal('pay_click');
    else if(/t\.me\//.test(h))goal('telegram');
    else if(/instagram\.com/.test(h))goal('instagram');
    else if(/consultation\.html/.test(h))goal('consult_click');
    else if(a.id==='dg-go')goal('test_done');
  },true);
  document.addEventListener('submit',e=>{const f=e.target;if(f.classList.contains('lead'))goal('lead_form');else if(f.classList.contains('sub'))goal('subscribe')},true);
  let c=null;try{c=localStorage.getItem('ck')}catch(e){}
  if(c==='y')return load();if(c==='n')return;
  const b=document.getElementById('cookie');if(!b)return;b.classList.add('show');
  document.getElementById('ck-yes').onclick=()=>{try{localStorage.setItem('ck','y')}catch(e){}b.classList.remove('show');load()};
  document.getElementById('ck-no').onclick=()=>{try{localStorage.setItem('ck','n')}catch(e){}b.classList.remove('show')};
})();

/* ===== reveal on scroll + counters ===== */
(function(){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els=document.querySelectorAll('main section .sec-head, main section .grid3, main section .grid2, main section .steps, main section .stages, main section .plans, main section .pains, main section .feat, main section .mods, main section .about, main section .split, main section .vgal, main section .ptools, main section .faq, .duo, .arr');
  if(reduce||!('IntersectionObserver' in window)){document.documentElement.classList.remove('js');return}
  els.forEach(e=>e.classList.add('rv'));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  els.forEach(e=>io.observe(e));
  const fmt=n=>String(n);
  const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,end=+el.dataset.count,suf=el.textContent.replace(/[\d\s]/g,'');const t0=performance.now(),D=1100;
    (function f(t){const k=Math.min(1,(t-t0)/D),v=Math.round(end*(1-Math.pow(1-k,3)));el.textContent=fmt(v)+suf;if(k<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
  document.querySelectorAll('[data-count]').forEach(e=>co.observe(e));
})();

/* ===== subscription forms → Apps Script → Brevo ===== */
(function(){
  const EP='https://script.google.com/macros/s/AKfycbzQqop_u3FVb33QxCITSoai37GNxj8PMYvqQ8omMGQMal8Tq1ufSlR_Yniip08xgKqT-A/exec';
  document.querySelectorAll('form.sub').forEach(F=>F.addEventListener('submit',async e=>{
    e.preventDefault();if(F.website&&F.website.value)return;
    const em=F.email.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){F.email.focus();F.email.setCustomValidity('Check email');F.email.reportValidity();F.email.setCustomValidity('');return}
    const b=F.querySelector('button');b.disabled=true;
    try{const ts=await tsToken(F);await fetch(EP,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({ts,type:'subscribe',list:+F.dataset.list,email:em,name:F.name&&F.name.value?F.name.value.trim():'',page:location.href})})}catch(x){}
    F.classList.add('done');b.disabled=false;F.reset();
  }));
})();
