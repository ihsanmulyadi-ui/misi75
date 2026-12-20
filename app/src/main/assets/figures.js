/* ============================================================
   Ilustrasi gerakan — figur pixel beranimasi (SVG + SMIL, offline)
   Titik: h=kepala n=bahu/leher p=pinggul m=tengah punggung (opsional)
          kR/aR lutut/pergelangan kaki dekat, kL/aL kaki jauh
          eR/wR siku/pergelangan tangan dekat, eL/wL lengan jauh
   Figur menghadap ke kanan. Lantai di y=90.
   ============================================================ */
const P = (o) => o;
const LYING = {h:[44,87],n:[52,88],p:[78,88]};
const STAND = {h:[80,19],n:[80,28],p:[80,54],kR:[80,72],aR:[80,90],kL:[80,72],aL:[80,90],eR:[80,41],wR:[80,53],eL:[80,41],wL:[80,53]};
const QUAD = {p:[62,68],n:[90,66],h:[98,62],kR:[62,86],aR:[44,88],kL:[62,86],aL:[44,88],eR:[90,78],wR:[90,89],eL:[90,78],wL:[90,89]};

const FIG = {
  curlup:{props:['floor'],
    A:{...LYING,p:[80,88],kR:[98,88],aR:[116,88],kL:[91,74],aL:[102,88],eR:[66,89],wR:[78,89],eL:[66,89],wL:[78,89]},
    B:{h:[47,80],n:[55,83],p:[80,88],kR:[98,88],aR:[116,88],kL:[91,74],aL:[102,88],eR:[67,88],wR:[78,89],eL:[67,88],wL:[78,89]}},
  sideplankK:{props:['floor'],
    A:{aR:[36,83],kR:[52,89],p:[70,88],n:[91,77],h:[98,73],eR:[91,89],wR:[104,89],aL:[36,83],kL:[52,89],eL:[83,76],wL:[73,82]},
    B:{aR:[36,83],kR:[52,89],p:[70,81],n:[91,73],h:[98.5,70],eR:[91,88],wR:[104,89],aL:[36,83],kL:[52,89],eL:[82,71],wL:[72,77]}},
  birddog:{props:['floor'],
    A:{...QUAD},
    B:{...QUAD,eR:[102,64],wR:[114,63],kL:[44,68],aL:[26,68]}},
  boxsquat:{props:['floor','chair'],db:'R',
    A:{...STAND,eR:[86,40],wR:[88,33],eL:[86,40],wL:[88,33]},
    B:{h:[75,33],n:[72,41],p:[62,64],kR:[78,70],aR:[82,90],kL:[78,70],aL:[82,90],eR:[80,47],wR:[84,39],eL:[80,47],wL:[84,39]}},
  pushup:{props:['floor','table'],
    A:{a:1,h:[93.6,44.9],n:[87.5,50],p:[67.6,66.9],kR:[53.8,78.4],aR:[40,90],kL:[53.8,78.4],aL:[40,90],eR:[91,60],wR:[92,70],eL:[91,60],wL:[92,70]},
    B:{h:[99.4,52.9],n:[92.6,57.1],p:[70.5,70.9],kR:[55.3,80.5],aR:[40,90],kL:[55.3,80.5],aL:[40,90],eR:[81,64],wR:[92,70],eL:[81,64],wL:[92,70]}},
  row1:{props:['floor','bench'],db:'R',
    A:{h:[100,49],n:[92,51],p:[66,52],kR:[72,71],aR:[74,90],kL:[66,70],aL:[50,70],eR:[93,63],wR:[93,75],eL:[90,61],wL:[88,70]},
    B:{h:[100,49],n:[92,51],p:[66,52],kR:[72,71],aR:[74,90],kL:[66,70],aL:[50,70],eR:[84,42],wR:[86,54],eL:[90,61],wL:[88,70]}},
  bridge:{props:['floor'],
    A:{...LYING,p:[77,88],kR:[94,70],aR:[102,89],kL:[93,70],aL:[101,89],eR:[64,89],wR:[76,89],eL:[64,89],wL:[76,89]},
    B:{...LYING,p:[78,77],kR:[94,70],aR:[102,89],kL:[93,70],aL:[101,89],eR:[64,89],wR:[76,89],eL:[64,89],wL:[76,89]}},
  deadbug:{props:['floor'],
    A:{...LYING,kR:[78,70],aR:[96,70],kL:[78,70],aL:[96,70],eR:[52,76],wR:[52,64],eL:[52,76],wL:[52,64]},
    B:{...LYING,kR:[78,70],aR:[96,70],kL:[95,85],aL:[113,83],eR:[41,84],wR:[30,82],eL:[52,76],wL:[52,64]}},
  carry:{props:['floor'],db:'RL',
    A:{...STAND,kR:[84,72],aR:[88,90],kL:[76,72],aL:[72,90]},
    B:{...STAND,h:[84,19],n:[84,28],p:[84,54],kR:[80,72],aR:[76,90],kL:[88,72],aL:[92,90],eR:[84,41],wR:[84,53],eL:[84,41],wL:[84,53]}},
  splitsq:{props:['floor'],
    A:{h:[80,22],n:[80,30],p:[80,56],kR:[94,72],aR:[96,90],kL:[70,73],aL:[60,90],eR:[81,43],wR:[82,55],eL:[81,43],wL:[82,55]},
    B:{h:[80,32],n:[80,40],p:[80,66],kR:[97,74],aR:[96,90],kL:[68,84],aL:[56,88],eR:[81,53],wR:[82,65],eL:[81,53],wL:[82,65]}},
  floorpress:{props:['floor'],db:'RL',
    A:{...LYING,kR:[92,72],aR:[102,89],kL:[92,72],aL:[102,89],eR:[60,89],wR:[60,77],eL:[60,89],wL:[60,77]},
    B:{...LYING,kR:[92,72],aR:[102,89],kL:[92,72],aL:[102,89],eR:[53,76],wR:[54,64],eL:[53,76],wL:[54,64]}},
  rowcs:{props:['floor','post'],db:'RL',
    A:{h:[94,30],n:[88,36],p:[70,54],kR:[72,72],aR:[70,90],kL:[72,72],aL:[70,90],eR:[90,48],wR:[91,60],eL:[90,48],wL:[91,60]},
    B:{h:[94,30],n:[88,36],p:[70,54],kR:[72,72],aR:[70,90],kL:[72,72],aL:[70,90],eR:[78,40],wR:[80,52],eL:[78,40],wL:[80,52]}},
  sideplank:{props:['floor'],
    A:{aR:[30,89],kR:[47,89],p:[64,88],n:[90,77],h:[97,74],eR:[90,89],wR:[103,89],aL:[30,89],kL:[47,89],eL:[80,79],wL:[70,84]},
    B:{aR:[30,89],kR:[47,84.5],p:[64,80],n:[90,73],h:[97.5,70],eR:[90,86],wR:[103,89],aL:[30,89],kL:[47,84.5],eL:[80,72],wL:[70,77]}},
  stepup:{props:['floor','step'],
    A:{h:[82,18],n:[81,26],p:[80,52],kR:[94,62],aR:[98,78],kL:[80,71],aL:[80,90],eR:[82,39],wR:[84,50],eL:[82,39],wL:[84,50]},
    B:{h:[97,8],n:[97,16],p:[96,42],kR:[97,60],aR:[98,78],kL:[103,57],aL:[95,71],eR:[98,29],wR:[100,40],eL:[98,29],wL:[100,40]}},
  calf:{props:['floor','wall'],
    A:{...STAND,eR:[90,38],wR:[100,36],eL:[90,38],wL:[100,36]},
    B:{h:[80,14],n:[80,23],p:[80,49],kR:[80,67],aR:[80,85],kL:[80,67],aL:[80,85],eR:[90,33],wR:[100,32],eL:[90,33],wL:[100,32]}},
  tread:{props:['tread'],
    A:{...STAND,h:[80,15],n:[80,24],p:[80,50],kR:[84,68],aR:[88,86],kL:[76,68],aL:[72,86],eR:[76,37],wR:[72,48],eL:[84,37],wL:[88,47]},
    B:{...STAND,h:[80,15],n:[80,24],p:[80,50],kR:[76,68],aR:[72,86],kL:[84,68],aL:[88,86],eR:[84,37],wR:[88,47],eL:[76,37],wL:[72,48]}},
  catcamel:{props:['floor'],
    A:{...QUAD,m:[76,58],h:[96,72]},
    B:{...QUAD,m:[76,71],h:[99,58]}},
  hipflex:{props:['floor'],
    A:{h:[76,36],n:[76,44],p:[76,70],kR:[68,88],aR:[50,89],kL:[94,72],aL:[96,90],eR:[70,56],wR:[74,66],eL:[70,56],wL:[74,66]},
    B:{h:[81,36],n:[81,44],p:[81,70],kR:[68,88],aR:[50,89],kL:[94,72],aL:[96,90],eR:[75,56],wR:[79,66],eL:[75,56],wL:[79,66]}},
  fig4:{props:['floor'],
    A:{...LYING,kL:[88,70],aL:[100,88],kR:[94,84],aR:[88,71],eR:[64,89],wR:[76,89],eL:[64,89],wL:[76,89]},
    B:{...LYING,kL:[82,70],aL:[98,64],kR:[92,78],aR:[83,71],eR:[62,78],wR:[76,74],eL:[62,78],wL:[76,74]}},
  walkeasy:{props:['floor'],
    A:{...STAND,kR:[84,72],aR:[88,90],kL:[76,72],aL:[72,90],eR:[76,41],wR:[72,52],eL:[84,41],wL:[88,51]},
    B:{...STAND,h:[84,19],n:[84,28],p:[84,54],kR:[80,72],aR:[76,90],kL:[88,72],aL:[92,90],eR:[92,41],wR:[96,51],eL:[80,41],wL:[76,52]}},
  swim:{props:['water'],
    A:{p:[60,62],n:[86,62],h:[94,62],kR:[42,60],aR:[24,58],kL:[42,64],aL:[24,66],eR:[98,61],wR:[110,61],eL:[88,74],wL:[84,84]},
    B:{p:[60,62],n:[86,62],h:[94,62],kR:[42,64],aR:[24,66],kL:[42,60],aL:[24,58],eR:[80,51],wR:[92,48],eL:[98,63],wL:[110,63]}},
  breath:{props:['floor'],
    A:{...LYING,m:[65,88],kR:[92,72],aR:[102,89],kL:[92,72],aL:[102,89],eR:[60,80],wR:[70,84],eL:[64,89],wL:[76,89]},
    B:{...LYING,m:[65,84],kR:[92,72],aR:[102,89],kL:[92,72],aL:[102,89],eR:[60,78],wR:[70,80],eL:[64,89],wL:[76,89]}},
  restpos:{props:['floor','pillow'],
    A:{...LYING,m:[65,88],kR:[94,79],aR:[112,88],kL:[94,79],aL:[112,88],eR:[64,89],wR:[76,89],eL:[64,89],wL:[76,89]},
    B:{...LYING,m:[65,86],kR:[94,79],aR:[112,88],kL:[94,79],aL:[112,88],eR:[64,89],wR:[76,89],eL:[64,89],wL:[76,89]}},
};

