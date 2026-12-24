/* ============================================================
   DATA PROGRAM — Misi 75
   Semua latihan dipilih agar ramah untuk riwayat HNP lumbal:
   tulang belakang netral, tanpa fleksi berulang, tanpa lompatan,
   tanpa beban berat di pundak.
   sets: [fase1, fase2, fase3]  ->  "set x repetisi"
   ============================================================ */

const EX = {
  // ---------- perawatan punggung harian (McGill Big 3) ----------
  curlup: {n:'Curl-up modifikasi', how:'Berbaring, satu lutut ditekuk, satu kaki lurus. Kedua tangan di bawah pinggang. Angkat kepala & bahu sedikit saja (beberapa cm), tahan, turun. Ganti kaki di tengah set.', hnp:'Leher dan pinggang tetap diam — yang bergerak hanya bahu, sedikit.', sets:['6-4-2 rep, tahan 8 dtk','6-4-2 rep, tahan 10 dtk','6-4-2 rep, tahan 10 dtk']},
  sideplankK:{n:'Side plank bertumpu lutut', how:'Berbaring miring, siku di bawah bahu, lutut ditekuk. Angkat pinggul sampai badan lurus dari kepala ke lutut.', hnp:'Jangan biarkan pinggul turun atau terdorong ke belakang.', sets:['3x 10 dtk per sisi','3x 15 dtk per sisi','3x 20 dtk per sisi']},
  birddog:{n:'Bird dog', how:'Merangkak. Julurkan tangan kanan & kaki kiri sampai lurus, tahan, kembali. Ganti sisi.', hnp:'Punggung tetap rata seperti meja — bayangkan ada gelas air di pinggang.', sets:['6-4-2 rep per sisi, tahan 8 dtk','6-4-2 rep per sisi, tahan 10 dtk','6-4-2 rep per sisi, tahan 10 dtk']},

  // ---------- kekuatan ----------
  boxsquat:{n:'Box squat ke kursi', how:'Berdiri di depan kursi, kaki selebar bahu. Duduk pelan sampai menyentuh kursi (jangan menjatuhkan diri), lalu berdiri. Fase 2+: pegang 1 dumbel di depan dada (goblet).', hnp:'Dada tegak, punggung netral. Gunakan kursi yang cukup tinggi agar pinggang tidak ikut membulat.', sets:['2x10 tanpa beban','3x10 goblet ringan','3x8-12 goblet lebih berat'], gear:'Kursi, dumbel'},
  pushup:{n:'Push-up (bertahap)', how:'Fase 1: tangan di meja/dinding. Fase 2: tangan di lantai, lutut menumpu. Fase 3: push-up penuh.', hnp:'Badan lurus seperti papan, perut dikencangkan. Pinggang jangan melorot.', sets:['2x8-10 inklinasi','3x8-12 lutut menumpu','3x6-12 penuh'], gear:'Meja/dinding'},
  row1:{n:'Dumbel row satu tangan', how:'Satu tangan dan satu lutut bertumpu di kursi/bangku. Tarik dumbel ke arah pinggang, siku dekat badan, turunkan pelan.', hnp:'Tumpuan tangan menjaga punggung tetap netral. Jangan memutar badan saat menarik.', sets:['2x10 per sisi ringan','3x10 per sisi','3x8-12 per sisi lebih berat'], gear:'Dumbel, kursi'},
  bridge:{n:'Glute bridge → hip thrust', how:'Berbaring, lutut ditekuk. Angkat pinggul dengan menekan tumit & mengencangkan bokong, tahan 2 dtk. Fase 2+: punggung atas di sofa (hip thrust), dumbel di pinggul.', hnp:'Berhenti saat badan lurus — jangan melengkungkan pinggang di atas.', sets:['2x12','3x12 hip thrust','3x10-12 hip thrust + dumbel'], gear:'Sofa, dumbel'},
  deadbug:{n:'Dead bug', how:'Berbaring, tangan lurus ke atas, lutut 90°. Turunkan tangan kanan & kaki kiri pelan, kembali, ganti sisi.', hnp:'Pinggang tetap menempel lantai. Kalau terangkat, kurangi jangkauan kaki.', sets:['2x6 per sisi','3x8 per sisi','3x10 per sisi']},
  carry:{n:'Farmer carry', how:'Pegang dumbel di kedua sisi, berdiri tegak, jalan pelan bolak-balik.', hnp:'Melatih otot penstabil tulang belakang. Ambil dumbel dari kursi, bukan dari lantai.', sets:['—','3x 30 dtk','3x 40 dtk lebih berat'], gear:'Dumbel', min:2},
  splitsq:{n:'Split squat statis', how:'Satu kaki di depan, satu di belakang. Turunkan lutut belakang mendekati lantai, naik lagi. Boleh berpegangan dinding.', hnp:'Badan tegak lurus, turun sebatas nyaman.', sets:['2x8 per kaki','3x10 per kaki','3x8-10 per kaki + dumbel'], gear:'Dinding, dumbel'},
  floorpress:{n:'Floor press dumbel', how:'Berbaring di lantai, lutut ditekuk. Dorong dumbel ke atas dari dada, turunkan sampai siku menyentuh lantai.', hnp:'Lantai membatasi gerak, jadi bahu & pinggang aman. Pinggang tetap rata.', sets:['2x10 ringan','3x10','3x8-12 lebih berat'], gear:'Dumbel'},
  rowcs:{n:'Row bertumpu dada', how:'Berdiri menghadap sandaran kursi/meja tinggi, dada menempel. Tarik dua dumbel ke pinggang.', hnp:'Dada yang bertumpu mencegah pinggang menahan beban.', sets:['2x10','3x10','3x8-12'], gear:'Dumbel, sandaran'},
  sideplank:{n:'Side plank', how:'Fase 1–2 bertumpu lutut, fase 3 bertumpu kaki.', hnp:'Badan lurus, jangan menahan napas.', sets:['3x 15 dtk/sisi (lutut)','3x 20 dtk/sisi (lutut)','3x 20-30 dtk/sisi (kaki)']},
  stepup:{n:'Step-up rendah', how:'Naik ke anak tangga terendah dengan satu kaki, berdiri tegak, turun pelan. Pegang pegangan tangga.', hnp:'Langkah rendah dulu, tanpa lompatan.', sets:['2x8 per kaki','3x10 per kaki','3x10 per kaki + dumbel'], gear:'Anak tangga'},
  calf:{n:'Calf raise', how:'Berdiri berpegangan, jinjit pelan, tahan 1 dtk, turun.', hnp:'Aman. Juga melatih kekuatan kaki yang sering terdampak saraf L5–S1.', sets:['2x15','3x15','3x15-20 + dumbel']},

  // ---------- kardio & mobilitas ----------
  tread:{n:'Treadmill / walkpad zona 2', how:'Jalan cepat dengan napas lebih cepat tapi masih bisa mengobrol. Incline 0–3%.', hnp:'Langkah pendek dan tegak, jangan bersandar ke pegangan. Hindari incline tinggi.', sets:['20-25 mnt, 4,5-5 km/j','30-35 mnt, 5-5,5 km/j','40-45 mnt, 5-6 km/j'], gear:'Treadmill'},
  catcamel:{n:'Cat-camel pelan', how:'Merangkak, lengkungkan punggung ke atas lalu ke bawah perlahan dalam rentang kecil.', hnp:'Untuk melumasi sendi, bukan meregang. Berhenti sebelum nyeri.', sets:['1x8','1x8','1x8']},
  hipflex:{n:'Peregangan hip flexor', how:'Posisi setengah berlutut, dorong pinggul ke depan pelan sampai paha depan terasa meregang.', hnp:'Kencangkan bokong agar pinggang tidak melengkung.', sets:['2x 20 dtk/sisi','2x 30 dtk/sisi','2x 30 dtk/sisi']},
  fig4:{n:'Peregangan bokong (figure-4) berbaring', how:'Berbaring, letakkan pergelangan kaki kanan di atas lutut kiri, tarik paha kiri ke dada pelan.', hnp:'Dilakukan berbaring agar pinggang tertopang.', sets:['2x 20 dtk/sisi','2x 30 dtk/sisi','2x 30 dtk/sisi']},
  walkeasy:{n:'Jalan santai', how:'Jalan di permukaan datar dengan kecepatan nyaman.', hnp:'Berjalan adalah salah satu aktivitas paling aman untuk HNP.', sets:['20 mnt','25 mnt','30 mnt']},
  swim:{n:'Berenang', how:'Pemanasan jalan di air 5 mnt, lalu interval: renang 1 putaran (25–50 m) + istirahat 1 mnt. Pendinginan 5 mnt.', hnp:'Pakai gaya bebas atau punggung. Hindari gaya kupu-kupu; gaya dada hanya kalau tidak memicu nyeri. Jalan di air adalah alternatif yang aman.', sets:['30 mnt total, 6-8 putaran','35-40 mnt, 10-12 putaran','45 mnt, 14-16 putaran'], gear:'Kolam'},
  breath:{n:'Napas diafragma', how:'Berbaring, lutut ditekuk, satu tangan di perut. Tarik napas lewat hidung 4 dtk, perut mengembang; hembuskan 6 dtk.', hnp:'Membantu relaksasi otot punggung saat nyeri.', sets:['5 mnt','5 mnt','5 mnt']},
  restpos:{n:'Istirahat posisi nyaman', how:'Berbaring telentang dengan bantal di bawah lutut, atau miring dengan bantal di antara lutut.', hnp:'Istirahat singkat boleh, tetapi tetap bergerak ringan di sela-selanya.', sets:['10-15 mnt','10-15 mnt','10-15 mnt']},
};

