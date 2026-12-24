/* ============================================================
   Misi 75 — LevelUp Life
   Aplikasi offline: semua data di localStorage WebView.
   ============================================================ */
'use strict';
const KEY='misi75-v1';
const VERSION='1.3';
const $=id=>document.getElementById(id);
const fmt=(v,d=1)=>Number(v).toLocaleString('id-ID',{maximumFractionDigits:d,minimumFractionDigits:d});
const fmt0=v=>Math.round(v).toLocaleString('id-ID');
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:0};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- tanggal ---------- */
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dstr(new Date());
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return dstr(d)};
const diffDays=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const longDate=s=>parseD(s).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const shortDate=s=>parseD(s).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
const hm=mins=>{mins=((Math.round(mins)%1440)+1440)%1440;return pad(Math.floor(mins/60))+':'+pad(mins%60)};
const toMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const dur=m=>{m=Math.max(0,Math.round(m));const h=Math.floor(m/60);return(h?h+' jam ':'')+(m%60)+' mnt'};

/* ---------- penyimpanan ---------- */
let S=null,memCopy=null;
function load(){try{const t=localStorage.getItem(KEY);return t?JSON.parse(t):memCopy}catch(e){return memCopy}}
function save(){memCopy=S;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function day(d){d=d||today();S.days[d]=S.days[d]||{checks:{},water:0,steps:0,sets:{},note:''};return S.days[d]}

/* ---------- waktu salat (offline, kriteria Kemenag) ---------- */
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
const fixA=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function julian(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){
  const D=jd-2451545.0,g=fixA(357.529+0.98560028*D,360),q=fixA(280.459+0.98564736*D,360);
  const L=fixA(q+1.915*Math.sin(rad(g))+0.020*Math.sin(rad(2*g)),360),e=23.439-0.00000036*D;
  const RA=fixA(deg(Math.atan2(Math.cos(rad(e))*Math.sin(rad(L)),Math.cos(rad(L))))/15,24);
  return{decl:deg(Math.asin(Math.sin(rad(e))*Math.sin(rad(L)))),eqt:q/15-RA};
}
function prayerTimes(dateStr,lat,lon,tz=7,elev=0){
  const d=parseD(dateStr),jd=julian(d.getFullYear(),d.getMonth()+1,d.getDate())-lon/(15*24);
  const mid=t=>fixA(12-sunPos(jd+t).eqt,24);
  const angleT=(a,t,ccw)=>{const dec=sunPos(jd+t).decl;
    const T=deg(Math.acos((-Math.sin(rad(a))-Math.sin(rad(dec))*Math.sin(rad(lat)))/(Math.cos(rad(dec))*Math.cos(rad(lat)))))/15;
    return mid(t)+(ccw?-T:T)};
  const asrT=t=>{const dec=sunPos(jd+t).decl,a=-deg(Math.atan(1/(1+Math.tan(rad(Math.abs(lat-dec))))));return angleT(a,t,false)};
  let f=5/24,sr=6/24,dz=12/24,as=13/24,ss=18/24,is=18/24;
  // dua iterasi cukup akurat
  for(let i=0;i<2;i++){f=angleT(20,f,true)/24;sr=angleT(0.833+0.0347*Math.sqrt(elev),sr,true)/24;dz=mid(dz)/24;as=asrT(as)/24;ss=angleT(0.833+0.0347*Math.sqrt(elev),ss,false)/24;is=angleT(18,is,false)/24}
  const adj=h=>(h*24+tz-lon/15)*60; // menit sejak 00:00
  const ih=2; // ihtiyat Kemenag
  const r={subuh:adj(f)+ih,terbit:adj(sr),dzuhur:adj(dz)+ih+1,ashar:adj(as)+ih,maghrib:adj(ss)+ih+1,isya:adj(is)+ih};
  Object.keys(r).forEach(k=>r[k]=Math.ceil(r[k]-1e-9));
  r.imsak=r.subuh-10;
  return r;
}
function cityPT(d){const c=CITIES[S.city]||CITIES.bandung;return prayerTimes(d||today(),c.lat,c.lon,7,c.elev||0)}

/* ---------- Ramadan ---------- */
function isRamadan(d){
  d=d||today();
  if(S.ram.mode==='on')return true;
  if(S.ram.mode==='off')return false;
  return d>=S.ram.start&&d<=S.ram.end;
}
function ramadanDay(d){return diffDays(S.ram.start,d||today())+1}

/* ---------- energi ---------- */
function latestWeight(){const w=[...S.weights].sort((a,b)=>a.d<b.d?-1:1);return w.length?w[w.length-1].w:S.profile.startW}
function energy(w){
  const p=S.profile;w=w||latestWeight();
  const bmr=10*w+6.25*p.height-5*p.age+(p.sex==='m'?5:-161);
  const tdee=bmr*(p.act+0.15); // +0,15 untuk 5–6 sesi latihan/minggu
  const floor=p.sex==='m'?1500:1200;
  const target=Math.max(floor,Math.round((tdee-600)/50)*50);
  const protein=Math.round(1.6*p.goal/5)*5;
  const fat=Math.round(target*0.28/9);
  const carb=Math.max(0,Math.round((target-protein*4-fat*9)/4));
  return{bmr,tdee,target,protein,fat,carb,deficit:tdee-target};
}
function bmiOf(w){return w/((S.profile.height/100)**2)}
function bmiCat(b){
  if(b<18.5)return['Kurus','var(--cyan)'];
  if(b<=25)return['Normal','var(--grn)'];
  if(b<=27)return['Gemuk','var(--org)'];
  return['Obesitas','var(--red)'];
}
function waterTarget(){const g=Math.min(12,Math.max(8,Math.round(latestWeight()*35/250)));return isRamadan()?Math.min(10,g):g}

/* ---------- fase & sesi ---------- */
function programWeek(d){return Math.floor(Math.max(0,diffDays(S.startDate,d||today()))/7)+1}
function painAvg7(d){
  d=d||today();const v=[];
  for(let i=0;i<7;i++){const x=S.days[addDays(d,-i)];if(x&&x.check)v.push(x.check.pain)}
  return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;
}
function phase(d){
  const w=programWeek(d),base=w<=4?1:w<=12?2:3,avg=painAvg7(d);
  return{n:(avg!==null&&avg>3&&base>1)?base-1:base,base,held:avg!==null&&avg>3&&base>1,week:w,avg};
}
function dayMode(d){const c=day(d).check;return c?c.mode:'pending'}
function weekPlan(){
  const m={...WEEK_DEFAULT},sw=+S.swimDay;
  if(sw!==6){const t=m[sw];m[sw]='swim';m[6]=t}
  return m;
}
function sessionKey(d){
  d=d||today();const mode=dayMode(d);
  if(mode==='stop')return null;
  if(mode==='rest')return'rest';
  if(mode==='light')return'light';
  return weekPlan()[parseD(d).getDay()];
}
function setIndex(d){let i=phase(d).n-1;if(isRamadan(d))i=Math.max(0,i-1);return i}
function setsOf(exId,d){const e=EX[exId];return e.sets[Math.min(2,setIndex(d))]}
function setCount(str){
  if(!str||str==='—')return 0;
  const m=/^(\d+)x/.exec(str);if(m)return+m[1];
  if(/\d-\d-\d/.test(str))return 3;
  return 1;
}
function exList(key,d){
  const s=SESSIONS[key];if(!s)return[];
  return s.ex.filter(id=>{const e=EX[id];return!(e.min&&phase(d).n<e.min)});
}
function stepTarget(d){
  const mode=dayMode(d);
  if(mode==='stop'||mode==='rest')return 0;
  if(mode==='light')return 4000;
  if(isRamadan(d))return 6000;
  return[6000,8000,10000][phase(d).n-1];
}

/* ---------- jadwal makan ---------- */
function mealPlan(d){
  d=d||today();
  if(isRamadan(d)){
    const pt=cityPT(d);
    return{type:'ramadan',pt,slots:[
      {t:pt.imsak-45,n:'Sahur',k:0},{t:pt.maghrib,n:'Berbuka',k:1},{t:pt.maghrib+35,n:'Makan malam',k:2},{t:pt.isya+80,n:'Setelah tarawih',k:3}]};
  }
  if(S.food.mode==='normal'){
    return{type:'normal',slots:[{t:420,n:'Sarapan',k:0},{t:750,n:'Makan siang',k:2},{t:960,n:'Camilan',k:1},{t:1140,n:'Makan malam',k:3}]};
  }
  const hrs=S.food.mode==='if14'?10:8,st=toMin(S.food.start),en=st+hrs*60;
  return{type:'if',start:st,end:en,hrs,slots:[{t:st,n:'Makan 1',k:0},{t:st+Math.round(hrs*60/2),n:'Camilan',k:1},{t:en-45,n:'Makan 2',k:2}]};
}

/* ---------- ceklis ---------- */
function checklist(d){
  d=d||today();
  const mode=dayMode(d),ram=isRamadan(d),E=energy(),mp=mealPlan(d),key=sessionKey(d),items=[];
  items.push({id:'check',t:'Cek kondisi punggung',dsc:'Isi skala nyeri di atas',auto:true,xp:10});
  if(mode==='stop')return items;
  items.push({id:'back',t:'Perawatan punggung (McGill Big 3)',dsc:'±10 menit · ketuk untuk panduan',open:'back',xp:15});
  if(key){const s=SESSIONS[key];
    items.push({id:'workout',t:s.ic+' '+s.n,dsc:s.dur+(ram&&s.type!=='rest'?' · versi Ramadan':'')+' · ketuk untuk detail',open:'session',xp:30});}
  const st=stepTarget(d);
  if(st)items.push({id:'steps',t:'Langkah ≥ '+fmt0(st),dsc:'Isi jumlah langkah di bawah',auto:true,xp:10});
  items.push({id:'water',t:'Air minum ≥ '+waterTarget()+' gelas',dsc:ram?'Pola 2-4-2: berbuka, malam, sahur':'Hitung di kartu air minum',auto:true,xp:10});
  if(mp.type==='ramadan'){
    items.push({id:'meal',t:'Sahur sebelum imsak '+hm(mp.pt.imsak),dsc:'Sahur di akhir waktu, jangan dilewatkan',xp:10});
    items.push({id:'iftar',t:'Berbuka bertahap, tidak kalap',dsc:'Kurma + air dulu, makan berat setelah salat Maghrib',xp:10});
  }else if(mp.type==='if'){
    items.push({id:'meal',t:'Makan hanya pukul '+hm(mp.start)+'–'+hm(mp.end),dsc:'Di luar jam itu: air, kopi/teh tanpa gula',xp:10});
  }else items.push({id:'meal',t:'Makan teratur 3x + 1 camilan',dsc:'Tanpa ngemil setelah makan malam',xp:10});
  items.push({id:'protein',t:'Protein di setiap makan',dsc:'Total ±'+E.protein+' g: ayam/ikan/telur/tempe/tahu',xp:10});
  items.push({id:'veg',t:'Sayur di 2x makan + buah',dsc:'Separuh piring sayur & buah',xp:10});
  items.push({id:'nosugar',t:'Tanpa minuman manis',dsc:ram?'Takjil manis secukupnya, gorengan maksimal 1':'Gorengan maksimal 1',xp:10});
  items.push({id:'sleep',t:ram?'Tidur total ≥ 6–7 jam':'Tidur 7–8 jam',dsc:ram?'Termasuk tidur siang singkat':'Tidur cukup membantu menahan lapar',xp:10});
  if(parseD(d).getDay()===1)items.push({id:'weigh',t:'Timbang & update kondisi',dsc:'Pagi hari, sebelum makan · ketuk untuk mencatat',open:'weigh',auto:true,xp:15});
  return items;
}
function autoDone(id,d){
  const x=day(d);
  if(id==='check')return!!x.check;
  if(id==='steps')return x.steps>=stepTarget(d)&&stepTarget(d)>0;
  if(id==='water')return x.water>=waterTarget();
  if(id==='weigh')return S.weights.some(w=>w.d===d);
  return false;
}
function isDone(it,d){return it.auto?autoDone(it.id,d):!!day(d).checks[it.id]}
function dayScore(d){
  if(!S.days[d])return{done:0,total:0,pct:0,xp:0};
  const items=checklist(d);let done=0,xp=0;
  items.forEach(it=>{if(isDone(it,d)){done++;xp+=it.xp}});
  return{done,total:items.length,pct:items.length?done/items.length:0,xp};
}
function totals(){
  let xp=0;Object.keys(S.days).forEach(d=>{xp+=dayScore(d).xp});
  xp+=S.weights.length*5;
  const lvl=Math.floor(xp/300)+1;
  // streak: hari berturut-turut dengan ≥ 80% ceklis
  let streak=0,d=today();
  if(dayScore(d).pct<0.8)d=addDays(d,-1);
  while(S.days[d]&&dayScore(d).pct>=0.8){streak++;d=addDays(d,-1)}
  return{xp,lvl,into:xp%300,streak};
}

/* ---------- render: HARI INI ---------- */
const MODES={pending:['BELUM CEK','var(--dim)'],normal:['NORMAL','var(--grn)'],light:['RINGAN','var(--org)'],rest:['PEMULIHAN','var(--blu)'],stop:['STOP','var(--red)']};
function renderToday(){
  const d=today(),x=day(d),ph=phase(d),ram=isRamadan(d),mode=dayMode(d),tt=totals(),sc=dayScore(d);
  $('tDate').textContent=longDate(d).toUpperCase();
  $('tPhase').textContent=(ram?(d>=S.ram.start&&d<=S.ram.end?'🌙 Ramadan hari ke-'+ramadanDay(d):'🌙 Mode puasa')+' · ':'')+'Minggu ke-'+ph.week+' · '+PHASES[ph.n-1].n;
  const M=MODES[mode];$('tMode').textContent=M[0];$('tMode').style.background=M[1];
  $('tBar').style.width=(sc.pct*100)+'%';$('tBarTxt').textContent=sc.done+'/'+sc.total;
  $('tStreak').textContent=tt.streak?('🔥 Streak '+tt.streak+' hari'):'Selesaikan ≥80% ceklis untuk memulai streak';
  $('tXp').textContent=tt.xp+' XP';
  $('topLv').textContent='LV '+tt.lvl;$('topSub').textContent=S.profile.name+' · '+fmt(latestWeight())+' → '+fmt(S.profile.goal)+' kg';
  renderCheckCard();renderMealCard();
  // ceklis
  const items=checklist(d);
  $('tList').innerHTML=items.map(it=>{const dn=isDone(it,d);
    return`<div class="chk ${dn?'done':''}" data-ck="${it.id}" ${it.open?`data-open="${it.open}"`:''}>
      <div class="bx">${dn?'✓':''}</div><div style="flex:1"><div class="t">${esc(it.t)}</div><div class="d">${esc(it.dsc)}</div></div>
      ${it.open?'<span class="go">▶</span>':''}</div>`}).join('')+
    (mode==='stop'?'':'<div class="note">Ketuk kotak di kiri untuk mencentang. Item bertanda ▶ bisa dibuka untuk detail. Item air, langkah, dan timbang tercentang otomatis.</div>');
  // air
  const wt=waterTarget();
  $('wTxt').textContent=x.water+' / '+wt+' gelas · '+fmt(x.water*0.25,2)+' L';
  $('wGlasses').innerHTML=Array.from({length:Math.max(wt,x.water)},(_,i)=>`<i class="${i<x.water?'f':''}"></i>`).join('');
  $('wNote').textContent=ram?'Saat Ramadan: 2 gelas saat berbuka, 4 gelas di malam hari, 2 gelas saat sahur, ditambah sisanya di sela waktu tersebut.':'Target ±35 ml per kg berat badan, maksimal 3 liter. Minum segelas air sebelum makan membantu mengurangi porsi.';
  $('stepTarget').value=stepTarget(d)?fmt0(stepTarget(d)):'—';
  if(document.activeElement!==$('stepIn'))$('stepIn').value=x.steps||'';
  if(document.activeElement!==$('noteIn'))$('noteIn').value=x.note||'';
}
function renderCheckCard(){
  const x=day(),c=x.check,el=$('tCheck');
  if(!c){
    el.innerHTML=`<h2>► CEK KONDISI HARI INI</h2>
      <p class="small muted">Seberapa nyeri punggung atau kaki Anda sekarang?</p>${(()=>{const y=S.days[addDays(today(),-1)];return y&&y.post&&y.post.flag?`<div class="note warn">Kemarin nyeri naik setelah latihan (${y.post.pre===null?'?':y.post.pre} → ${y.post.pain}). Bila pagi ini masih lebih tinggi dari kemarin pagi, latihan otomatis versi ringan.</div>`:''})()}
      <div class="pnum" id="painV">2</div>
      <input type="range" id="painR" min="0" max="10" value="2">
      <div class="row between tiny muted"><span>0 tidak nyeri</span><span>10 sangat nyeri</span></div><br>
      <div id="painFlags">
        <label class="chk" style="cursor:pointer"><input type="checkbox" value="spread"><span class="small" style="color:var(--txt)">Nyeri/kesemutan yang menjalar ke kaki bertambah dibanding kemarin</span></label>
        <label class="chk" style="cursor:pointer"><input type="checkbox" value="weak"><span class="small" style="color:var(--txt)">Kaki terasa lemah (sulit jinjit atau berdiri di tumit)</span></label>
        <label class="chk" style="cursor:pointer"><input type="checkbox" value="saddle"><span class="small" style="color:var(--txt)">Baal di selangkangan/bokong, atau sulit menahan BAK/BAB</span></label>
      </div><br><button class="btn" id="btnCheck">SIMPAN KONDISI ▶</button>`;
    const colr=v=>v>=7?'var(--red)':v>=4?'var(--org)':'var(--grn)';
    $('painR').oninput=e=>{$('painV').textContent=e.target.value;$('painV').style.color=colr(+e.target.value)};
    $('painV').style.color=colr(2);
    $('btnCheck').onclick=submitCheck;
    return;
  }
  const M=MODES[c.mode];
  let body='';
  if(c.mode==='stop'){
    const urgent=c.flags.includes('saddle');
    body=`<div class="alert"><div class="px" style="font-size:9px;color:#ff9a9a;line-height:1.5">⚠ LATIHAN DIHENTIKAN</div><p style="margin-top:8px">${urgent
      ?'Baal di selangkangan atau gangguan BAK/BAB bisa menandakan tekanan saraf yang serius. <b>Segera ke IGD atau dokter hari ini.</b>'
      :'Kaki yang terasa lemah perlu diperiksa dokter saraf/ortopedi secepatnya sebelum berlatih lagi.'}</p></div>`;
  }else{
    const msg={normal:'Lanjutkan program sesuai jadwal.',light:c.from==='post'?'Nyeri belum turun sejak latihan kemarin: hari ini versi ringan. Streak tetap jalan.':'Nyeri sedang: latihan diganti versi ringan. Streak tetap jalan.',rest:'Fokus pulih hari ini: istirahat, napas, jalan pelan bila nyaman.'}[c.mode];
    body=`<p class="small">${msg}</p>`;
  }
  el.innerHTML=`<div class="row between"><h2 style="margin:0">► KONDISI</h2><span class="mode" style="background:${M[1]}">${M[0]}</span></div>
    <p class="small muted" style="margin-top:6px">Nyeri ${c.pain}/10${c.flags.length?' · ada gejala yang dicentang':''}</p>${body}
    <button class="btn alt sm" id="btnRecheck" style="margin-top:6px">UBAH KONDISI</button>`;
  $('btnRecheck').onclick=()=>{delete day().check;save();renderAll()};
}
function submitCheck(){
  const p=+$('painR').value,f=[...document.querySelectorAll('#painFlags input:checked')].map(i=>i.value);
  let mode='normal';
  if(f.includes('weak')||f.includes('saddle'))mode='stop';
  else if(p>=7||f.includes('spread'))mode='rest';
  else if(p>=4)mode='light';
  if(!S.hnp&&mode==='light'&&p<5)mode='normal';
  // nyeri naik setelah latihan kemarin dan belum turun -> versi ringan
  const y=S.days[addDays(today(),-1)];let from='';
  if(mode==='normal'&&y&&y.post&&y.post.flag&&p>(y.check?y.check.pain:(y.post.pre===null?0:y.post.pre))){mode='light';from='post'}
  day().check={pain:p,flags:f,mode,at:Date.now(),from};
  save();renderAll();
  if(mode!=='stop')toast('KONDISI TERCATAT',{normal:'Latihan normal',light:'Latihan versi ringan',rest:'Hari pemulihan'}[mode]);
}
function renderMealCard(){
  const d=today(),mp=mealPlan(d),n=nowMin(),E=energy();let html='';
  if(mp.type==='ramadan'){
    const pt=mp.pt;let status;
    if(n<pt.imsak)status=`Sahur berakhir dalam <b style="color:var(--gold)">${dur(pt.imsak-n)}</b>`;
    else if(n<pt.maghrib)status=`Berbuka dalam <b style="color:var(--gold)">${dur(pt.maghrib-n)}</b>`;
    else status='Sudah berbuka. Makan malam & setelah tarawih sesuai jadwal di bawah.';
    html=`<div class="row between"><h2 style="margin:0">► JADWAL PUASA</h2><span class="small muted">${(CITIES[S.city]||CITIES.bandung).n}</span></div>
      <p style="margin:8px 0">${status}</p>
      <div class="grid3">${[['Imsak',pt.imsak],['Subuh',pt.subuh],['Maghrib',pt.maghrib]].map(([a,b])=>`<div class="stat"><div class="v">${hm(b)}</div><div class="l">${a}</div></div>`).join('')}</div>`;
  }else if(mp.type==='if'){
    const open=n>=mp.start&&n<mp.end;
    const status=open?`Jendela makan <b style="color:var(--grn)">BUKA</b> · tutup dalam ${dur(mp.end-n)}`
      :`Sedang puasa · jendela buka ${n<mp.start?'dalam '+dur(mp.start-n):'besok '+hm(mp.start)}`;
    html=`<h2>► JENDELA MAKAN ${mp.hrs===8?'16:8':'14:10'}</h2><p style="margin-bottom:8px">${status}</p>
      <div class="bar" style="--c:${open?'var(--grn)':'var(--blu)'}"><i style="width:${open?((n-mp.start)/(mp.end-mp.start)*100):0}%"></i><span>${hm(mp.start)} – ${hm(mp.end)}</span></div>`;
  }else html=`<h2>► POLA MAKAN 3X</h2>`;
  html+=`<div style="margin-top:8px">${mp.slots.map(s=>`<div class="kv"><span>${hm(s.t)} · ${s.n}</span><b>±${fmt0(slotKcal(mp,s.k,E))} kkal</b></div>`).join('')}</div>
    <div class="note">Target hari ini ±${fmt0(E.target)} kkal, protein ±${E.protein} g. Detail menu di tab MAKAN.</div>`;
  html+=`<div style="margin-top:12px">${FOODLOG.bars()}<button class="btn sm" data-fopen style="width:100%;margin-top:8px">+ CATAT MAKANAN</button></div>`;
  $('tMeal').innerHTML=html;
}
function slotKcal(mp,k,E){
  const menu=mp.type==='ramadan'?MENUS.ramadan:MENUS.normal;
  if(mp.type==='normal'){const pct=[.25,.12,.35,.28][k];return Math.round(E.target*pct/10)*10}
  const s=menu[k];return s?Math.round(E.target*s.pct/10)*10:0;
}

/* ---------- render: LATIHAN ---------- */
function exCard(id,d,keyPrefix){
  const e=EX[id],st=setsOf(id,d),n=setCount(st),done=(day(d).sets[keyPrefix+id]||[]);
  return`<div class="ex"><div class="row between"><div class="nm">${esc(e.n)}</div>${e.gear?`<span class="tiny muted">${esc(e.gear)}</span>`:''}</div>
    ${typeof figHTML==='function'?figHTML(id):figSVG(id)}<div class="st">${esc(st)}</div><div class="hw">${esc(e.how)}</div>${S.hnp?`<div class="hn">» ${esc(e.hnp)}</div>`:''}
    ${n?`<button class="btn sm tm-go" data-timer="${id}" data-dose="${esc(st)}" data-key="${keyPrefix}">▶ TIMER PANDUAN</button>`:''}
    ${keyPrefix&&n?`<div class="sets">${Array.from({length:n},(_,i)=>`<button class="${done[i]?'on':''}" data-set="${keyPrefix+id}" data-i="${i}" data-n="${n}">${done[i]?'✓':'S'+(i+1)}</button>`).join('')}</div>`:''}
    ${keyPrefix&&isLoadEx(id)?loadRow(id,st):''}</div>`;
}
/* ---------- catatan beban dumbel ---------- */
function isLoadEx(id){return!!(EX[id].gear&&/Dumbel/.test(EX[id].gear))}
function loads(id){return(S.loads[id]||[]).slice().sort((a,b)=>a.d<b.d?-1:1)}
function topReps(dose){const m=/x\s*(\d+)(?:-(\d+))?/.exec(dose||'');return m?+(m[2]||m[1]):0}
function loadSuggest(id,dose){
  const L=loads(id).filter(x=>x.kg>0),top=topReps(dose);if(!L.length)return'';
  const last=L[L.length-1],pd=S.days[last.d];
  if(pd&&pd.post&&pd.post.flag)return'Nyeri naik setelah sesi terakhir: pakai beban yang sama dulu.';
  const two=L.slice(-2);
  if(top&&two.length===2&&two[0].kg===two[1].kg&&two.every(x=>x.reps>=top)&&!two.some(x=>S.days[x.d]&&S.days[x.d].post&&S.days[x.d].post.flag)){
    const nk=Math.max(last.kg+0.5,Math.ceil(last.kg*1.1*2)/2);
    return'Siap naik ±10%: coba '+fmt(nk)+' kg (2 sesi terakhir mencapai '+top+' rep tanpa nyeri bertambah).';
  }
  return'';
}
function loadRow(id,dose){
  const L=loads(id),last=L[L.length-1],td=L.find(x=>x.d===today()),sug=loadSuggest(id,dose);
  return`<div class="ld" data-ld="${id}"><div class="row" style="margin-top:8px">
    <input class="ldkg" type="number" inputmode="decimal" step="0.5" min="0" placeholder="kg" value="${td?td.kg:''}" style="width:80px">
    <span class="small">kg ×</span><input class="ldrep" type="number" inputmode="numeric" min="1" placeholder="rep" value="${td?td.reps:''}" style="width:70px">
    <button class="btn sm" data-ldsave="${id}" data-dose="${esc(dose)}" style="flex:1">CATAT BEBAN</button></div>
    <div class="tiny muted ldinfo">${last?'Terakhir: '+fmt(last.kg)+' kg × '+last.reps+' rep ('+shortDate(last.d)+')':'Belum ada catatan beban. Isi berat dumbel dan rep terbanyak per set.'}</div>
    ${sug?`<div class="tiny" style="color:var(--grn)">${esc(sug)}</div>`:''}</div>`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-ldsave]');if(!b)return;
  const box=b.closest('.ld'),id=b.dataset.ldsave,kg=num(box.querySelector('.ldkg').value),reps=Math.round(num(box.querySelector('.ldrep').value));
  if(kg<0||kg>100||reps<1||reps>60){toast('CEK ANGKA','Beban 0–100 kg, rep 1–60');return}
  S.loads[id]=(S.loads[id]||[]).filter(x=>x.d!==today());S.loads[id].push({d:today(),kg,reps});save();
  box.querySelector('.ldinfo').textContent='Tercatat hari ini: '+fmt(kg)+' kg × '+reps+' rep';
  const sug=loadSuggest(id,b.dataset.dose);toast('BEBAN TERCATAT',sug||EX[id].n);
});
function renderLoads(){
  const ids=Object.keys(EX).filter(isLoadEx).filter(id=>loads(id).length);
  $('pLoads').innerHTML=ids.length?`<table><tr><th>GERAKAN</th><th class="r">TERAKHIR</th><th class="r">TERBERAT</th></tr>${ids.map(id=>{const L=loads(id),l=L[L.length-1],best=L.reduce((a,x)=>x.kg>a.kg?x:a,L[0]);
    return`<tr><td>${esc(EX[id].n)}<br><span class="tiny muted">${shortDate(l.d)}</span></td><td class="r">${fmt(l.kg)} kg × ${l.reps}</td><td class="r">${fmt(best.kg)} kg</td></tr>`}).join('')}</table>`
    :'<p class="small muted">Belum ada catatan. Catat beban di kartu gerakan saat membuka sesi latihan hari ini.</p>';
}

