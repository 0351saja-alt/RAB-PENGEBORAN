# Telaah Kritis Spesifikasi v1

Status setiap butir: **TERBUKA** (butuh keputusan pengguna), **ASUMSI SEMENTARA**
(dipakai di kode sampai dikonfirmasi, bisa diganti lewat pengaturan), atau **CATATAN**.

## A. Drilling Plan

### A1. Metode hitung jumlah titik — DIPUTUSKAN 2026-11-30: keduanya tersedia, dipilih per proyek
"Berdasarkan luas dan spasi" bisa berarti dua hal yang hasilnya jauh berbeda:

| Metode | Rumus | 1 ha (100×100 m), spasi 50×50 |
|---|---|---|
| Luas sel | `ceil(area_m² / (sx × sy))` | 4 titik |
| Simpul grid (titik di sudut & tepi) | `(floor(P/sx)+1) × (floor(L/sy)+1)` | 9 titik |

Selisihnya 125% pada area kecil dan mengecil pada area besar (100 ha: 400 vs 441).
Metode simpul grid butuh dimensi atau polygon, bukan hanya luas. Pada area tidak
beraturan, hanya polygon + grid clipping yang benar-benar akurat.

**Keputusan pengguna:** kedua metode tersedia sebagai dropdown dan dipilih per proyek.
Default "luas sel" karena hanya itu yang bisa dihitung dari luas saja.

### A2. Luas vs area efektif — ASUMSI SEMENTARA
Titik dihitung dari **area efektif** (ha). Jika kosong, area efektif = luas.
Area efektif tidak boleh melebihi luas.

### A3. Jumlah titik & target meter muncul sebagai input sekaligus hasil — ASUMSI SEMENTARA
Dibuat dua mode: *otomatis* (dihitung) atau *manual override*. Hasil selalu
menampilkan nilai yang dipakai dan sumbernya, agar tidak ada dua angka berbeda.

### A4. Basis produktivitas "m/bulan" — DIPUTUSKAN 2026-11-30
Tidak jelas apakah 300 m/bulan berarti per 30 hari kalender atau per 26 hari efektif,
dan apakah sudah untuk 1 shift atau 2 shift.
Kesalahan di sini langsung menggeser jumlah rig dan durasi.

**Keputusan pengguna:** angka m/bulan per rig sudah final (tidak dikali jumlah shift)
dan dapat diubah per proyek sesuai kondisi lokasi (misalnya data ketebalan).
Kode: 1 bulan = 26 hari efektif; override per tipe rig di input proyek, dengan kolom
"dasar penyesuaian". Parameter faktor shift dihapus agar tidak ada penyesuaian ganda.

### A5. Produktivitas tunggal untuk semua kedalaman & topografi — CATATAN
Laju bor nyata turun seiring kedalaman, litologi keras, dan akses sulit. Angka flat
cocok untuk kedalaman 20 m, tetapi berisiko bila kedalaman diubah ke 50–100 m.
Usulan: tambahkan faktor koreksi topografi/akses (default 1,0) yang nilainya
ditentukan pengguna, bukan dikarang.

### A6. Kebutuhan rig — ASUMSI SEMENTARA
`hari_efektif_target = target_hari_kalender × 26/30`
`kapasitas_rig = produktivitas_bulanan / 26 × faktor_shift × hari_efektif_target`
`rig_dibutuhkan = ceil(total_meter / kapasitas_rig)`
Untuk mixed fleet: durasi dihitung dari total kapasitas harian semua rig.
Waktu moving antar titik, setup, dan mob/demob belum termasuk dalam durasi ini.

## B. Equipment

- **B1 — TERBUKA:** "Rental Jacro Rp60 juta/bulan" berlaku untuk Jacro 175 dan 200
  sekaligus? Harga rental MD belum ada.
- **B2 — TERBUKA:** "Tools 20% harga rental" untuk rig milik sendiri basisnya apa?
- **B3 — TERBUKA:** Data depresiasi (harga beli, umur ekonomis, nilai sisa) dan
  maintenance belum ada, jadi rental vs ownership belum bisa dihitung.