const BACK_CARE = ['curlup','sideplankK','birddog'];

// Jadwal mingguan: 0=Minggu ... 6=Sabtu.  "swim" dipindah sesuai hari renang di profil.
const SESSIONS = {
  strA:  {n:'Kekuatan A', ic:'💪', type:'strength', ex:['boxsquat','pushup','row1','bridge','deadbug','carry'], dur:'35-45 mnt'},
  strB:  {n:'Kekuatan B', ic:'💪', type:'strength', ex:['splitsq','floorpress','rowcs','sideplank','stepup','calf'], dur:'35-45 mnt'},
  cardio:{n:'Kardio treadmill', ic:'🏃', type:'cardio', ex:['tread'], dur:'25-50 mnt'},
  cardioMob:{n:'Kardio + mobilitas', ic:'🧘', type:'cardio', ex:['tread','catcamel','hipflex','fig4'], dur:'30-50 mnt'},
  swim:  {n:'Berenang', ic:'🏊', type:'swim', ex:['swim'], dur:'30-45 mnt'},
  active:{n:'Istirahat aktif', ic:'🚶', type:'rest', ex:['walkeasy','catcamel'], dur:'20-30 mnt'},
  // mode khusus
  light: {n:'Latihan ringan (nyeri sedang)', ic:'🩹', type:'light', ex:['walkeasy','bridge','deadbug','catcamel','breath'], dur:'15-20 mnt'},
  rest:  {n:'Hari pemulihan', ic:'🛌', type:'rest', ex:['restpos','breath','walkeasy'], dur:'15-25 mnt'},
};
// urutan default Senin..Minggu bila hari renang = Sabtu
const WEEK_DEFAULT = {1:'strA',2:'cardio',3:'strB',4:'cardioMob',5:'strA',6:'swim',0:'active'};