const FIG_PROPS = {
  floor:'<rect x="4" y="91" width="132" height="4" fill="#3d4566"/>',
  chair:'<rect x="46" y="65" width="22" height="4" fill="#8a5a2b"/><rect x="47" y="69" width="3" height="21" fill="#6b4423"/><rect x="64" y="69" width="3" height="21" fill="#6b4423"/><rect x="44" y="40" width="3" height="29" fill="#6b4423"/>',
  table:'<rect x="86" y="72" width="40" height="4" fill="#8a5a2b"/><rect x="89" y="76" width="3" height="14" fill="#6b4423"/><rect x="120" y="76" width="3" height="14" fill="#6b4423"/>',
  bench:'<rect x="44" y="72" width="50" height="5" fill="#8a5a2b"/><rect x="48" y="77" width="3" height="13" fill="#6b4423"/><rect x="88" y="77" width="3" height="13" fill="#6b4423"/>',
  post:'<rect x="98" y="38" width="4" height="52" fill="#6b4423"/><rect x="94" y="36" width="12" height="5" fill="#8a5a2b"/>',
  step:'<rect x="86" y="80" width="40" height="10" fill="#7a8296"/><rect x="86" y="80" width="40" height="2" fill="#a7afc2"/>',
  wall:'<rect x="102" y="10" width="6" height="80" fill="#4a5270"/>',
  tread:'<rect x="34" y="88" width="88" height="5" fill="#2a2f45"/><rect x="34" y="88" width="88" height="2" fill="#5d6585"/><rect x="116" y="46" width="4" height="42" fill="#7a8296"/><rect x="108" y="42" width="16" height="6" fill="#4fa3e0"/>',
  water:'<rect x="4" y="54" width="132" height="42" fill="#3b7dd8" opacity=".35"/><path d="M4 54 h132" stroke="#7fb4f0" stroke-width="2" stroke-dasharray="6 4"/>',
  pillow:'<ellipse cx="96" cy="86" rx="10" ry="4" fill="#b07ad8"/>',
};

