/* ===== KORSUN Rhythm & Groove trainer (public) — needs kcore.js ===== */
(function(){
const R=document.getElementById('rg-app');if(!R)return;R.classList.add('kl','rgx');
const VOICE={k:'Бочка',s:'Малый',g:'Ghost',h:'Хэт',o:'Открытый хэт',c:'Удар'};
/* ---------- scheduler ---------- */
let RUN=null;
function stopAll(){if(RUN){RUN.stop();RUN=null}}
/* rows: {k:[0/1..],s:[0,1,2(ghost)],h:[...],o:[...],c:[...]} steps per bar = rows.len; opts {bpm,bars,countIn,loop,swing,onStep,onEnd} */
function play(rows,o){stopAll();const a=ac(),bpm=o.bpm||90,spb=60/bpm,steps=(Object.values(rows)[0]||[]).length||16,sub=steps/4,stepDur=spb/sub;
 const ci=o.countIn?4:0;let t=a.currentTime+.12,i=-ci*sub,cancel=false,timers=[];const total=(o.bars||1)*steps;
 const swingT=(idx)=>{const s=o.swing||.5;if(sub===4&&idx%2===1)return (s-.5)*2*stepDur;if(sub===2&&idx%2===1)return (s-.5)*2*stepDur;return 0};
 function sched(){if(cancel)return;while(t<a.currentTime+.2){if(i<0){if(i%sub===0)click(t,i===-ci*sub)}else{const st=i%steps,off=swingT(st);
    if(rows.k&&rows.k[st])drum('k',t+off);if(rows.s&&rows.s[st])drum('s',t+off,rows.s[st]===2?.28:1);if(rows.c&&rows.c[st])drum('s',t+off,.95);
    if(rows.h&&rows.h[st])drum('h',t+off,st%sub===0?.9:.6);if(rows.o&&rows.o[st])openHat(t+off);
    if(o.metro&&st%sub===0)click(t,st===0);const tt=t+off,ii=i;timers.push(setTimeout(()=>{!cancel&&o.onStep&&o.onStep(ii%steps)},Math.max(0,(tt-a.currentTime)*1000)))}
   t+=stepDur;i++;if(i>=total){if(o.loop){i=0}else{const end=t;timers.push(setTimeout(()=>{if(!cancel){o.onStep&&o.onStep(-1);o.onEnd&&o.onEnd();RUN=null}},Math.max(0,(end-a.currentTime)*1000)));clearInterval(iv);return}}}}
 const iv=setInterval(sched,25);sched();RUN={stop(){cancel=true;clearInterval(iv);timers.forEach(clearTimeout);o.onStep&&o.onStep(-1)}};return RUN}
function openHat(t){const a=ac(),s=a.createBufferSource();s.buffer=noiseBuf(.6);const f=a.createBiquadFilter(),g=a.createGain();f.type='highpass';f.frequency.value=6000;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);s.connect(f).connect(g).connect(MASTER);s.start(t);s.stop(t+.4)}

/* ---------- grid editor ---------- */
/* spec: [{key,label,states:2|3}] ; steps */
function gridEd(spec,steps,onChange){const el=h('div',{class:'rgg'});const val={};spec.forEach(r=>val[r.key]=Array(steps).fill(0));const cells={};
 const head=h('div',{class:'rgr hd'},h('span',{class:'rl'},'Доля'));for(let i=0;i<steps;i++)head.append(h('i',{class:i%(steps/4)===0?'b':''},i%(steps/4)===0?String(i/(steps/4)+1):(steps===16?['','е','и','а'][i%4]:'и')));el.append(head);
 spec.forEach(r=>{const row=h('div',{class:'rgr'},h('span',{class:'rl'},r.label));cells[r.key]=[];for(let i=0;i<steps;i++){const b=h('button',{type:'button',class:'c'+(i%(steps/4)===0?' b':''),'aria-label':r.label+' '+(i+1)});
   b.onclick=()=>{val[r.key][i]=(val[r.key][i]+1)%(r.states||2);paint();el.classList.remove('checked');onChange&&onChange()};cells[r.key].push(b);row.append(b)}el.append(row)});
 function paint(){spec.forEach(r=>cells[r.key].forEach((b,i)=>{b.classList.toggle('on',val[r.key][i]===1);b.classList.toggle('gh',val[r.key][i]===2)}))}
 el.val=val;el.clear=()=>{spec.forEach(r=>val[r.key].fill(0));paint();el.querySelectorAll('.ok,.bad,.miss').forEach(x=>x.classList.remove('ok','bad','miss'))};
 el.step=i=>{el.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));if(i>=0)spec.forEach(r=>cells[r.key][i].classList.add('now'))};
 el.check=target=>{let hit=0,tot=0,extra=0;spec.forEach(r=>cells[r.key].forEach((b,i)=>{const t=target[r.key]?target[r.key][i]:0,v=val[r.key][i];b.classList.remove('ok','bad','miss');if(t)tot++;
   if(t&&v===t){hit++;b.classList.add('ok')}else if(t&&v!==t){b.classList.add(v?'bad':'miss')}else if(v){extra++;b.classList.add('bad')}}));el.classList.add('checked');return {hit,tot,extra,exact:hit===tot&&extra===0}};
 el.set=target=>{spec.forEach(r=>{for(let i=0;i<steps;i++)val[r.key][i]=target[r.key]?target[r.key][i]:0});paint()};return el}