const AVOID = [
  'Sit-up / crunch penuh dan Russian twist',
  'Membungkuk dengan kaki lurus (toe touch, good morning)',
  'Deadlift konvensional dan back squat barbel berat',
  'Leg press berat (pinggang membulat di posisi bawah)',
  'Lompat, burpee, skipping, lari di permukaan keras (setidaknya fase 1–2)',
  'Overhead press berdiri dengan beban berat',
  'Mengangkat beban dari lantai dengan punggung membungkuk — angkat dari kursi atau tekuk lutut',
  'Gaya renang kupu-kupu',
];

const PHASES = [
  {n:'Fase 1 · Adaptasi', weeks:'Minggu 1–4', d:'Bangun kebiasaan, gerakan ringan, kenali respons punggung. Intensitas ringan (masih bisa bicara lancar, 6/10).'},
  {n:'Fase 2 · Penguatan', weeks:'Minggu 5–12', d:'Tambah set dan beban dumbel bertahap (naik ±10% bila 2 sesi berturut-turut terasa mudah dan nyeri tidak bertambah).'},
  {n:'Fase 3 · Progresi', weeks:'Minggu 13+', d:'Variasi lebih menantang (push-up penuh, side plank penuh, beban lebih berat). Tetap tanpa gerakan di daftar hindari.'},
];