function renderTrain(){
  const d=today(),ph=phase(d),plan=weekPlan(),todayDow=parseD(d).getDay();
  $('trPhase').innerHTML=PHASES.map((p,i)=>`<div class="kv"><span>${i+1===ph.n?'▶ ':''}<b style="color:${i+1===ph.n?'var(--gold)':'var(--txt)'}">${p.n}</b><br><span class="tiny muted">${p.weeks} · ${p.d}</span></span></div>`).join('')+
    (ph.held?`<div class="note warn">Rata-rata nyeri 7 hari terakhir ${fmt(ph.avg)}/10, jadi program tetap di fase ${ph.n}. Naik fase saat rata-rata ≤ 3.</div>`:'')+
    (isRamadan(d)?`<div class="note warn">Mode Ramadan: volume latihan diturunkan satu fase. Waktu terbaik: 60–90 menit sebelum berbuka (ringan) atau 1 jam setelah tarawih.</div>`:'');
  $('trWeek').innerHTML=[1,2,3,4,5,6,0].map(w=>{const s=SESSIONS[plan[w]];return`<div class="kv"><span>${w===todayDow?'▶ ':''}${HARI[w]}</span><b>${s.ic} ${s.n}</b></div>`}).join('');
  $('trBack').innerHTML=BACK_CARE.map(id=>exCard(id,d,'')).join('');
  $('trAll').innerHTML=['strA','strB','cardio','cardioMob','swim','active','light','rest'].map(k=>{const s=SESSIONS[k];
    return`<details><summary>${s.ic} ${s.n} <span class="tiny muted">· ${s.dur}</span></summary><div>${exList(k,d).map(id=>exCard(id,d,'')).join('')}</div></details>`}).join('');
  $('trAvoid').innerHTML=AVOID.map(a=>`<div class="kv"><span>✕ ${esc(a)}</span></div>`).join('');
}

