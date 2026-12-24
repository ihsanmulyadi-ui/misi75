/* ============================================================
   TIMER PANDUAN — memandu gerakan, ganti sisi, istirahat,
   satu sesi penuh, dan panduan napas. Dengan suara (TTS).
   ============================================================ */
(function(){
/* setelan timer (bisa diubah di Profil) */
const DEF={rest:60,restBack:30,restStretch:15,restEx:45,tempo:1};
function cfg(){return Object.assign({},DEF,(typeof S!=='undefined'&&S&&S.timer)||{})}

/* fase per repetisi: [nama, detik, pose]. Pose: AB = ke posisi akhir, B = tahan, BA = kembali */
const TEMPO={
  default:[['TURUN',2,'AB'],['NAIK',2,'BA']],
  pushup:[['TURUN',2,'AB'],['DORONG',2,'BA']],
  row1:[['TARIK',2,'AB'],['TURUNKAN',2,'BA']], rowcs:[['TARIK',2,'AB'],['TURUNKAN',2,'BA']],
  floorpress:[['DORONG',2,'AB'],['TURUNKAN',2,'BA']],
  bridge:[['ANGKAT',2,'AB'],['TAHAN',2,'B'],['TURUN',2,'BA']],
  calf:[['JINJIT',2,'AB'],['TAHAN',1,'B'],['TURUN',2,'BA']],
  stepup:[['NAIK',2,'AB'],['TURUN',2,'BA']],
  deadbug:[['JULURKAN',3,'AB'],['KEMBALI',2,'BA']],
  catcamel:[['LENGKUNG ATAS',4,'AB'],['LENGKUNG BAWAH',4,'BA']],
};
const ALTERNATE=['birddog','deadbug'];
const LOOP=['carry','tread','walkeasy','swim'];
const STRETCH=['hipflex','fig4','catcamel'];

/* ubah teks dosis ("6-4-2 rep, tahan 8 dtk", "3x10 per kaki", "20 mnt") jadi rencana */
function parseDose(str){
  if(!str||str==='—')return null;
  const side=/per sisi|\/sisi|per kaki/.test(str), word=/kaki/.test(str)?'KAKI':'SISI';
  let m;
  if(m=/^(\d+)-(\d+)-(\d+) rep.*tahan (\d+) dtk/.exec(str))return{type:'hold',reps:[+m[1],+m[2],+m[3]],hold:+m[4],side,word};
  if(m=/^(\d+)x\s*(\d+)(?:-\d+)? dtk/.exec(str))return{type:'time',sets:+m[1],sec:+m[2],side,word};
  if(m=/^(\d+)x\s*(\d+)(?:-(\d+))?/.exec(str))return{type:'reps',sets:+m[1],n:+m[2],max:+m[3]||0,side,word};
  if(m=/^(\d+)(?:-\d+)? mnt/.exec(str))return{type:'time',sets:1,sec:+m[1]*60,side:false,word};
  return null;
}
function nSetsOf(p){return p.type==='hold'?p.reps.length:p.sets}

/* langkah-langkah satu gerakan, mulai dari set ke-fromSet */
function buildSteps(id,dose,fromSet,opt){
  opt=opt||{};
  const p=parseDose(dose); if(!p)return[];
  const C=cfg(), tp=v=>Math.max(1,Math.round(v*C.tempo));
  const nSets=nSetsOf(p);
  const rest=BACK_CARE.includes(id)?C.restBack:STRETCH.includes(id)?C.restStretch:C.rest;
  const out=[];
  const push=o=>out.push(Object.assign({id},o));
  push({kind:'prep',label:'BERSIAP',sub:opt.prepSub||'Ambil posisi awal',dur:opt.prep||8,set:fromSet,anim:'A'});
  const sides=['KIRI','KANAN'];
  for(let s=fromSet;s<nSets;s++){
    const add=(kind,label,sub,dur,anim)=>push({kind,label,sub,dur,set:s,anim});
    const head=nSets>1?`Set ${s+1}/${nSets}`:'';
    const join=(...a)=>a.filter(Boolean).join(' · ');
    if(id==='breath'){
      const cycles=Math.max(1,Math.round(p.sec/10));
      for(let c=1;c<=cycles;c++){
        add('inhale','TARIK NAPAS','Lewat hidung, perut mengembang · '+c+'/'+cycles,4,'AB');
        add('exhale','HEMBUSKAN','Pelan lewat mulut · '+c+'/'+cycles,6,'BA');
      }
    }else if(p.type==='time'){
      (p.side?sides:['']).forEach((sd,i)=>{
        if(i)add('switch','GANTI '+p.word,'Pindah ke '+p.word.toLowerCase()+' kanan',6,'A');
        add('work',LOOP.includes(id)?'LAKUKAN':'TAHAN',join(head,sd&&p.word+' '+sd),p.sec,LOOP.includes(id)?'loop':'hold');
      });
    }else if(p.type==='hold'){
      const n=p.reps[s];
      for(let r=1;r<=n;r++){
        const passes=(p.side&&ALTERNATE.includes(id))?sides:[''];
        // curl-up: ganti kaki yang ditekuk di tengah set
        if(id==='curlup'&&r===Math.floor(n/2)+1)add('switch','GANTI KAKI','Tukar kaki yang ditekuk',6,'A');
        passes.forEach(sd=>{
          const info=join(head,`Rep ${r}/${n}`,sd&&'Tangan '+sd.toLowerCase());
          add('move','ANGKAT',info,tp(2),'AB'); add('work','TAHAN',info,p.hold,'B'); add('down','TURUN, RILEKS',info,tp(3),'BA');
        });
      }
    }else{
      const tempo=TEMPO[id]||TEMPO.default;
      const alt=p.side&&ALTERNATE.includes(id);
      const groups=(p.side&&!alt)?sides:[''];
      groups.forEach((g,gi)=>{
        if(gi)add('switch','GANTI '+p.word,'Sekarang '+p.word.toLowerCase()+' kanan',8,'A');
        for(let r=1;r<=p.n;r++)(alt?sides:['']).forEach(a=>{
          const info=join(head,`Rep ${r}/${p.n}${p.max?' (boleh sampai '+p.max+')':''}`,g&&p.word+' '+g,a&&'Tangan '+a.toLowerCase());
          tempo.forEach(([lab,d,an],ti)=>add(ti?'down':'move',lab,info,tp(d),an));
        });
      });
    }
    out[out.length-1].endsSet=true;
    if(s<nSets-1)push({kind:'rest',label:'ISTIRAHAT',sub:`Berikutnya: set ${s+2}/${nSets}`+(p.type==='hold'?` · ${p.reps[s+1]} rep`:''),dur:rest,set:s+1,anim:'A'});
  }
  return out;
}

/* set pertama yang belum selesai (untuk melanjutkan) */
function firstOpenSet(id,dose,key){
  const n=setCount(dose);if(!key)return 0;
  const done=(day().sets[key+id]||[]);let f=0;while(f<n&&done[f])f++;
  return f;
}

/* satu sesi penuh: semua gerakan berurutan, jeda antar gerakan */
function buildSession(list,key){
  const C=cfg(),items=[];
  list.forEach(id=>{
    const dose=setsOf(id,today());if(!parseDose(dose))return;
    const from=firstOpenSet(id,dose,key);if(from>=setCount(dose))return;
    items.push({id,dose,from});
  });
  let out=[];
  items.forEach((it,i)=>{
    const st=buildSteps(it.id,it.dose,it.from,{prep:i?5:8,prepSub:'Gerakan '+(i+1)+'/'+items.length+' · '+EX[it.id].n});
    st.forEach(s=>{s.ex=i;s.exN=items.length;s.dose=it.dose});
    if(i){
      out.push({id:it.id,kind:'rest',label:'GERAKAN BERIKUTNYA',sub:EX[it.id].n+' · '+it.dose,dur:C.restEx,set:it.from,anim:'A',ex:i,exN:items.length,dose:it.dose,nextEx:true});
    }
    out=out.concat(st);
  });
  return out;
}

/* ---------- bunyi, getar, layar tetap menyala ---------- */
let AC=null, lock=null;
/* mode suara: voice = suara + bip, beep = bip saja, off = senyap */
const MODES=['voice','beep','off'], MODE_TXT={voice:'SUARA',beep:'BIP',off:'SENYAP'};
let mode='voice';
try{const m=localStorage.getItem('misi75_sound');if(MODES.includes(m))mode=m}catch(e){}
function canSpeak(){
  try{if(window.Android&&Android.canSpeak)return Android.canSpeak()}catch(e){}
  if(window.Android||!window.speechSynthesis)return false;
  const v=speechSynthesis.getVoices();
  return !v.length||v.some(x=>/^(id|in)([-_]|$)/i.test(x.lang));
}
function hush(){
  try{if(window.Android&&Android.stopSpeak){Android.stopSpeak();return}}catch(e){}
  try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}
}
function say(txt){
  if(mode!=='voice'||!txt||!canSpeak())return false;
  try{
    if(window.Android&&Android.speak){Android.speak(txt);return true}
    const u=new SpeechSynthesisUtterance(txt);u.lang='id-ID';u.rate=1.1;
    const v=speechSynthesis.getVoices().find(x=>/^(id|in)([-_]|$)/i.test(x.lang));if(v)u.voice=v;
    speechSynthesis.cancel();speechSynthesis.speak(u);return true;
  }catch(e){return false}
}
const MOVING=['carry','tread','walkeasy','swim','breath','restpos'];
const exName=id=>EX[id].n.replace(/[→()/]/g,' ');
/* kalimat yang diucapkan di awal tiap langkah */
function phrase(id,s){
  const low=s.label.toLowerCase().replace(',',''), side=(/(Tangan (?:kiri|kanan))/.exec(s.sub)||[])[1], rep=(/Rep (\d+)/.exec(s.sub)||[])[1];
  const lr=/(SISI|KAKI) (KIRI|KANAN)/.exec(s.sub);
  if(s.kind==='prep')return 'Bersiap. '+exName(id)+'. Ambil posisi awal.';
  if(s.nextEx)return 'Istirahat '+s.dur+' detik. Berikutnya, '+exName(id)+'.';
  if(s.kind==='rest')return 'Istirahat '+s.dur+' detik.';
  if(s.kind==='switch')return low+'. '+s.sub+'.';
  if(s.kind==='inhale')return 'Tarik';
  if(s.kind==='exhale')return 'Hembuskan';
  if(s.kind==='work'&&s.label!=='TAHAN')return 'Mulai'+(lr?', '+lr[0].toLowerCase():'');
  if(s.kind==='work'&&s.anim==='hold')return 'Tahan'+(lr?', '+lr[0].toLowerCase():'');
  if(s.kind==='move')return side?side+', '+low:rep+', '+low;
  return low;
}
function beep(f,d){
  if(mode==='off'||!AC)return;
  const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
  o.frequency.value=f;o.type='square';g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);
}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function keepOn(on){
  try{if(window.Android&&Android.keepOn){Android.keepOn(on);return}}catch(e){}
  try{
    if(on&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>lock=l,()=>{});
    else if(lock){lock.release();lock=null}
  }catch(e){}
}