/* ---------- makanan (perkiraan kalori per porsi) ---------- */
const FOODS = [ // [nama, porsi, kkal, protein g] — perkiraan
 ['Makanan pokok',[
  ["Nasi putih","1 centong (100 g)",175,3],
  ["Nasi merah","1 centong (100 g)",150,3],
  ["Nasi uduk","1 porsi (150 g)",260,5],
  ["Nasi goreng","1 piring",500,14],
  ["Nasi kuning","1 porsi (150 g)",250,5],
  ["Lontong/ketupat","1 buah sedang (100 g)",145,2.5],
  ["Bubur ayam","1 mangkuk",350,15],
  ["Kentang rebus","1 buah sedang (150 g)",125,3],
  ["Ubi/singkong rebus","1 potong (100 g)",125,1],
  ["Jagung rebus","1 buah sedang",130,4.5],
  ["Roti tawar","1 lembar",75,2.5],
  ["Roti gandum","1 lembar",70,3],
  ["Oat","4 sdm (40 g)",150,5],
  ["Mi instan","1 bungkus",380,8],
  ["Bihun goreng","1 piring",380,9],
  ["Mi goreng","1 piring",480,13],
 ]],
 ['Lauk hewani',[
  ["Dada ayam tanpa kulit, bakar/rebus","1 potong (100 g)",165,31],
  ["Ayam goreng","1 potong paha/dada",260,22],
  ["Ayam bakar","1 potong",210,24],
  ["Ayam geprek/tepung","1 potong",350,24],
  ["Opor ayam","1 potong + kuah",290,20],
  ["Telur rebus","1 butir",75,6.5],
  ["Telur ceplok","1 butir",110,6.5],
  ["Telur dadar","1 butir",130,7],
  ["Telur balado","1 butir",130,7],
  ["Ikan kembung/nila bakar","1 ekor sedang (100 g)",150,22],
  ["Ikan goreng","1 ekor sedang (100 g)",220,21],
  ["Lele goreng","1 ekor",240,18],
  ["Pepes ikan","1 bungkus (100 g)",130,19],
  ["Ikan teri goreng","2 sdm (15 g)",50,7],
  ["Udang rebus/tumis","5 ekor sedang (75 g)",90,16],
  ["Tuna/sarden kaleng","½ kaleng kecil (75 g)",120,15],
  ["Daging sapi rendang","1 potong (50 g)",200,12],
  ["Daging sapi semur/tumis","1 porsi (75 g)",190,18],
  ["Hati ayam","1 pasang (50 g)",85,12],
  ["Bakso sapi","5 butir sedang (75 g)",150,9],
  ["Sosis","1 buah (40 g)",115,4.5],
  ["Nugget ayam goreng","3 buah (60 g)",170,8],
 ]],
 ['Lauk nabati',[
  ["Tempe kukus/bacem","2 potong (50 g)",100,9],
  ["Tempe goreng","2 potong (50 g)",160,9],
  ["Orek tempe","3 sdm (50 g)",150,8],
  ["Tahu kukus","2 potong (100 g)",80,8],
  ["Tahu goreng","2 potong (80 g)",130,9],
  ["Kacang tanah rebus/sangrai","1 genggam (30 g)",170,7],
  ["Edamame rebus","1 mangkuk kecil (100 g)",120,11],
  ["Bubur kacang hijau","1 mangkuk",250,8],
 ]],
 ['Masakan & jajanan',[
  ["Soto ayam (tanpa nasi)","1 mangkuk",250,18],
  ["Soto Bandung (tanpa nasi)","1 mangkuk",230,17],
  ["Sop ayam","1 mangkuk",150,12],
  ["Rawon/sop daging (tanpa nasi)","1 mangkuk",250,20],
  ["Sate ayam + bumbu kacang","10 tusuk",400,32],
  ["Gado-gado/lotek","1 porsi",380,15],
  ["Karedok","1 porsi",250,10],
  ["Ketoprak","1 porsi",430,16],
  ["Mi ayam","1 mangkuk",450,18],
  ["Mi bakso","1 mangkuk",420,18],
  ["Batagor/siomay + bumbu","5 potong",380,15],
  ["Pempek kapal selam","1 buah",330,12],
  ["Seblak","1 porsi",420,12],
  ["Nasi padang + rendang","1 bungkus",800,30],
  ["Pecel lele + nasi","1 porsi",650,26],
  ["Capcay","1 porsi",160,9],
  ["Burger ayam","1 buah",430,18],
  ["Pizza","1 potong sedang",270,11],
 ]],
 ['Sayur',[
  ["Sayur bening / sop","1 mangkuk",40,2],
  ["Sayur asem","1 mangkuk",80,3],
  ["Sayur lodeh","1 mangkuk",170,5],
  ["Tumis sayur","1 mangkuk",100,3],
  ["Tumis kangkung","1 porsi",95,3],
  ["Urap","1 porsi",120,4],
  ["Lalapan mentah/rebus","1 piring kecil",25,1.5],
  ["Sambal terasi","1 sdm",25,0.5],
 ]],
 ['Buah & susu',[
  ["Pepaya","1 potong besar (150 g)",60,1],
  ["Pisang","1 buah sedang",105,1.3],
  ["Apel","1 buah",75,0.4],
  ["Jeruk","1 buah",60,1],
  ["Mangga","½ buah (100 g)",60,0.8],
  ["Semangka","1 potong besar (200 g)",60,1.2],
  ["Melon","1 potong besar (150 g)",50,1.2],
  ["Alpukat","½ buah (100 g)",160,2],
  ["Salak","2 buah (100 g)",80,0.8],
  ["Kurma","3 butir kecil",70,0.6],
  ["Susu rendah lemak","1 gelas (200 ml)",90,7],
  ["Susu full cream","1 gelas (200 ml)",125,6.5],
  ["Susu kedelai tanpa gula","1 gelas (200 ml)",80,7],
  ["Yogurt plain","1 cup (100 g)",60,4],
  ["Keju","1 lembar (20 g)",65,4],
  ["Whey protein","1 scoop (30 g)",120,24],
 ]],
 ['Perlu dibatasi',[
  ["Gorengan (bakwan/tahu isi)","1 buah",140,3],
  ["Pisang goreng","1 buah",180,1.5],
  ["Es teh manis","1 gelas",110,0],
  ["Kopi hitam + 1 sdt gula","1 gelas",25,0.3],
  ["Kopi susu gula aren","1 gelas",200,4],
  ["Minuman bersoda","1 kaleng (330 ml)",140,0],
  ["Boba milk tea","1 gelas sedang",350,4],
  ["Martabak manis","1 potong",250,5],
  ["Martabak telur","1 potong",150,6],
  ["Donat","1 buah",230,4],
  ["Biskuit","3 keping",140,2],
  ["Cokelat","4 kotak (25 g)",135,1.8],
  ["Keripik singkong/kentang","1 bungkus kecil (30 g)",155,1.5],
  ["Es krim","1 scoop (65 g)",135,2.3],
  ["Kolak pisang","1 mangkuk",250,2.5],
  ["Minyak goreng","1 sdm",120,0],
  ["Santan kental","2 sdm (30 ml)",65,0.6],
  ["Gula pasir","1 sdm",50,0],
  ["Kerupuk","3 keping",80,1],
 ]],
];

