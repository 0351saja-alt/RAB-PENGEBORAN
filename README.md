# RAB Pengeboran Eksplorasi

Aplikasi untuk perencanaan pemboran eksplorasi: perhitungan RAB, HPP, harga
penawaran per meter, kebutuhan peralatan dan manpower, produktivitas, durasi
pekerjaan, serta analisis keekonomian proyek.

> Status: **kerangka awal**. Belum ada formula, harga, standar produktivitas,
> maupun spesifikasi teknis. Semua itu akan diisi bertahap berdasarkan data
> dari pengguna. Repo ini sengaja tidak memuat angka karangan.

## Prinsip desain

1. **Pemisahan lapisan** — master data, parameter input, asumsi, formula, dan
   hasil disimpan terpisah (lihat struktur di bawah).
2. **Tanpa angka hardcode** — formula hanya menerima nilai dari input, asumsi,
   atau master data. Setiap nilai master data wajib punya sumber dan tanggal berlaku.
3. **Hitung ulang otomatis** — hasil selalu diturunkan dari input, tidak pernah diisi manual.
4. **Cegah double counting** — setiap komponen biaya dimiliki tepat satu modul.
5. **Perubahan terkendali** — parameter atau formula yang sudah disepakati tidak
   diubah tanpa persetujuan pengguna. Setiap tahap diverifikasi (unit test) sebelum ditutup.

## Struktur

```
src/
  master-data/   Data referensi lintas proyek (unit bor, harga satuan, tarif, gaji, solar)
  inputs/        Parameter per proyek yang diisi pengguna
  assumptions/   Asumsi yang disetujui (jam kerja, hari kerja, faktor, dll.)
  formulas/      Fungsi murni + unit test
  results/       Perangkaian formula menjadi hasil (RAB, HPP, harga/m, cash flow)
  modules/       Satu folder per modul bisnis
  ui/            Tampilan (dashboard, form, grafik); tidak berisi formula
```

## Rencana modul (bertahap)

| # | Modul | Cakupan |
|---|-------|---------|
| 1 | Titik & meter | Jumlah titik dan total meter dari luas (ha), spasi, kedalaman |
| 2 | Unit bor | Kebutuhan unit dari target produksi dan durasi; Jacro 175, Jacro 200, MD; rental atau milik sendiri |
| 3 | Manpower | Komposisi personel, gaji, tunjangan, supporting team |
| 4 | BBM | Harga solar industri per lokasi proyek dan konsumsi |
| 5 | Peralatan & consumables | Peralatan, consumables, excavator, LV |
| 6 | Akomodasi | Mess, camp, catering |
| 7 | Mob/demob | Lokasi, jarak, moda transportasi, tarif |
| 8 | Simulasi harga | Harga pemboran per meter mulai 1.000 m |
| 9 | Keekonomian | HPP, profit, margin, cash flow, modal kerja |
| 10 | Dashboard & laporan | Grafik, peta, Gantt chart, gambar peralatan, export Excel/PDF |

Urutan dan detail tiap modul (formula, standar produktivitas, harga satuan)
ditetapkan bersama pengguna sebelum diimplementasikan.

## Menjalankan

```bash
npm install
npm run dev     # server pengembangan
npm test        # unit test formula
```

Stack: React + TypeScript + Vite, Vitest untuk pengujian.

## Penyimpanan data

Aplikasi berjalan sepenuhnya di browser tanpa backend (dipakai oleh satu orang).
Master data dan proyek disimpan di penyimpanan lokal browser (IndexedDB), dengan
fitur export/import file JSON sebagai cadangan dan untuk pindah perangkat.
Data di browser bisa hilang jika cache dibersihkan, jadi export rutin wajib.