## C. Risiko double counting (perlu aturan kepemilikan biaya)

| Komponen | Muncul di | Usulan pemilik tunggal |
|---|---|---|
| Tools | Bagian 3 (20% rental) dan Bagian 5 ("tools") | Bagian 3 saja, Bagian 5 hanya tools non-rig |
| Maintenance | Bagian 3 dan Bagian 5 | Bagian 3 untuk rig, Bagian 5 untuk LV/excavator milik sendiri |
| Driver LV | Manpower (1 driver/LV) dan LV ("driver terpisah") | Manpower |
| BBM LV/excavator | Operational cost; tarif rental bisa sudah termasuk BBM | Konfirmasi apakah tarif Rp28 jt dan Rp400rb/HM sudah termasuk BBM/operator |

## D. Operational cost

- **D1 — TERBUKA:** Excavator Rp400.000/HM butuh basis jam (HM per titik atau per
  moving). Belum ada.
- **D2 — ASUMSI SEMENTARA:** Pemicu excavator memakai `max(spasi_x, spasi_y) > 50 m`.
- **D3 — CATATAN:** "Harga solar terkini" tidak bisa diambil otomatis secara andal di
  aplikasi tanpa backend. Harga disimpan sebagai master data dengan sumber dan
  tanggal berlaku, diisi dari publikasi resmi, dan aplikasi memberi peringatan bila
  harga sudah lewat masa berlaku.

## E. Financial

- **E1 — CATATAN:** Billable meter = `max(meter_aktual, 1.000)`. Konfirmasi apakah
  minimum 1.000 m berlaku per proyek atau per prospek.
- **E2 — TERBUKA:** Cash flow dan modal kerja butuh termin pembayaran klien
  (misalnya DP, progres bulanan, retensi). Belum ada.
- **E3 — ASUMSI SEMENTARA:** overhead = % × biaya langsung; contingency = % ×
  (langsung + overhead); harga = HPP ÷ (1 − margin), yaitu margin atas harga jual;
  pajak = % × harga sebelum pajak. Perlu konfirmasi, terutama margin atas harga jual
  vs markup atas biaya (20% margin ≠ 20% markup).
- **E4 — DIPUTUSKAN 2026-11-30:** harga ditampilkan dalam dua versi: all-in per meter
  dan rate per meter + mob/demob lump sum. Uji otomatis memastikan total keduanya sama.
- **E5 — CATATAN:** biaya berbasis waktu dihitung selama durasi pemboran armada;
  hari mob/demob, setup, dan standby belum termasuk.

## F. Suplai air (instruksi pengguna 2026-11-30)

Per jalur: 1 pompa sedot dekat mesin + 1 pompa suplai dari sungai. Jika jarak jauh,
ditambah pompa transit, bak, dan waterman.

- **F1 — ASUMSI SEMENTARA:** `transit = ceil(jarak / jangkauan_per_pompa) − 1`; satu bak
  per titik transit; waterman = transit × (waterman per transit per shift) × shift.
- **F2 — ASUMSI SEMENTARA:** default satu jalur air per rig; bisa diubah ke satu jalur bersama.
- **F3 — CATATAN:** jangkauan pompa sangat dipengaruhi beda elevasi (head), bukan hanya
  jarak datar. Nilai jangkauan diisi pengguna sesuai spek pompa dan kondisi lapangan.
- **F4 — TERBUKA:** apakah pompa sudah termasuk dalam "tools 20%"? Jika ya, biaya pompa
  di modul air terhitung ganda dan harus dinolkan.

## G. Patokan perencanaan (keputusan pengguna 2026-11-30)

Patokan utama adalah **target meter**, bukan luas. Mode default: jumlah titik =
target meter ÷ kedalaman (dibulatkan ke atas); area setara = titik × spasi X × spasi Y
ditampilkan sebagai informasi (dipakai misalnya untuk survei). Mode luas tetap tersedia.