// contoh menu (porsi untuk target ±1.900 kkal; app menskalakan teks porsinya)
const MENUS = {
  normal: [ // jendela makan 8 jam: makan 1, camilan, makan 2
    {slot:'Makan 1 (buka jendela)', pct:.37, items:[
      ['A','Nasi 1¼ centong, ayam bakar 1 potong, tempe 2, tumis buncis, pepaya'],
      ['B','Nasi merah 1¼ centong, ikan kembung bakar, tahu 2, sayur asem, jeruk'],
      ['C','Oat 4 sdm + susu rendah lemak, 2 telur rebus, pisang, sayur sop']]},
    {slot:'Camilan', pct:.16, items:[
      ['A','2 telur rebus + 1 apel'],['B','Yogurt plain + pepaya'],['C','Ubi rebus 1 potong + susu rendah lemak']]},
    {slot:'Makan 2 (sebelum jendela tutup)', pct:.37, items:[
      ['A','Nasi 1 centong, ikan/ayam 1 potong, tahu 2, sayur bening, semangka'],
      ['B','Kentang rebus, dada ayam 1 potong, telur 1, tumis sayur'],
      ['C','Nasi 1 centong, pepes ikan, tempe 2, sayur sop']]},
    {slot:'Cadangan', pct:.10, items:[['','Buah atau segelas susu rendah lemak bila masih lapar, masih di dalam jendela makan']]},
  ],
  ramadan: [
    {slot:'Sahur', pct:.35, items:[
      ['A','Nasi 1¼ centong, ayam/ikan 1 potong, telur, sayur, pisang, air 2 gelas'],
      ['B','Nasi merah 1¼ centong, tempe 2, tahu 2, sayur sop, kurma 3'],
      ['C','Oat + susu, 2 telur rebus, roti gandum 1, buah']]},
    {slot:'Berbuka', pct:.12, items:[['','3 kurma + air putih 2 gelas + buah atau sup. Salat Maghrib dulu sebelum makan berat.']]},
    {slot:'Makan malam', pct:.38, items:[
      ['A','Nasi 1 centong, ikan bakar, tempe 2, sayur bening'],
      ['B','Nasi 1 centong, ayam tanpa kulit, tahu, tumis sayur'],
      ['C','Kentang rebus, dada ayam, telur, sayur sop']]},
    {slot:'Setelah tarawih', pct:.15, items:[['','Susu rendah lemak/yogurt + buah, atau 2 telur rebus. Air 2 gelas.']]},
  ],
};

// Lokasi untuk hitung jadwal salat (Kemenag: Subuh 20°, Isya 18°)
const CITIES = {
  bandung:{n:'Bandung',lat:-6.9175,lon:107.6191,elev:700},
  sumedang:{n:'Sumedang',lat:-6.8573,lon:107.9203,elev:0},
  garut:{n:'Garut',lat:-7.2279,lon:107.9087,elev:700},
  jakarta:{n:'Jakarta',lat:-6.2088,lon:106.8456,elev:8},
};
// Perkiraan Ramadan (kalender Kemenag; tetap tunggu sidang isbat — bisa diubah di Profil)
const RAMADAN_EST = [
  {y:1448,start:'2027-02-08',end:'2027-03-09'},
  {y:1449,start:'2028-01-28',end:'2028-02-25'},
];