/* ---------- shared controls ---------- */
function tempoCtl(def,min=60,max=140){const w=h('div',{class:'rng'});w.innerHTML=`Темп <input type="range" min="${min}" max="${max}" value="${def}"><b>${def} BPM</b>`;const i=$('input',w);i.oninput=()=>{$('b',w).textContent=i.value+' BPM';stopAll()};w.get=()=>+i.value;return w}
function head(t,p){return h('div',{class:'wh'},h('div',{},h('h4',{},t),h('p',{},p)),h('div',{class:'sc'}))}
function scoreBox(box,id){const r=ST.m[id]||{r:0,t:0,s:0};$('.sc',box).innerHTML=`<b>${r.r}</b>/${r.t}<small>серия ${r.s}</small>`}

/* ---------- generators ---------- */
const CELLS={1:[[1,0,0,0],[1,0,1,0],[0,0,0,0],[1,0,1,0]],2:[[1,0,0,0],[1,0,1,0],[1,1,1,1],[1,0,1,1],[1,1,1,0],[0,0,1,0]],3:[[1,0,1,0],[1,1,1,1],[1,0,1,1],[1,1,1,0],[1,0,0,1],[1,1,0,1],[0,1,1,1],[0,0,1,0],[0,1,0,1]]};
function genLine(lv,bars){const out=[];for(let b=0;b<bars;b++)for(let q=0;q<4;q++){let c=pick(CELLS[lv]);if(b===0&&q===0&&!c[0])c=[1,0,c[2],c[3]];out.push(...c)}return out}
function genGroove(lv){const k=Array(16).fill(0),s=Array(16).fill(0),hh=Array(16).fill(0),o=Array(16).fill(0);k[0]=1;s[4]=1;s[12]=1;
 if(lv===1){k[8]=1;if(rnd(2))k[pick([6,10,14])]=1;for(let i=0;i<16;i+=2)hh[i]=1}
 else if(lv===2){k[pick([8,10])]=1;shuffle([3,6,7,10,11,14]).slice(0,1+rnd(2)).forEach(i=>k[i]=1);const hm=rnd(3);for(let i=0;i<16;i++)hh[i]=hm===0?(i%2===0?1:0):hm===1?1:(i%4===2?1:0)}
 else{shuffle([3,6,7,8,10,11,14]).slice(0,2+rnd(2)).forEach(i=>k[i]=1);shuffle([2,6,7,9,10,14,15].filter(i=>!k[i])).slice(0,2).forEach(i=>s[i]=2);for(let i=0;i<16;i+=2)hh[i]=1;if(rnd(2)){const p=pick([6,14]);hh[p]=0;o[p]=1}}
 k.forEach((v,i)=>{if(v&&s[i]===1)k[i]=0});return {k,s,h:hh,o}}

