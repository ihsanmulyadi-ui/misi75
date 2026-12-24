/* ============================================================
   TIMER PANDUAN — memandu gerakan, ganti sisi, dan istirahat
   ============================================================ */
(function(){
const REST_BACK=30, REST_STRENGTH=60, REST_STRETCH=10;
// detik per repetisi untuk gerakan tanpa "tahan": [nama fase, detik]
const TEMPO={
  default:[['TURUN',2],['NAIK',2]],
  pushup:[['TURUN',2],['DORONG',2]],
  row1:[['TARIK',2],['TURUNKAN',2]], rowcs:[['TARIK',2],['TURUNKAN',2]],
  floorpress:[['DORONG',2],['TURUNKAN',2]],
  bridge:[['ANGKAT',2],['TAHAN',2],['TURUN',2]],
  calf:[['JINJIT',2],['TAHAN',1],['TURUN',2]],
  deadbug:[['JULURKAN',3],['KEMBALI',2]],
  catcamel:[['LENGKUNG ATAS',4],['LENGKUNG BAWAH',4]],
};
const ALTERNATE=['birddog','deadbug'];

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

function buildSteps(id,dose,fromSet){
  const p=parseDose(dose); if(!p)return[];
  const nSets=p.type==='hold'?p.reps.length:p.sets;
  const rest=BACK_CARE.includes(id)?REST_BACK:(['hipflex','fig4','catcamel'].includes(id)?REST_STRETCH:REST_STRENGTH);
  const out=[{kind:'prep',label:'BERSIAP',sub:'Ambil posisi awal',dur:8,set:fromSet}];
  const sides=['KIRI','KANAN'];
  for(let s=fromSet;s<nSets;s++){
    const add=(kind,label,sub,dur)=>out.push({kind,label,sub,dur,set:s});
    const head=nSets>1?`Set ${s+1}/${nSets}`:'';
    const join=(...a)=>a.filter(Boolean).join(' · ');
    if(p.type==='time'){
      (p.side?sides:['']).forEach((sd,i)=>{
        if(i)add('switch','GANTI '+p.word,'Pindah ke '+p.word.toLowerCase()+' kanan',6);
        add('work','TAHAN / LAKUKAN',join(head,sd&&p.word+' '+sd),p.sec);
      });
    }else if(p.type==='hold'){
      const n=p.reps[s];
      for(let r=1;r<=n;r++){
        const passes=(p.side&&ALTERNATE.includes(id))?sides:[''];
        // curl-up: ganti kaki yang ditekuk di tengah set
        if(id==='curlup'&&r===Math.floor(n/2)+1)add('switch','GANTI KAKI','Tukar kaki yang ditekuk',6);
        passes.forEach(sd=>{
          const info=join(head,`Rep ${r}/${n}`,sd&&'Tangan '+sd.toLowerCase());
          add('move','ANGKAT',info,2); add('work','TAHAN',info,p.hold); add('down','TURUN, RILEKS',info,3);
        });
      }
    }else{
      const tempo=TEMPO[id]||TEMPO.default;
      const alt=p.side&&ALTERNATE.includes(id);
      const groups=(p.side&&!alt)?sides:[''];
      groups.forEach((g,gi)=>{
        if(gi)add('switch','GANTI '+p.word,'Sekarang '+p.word.toLowerCase()+' kanan',8);
        for(let r=1;r<=p.n;r++)(alt?sides:['']).forEach(a=>{
          const info=join(head,`Rep ${r}/${p.n}${p.max?' (boleh sampai '+p.max+')':''}`,g&&p.word+' '+g,a&&'Tangan '+a.toLowerCase());
          tempo.forEach(([lab,d],ti)=>add(ti?'down':'move',lab,info,d));
        });
      });
    }
    out[out.length-1].endsSet=true;
    if(s<nSets-1)out.push({kind:'rest',label:'ISTIRAHAT',sub:`Berikutnya: set ${s+2}/${nSets}`+(p.type==='hold'?` · ${p.reps[s+1]} rep`:''),dur:rest,set:s+1});
  }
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
/* kalimat yang diucapkan di awal tiap langkah */
function phrase(id,s){
  const low=s.label.toLowerCase().replace(',',''), side=(/(Tangan (?:kiri|kanan))/.exec(s.sub)||[])[1], rep=(/Rep (\d+)/.exec(s.sub)||[])[1];
  if(s.kind==='prep')return 'Bersiap. '+EX[id].n.replace(/[→()]/g,' ')+'. Ambil posisi awal.';
  if(s.kind==='rest')return 'Istirahat '+s.dur+' detik.';
  if(s.kind==='switch')return low+'. '+s.sub+'.';
  if(s.kind==='work'&&s.label!=='TAHAN')return (MOVING.includes(id)?'Mulai':'Tahan')+(/(SISI|KAKI) (KIRI|KANAN)/.test(s.sub)?', '+/(SISI|KAKI) (KIRI|KANAN)/.exec(s.sub)[0].toLowerCase():'');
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
const COL={prep:'var(--cyan)',move:'var(--gold)',work:'var(--grn)',down:'var(--blu)',switch:'var(--org)',rest:'var(--pur)'};
const mmss=s=>s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):String(s);
const el=id=>document.getElementById(id);

function open(id,dose,key){
  let from=0;
  if(key){const done=(day().sets[key+id]||[]);const n=setCount(dose);while(from<n&&done[from])from++;if(from>=n)from=0}
  const steps=buildSteps(id,dose,from); if(!steps.length)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}
  const box=document.createElement('div');box.id='tmr';box.className='modal';
  box.innerHTML=`<div class="box">
    <div class="row between"><h2 style="margin:0">► ${esc(EX[id].n.toUpperCase())}</h2><button class="btn alt sm" id="tmX">✕</button></div>
    <div class="small muted">${esc(dose)}</div>
    ${figSVG(id)}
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
  </div>`;
  document.body.appendChild(box);
  T={id,key,steps,i:-1,left:0,last:0,paused:false,iv:0};
  el('tmX').onclick=close;
  el('tmPause').onclick=()=>setPause(!T.paused);
  el('tmSkip').onclick=()=>next();
  el('tmSound').onclick=()=>{
    mode=MODES[(MODES.indexOf(mode)+1)%3];el('tmSound').textContent=MODE_TXT[mode];
    try{localStorage.setItem('misi75_sound',mode)}catch(e){}
    if(mode==='voice'){if(!say('Suara aktif'))toast('SUARA BELUM TERSEDIA','Pasang suara Bahasa Indonesia di setelan Text-to-speech HP. Sementara memakai bip.')}else hush();
  };
  el('tmPlus').onclick=()=>{T.left+=15000;T.total+=15000;draw()};
  keepOn(true);next();
  T.iv=setInterval(tick,100);
}
function setPause(p){if(!T||T.i>=T.steps.length)return;T.paused=p;T.last=Date.now();if(p)hush();el('tmPause').textContent=p?'LANJUT':'JEDA'}
function tick(){
  if(!T||T.paused)return;
  const now=Date.now(),before=Math.ceil(T.left/1000);
  T.left-=now-T.last;T.last=now;
  if(T.left<=0){next();return}
  const after=Math.ceil(T.left/1000),k=T.steps[T.i].kind;
  if(after!==before){
    if(after<=3&&(k==='prep'||k==='rest'||k==='switch'||(k==='work'&&T.total>=8000))){if(!say(['','satu','dua','tiga'][after]))beep(660,.08)}
    else if(k==='rest'&&after===10&&T.total>=20000)say('Sepuluh detik lagi. '+T.steps[T.i].sub.replace('/',' dari ').replace(' · ',', ').replace('rep','repetisi'));
    else if(k==='work'&&T.total>=120000&&after===Math.round(T.total/2000))say('Sudah setengah jalan');
    else if(k==='work'&&T.total>=120000&&after===60)say('Sisa satu menit');
    draw();
  }else el('tmBar').style.width=(100-100*T.left/T.total)+'%';
}
function next(){
  const prev=T.steps[T.i];
  if(prev&&prev.endsSet&&T.key){
    const b=document.querySelector(`[data-set="${T.key+T.id}"][data-i="${prev.set}"]`);
    if(b&&!b.classList.contains('on'))b.click();
  }
  T.i++;
  if(T.i>=T.steps.length)return finish();
  const s=T.steps[T.i];
  T.left=T.total=s.dur*1000;T.last=Date.now();
  beep(s.kind==='work'?1040:s.kind==='rest'?440:780,s.kind==='rest'?.5:.18);
  say(phrase(T.id,s));
  buzz(s.kind==='work'||s.kind==='rest'?250:90);
  draw();
}
function draw(){
  const s=T.steps[T.i],n=T.steps[T.i+1];
  el('tmLabel').textContent=s.label;el('tmLabel').style.color=COL[s.kind];
  el('tmNum').textContent=mmss(Math.ceil(T.left/1000));
  el('tmSub').textContent=s.sub;
  el('tmBar').style.background=COL[s.kind];el('tmBar').style.width=(100-100*T.left/T.total)+'%';
  el('tmNext').textContent=n?`Lalu: ${n.label} (${mmss(n.dur)} dtk)`.replace(/(:\d\d) dtk/,'$1'):'Lalu: selesai';
  el('tmPlus').classList.toggle('hide',s.kind!=='rest');
}
function finish(){
  clearInterval(T.iv);keepOn(false);
  beep(1040,.15);setTimeout(()=>beep(1300,.4),180);buzz([200,100,300]);say('Selesai. Kerja bagus!');
  el('tmLabel').textContent='SELESAI ✦';el('tmLabel').style.color='var(--gold)';
  el('tmNum').textContent='✓';el('tmSub').textContent='Semua set gerakan ini tuntas';
  el('tmNext').textContent='';el('tmBar').style.width='100%';
  ['tmSkip','tmSound','tmPlus'].forEach(x=>el(x).classList.add('hide'));
  el('tmPause').textContent='TUTUP';el('tmPause').onclick=close;
}
function close(){
  if(!T)return;clearInterval(T.iv);keepOn(false);hush();T=null;
  const b=el('tmr');if(b)b.remove();
  if(!modalOpen())renderAll();
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-timer]');
  if(b)open(b.dataset.timer,b.dataset.dose,b.dataset.key);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&T)setPause(true)});
window.TIMER={close,isOpen:()=>!!T,parseDose,buildSteps,phrase};
})();
