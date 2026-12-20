# Misi 75 — LevelUp Life

Aplikasi Android offline untuk program turun berat badan 90 → 75 kg dengan riwayat HNP lumbal:
ceklis harian, cek nyeri, program latihan bertahap (rumah, treadmill, dumbel, kalistenik, renang),
target kalori & pola makan (puasa intermiten 16:8/14:10 atau mode Ramadan dengan jadwal imsak–maghrib),
dan update kondisi (berat, lingkar pinggang, grafik, perkiraan tanggal capai target).

## Unduh APK
Buka **Releases → Misi 75 (terbaru)** lalu unduh `Misi75.apk`. Setiap push ke `main` membangun ulang APK otomatis
(GitHub Actions). Kunci tanda tangan disimpan di cache, jadi versi baru bisa dipasang menimpa versi lama tanpa kehilangan data.

## Struktur
- `app/src/main/assets/` — aplikasi HTML/JS (index.html, app.js, data.js, fonts/)
- `app/src/main/java/.../MainActivity.java` — pembungkus WebView + tombol kembali + bagikan kode cadangan

Bukan pengganti saran medis. Konsultasikan program latihan dengan dokter Sp.KFR atau fisioterapis.