/* ---------- modal latihan ---------- */
function openModal(html){$('layer').innerHTML=`<div class="modal" id="mdl"><div class="box">${html}</div></div>`;$('mdl').onclick=e=>{if(e.target.id==='mdl')closeModal()}}
function closeModal(){$('layer').innerHTML='';renderAll()}
function modalOpen(){return!!$('layer').firstChild}
function openSession(){
  const d=today(),key=sessionKey(d);if(!key)return;
  const s=SESSIONS[key],list=exList(key,d),pre=key+':';
  const tips={strength:'Istirahat 60–90 detik antar set. Gerakan pelan dan terkontrol; berhenti bila nyeri menjalar.',cardio:'Pemanasan 5 menit jalan pelan, pendinginan 5 menit. Intensitas: masih bisa mengobrol.',swim:'Minimal 1x seminggu. Kalau kolam tidak memungkinkan hari ini, pindahkan ke hari lain dan ganti dengan jalan 30 menit.',light:'Tujuannya tetap bergerak tanpa memperparah nyeri.',rest:'Istirahat total terlalu lama justru membuat punggung kaku; tetap bergerak ringan.'}[s.type];
  openModal(`<div class="row between"><h2 style="margin:0">► ${esc(s.n.toUpperCase())}</h2><button class="btn alt sm" id="mClose">✕</button></div>
    <p class="small muted" style="margin:6px 0 10px">${s.dur} · ${PHASES[phase(d).n-1].n}${isRamadan(d)?' · versi Ramadan':''}</p>
    <button class="btn" id="mRun" style="margin-bottom:12px">▶ MULAI SESI PENUH · TIMER</button>
    ${list.map(id=>exCard(id,d,pre)).join('')}
    <div class="note">${tips}</div><br>
    <button class="btn" id="mDone">${day(d).checks.workout?'SUDAH SELESAI ✓':'TANDAI SESI SELESAI'}</button>`);
  bindModal('workout',key,list,pre);
  $('mRun').onclick=()=>TIMER.openSession(list,pre,s.n,askPostPain);
}
function openBack(){
  const d=today(),pre='back:';
  openModal(`<div class="row between"><h2 style="margin:0">► PERAWATAN PUNGGUNG</h2><button class="btn alt sm" id="mClose">✕</button></div>
    <p class="small muted" style="margin:6px 0 10px">McGill Big 3 · lakukan pelan, napas normal, tanpa nyeri</p>
    <button class="btn" id="mRun" style="margin-bottom:12px">▶ MULAI SEMUA · TIMER</button>
    ${BACK_CARE.map(id=>exCard(id,d,pre)).join('')}
    <div class="note">Gerakan ini melatih otot penstabil tulang belakang tanpa menekuk punggung berulang kali. Aman dilakukan setiap hari.</div><br>
    <button class="btn" id="mDone">${day(d).checks.back?'SUDAH SELESAI ✓':'TANDAI SELESAI'}</button>`);
  bindModal('back',null,BACK_CARE,pre);
  $('mRun').onclick=()=>TIMER.openSession(BACK_CARE,pre,'Perawatan punggung');
}
function bindModal(ckId,key,list,pre){
  $('mClose').onclick=closeModal;
  $('mDone').onclick=()=>{const was=day().checks[ckId];day().checks[ckId]=true;save();closeModal();toast('+'+(ckId==='workout'?30:15)+' XP','Mantap, satu langkah lebih dekat ke target!');
    if(ckId==='workout'&&!was&&!day().post&&SESSIONS[key]&&['strength','cardio','swim','light'].includes(SESSIONS[key].type))setTimeout(askPostPain,400)};
  document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.set,i=+b.dataset.i,n=+b.dataset.n,x=day();
    x.sets[k]=x.sets[k]||Array(n).fill(false);x.sets[k][i]=!x.sets[k][i];
    b.classList.toggle('on',x.sets[k][i]);b.textContent=x.sets[k][i]?'✓':'S'+(i+1);
    // semua set selesai -> otomatis centang
    const all=list.every(id=>{const c=setCount(setsOf(id,today()));if(!c)return true;const a=x.sets[pre+id]||[];return a.filter(Boolean).length>=c});
    if(all&&!x.checks[ckId]){x.checks[ckId]=true;$('mDone').textContent='SUDAH SELESAI ✓';toast('SESI SELESAI ✦','Semua set tuntas')}
    save();
  });
}
/* ---------- cek nyeri setelah latihan ---------- */
function askPostPain(){
  const x=day(),pre=x.check?x.check.pain:null,v0=pre===null?2:pre;
  const colr=v=>v>=7?'var(--red)':v>=4?'var(--org)':'var(--grn)';
  openModal(`<h2>► NYERI SETELAH LATIHAN</h2>
    <p class="small muted">Seberapa nyeri punggung atau kaki sekarang?${pre!==null?' Pagi tadi: '+pre+'/10.':''}</p>
    <div class="pnum" id="ppV" style="color:${colr(v0)}">${v0}</div>
    <input type="range" id="ppR" min="0" max="10" value="${v0}">
    <div class="row between tiny muted"><span>0 tidak nyeri</span><span>10 sangat nyeri</span></div><br>
    <label class="chk" style="cursor:pointer"><input type="checkbox" id="ppSpread"><span class="small" style="color:var(--txt)">Nyeri atau kesemutan yang menjalar ke kaki muncul/bertambah</span></label><br>
    <div class="row"><button class="btn alt" id="ppSkip">LEWATI</button><button class="btn" id="ppSave">SIMPAN</button></div>`);
  $('ppR').oninput=e=>{$('ppV').textContent=e.target.value;$('ppV').style.color=colr(+e.target.value)};
  $('ppSkip').onclick=closeModal;
  $('ppSave').onclick=()=>{
    const p=+$('ppR').value,spread=$('ppSpread').checked,delta=pre===null?0:p-pre;
    const flag=spread||p>=7||delta>=2;
    x.post={pain:p,pre,delta,spread,flag,at:Date.now()};save();
    if(spread||p>=7){
      openModal(`<h2 style="color:var(--org)">► ISTIRAHATKAN PUNGGUNG</h2>
        <p>Nyeri ${p}/10${spread?' dan menjalar ke kaki':''} setelah latihan. Untuk hari ini:</p>
        <div class="kv"><span>Berbaring dengan bantal di bawah lutut, napas diafragma 5 menit</span></div>
        <div class="kv"><span>Jalan pelan sebentar tiap 1–2 jam, hindari duduk lama</span></div>
        <div class="kv"><span>Besok pagi isi cek kondisi; latihan akan disesuaikan otomatis</span></div>
        <div class="alert small">Kaki terasa lemah, baal di selangkangan/bokong, atau sulit menahan BAK/BAB: segera ke dokter.</div>
        <button class="btn" id="ppOk">MENGERTI</button>`);
      $('ppOk').onclick=closeModal;
    }else{
      closeModal();
      toast(delta>=2?'NYERI NAIK '+delta+' POIN':'NYERI TERCATAT',delta>=2?'Besok pagi dicek lagi; bila belum turun, latihan otomatis versi ringan':'Aman, lanjutkan program');
    }
  };
}
function openWeigh(){go('prog');setTimeout(()=>$('pW').focus(),200)}