function figSVG(id){
  const f=FIG[id];if(!f)return'';
  const A=f.A,B=f.B,pt=(o,k)=>o[k]||(k==='m'?[(o.p[0]+o.n[0])/2,(o.p[1]+o.n[1])/2]:null);
  const dur='3.2s',kt='0;0.35;0.5;0.85;1',spl='0.4 0 0.6 1;0 0 1 1;0.4 0 0.6 1;0 0 1 1';
  const an=(attr,a,b)=>a===b?'':`<animate attributeName="${attr}" values="${a};${a};${b};${b};${a}" keyTimes="${kt}" calcMode="spline" keySplines="${spl}" dur="${dur}" repeatCount="indefinite"/>`;
  const seg=(k1,k2,col,w)=>{const a1=pt(A,k1),a2=pt(A,k2),b1=pt(B,k1)||a1,b2=pt(B,k2)||a2;if(!a1||!a2)return'';
    return`<line x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round">`+
      an('x1',a1[0],b1[0])+an('y1',a1[1],b1[1])+an('x2',a2[0],b2[0])+an('y2',a2[1],b2[1])+'</line>'};
  const dot=(k,r,col)=>{const a=pt(A,k),b=pt(B,k)||a;if(!a)return'';return`<circle cx="${a[0]}" cy="${a[1]}" r="${r}" fill="${col}">${an('cx',a[0],b[0])}${an('cy',a[1],b[1])}</circle>`};
  const db=(k)=>{const a=pt(A,k),b=pt(B,k)||a;if(!a)return'';
    const g=`<rect x="-6" y="-1.5" width="12" height="3" fill="#a7afc2"/><rect x="-7" y="-4" width="3" height="8" fill="#5d6585"/><rect x="4" y="-4" width="3" height="8" fill="#5d6585"/>`;
    return`<g transform="translate(${a[0]} ${a[1]})">${g}${a[0]===b[0]&&a[1]===b[1]?'':`<animateTransform attributeName="transform" type="translate" values="${a[0]} ${a[1]};${a[0]} ${a[1]};${b[0]} ${b[1]};${b[0]} ${b[1]};${a[0]} ${a[1]}" keyTimes="${kt}" calcMode="spline" keySplines="${spl}" dur="${dur}" repeatCount="indefinite"/>`}</g>`};
  const far='#8d8775',near='#f2ead3',shirt='#4fa3e0',pants='#33405e',skin='#f1c08f';
  let s='';
  (f.props||[]).forEach(p=>s+=FIG_PROPS[p]||'');
  // anggota badan jauh dulu (di belakang)
  s+=seg('n','eL',far,4)+seg('eL','wL',far,4)+seg('p','kL',far,5)+seg('kL','aL',far,4);
  if(f.db&&f.db.includes('L'))s+=db('wL');
  // badan
  s+=seg('p','m',pants,7)+seg('m','n',shirt,7);
  s+=dot('h',6,skin);
  // anggota badan dekat
  s+=seg('p','kR',pants,5)+seg('kR','aR',near,4)+seg('n','eR',shirt,4)+seg('eR','wR',skin,4);
  if(f.db&&f.db.includes('R'))s+=db('wR');
  // potong tinggi gambar agar figur tidak kecil di tengah ruang kosong
  let top=96;[A,B].forEach(o=>Object.keys(o).forEach(k=>{if(Array.isArray(o[k]))top=Math.min(top,o[k][1]-(k==='h'?8:4))}));
  if((f.props||[]).includes('water'))top=Math.min(top,48);
  if((f.props||[]).includes('chair'))top=Math.min(top,36);
  if((f.props||[]).includes('wall'))top=Math.min(top,8);
  if((f.props||[]).includes('post'))top=Math.min(top,32);
  top=Math.max(0,Math.min(top,96-46));
  return`<svg class="fig" viewBox="4 ${top} 132 ${97-top}" role="img" aria-label="Ilustrasi gerakan">${s}</svg>`;
}