/* ---------- jalannya timer ---------- */
let T=null;
const COL={prep:'var(--cyan)',move:'var(--gold)',work:'var(--grn)',down:'var(--blu)',switch:'var(--org)',rest:'var(--pur)',inhale:'var(--cyan)',exhale:'var(--blu)'};
const mmss=s=>s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):String(s);
const el=id=>document.getElementById(id);
const fig=id=>typeof figHTML==='function'?figHTML(id,true):figSVG(id);

/* buka timer untuk satu gerakan */
function open(id,dose,key){
  const steps=buildSteps(id,dose,firstOpenSet(id,dose,key)%Math.max(1,setCount(dose)));
  start(steps,{key,title:EX[id].n,dose});
}
/* buka timer untuk satu sesi penuh */
function openSession(list,key,title,onDone){
  const steps=buildSession(list,key);
  if(!steps.length){toast('SEMUA SET SUDAH SELESAI','Tidak ada gerakan yang tersisa');return}
  start(steps,{key,title,session:true,onDone});
}
function start(steps,o){
  if(!steps.length)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}
  close(true);
  const box=document.createElement('div');box.id='tmr';box.className='modal';
  box.innerHTML=`<div class="box">
    <div class="row between"><h2 style="margin:0" id="tmTitle"></h2><button class="btn alt sm" id="tmX">✕</button></div>
    <div class="small muted" id="tmDose"></div>
    <div id="tmFig"></div>
    <div class="tm-label" id="tmLabel"></div>
    <div class="tm-num" id="tmNum"></div>
    <div class="bar"><i id="tmBar"></i></div>
    <div class="tm-sub" id="tmSub"></div>
    <div class="note" id="tmNext"></div>
    <div class="grid3" style="margin-top:12px">
      <button class="btn alt" id="tmSkip">LEWATI ▶▶</button>
      <button class="btn" id="tmPause">JEDA</button>
      <button class="btn alt" id="tmSound">${MODE_TXT[mode]}</button>
    </div>
    <button class="btn alt hide" id="tmPlus" style="margin-top:10px">+15 DETIK</button>
    ${o.session?'<button class="btn alt sm" id="tmSkipEx" style="margin-top:10px;width:100%">LEWATI GERAKAN INI</button>':''}
  </div>`;
  document.body.appendChild(box);
  T=Object.assign({steps,i:-1,left:0,last:0,total:1,paused:false,iv:0,figId:null},o);
  el('tmX').onclick=()=>close();
  el('tmPause').onclick=()=>setPause(!T.paused);
  el('tmSkip').onclick=()=>next();
  el('tmSound').onclick=()=>{
    mode=MODES[(MODES.indexOf(mode)+1)%3];el('tmSound').textContent=MODE_TXT[mode];
    try{localStorage.setItem('misi75_sound',mode)}catch(e){}
    if(mode==='voice'){if(!say('Suara aktif'))toast('SUARA BELUM TERSEDIA','Pasang suara Bahasa Indonesia di setelan Text-to-speech HP. Sementara memakai bip.')}else hush();
  };
  el('tmPlus').onclick=()=>{T.left+=15000;T.total+=15000;draw()};
  if(el('tmSkipEx'))el('tmSkipEx').onclick=()=>{
    const cur=T.steps[T.i].ex;let j=T.i;
    while(j+1<T.steps.length&&T.steps[j+1].ex===cur)j++;
    T.i=j;T.skipMark=true;next();
  };
  keepOn(true);next();
  T.iv=setInterval(tick,100);
}
function setPause(p){
  if(!T||T.i>=T.steps.length)return;
  if(p){T.left-=Date.now()-T.last}
  T.paused=p;T.last=Date.now();if(p)hush();el('tmPause').textContent=p?'LANJUT':'JEDA';
}
function tick(){
  if(!T||T.paused)return;
  const now=Date.now(),before=Math.ceil(T.left/1000);
  T.left-=now-T.last;T.last=now;
  if(T.left<=0){next();return}
  const after=Math.ceil(T.left/1000),s=T.steps[T.i],k=s.kind;
  if(after!==before){
    if(after<=3&&(k==='prep'||k==='rest'||k==='switch'||(k==='work'&&T.total>=8000))){if(!say(['','satu','dua','tiga'][after]))beep(660,.08)}
    else if(k==='rest'&&after===10&&T.total>=20000)say('Sepuluh detik lagi. '+s.sub.replace('/',' dari ').replace(' · ',', ').replace('rep','repetisi'));
    else if(k==='work'&&T.total>=120000&&after===Math.round(T.total/2000))say('Sudah setengah jalan');
    else if(k==='work'&&T.total>=120000&&after===60)say('Sisa satu menit');
    draw();
  }else el('tmBar').style.width=(100-100*T.left/T.total)+'%';
}
function markSet(st){
  if(!st||!T.key)return;
  const b=document.querySelector(`[data-set="${T.key+st.id}"][data-i="${st.set}"]`);
  if(b&&!b.classList.contains('on'))b.click();
  else if(!b){ // kartu tidak terlihat: catat langsung
    const x=day(),k=T.key+st.id,n=setCount(setsOf(st.id,today()));
    x.sets[k]=x.sets[k]||Array(n).fill(false);x.sets[k][st.set]=true;save();
  }
}
function next(){
  const prev=T.steps[T.i];
  if(prev&&prev.endsSet&&!T.skipMark)markSet(prev);
  T.skipMark=false;
  T.i++;
  if(T.i>=T.steps.length)return finish();
  const s=T.steps[T.i];
  T.left=T.total=s.dur*1000;T.last=Date.now();
  beep(s.kind==='work'?1040:s.kind==='rest'?440:780,s.kind==='rest'?.5:.18);
  say(phrase(s.id,s));
  buzz(s.kind==='work'||s.kind==='rest'?250:90);
  draw();
}
function draw(){
  const s=T.steps[T.i],n=T.steps[T.i+1];
  if(T.figId!==s.id){
    T.figId=s.id;
    el('tmTitle').textContent='► '+(T.session?EX[s.id].n:T.title).toUpperCase();
    el('tmDose').textContent=(T.session?`Gerakan ${s.ex+1}/${s.exN} · ${s.dose}`:T.dose)+(T.session?' · '+T.title:'');
    el('tmFig').innerHTML=fig(s.id);
  }
  el('tmLabel').textContent=s.label;el('tmLabel').style.color=COL[s.kind];
  el('tmNum').textContent=mmss(Math.ceil(T.left/1000));
  el('tmSub').textContent=s.sub;
  el('tmBar').style.background=COL[s.kind];el('tmBar').style.width=(100-100*T.left/T.total)+'%';
  el('tmNext').textContent=n?('Lalu: '+(n.ex!==s.ex&&n.nextEx?'jeda, lalu '+EX[n.id].n:n.label)+' ('+mmss(n.dur)+(n.dur>=60?'':' dtk')+')'):'Lalu: selesai';
  el('tmPlus').classList.toggle('hide',s.kind!=='rest');
}
function finish(){
  clearInterval(T.iv);keepOn(false);T.done=true;
  beep(1040,.15);setTimeout(()=>beep(1300,.4),180);buzz([200,100,300]);say(T.session?'Sesi selesai. Kerja bagus!':'Selesai. Kerja bagus!');
  el('tmLabel').textContent=T.session?'SESI SELESAI ✦':'SELESAI ✦';el('tmLabel').style.color='var(--gold)';
  el('tmNum').textContent='✓';el('tmSub').textContent=T.session?'Semua gerakan sesi ini tuntas':'Semua set gerakan ini tuntas';
  el('tmNext').textContent='';el('tmBar').style.width='100%';
  ['tmSkip','tmSound','tmPlus','tmSkipEx'].forEach(x=>el(x)&&el(x).classList.add('hide'));
  const cb=T.onDone;
  el('tmPause').textContent=cb?'CEK NYERI ▶':'TUTUP';
  el('tmPause').onclick=()=>{close();if(cb)cb()};
}
function close(silent){
  if(!T)return;clearInterval(T.iv);keepOn(false);hush();T=null;
  const b=el('tmr');if(b)b.remove();
  if(!silent&&!modalOpen())renderAll();
}
/* posisi animasi 0 (awal) … 1 (akhir) untuk figur 3D yang mengikuti timer */
function poseT(){
  if(!T||T.i<0||T.done||T.i>=T.steps.length)return 0;
  const s=T.steps[T.i],el=T.total-T.left+(T.paused?0:Date.now()-T.last),f=Math.min(1,Math.max(0,el/T.total));
  const ease=x=>x<.5?2*x*x:1-2*(1-x)*(1-x);
  switch(s.anim){
    case'B':return 1;
    case'AB':return ease(f);
    case'BA':return 1-ease(f);
    case'hold':return ease(Math.min(1,el/1500));
    case'loop':{const per=s.id==='swim'?1800:s.id==='tread'?1100:1300;return .5-.5*Math.cos(2*Math.PI*el/per)}
    default:return 0;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-timer]');
  if(b)open(b.dataset.timer,b.dataset.dose,b.dataset.key);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&T&&!T.done)setPause(true)});
window.TIMER={open,openSession,close,isOpen:()=>!!T,parseDose,buildSteps,buildSession,phrase,poseT,DEF};
})();