/* ---------- render: MAKAN ---------- */
function renderFood(){
  FOODLOG.render();
  const E=energy(),w=latestWeight(),ram=isRamadan();
  $('fStats').innerHTML=[['Target',fmt0(E.target),'kkal/hari'],['Protein',E.protein,'gram'],['Defisit',fmt0(E.deficit),'kkal/hari']].map(([a,b,c])=>`<div class="stat"><div class="l">${a}</div><div class="v">${b}</div><div class="l">${c}</div></div>`).join('');
  $('fKv').innerHTML=[
    ['BMR (energi saat istirahat)',fmt0(E.bmr)+' kkal'],['Kebutuhan harian + latihan',fmt0(E.tdee)+' kkal'],
    ['Karbohidrat','±'+E.carb+' g'],['Lemak','±'+E.fat+' g'],['Serat','≥ 30 g (sayur, buah, nasi merah)'],
    ['Perkiraan turun','±'+fmt(E.deficit*7/7700,1)+' kg/minggu']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('');
  $('fNote').textContent=`Dihitung dari berat terakhir ${fmt(w)} kg. Target kalori turun otomatis setiap Anda mencatat berat baru. Jangan makan di bawah ${S.profile.sex==='m'?'1.500':'1.200'} kkal/hari tanpa pengawasan dokter.`;
  document.querySelectorAll('#fMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.food.mode));
  $('fMode').style.opacity=ram?.4:1;
  const mp=mealPlan();
  if(ram){
    $('fWindow').innerHTML=`<p class="small" style="margin-top:6px">🌙 Mode Ramadan aktif: jadwal makan mengikuti imsak dan maghrib ${(CITIES[S.city]||CITIES.bandung).n}. Puasa intermiten otomatis dijeda.</p>`;
    $('fModeNote').textContent='Puasa Ramadan sudah berupa jendela makan ±10–11 jam, jadi tidak perlu puasa tambahan. Tetap jaga target kalori dan protein.';
  }else if(S.food.mode==='normal'){
    $('fWindow').innerHTML='';
    $('fModeNote').textContent='Puasa intermiten tidak wajib. Yang paling menentukan turunnya berat adalah total kalori harian. Pilih pola yang paling mudah Anda jalani terus.';
  }else{
    $('fWindow').innerHTML=`<div class="grid2"><div><label>Mulai makan</label><input type="time" id="fStartT" value="${S.food.start}"></div><div><label>Selesai makan</label><input disabled value="${hm(mp.end)}"></div></div>`;
    $('fStartT').onchange=e=>{S.food.start=e.target.value||'11:00';save();renderAll()};
    $('fModeNote').textContent='Di luar jendela makan: air putih, kopi atau teh tanpa gula. Mulai dari 14:10 bila 16:8 terasa berat. Hentikan jika sering pusing atau lemas.';
  }
  const menu=ram?MENUS.ramadan:MENUS.normal,v=parseD(today()).getDay()%3;
  $('fMenuTag').textContent=(ram?'Ramadan':'Menu '+'ABC'[v])+' · ±'+fmt0(E.target)+' kkal';
  const scale=E.target/1900;
  $('fMenu').innerHTML=menu.map((s,i)=>{const it=s.items.length>1?s.items[v]:s.items[0];const t=mp.slots[i]?hm(mp.slots[i].t)+' · ':'';
    return`<div class="ex"><div class="row between"><div class="nm">${t}${esc(s.slot)}</div><b class="st">±${fmt0(Math.round(E.target*s.pct/10)*10)} kkal</b></div><div class="hw">${esc(it[1])}</div></div>`}).join('')+
    (Math.abs(scale-1)>0.05?`<div class="note">Contoh porsi disusun untuk ±1.900 kkal. Target Anda sekarang ±${fmt0(E.target)} kkal, jadi sesuaikan porsi nasi ${scale<1?'sedikit lebih kecil':'sedikit lebih besar'}.</div>`:'')+
    (ram?'<div class="note">Tips Ramadan: perbanyak air di malam hari, kurangi makanan asin dan gorengan saat sahur agar tidak cepat haus, dan jangan langsung tidur setelah sahur.</div>':'');
  $('fFoods').innerHTML=FOODS.map(([g,list])=>`<details><summary>${esc(g)}</summary><div><table>${list.map(([a,b,c,p])=>`<tr><td>${esc(a)}<br><span class="tiny muted">${esc(b)}</span></td><td class="r">${c} kkal<br><span class="tiny muted">${fmt0(p)} g protein</span></td></tr>`).join('')}</table></div></details>`).join('');
}

/* ---------- render: PROGRES ---------- */
function sortedW(){return[...S.weights].sort((a,b)=>a.d<b.d?-1:1)}
function trendRate(){ // kg per minggu dari data 35 hari terakhir
  const w=sortedW(),last=w[w.length-1];if(w.length<2)return null;
  const pts=w.filter(x=>diffDays(x.d,last.d)<=35);
  if(pts.length<2||diffDays(pts[0].d,last.d)<7)return null;
  const xs=pts.map(p=>diffDays(pts[0].d,p.d)),ys=pts.map(p=>p.w),n=xs.length;
  const mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;
  let num_=0,den=0;xs.forEach((x,i)=>{num_+=(x-mx)*(ys[i]-my);den+=(x-mx)**2});
  return den?num_/den*7:null;
}
function renderProg(){
  const w=sortedW(),cur=latestWeight(),start=S.profile.startW,goal=S.profile.goal,b=bmiOf(cur),[cat,col]=bmiCat(b);
  if(!$('pDate').value)$('pDate').value=today();
  $('pStats').innerHTML=[['Sekarang',fmt(cur),'kg'],['Sudah turun',fmt(Math.max(0,start-cur)),'kg'],['Sisa',fmt(Math.max(0,cur-goal)),'kg']].map(([a,v,c])=>`<div class="stat"><div class="l">${a}</div><div class="v">${v}</div><div class="l">${c}</div></div>`).join('');
  const rate=trendRate(),E=energy();
  let eta='Butuh catatan minimal 2 minggu';
  if(rate!==null&&rate<-0.05&&cur>goal){const wk=(cur-goal)/-rate;eta=parseD(addDays(today(),Math.round(wk*7))).toLocaleDateString('id-ID',{month:'long',year:'numeric'})+' (±'+Math.round(wk)+' minggu)'}
  else if(cur<=goal)eta='Target tercapai! 🎉';
  else{const wk=(cur-goal)/(E.deficit*7/7700);eta='±'+parseD(addDays(today(),Math.round(wk*7))).toLocaleDateString('id-ID',{month:'long',year:'numeric'})+' (perkiraan dari defisit kalori)'}
  const waist=[...S.waist].sort((a,b)=>a.d<b.d?-1:1);
  $('pKv').innerHTML=[
    ['BMI',`${fmt(b)} <span class="tag" style="background:${col}">${cat}</span>`],
    ['BMI di target',fmt(bmiOf(goal))],
    ['Laju 5 minggu terakhir',rate===null?'—':(rate<=0?'−':'+')+fmt(Math.abs(rate),2)+' kg/minggu'],
    ['Perkiraan capai target',eta],
    ['Lingkar pinggang',waist.length?fmt(waist[waist.length-1].cm)+' cm'+(waist.length>1?' ('+(waist[waist.length-1].cm-waist[0].cm<=0?'−':'+')+fmt(Math.abs(waist[waist.length-1].cm-waist[0].cm))+')':''):'—'],
  ].map(([a,v])=>`<div class="kv"><span>${a}</span><b>${v}</b></div>`).join('')+
  (rate!==null&&rate<-1.0?'<div class="note warn">Turun lebih dari 1 kg/minggu. Pastikan makan tidak terlalu sedikit agar otot tidak ikut hilang.</div>':'')+
  (rate!==null&&rate>-0.1&&w.length>=3?'<div class="note warn">Berat stagnan 5 minggu terakhir. Cek lagi porsi (terutama minyak dan minuman manis) dan konsistensi langkah harian.</div>':'')+
  '<div class="note">Lingkar pinggang pria sebaiknya < 90 cm (kriteria Asia).</div>';
  drawWeightChart(w,goal,rate);
  // target bertahap
  const miles=[];const p5=Math.round(start*0.95*10)/10;miles.push([p5,'−5% berat awal (manfaat kesehatan nyata)']);
  for(let m=Math.floor((start-0.01)/5)*5;m>goal;m-=5)if(Math.abs(m-p5)>1)miles.push([m,'']);
  miles.push([goal,'Target akhir']);miles.sort((a,b)=>b[0]-a[0]);
  $('pMiles').innerHTML=miles.map(([m,l])=>{const hit=w.find(x=>x.w<=m);
    return`<div class="kv"><span>${hit?'✦':'○'} <b style="color:${hit?'var(--gold)':'var(--txt)'}">${fmt(m)} kg</b>${l?'<br><span class="tiny muted">'+l+'</span>':''}</span><b class="small">${hit?'tercapai '+shortDate(hit.d):fmt(Math.max(0,cur-m))+' kg lagi'}</b></div>`}).join('');
  // nyeri
  const pd=[];for(let i=13;i>=0;i--){const dd=addDays(today(),-i),x=S.days[dd];pd.push({d:dd,p:x&&x.check?x.check.pain:null})}
  const bw=20;
  $('pPain').innerHTML=[0,5,10].map(v=>`<text x="0" y="${92-v*8+4}" font-size="12" fill="#a9a38f">${v}</text>`).join('')+
    pd.map((x,i)=>x.p===null?`<rect x="${20+i*(bw+1.5)}" y="90" width="${bw}" height="2" fill="#3d4566"/>`:`<rect x="${20+i*(bw+1.5)}" y="${92-Math.max(2,x.p*8)}" width="${bw}" height="${Math.max(2,x.p*8)}" fill="${x.p>=7?'#e5534b':x.p>=4?'#f08a3c':'#5fbf5a'}"/>`).join('')+
    `<text x="20" y="106" font-size="12" fill="#a9a38f">${shortDate(pd[0].d)}</text><text x="318" y="106" font-size="12" fill="#a9a38f" text-anchor="end">hari ini</text>`;
  const pv=pd.filter(x=>x.p!==null);
  $('pPainInfo').textContent=pv.length?`${pv.length} hari tercatat · rata-rata ${fmt(pv.reduce((a,x)=>a+x.p,0)/pv.length)}/10`:'Belum ada catatan nyeri';
  // riwayat
  const rows=[...w].reverse().slice(0,30);
  $('pHist').innerHTML=rows.length?`<table><tr><th>TANGGAL</th><th class="r">BERAT</th><th class="r">PINGGANG</th><th></th></tr>${rows.map(r=>{const wa=S.waist.find(x=>x.d===r.d);
    return`<tr><td>${shortDate(r.d)} ${r.d.slice(0,4)}</td><td class="r">${fmt(r.w)} kg</td><td class="r">${wa?fmt(wa.cm)+' cm':'—'}</td><td class="r"><button class="btn alt sm" data-delw="${r.d}" style="color:var(--red);padding:4px 7px">✕</button></td></tr>`}).join('')}</table>`:'<p class="small muted">Belum ada catatan.</p>';
  document.querySelectorAll('[data-delw]').forEach(bt=>bt.onclick=()=>{const d=bt.dataset.delw;if(S.weights.length<=1){toast('TIDAK BISA','Minimal satu catatan berat');return}
    S.weights=S.weights.filter(x=>x.d!==d);S.waist=S.waist.filter(x=>x.d!==d);save();renderAll();toast('DIHAPUS',shortDate(d))});
  renderLoads();
}
function drawWeightChart(w,goal,rate){
  const pts=w.slice(-40);
  if(pts.length<2){$('pChart').innerHTML=`<text x="160" y="85" text-anchor="middle" fill="#a9a38f" font-size="15">Catat berat di minggu berikutnya untuk melihat grafik</text>`;$('pChartInfo').textContent='';return}
  const d0=pts[0].d,dl=pts[pts.length-1].d;
  let projEnd=null;
  if(rate!==null&&rate<-0.05){const wk=(pts[pts.length-1].w-goal)/-rate;projEnd={d:addDays(dl,Math.min(Math.round(wk*7),300)),w:Math.max(goal,pts[pts.length-1].w+rate*Math.min(wk,300/7))}}
  const spanD=Math.max(7,diffDays(d0,projEnd?projEnd.d:dl));
  let lo=Math.min(goal,...pts.map(p=>p.w)),hi=Math.max(...pts.map(p=>p.w));const pad_=Math.max(1,(hi-lo)*0.1);lo-=pad_;hi+=pad_;
  const X=d=>36+diffDays(d0,d)/spanD*278,Y=v=>150-(v-lo)/(hi-lo)*138;
  let s='';
  [hi-pad_,(hi+lo)/2,lo+pad_].forEach(v=>{s+=`<line x1="36" x2="314" y1="${Y(v)}" y2="${Y(v)}" stroke="#2f3650"/><text x="0" y="${Y(v)+4}" font-size="13" fill="#a9a38f">${fmt(v)}</text>`});
  s+=`<line x1="36" x2="314" y1="${Y(goal)}" y2="${Y(goal)}" stroke="#f5c542" stroke-width="2" stroke-dasharray="5 4"/><text x="314" y="${Y(goal)-5}" font-size="13" fill="#f5c542" text-anchor="end">target ${fmt(goal)}</text>`;
  if(projEnd)s+=`<line x1="${X(dl)}" y1="${Y(pts[pts.length-1].w)}" x2="${X(projEnd.d)}" y2="${Y(projEnd.w)}" stroke="#5fd3c7" stroke-width="2" stroke-dasharray="3 4" opacity=".7"/>`;
  s+=`<polyline fill="none" stroke="#5fd3c7" stroke-width="3" points="${pts.map(p=>X(p.d)+','+Y(p.w)).join(' ')}"/>`;
  s+=pts.map(p=>`<rect x="${X(p.d)-3}" y="${Y(p.w)-3}" width="6" height="6" fill="#f2ead3"/>`).join('');
  s+=`<text x="36" y="168" font-size="13" fill="#a9a38f">${shortDate(d0)}</text><text x="314" y="168" font-size="13" fill="#a9a38f" text-anchor="end">${shortDate(projEnd?projEnd.d:dl)}</text>`;
  $('pChart').innerHTML=s;
  $('pChartInfo').textContent=projEnd?'Garis putus-putus: proyeksi jika laju saat ini berlanjut.':'';
}
function logWeight(){
  const w=num($('pW').value),cm=num($('pWaist').value),d=$('pDate').value||today();
  if(w<30||w>300){toast('BERAT BELUM PAS','Masukkan berat dalam kg');return}
  if(d>today()){toast('TANGGAL','Tidak bisa mencatat untuk masa depan');return}
  const before=energy().target;
  S.weights=S.weights.filter(x=>x.d!==d);S.weights.push({d,w});
  if(cm>=40&&cm<=200){S.waist=S.waist.filter(x=>x.d!==d);S.waist.push({d,cm})}
  save();$('pW').value='';$('pWaist').value='';
  const after=energy().target;
  renderAll();
  toast('KONDISI DIPERBARUI',fmt(w)+' kg'+(after!==before?' · target kalori baru '+fmt0(after)+' kkal':''));
}

/* ---------- render: PROFIL ---------- */
function renderProf(){
  const p=S.profile;
  $('fName').value=p.name;$('fAge').value=p.age;$('fH').value=p.height;$('fG').value=p.goal;
  $('fSwim').value=String(S.swimDay);$('fAct').value=String(p.act);$('fStart').value=S.startDate;$('fHnp').checked=S.hnp;
  $('fCity').innerHTML=Object.entries(CITIES).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('');$('fCity').value=S.city;
  $('fRs').value=S.ram.start;$('fRe').value=S.ram.end;$('fRmode').value=S.ram.mode;
  const pt=cityPT(),pr=cityPT(S.ram.start);
  $('fPray').innerHTML=`<h3>HARI INI · ${(CITIES[S.city]||CITIES.bandung).n.toUpperCase()}</h3>`+
    [['Imsak',pt.imsak],['Subuh',pt.subuh],['Dzuhur',pt.dzuhur],['Ashar',pt.ashar],['Maghrib',pt.maghrib],['Isya',pt.isya]].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${hm(b)}</b></div>`).join('')+
    `<h3>1 RAMADAN (${shortDate(S.ram.start).toUpperCase()} ${S.ram.start.slice(0,4)})</h3><div class="kv"><span>Imsak · Maghrib</span><b>${hm(pr.imsak)} · ${hm(pr.maghrib)}</b></div>`;
  const tc=Object.assign({},TIMER.DEF,S.timer);
  $('fRest').value=String(tc.rest);$('fRestBack').value=String(tc.restBack);$('fRestEx').value=String(tc.restEx);$('fTempo').value=String(tc.tempo);
  $('fFig').value=S.fig3d===false?'2d':'3d';
  const r=S.remind;$('fRemOn').checked=r.on;$('fRemWork').checked=r.work;$('fRemWorkAt').value=r.workAt;$('fRemWater').checked=r.water;$('fRemWeigh').checked=r.weigh;
  $('fRemOpts').style.opacity=r.on?1:.5;
  remNote();
  $('ver').textContent='Versi '+VERSION+' · data tersimpan offline';
}
function saveProf(){
  const p=S.profile;
  p.name=$('fName').value.trim()||p.name;
  const a=num($('fAge').value);if(a>=15&&a<=90)p.age=a;
  const h=num($('fH').value);if(h>=120&&h<=230)p.height=h;
  const g=num($('fG').value);if(g>=40&&g<=200)p.goal=g;
  p.act=num($('fAct').value)||1.2;S.swimDay=+$('fSwim').value;S.hnp=$('fHnp').checked;
  if($('fStart').value)S.startDate=$('fStart').value;
  S.city=$('fCity').value;
  if($('fRs').value&&$('fRe').value&&$('fRs').value<=$('fRe').value){S.ram.start=$('fRs').value;S.ram.end=$('fRe').value}
  S.ram.mode=$('fRmode').value;
  S.timer={rest:+$('fRest').value,restBack:+$('fRestBack').value,restStretch:15,restEx:+$('fRestEx').value,tempo:+$('fTempo').value};
  S.fig3d=$('fFig').value==='3d';
  const wasOn=S.remind.on;
  S.remind={on:$('fRemOn').checked,work:$('fRemWork').checked,workAt:$('fRemWorkAt').value||'16:30',water:$('fRemWater').checked,weigh:$('fRemWeigh').checked};
  if(S.remind.on&&!wasOn)try{bridge&&bridge.requestNotif&&bridge.requestNotif()}catch(e){}
  save();syncReminders();renderAll();toast('PROFIL DISIMPAN','');
}

/* ---------- pengingat (notifikasi Android) ---------- */
function reminderList(){
  const r=S.remind,list=[];if(!r.on)return list;
  const plan=weekPlan(),[h,m]=(r.workAt||'16:30').split(':').map(Number);
  if(r.work)[0,1,2,3,4,5,6].forEach(dw=>{const s=SESSIONS[plan[dw]];
    list.push({id:100+dw,h,m,days:[dw],title:'Waktunya latihan '+s.ic,text:'Hari ini: '+s.n+' ('+s.dur+') + perawatan punggung. Isi cek kondisi dulu.'})});
  if(r.water){
    const skip=S.ram.mode==='on'?['2000-01-01','2999-12-31']:S.ram.mode==='auto'?[S.ram.start,S.ram.end]:null;
    [9,11,13,15,17,19].forEach((hh,i)=>list.push({id:200+i,h:hh,m:0,days:[0,1,2,3,4,5,6],title:'Minum air 💧',text:'Satu gelas dulu. Target hari ini '+waterTarget()+' gelas.',skipFrom:skip?skip[0]:'',skipTo:skip?skip[1]:''}));
  }
  if(r.weigh)list.push({id:300,h:6,m:0,days:[1],title:'Timbang hari ini ⚖',text:'Setelah buang air, sebelum makan. Catat di tab PROGRES.'});
  return list;
}
function syncReminders(){
  try{if(bridge&&bridge.setReminders){bridge.setReminders(JSON.stringify(reminderList()));return true}}catch(e){}
  return false;
}
function remNote(){
  let t='';
  if(!(bridge&&bridge.setReminders))t='Pengingat hanya berjalan di aplikasi Android (APK), tidak di versi web.';
  else if(S.remind.on&&bridge.notifAllowed&&!bridge.notifAllowed())t='Izin notifikasi belum diberikan. Simpan profil lagi untuk meminta izin, atau izinkan di Setelan HP → Aplikasi → Misi 75 → Notifikasi.';
  else t='Pengingat minum otomatis berhenti selama Ramadan. Notifikasi bisa terlambat beberapa menit bila HP dalam mode hemat baterai.';
  $('fRemNote').textContent=t;
}

/* ---------- avatar ---------- */
function drawAva(){
  const c=$('ava').getContext('2d');c.clearRect(0,0,16,16);
  const lv=S?totals().lvl:1,shirt=['#4fa3e0','#5fbf5a','#b07ad8','#f5c542'][Math.min(3,Math.floor((lv-1)/5))];
  const P={h:'#2b2118',s:'#f1c08f',e:'#1b1f2e',t:shirt,d:'#c98d66',p:'#33405e',b:'#3a2a1c'};
  ['................','.....hhhhhh.....','....hhhhhhhh....','....hssssssh....','....sseessee....','....ssssssss....','.....ssddss.....','......ssss......',
   '....tttttttt....','...sttttttttts..','...sttttttttts..','....tttttttt....','....pppppppp....','....ppp..ppp....','....ppp..ppp....','...bbbb..bbbb...']
   .forEach((r,y)=>[...r].forEach((k,x)=>{if(P[k]){c.fillStyle=P[k];c.fillRect(x,y,1,1)}}));
}

/* ---------- navigasi ---------- */
let tab='today';
const TABS=['today','train','food','prog','prof'];
function go(t){tab=t;TABS.forEach(x=>$('tab-'+x).classList.toggle('hide',x!==t));
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===t));window.scrollTo(0,0);renderTab()}
function renderTab(){({today:renderToday,train:renderTrain,food:renderFood,prog:renderProg,prof:renderProf})[tab]()}
function renderAll(){if(!S)return;drawAva();renderToday();if(tab!=='today')renderTab()}

document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
  const ck=e.target.closest('[data-ck]');
  if(ck){
    const id=ck.dataset.ck,open=ck.dataset.open,onBox=!!e.target.closest('.bx');
    const it=checklist().find(i=>i.id===id);if(!it)return;
    if(open&&(!onBox||it.auto)){
      if(open==='session')openSession();else if(open==='back')openBack();else if(open==='weigh')openWeigh();return}
    if(it.auto){
      const hint={check:'Isi kartu kondisi di atas',steps:'Isi jumlah langkah di bawah',water:'Tambah gelas di kartu air minum'}[id];
      if(hint)toast('OTOMATIS',hint);return}
    const x=day();x.checks[id]=!x.checks[id];save();renderToday();drawAva();
    if(x.checks[id])toast('+'+it.xp+' XP',it.t);
  }
});
$('wPlus').onclick=()=>{const x=day();x.water=Math.min(30,x.water+1);save();renderToday();if(x.water===waterTarget())toast('TARGET AIR TERCAPAI 💧','')};
$('wMinus').onclick=()=>{const x=day();x.water=Math.max(0,x.water-1);save();renderToday()};
$('stepIn').onchange=e=>{const x=day(),was=autoDone('steps');x.steps=Math.max(0,Math.round(num(e.target.value)));save();renderToday();if(!was&&autoDone('steps'))toast('TARGET LANGKAH TERCAPAI 👣','')};
$('noteIn').onchange=e=>{day().note=e.target.value.slice(0,500);save()};
document.querySelectorAll('#fMode button').forEach(b=>b.onclick=()=>{if(isRamadan())return;S.food.mode=b.dataset.m;save();renderAll()});
$('btnLog').onclick=logWeight;
$('btnSaveProf').onclick=saveProf;
$('fRemOn').onchange=e=>{$('fRemOpts').style.opacity=e.target.checked?1:.5};
$('btnRemTest').onclick=()=>{try{if(bridge&&bridge.testNotif){bridge.requestNotif&&bridge.requestNotif();bridge.testNotif();return}}catch(e){}toast('HANYA DI APK','Notifikasi berjalan di aplikasi Android')};

/* ---------- cadangan ---------- */
const bridge=window.Android;
$('btnCopy').onclick=async()=>{
  const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  if(bridge&&bridge.share){bridge.share('Kode cadangan Misi 75 ('+today()+'):\n'+code);return}
  try{await navigator.clipboard.writeText(code);toast('KODE DISALIN','Simpan di WhatsApp atau catatan')}
  catch(e){$('impBox').classList.remove('hide');$('impTxt').value=code;toast('SALIN MANUAL','Kode ada di kotak di bawah')}
};
$('btnShowImp').onclick=()=>$('impBox').classList.toggle('hide');
$('btnImp').onclick=()=>{
  try{let t=$('impTxt').value.trim();t=t.split(/\s+/).pop();const d=JSON.parse(decodeURIComponent(escape(atob(t))));if(!d.profile||!d.days)throw 0;S=migrate(d);save();renderAll();go('today');toast('DATA DIPULIHKAN','Selamat datang kembali')}
  catch(e){toast('KODE TIDAK VALID','Periksa lagi kodenya')}
};
$('btnReset').onclick=()=>{
  openModal(`<h2>HAPUS SEMUA DATA?</h2><p>Semua catatan berat, ceklis, dan nyeri akan hilang dari HP ini. Salin kode cadangan dulu bila perlu.</p><br>
  <div class="row"><button class="btn alt" id="mNo">BATAL</button><button class="btn red" id="mYes">HAPUS</button></div>`);
  $('mNo').onclick=closeModal;
  $('mYes').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}memCopy=null;S=null;$('layer').innerHTML='';showSetup()};
};

/* ---------- toast ---------- */
let tt;
function toast(a,b){clearTimeout(tt);document.querySelectorAll('.toast').forEach(x=>x.remove());
  const el=document.createElement('div');el.className='toast';
  el.innerHTML=`<div class="px" style="font-size:9px;color:var(--gold);line-height:1.5">${esc(a)}</div>${b?`<div class="small" style="margin-top:6px">${esc(b)}</div>`:''}`;
  document.body.appendChild(el);tt=setTimeout(()=>el.remove(),2300)}

/* ---------- setup ---------- */
function showSetup(){TABS.forEach(x=>$('tab-'+x).classList.add('hide'));$('nav').classList.add('hide');$('setup').classList.remove('hide')}
$('btnSetup').onclick=()=>{
  const h=num($('sH').value),w=num($('sW').value),g=num($('sG').value),a=num($('sAge').value);
  if(h<120||h>230||w<30||w>300||g<40||g>200){toast('DATA BELUM PAS','Cek tinggi, berat, dan target');return}
  const t=today(),ram=RAMADAN_EST.find(r=>r.end>=t)||RAMADAN_EST[RAMADAN_EST.length-1];
  S=migrate({v:1,profile:{name:$('sName').value.trim()||'Hero',age:a>=15&&a<=90?a:30,sex:$('sSex').value,height:h,goal:g,act:1.2,startW:w},
    hnp:$('sHnp').checked,startDate:t,swimDay:6,city:'bandung',food:{mode:'if',start:'11:00'},
    ram:{mode:'auto',start:ram.start,end:ram.end},weights:[{d:t,w}],waist:[],days:{}});
  const cm=num($('sWaist').value);if(cm>=40&&cm<=200)S.waist.push({d:t,cm});
  save();$('setup').classList.add('hide');$('nav').classList.remove('hide');renderAll();go('today');
  toast('MISI DIMULAI','Target '+fmt(g)+' kg · semangat, '+S.profile.name+'!');
};
function migrate(d){
  d.days=d.days||{};d.weights=d.weights||[];d.waist=d.waist||[];
  d.food=d.food||{mode:'if',start:'11:00'};d.ram=d.ram||{mode:'auto',start:RAMADAN_EST[0].start,end:RAMADAN_EST[0].end};
  d.city=d.city||'bandung';d.swimDay=d.swimDay===undefined?6:d.swimDay;d.hnp=d.hnp!==false;
  d.timer=d.timer||{};d.loads=d.loads||{};d.myFoods=d.myFoods||[];if(d.fig3d===undefined)d.fig3d=true;
  d.remind=Object.assign({on:false,work:true,workAt:'16:30',water:true,weigh:true},d.remind||{});
  return d;
}

/* ---------- tombol kembali Android ---------- */
window.onAndroidBack=function(){
  if(window.TIMER&&TIMER.isOpen()){TIMER.close();return true}
  if(modalOpen()){closeModal();return true}
  if(S&&tab!=='today'){go('today');return true}
  return false;
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&!modalOpen())renderAll()});
setInterval(()=>{if(S&&tab==='today'&&!modalOpen()&&document.activeElement.tagName!=='INPUT'&&document.activeElement.tagName!=='TEXTAREA')renderMealCard()},60000);

/* ---------- mulai ---------- */
S=load();
if(S){S=migrate(S);$('nav').classList.remove('hide');renderAll();go('today');syncReminders()}else showSetup();