/* ===== 1. rhythm dictation ===== */
function modDict(){const box=h('div',{class:'w'});const id='rg-dict';box.append(head('Ритмический диктант','Сначала такт счёта, потом ритм. Отметьте на сетке все удары. Каждая доля — четыре клетки-шестнадцатые: раз, е, и, а. Слушать можно сколько угодно.'));
 const S={lv:1,bars:1};const set=h('div',{class:'set'});const segs=[['lv','Уровень',[[1,'четверти и восьмые'],[2,'+ шестнадцатые'],[3,'+ синкопы и пунктир']]],['bars','Длина',[[1,'1 такт'],[2,'2 такта']]]];
 segs.forEach(([k,l,o])=>{const g=h('div',{class:'seg'},h('span',{},l));o.forEach(([v,t])=>{const b=h('button',{class:v===S[k]?'on':'',onclick:()=>{S[k]=v;$$('button',g).forEach(x=>x.classList.toggle('on',x===b));next()}},t);g.append(b)});set.append(g)});
 const tc=tempoCtl(80);const wrap=h('div',{class:'rgw'}),fb=h('p',{class:'kfb'},' ');let tgt,ed;
 const bListen=h('button',{class:'btn fill sm',onclick:()=>play({c:tgt},{bpm:tc.get(),bars:1,countIn:true,metro:true,onStep:i=>ed.step(i)})},'▶ Слушать');
 const bLoop=h('button',{class:'btn line sm',onclick:()=>play({c:tgt},{bpm:tc.get(),countIn:true,metro:true,loop:true,onStep:i=>ed.step(i)})},'⟳ По кругу');
 const bMine=h('button',{class:'btn line sm',onclick:()=>play({c:ed.val.c},{bpm:tc.get(),countIn:false,metro:true,onStep:i=>ed.step(i)})},'▶ Мой ответ');
 const bStop=h('button',{class:'btn line sm',onclick:stopAll},'■ Стоп');
 const bChk=h('button',{class:'btn fill sm',onclick:()=>{stopAll();const r=ed.check({c:tgt});mark(id,r.exact);scoreBox(box,id);fb.className='kfb '+(r.exact?'good':'badc');fb.textContent=r.exact?'Верно, ритм записан точно.':`Совпало ${r.hit} из ${r.tot}. Зелёные клетки верные, красные лишние или пропущенные. Исправьте и проверьте ещё раз.`}},'Проверить');
 const bShow=h('button',{class:'btn line sm',onclick:()=>{ed.set({c:tgt});ed.check({c:tgt});fb.textContent='Правильный ответ показан.'}},'Показать ответ');
 const bNext=h('button',{class:'btn line sm',onclick:()=>next()},'Новое задание →');
 function next(){stopAll();tgt=genLine(S.lv,S.bars);wrap.innerHTML='';ed=gridEd([{key:'c',label:'Ритм'}],16*S.bars);wrap.append(ed);fb.className='kfb';fb.textContent='Нажмите «Слушать».';
  bListen.onclick=()=>play({c:tgt},{bpm:tc.get(),bars:1,countIn:true,metro:true,onStep:i=>ed.step(i)})}
 box.append(set,tc,wrap,h('div',{class:'ctl'},bListen,bLoop,bMine,bStop),h('div',{class:'ctl'},bChk,bShow,bNext),fb);next();scoreBox(box,id);return box}

