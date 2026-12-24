/* ============================================================
   CATATAN MAKAN — cari makanan, isi manual, tempel dari Claude.
   Data: S.days[tgl].food = [{n,q,kcal,p}], S.myFoods = [{n,por,kcal,p}]
   ============================================================ */
(function(){
const list=d=>{const x=S.days[d||today()];return(x&&x.food)||[]};
const sum=d=>list(d).reduce((a,f)=>({kcal:a.kcal+f.kcal,p:a.p+f.p}),{kcal:0,p:0});
const mine=()=>S.myFoods||(S.myFoods=[]);
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
const r1=v=>Math.round(v*10)/10;
function all(){
  const o=mine().map(f=>({...f,my:true}));
  FOODS.forEach(([,l])=>l.forEach(([n,por,kcal,p])=>o.push({n,por,kcal,p:p||0})));
  return o;
}
function add(items){const x=day();x.food=(x.food||[]).concat(items);save()}

/* angka gaya Indonesia: "1.250" = 1250, "12,5" = 12.5, "200-250" = rata-rata */
function parseNum(t){
  const m=String(t).match(/\d[\d.,]*/g);if(!m)return null;
  const v=m.slice(0,/\d\s*[-–]\s*\d/.test(t)?2:1).map(s=>{s=s.replace(/[.,]+$/,'');return/^\d{1,3}([.,]\d{3})+$/.test(s)?+s.replace(/[.,]/g,''):num(s)});
  return v.reduce((a,b)=>a+b,0)/v.length;
}
/* baris "nama | kkal | protein" (juga menerima tabel markdown) */
function parsePaste(txt){
  const out=[];
  String(txt).split('\n').forEach(l=>{
    const c=l.replace(/\*\*|`/g,'').trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(s=>s.trim());
    if(c.length<2||!c[0]||/^:?-{2,}/.test(c[0])||/^(sub)?total\b|^jumlah\b/i.test(c[0]))return;
    const k=parseNum(c[1]),p=c.length>2?parseNum(c[2]):0;
    if(k===null||k>5000)return;
    out.push({n:c[0].replace(/^[-•\d.)\s]+(?=[A-Za-z])/,'').slice(0,60),q:1,kcal:Math.round(k),p:Math.min(300,r1(p||0))});
  });
  return out;
}

function bars(){
  const E=energy(),t=sum(),pc=(a,b)=>Math.min(100,a/b*100),left=E.target-t.kcal;
  return`<div class="small row between"><span>Kalori</span><b>${fmt0(t.kcal)} / ${fmt0(E.target)} kkal</b></div>
    <div class="bar" style="--c:${left<0?'var(--org)':'var(--grn)'}"><i style="width:${pc(t.kcal,E.target)}%"></i></div>
    <div class="small row between"><span>Protein</span><b>${fmt0(t.p)} / ${E.protein} g</b></div>
    <div class="bar" style="--c:var(--blu)"><i style="width:${pc(t.p,E.protein)}%"></i></div>
    <div class="tiny muted">${left>=0?'Sisa ±'+fmt0(left)+' kkal':'Lewat ±'+fmt0(-left)+' kkal. Satu hari tidak menentukan; lanjutkan seperti biasa besok.'}</div>`;
}
function render(){
  const L=list(),y=list(addDays(today(),-1)),week=[];
  for(let i=1;i<=7;i++){const s=sum(addDays(today(),-i));if(s.kcal)week.push(s.kcal)}
  $('fLog').innerHTML=bars()+
    `<div style="margin-top:8px">${L.length?L.map((f,i)=>`<div class="kv" style="align-items:center"><span>${esc(f.n)}${f.q!==1?' ×'+fmt(f.q,f.q%1?(f.q*10%1?2:1):0):''}<br><span class="tiny muted">protein ${fmt0(f.p)} g</span></span><span class="row" style="flex:none"><b>${fmt0(f.kcal)} kkal</b><button class="btn alt sm" data-fdel="${i}" aria-label="Hapus" style="color:var(--red);padding:6px 9px">✕</button></span></div>`).join(''):'<p class="small muted">Belum ada catatan hari ini.</p>'}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm" data-fopen style="flex:1">+ CATAT MAKANAN</button>${y.length&&!L.length?'<button class="btn alt sm" data-fcopy style="flex:1">SALIN KEMARIN</button>':''}</div>`+
    (week.length?`<div class="note">Rata-rata ${week.length} hari tercatat dalam 7 hari terakhir: ±${fmt0(week.reduce((a,b)=>a+b,0)/week.length)} kkal/hari.</div>`:'');
}
function results(q){
  q=q.trim().toLowerCase();let A=all();
  if(q)A=A.filter(f=>q.split(/\s+/).every(w=>f.n.toLowerCase().includes(w)));
  else{ // tanpa kata kunci: makanan sendiri + yang paling sering dicatat 14 hari terakhir
    const c={};for(let i=0;i<14;i++)list(addDays(today(),-i)).forEach(f=>c[f.n]=(c[f.n]||0)+1);
    A=A.filter(f=>f.my||c[f.n]).sort((a,b)=>(c[b.n]||0)-(c[a.n]||0));
  }
  cur=A.slice(0,25);
  $('fdRes').innerHTML=cur.length?cur.map((f,i)=>`<div class="chk" data-fpick="${i}" style="padding:8px"><div style="flex:1"><div class="small">${f.my?'★ ':''}${esc(f.n)}</div><div class="tiny muted">${esc(f.por||'1 porsi')} · ${fmt0(f.kcal)} kkal · protein ${fmt0(f.p)} g</div></div>${f.my?`<button class="btn alt sm" data-fmydel="${i}" aria-label="Hapus dari daftar" style="color:var(--red);padding:6px 9px">✕</button>`:''}<span class="go">＋</span></div>`).join('')
    :`<p class="small muted">${q?'Tidak ditemukan. Isi manual di bawah.':'Ketik nama makanan. Makanan yang sering dicatat akan muncul di sini.'}</p>`;
}
let cur=[];
function openAdd(){
  openModal(`<div class="row between"><h2 style="margin:0">► CATAT MAKANAN</h2><button class="btn alt sm" id="fdX">✕</button></div>
    <div id="fdBars" style="margin-top:10px"></div>
    <h3>CARI</h3><input id="fdQ" placeholder="mis. nasi, ayam, tempe" autocomplete="off"><div id="fdPick"></div><div id="fdRes" style="margin-top:8px"></div>
    <h3>ISI MANUAL</h3>
    <label>Nama makanan</label><input id="fdN" maxlength="60">
    <div class="grid2"><div><label>Kalori (kkal)</label><input id="fdK" type="number" inputmode="decimal"></div><div><label>Protein (g)</label><input id="fdP" type="number" inputmode="decimal" placeholder="opsional"></div></div>
    <label class="row" style="color:var(--txt);margin:10px 0"><input type="checkbox" id="fdS" checked> Simpan ke makanan saya ★</label>
    <button class="btn" id="fdAdd">CATAT</button>
    <h3>TEMPEL DARI CLAUDE</h3>
    <p class="small muted">Kirim foto ke Claude bersama teks perintah ini, lalu tempel jawabannya di sini.</p>
    <button class="btn alt sm" id="fdPr" style="margin:8px 0;width:100%">SALIN PERINTAH UNTUK CLAUDE</button>
    <textarea id="fdT" rows="4" placeholder="Nasi putih 1 centong | 175 | 3"></textarea>
    <button class="btn" id="fdPaste" style="margin-top:8px">CATAT SEMUA BARIS</button>`);
  const upd=()=>{$('fdBars').innerHTML=bars()};upd();results('');
  const done=(n,k)=>{upd();toast('TERCATAT',n+' · '+fmt0(k)+' kkal')};
  $('fdX').onclick=closeModal;
  $('fdQ').oninput=e=>{$('fdPick').innerHTML='';results(e.target.value)};
  $('fdRes').onclick=e=>{
    const del=e.target.closest('[data-fmydel]');
    if(del){const f=cur[+del.dataset.fmydel];S.myFoods=mine().filter(x=>!same(x.n,f.n));save();results($('fdQ').value);return}
    const b=e.target.closest('[data-fpick]');if(!b)return;
    const f=cur[+b.dataset.fpick];
    $('fdPick').innerHTML=`<div class="ex" style="margin-top:8px;border-color:var(--gold)"><div class="nm">${esc(f.n)}</div><div class="tiny muted">Berapa porsi? 1 porsi = ${esc(f.por||'1 porsi')}</div>
      <div class="sets">${[.5,1,1.5,2,3].map(q=>`<button data-fq="${q}" style="width:46px">${String(q).replace('.',',')}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><input id="fdQty" type="number" inputmode="decimal" step="0.25" placeholder="lainnya" style="width:110px"><button class="btn sm" data-fq="x" style="flex:1">CATAT</button></div></div>`;
    $('fdPick').scrollIntoView({block:'center'});
    $('fdPick').onclick=ev=>{const s=ev.target.closest('[data-fq]');if(!s)return;
      const q=s.dataset.fq==='x'?num($('fdQty').value):+s.dataset.fq;
      if(q<=0||q>20){toast('CEK PORSI','Isi angka 0,25 sampai 20');return}
      const it={n:f.n,q,kcal:Math.round(f.kcal*q),p:r1(f.p*q)};add([it]);$('fdPick').innerHTML='';done(it.n,it.kcal)};
  };
  $('fdAdd').onclick=()=>{
    const n=$('fdN').value.trim(),k=Math.round(num($('fdK').value)),p=r1(num($('fdP').value));
    if(!n||k<0||k>5000||$('fdK').value===''||p<0||p>300){toast('BELUM LENGKAP','Isi nama dan kalori (0–5.000)');return}
    if($('fdS').checked)S.myFoods=[{n,por:'1 porsi',kcal:k,p}].concat(mine().filter(x=>!same(x.n,n)));
    add([{n,q:1,kcal:k,p}]);['fdN','fdK','fdP'].forEach(i=>$(i).value='');results($('fdQ').value);done(n,k);
  };
  $('fdPr').onclick=async()=>{
    const t='Perkirakan kalori dan protein makanan di foto ini. Jawab hanya dengan satu baris per makanan, tanpa judul dan tanpa total, dengan format:\nnama dan porsi | kkal | protein gram';
    try{if(window.Android&&Android.copy){Android.copy(t);return}await navigator.clipboard.writeText(t);toast('PERINTAH DISALIN','Tempel di Claude bersama foto')}
    catch(e){$('fdT').value=t;toast('SALIN MANUAL','Teksnya ada di kotak di bawah')}
  };
  $('fdPaste').onclick=()=>{
    const it=parsePaste($('fdT').value);
    if(!it.length){toast('FORMAT BELUM COCOK','Contoh: Nasi putih | 175 | 3');return}
    add(it);$('fdT').value='';done(it.length+' makanan',it.reduce((a,f)=>a+f.kcal,0));
  };
}
document.addEventListener('click',e=>{
  if(!e.target.closest)return;
  if(e.target.closest('[data-fopen]')){openAdd();return}
  if(e.target.closest('[data-fcopy]')){add(list(addDays(today(),-1)).map(f=>({...f})));renderAll();toast('DISALIN','Hapus yang tidak dimakan hari ini');return}
  const d=e.target.closest('[data-fdel]');
  if(d){day().food.splice(+d.dataset.fdel,1);save();renderAll()}
});
window.FOODLOG={render,bars,parsePaste,openAdd,sum};
})();