/* ===== 2. drum groove ===== */
function modGroove(){const box=h('div',{class:'w'});const id='rg-groove';box.append(head('Барабанный грув','Восстановите бит по слоям: сначала бочка, потом малый, потом хэт. На третьем уровне есть тихие удары малого (ghost notes): нажмите клетку малого второй раз, чтобы сделать удар тихим.'));
 const S={lv:1};const set=h('div',{class:'set'});const g=h('div',{class:'seg'},h('span',{},'Уровень'));[[1,'база'],[2,'синкопы и шестнадцатые'],[3,'ghost notes и открытый хэт']].forEach(([v,t])=>{const b=h('button',{class:v===S.lv?'on':'',onclick:()=>{S.lv=v;$$('button',g).forEach(x=>x.classList.toggle('on',x===b));next()}},t);g.append(b)});set.append(g);
 const tc=tempoCtl(88);const wrap=h('div',{class:'rgw'}),fb=h('p',{class:'kfb'},' ');let tgt,ed;
 const spec=()=>{const s=[{key:'h',label:'Хэт'},{key:'s',label:'Малый',states:S.lv===3?3:2},{key:'k',label:'Бочка'}];if(S.lv===3)s.unshift({key:'o',label:'Откр. хэт'});return s};
 const solo=h('div',{class:'seg'},h('span',{},'Слушать'));[['all','всё'],['k','бочку'],['s','малый'],['h','хэт']].forEach(([v,t])=>solo.append(h('button',{class:v==='all'?'on':'',onclick:e=>{$$('button',solo).forEach(x=>x.classList.toggle('on',x===e.currentTarget));const r=v==='all'?tgt:{[v]:tgt[v],...(v==='h'?{o:tgt.o}:{})};play(r,{bpm:tc.get(),bars:2,countIn:true,onStep:i=>ed.step(i)})}},t)));
 const bL=h('button',{class:'btn fill sm',onclick:()=>play(tgt,{bpm:tc.get(),bars:2,countIn:true,onStep:i=>ed.step(i)})},'▶ Слушать');
 const bLoop=h('button',{class:'btn line sm',onclick:()=>play(tgt,{bpm:tc.get(),countIn:true,loop:true,onStep:i=>ed.step(i)})},'⟳ По кругу');
 const bM=h('button',{class:'btn line sm',onclick:()=>play(ed.val,{bpm:tc.get(),bars:2,countIn:false,onStep:i=>ed.step(i)})},'▶ Мой бит');
 const bChk=h('button',{class:'btn fill sm',onclick:()=>{stopAll();const r=ed.check(tgt);mark(id,r.exact);scoreBox(box,id);fb.className='kfb '+(r.exact?'good':'badc');fb.textContent=r.exact?'Верно, бит собран точно.':`Совпало ${r.hit} из ${r.tot} ударов, лишних ${r.extra}. Послушайте слои по отдельности.`}},'Проверить');
 const bShow=h('button',{class:'btn line sm',onclick:()=>{ed.set(tgt);ed.check(tgt);fb.textContent='Правильный бит показан.'}},'Показать ответ');
 function next(){stopAll();tgt=genGroove(S.lv);wrap.innerHTML='';ed=gridEd(spec(),16);wrap.append(ed);fb.className='kfb';fb.textContent='Нажмите «Слушать». Можно включить слои по отдельности.'}
 box.append(set,tc,h('div',{class:'set'},solo),wrap,h('div',{class:'ctl'},bL,bLoop,bM,h('button',{class:'btn line sm',onclick:stopAll},'■ Стоп')),h('div',{class:'ctl'},bChk,bShow,h('button',{class:'btn line sm',onclick:next},'Новый бит →')),fb);next();scoreBox(box,id);return box}

/* ===== 3. swing ===== */
function modSwing(){const id='rg-swing';return quiz({id,title:'Свинг на слух',hint:'В свинге вторая восьмая каждой доли запаздывает. 50% — ровно, около 66% — классический триольный свинг, 75% — пунктир.',
 settings:[{key:'lv',label:'Задача',def:1,opts:[[1,'прямо или свинг'],[2,'сколько процентов']]}],
 gen(S){const set=S.lv==1?[50,66]:[50,58,66,75];const v=pick(set);const hh=Array(8).fill(1),k=[1,0,0,0,1,0,0,0],s=[0,0,1,0,0,0,1,0];
  return {play:()=>play({k,s,h:hh},{bpm:96,bars:2,swing:v/100}),prompt:'Два такта бита.',options:S.lv==1?['Прямо (straight)','Свинг']:set.map(x=>x+'%'),answer:set.indexOf(v),explain:v===50?'Восьмые ровные.':`Свинг ${v}%: вторая восьмая сдвинута.`}}})}

/* ===== 4. tap test ===== */
function modTap(){const box=h('div',{class:'w'});const id='rg-tap';box.append(head('Тап-тест: попадание в долю','Звучит метроном. После такта счёта отстучите 16 раз: пробелом, клавишей или большой кнопкой. Тренажёр покажет, насколько вы спешите или запаздываете и насколько ровно держите темп. Bluetooth-наушники добавляют задержку, лучше проводные или динамики.'));
 const S={m:'q'};const g=h('div',{class:'seg'},h('span',{},'Куда стучать'));[['q','на доли'],['e','на «и» (между долями)'],['s','шестнадцатыми']].forEach(([v,t])=>{const b=h('button',{class:v===S.m?'on':'',onclick:()=>{S.m=v;$$('button',g).forEach(x=>x.classList.toggle('on',x===b))}},t);g.append(b)});
 const tc=tempoCtl(90,60,160);const pad=h('button',{class:'tap',type:'button'},'Стук');const out=h('div',{class:'tapout'}),fb=h('p',{class:'kfb'},' ');let st=null;
 const go=h('button',{class:'btn fill sm',onclick:start},'▶ Начать');
 function start(){stopAll();const a=ac(),bpm=tc.get(),spb=60/bpm,t0=a.currentTime+.15+4*spb;const need=16;const step=S.m==='s'?spb/4:spb;const off=S.m==='e'?spb/2:0;
  st={t0,step,off,taps:[],need};const beats=Math.ceil((need*step+off)/spb)+2;for(let i=-4;i<beats;i++)click(t0+i*spb,i%4===0);fb.textContent='Слушайте такт счёта и начинайте стучать.';out.innerHTML='';pad.focus();
  setTimeout(()=>{if(st&&st.taps.length<need)finish()},(4*spb+beats*spb+.5)*1000)}
 function tap(){if(!st)return;const a=ac();const lat=(a.outputLatency||0)+(a.baseLatency||0);const t=a.currentTime-lat-st.t0-st.off;if(t<-st.step/2)return;const n=Math.round(t/st.step);const dev=(t-n*st.step)*1000;st.taps.push(dev);pad.classList.add('hit');setTimeout(()=>pad.classList.remove('hit'),90);
  out.innerHTML=`<span>${st.taps.length} / ${st.need}</span>`;if(st.taps.length>=st.need)finish()}
 function finish(){const d=st.taps;st=null;if(d.length<4){fb.textContent='Слишком мало ударов, попробуйте ещё раз.';return}const mean=d.reduce((a,b)=>a+b,0)/d.length,sd=Math.sqrt(d.reduce((a,b)=>a+(b-mean)**2,0)/d.length),abs=d.reduce((a,b)=>a+Math.abs(b),0)/d.length;
  const ok=abs<25&&sd<25;mark(id,ok);scoreBox(box,id);
  out.innerHTML=`<div class="tapbars">${d.map(x=>{const H=Math.min(48,Math.abs(x)/2)+2;return `<i style="height:${H}px;transform:translateY(${x<0?H/2:-H/2}px);background:${x<0?'#8fb1e0':'#dcbd82'}" title="${x.toFixed(0)} мс"></i>`}).join('')}</div><p class="taplg"><span style="color:#dcbd82">■ выше линии — запаздываете</span> <span style="color:#8fb1e0">■ ниже — спешите</span></p><div></div>
   <div class="tapst"><span><b>${Math.abs(mean).toFixed(0)} мс</b>${mean<-4?'спешите':mean>4?'запаздываете':'в среднем точно'}</span><span><b>${sd.toFixed(0)} мс</b>разброс</span><span><b>${abs.toFixed(0)} мс</b>среднее отклонение</span></div>`;
  fb.className='kfb '+(ok?'good':'badc');fb.textContent=ok?'Отлично: ровно и точно. Попробуйте темп быстрее или стук на «и».':sd<25?`Вы держите темп ровно, но со сдвигом: в среднем ${mean<0?'спешите':'запаздываете'} на ${Math.abs(mean).toFixed(0)} мс. Если сдвиг всегда одинаковый, часть его может давать задержка звука в устройстве.`:abs<45?'Неплохо. Цель: среднее отклонение и разброс меньше 25 мс.':'Пока заметный разброс. Считайте вслух и стучите расслабленно, не смотрите на экран.'}
 pad.addEventListener('pointerdown',e=>{e.preventDefault();tap()});
 document.addEventListener('keydown',e=>{if(st&&box.isConnected&&!e.repeat&&(e.code==='Space'||e.code==='Enter'||e.key.length===1)){e.preventDefault();tap()}});
 box.append(h('div',{class:'set'},g),tc,h('div',{class:'ctl'},go),pad,out,fb);scoreBox(box,id);return box}

/* ===== 5. polyrhythm ===== */
function modPoly(){const id='rg-poly';const P={'3 : 2':[3,2],'2 : 3':[2,3],'4 : 3':[4,3],'3 : 4':[3,4]};return quiz({id,title:'Полиритмия на слух',hint:'Два слоя звучат одновременно: высокий щелчок и низкий удар. Сколько ударов в верхнем слое на один такт против нижнего?',
 settings:[{key:'lv',label:'Набор',def:1,opts:[[1,'3:2 и 2:3'],[2,'+ 4:3 и 3:4']]}],
 gen(S){const names=S.lv==1?['3 : 2','2 : 3']:Object.keys(P);const n=pick(names),[hi,lo]=P[n];
  const playIt=()=>{stopAll();const a=ac(),bar=2.2,t0=a.currentTime+.1;for(let rep=0;rep<3;rep++){const tb=t0+rep*bar;for(let i=0;i<hi;i++)click(tb+i*bar/hi,i===0);for(let i=0;i<lo;i++)drum('k',tb+i*bar/lo,.8)}};
  return {play:playIt,prompt:'Три такта.',options:names.map(x=>`верх ${x.split(' : ')[0]} против низа ${x.split(' : ')[1]}`),answer:names.indexOf(n),explain:`Верхний слой играет ${hi}, нижний ${lo} удара за такт.`}}})}

/* ---------- layout ---------- */
const TABS=[['dict','Ритмический диктант',modDict],['groove','Барабанный грув',modGroove],['swing','Свинг',modSwing],['tap','Тап-тест',modTap],['poly','Полиритмия',modPoly]];
const bar=h('div',{class:'rgtabs'}),stage=h('div');R.append(bar,stage);
function go(k){stopAll();const t=TABS.find(x=>x[0]===k)||TABS[0];stage.innerHTML='';stage.append(t[2]());$$('button',bar).forEach(b=>{b.classList.toggle('fill',b.dataset.k===t[0]);b.classList.toggle('line',b.dataset.k!==t[0])});history.replaceState(null,'','#'+t[0])}
TABS.forEach(([k,t])=>{const b=h('button',{class:'btn sm line',onclick:()=>go(k)},t);b.dataset.k=k;bar.append(b)});go((location.hash||'').slice(1));
})();
