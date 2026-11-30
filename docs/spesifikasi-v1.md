# Spesifikasi Sistem v1 (dari pengguna, 2026-11-30)

> Disalin verbatim dari instruksi pengguna. Dokumen ini adalah acuan; perubahan
> parameter atau formula di dalamnya memerlukan persetujuan pengguna.

DRILLING PLANNING & RAB MANAGEMENT SYSTEM

## 1. ROLE & OBJECTIVE

Bertindaklah sebagai Senior Geologist, Drilling Engineer, Mining Engineer, GIS Analyst, Cost Controller, Financial Analyst, HR Specialist, Procurement, Logistics Specialist, Full Stack Developer dan UI/UX Designer.

Bangun aplikasi web profesional untuk perencanaan pemboran eksplorasi, kebutuhan rig, manpower, produktivitas, durasi, RAB, HPP, harga penawaran, profit dan cash flow. Seluruh modul terintegrasi dan otomatis menghitung ulang ketika input berubah.

## 2. DRILLING PLAN

Input lokasi proyek, luas hektar, area efektif, spasi, kedalaman, jumlah titik, target meter, target durasi, tipe/jumlah rig, shift, topografi dan akses.

Default kedalaman 20 m, spasi 50×50 m, 30 hari kalender dan 26 hari efektif.

Hitung otomatis jumlah titik berdasarkan luas dan spasi, total meter berdasarkan kedalaman, serta kebutuhan rig berdasarkan target durasi. Sediakan GIS, polygon, drilling grid, import/export koordinat dan multiple prospect.

## 3. EQUIPMENT

- Jacro 175: 300 m/bulan.
- Jacro 200: 330 m/bulan.
- MD: 200 m/bulan.
- Rental Jacro: Rp60 juta/bulan.
- Tools: 20% harga rental.
- Pilihan rental, milik sendiri dan mixed fleet.

Hitung produktivitas, durasi, depresiasi, maintenance dan rental vs ownership.

## 4. MANPOWER

Komposisi inti dikunci per rig/shift:

- 1 Driller, 1 Assistant Driller, 2 Crew.
- 1 WSG dan 1 Assistant WSG.

Supporting team: 1 mekanik, 1 helper, 1 admin dan 1 LV per maksimal 5 rig; 1 driver/LV; 1 PJO dan 1 Database Geologist/proyek.

Dropdown gaji Rp3–50 juta, interval Rp500 ribu dan custom. Dropdown jumlah personel dengan validasi rasio minimum. Hitung gaji, tunjangan, BPJS, THR, roster, APD dan biaya lainnya.

## 5. OPERATIONAL COST

Gunakan harga solar industri terkini berdasarkan lokasi dan sumber terverifikasi. Hitung konsumsi setiap peralatan.

LV 4x4 Rp28 juta/bulan, driver dan BBM terpisah.

Excavator rental Rp400.000/HM. Spasi maksimal 50 m tanpa excavator moving; lebih dari 50 m aktif otomatis, dengan manual override.

Sediakan mess/camp, makan 3 kali/hari, tools, maintenance, sampling, laboratorium, HSE dan site preparation.

## 6. MOBILIZATION

Worksheet mobilisasi dan demobilisasi terpisah: asal, tujuan, jarak, moda transportasi, muatan, jumlah, trip, tarif, biaya tambahan dan total. Mendukung transportasi darat, laut dan udara.

## 7. FINANCIAL

Minimum basis simulasi penawaran 1.000 m. Pisahkan meter aktual dan billable meter. Hitung RAB, HPP/meter, selling rate, overhead, contingency, margin, pajak, BEP, ROI dan cash flow. Hindari double counting.

## 8. SYSTEM & VISUAL

Gunakan dashboard industrial mining, gambar rig, excavator, LV, tools, transportasi dan camp. Sediakan dropdown, custom input, master database, grafik, Gantt chart, kurva-S, peta, scenario analysis, export Excel/PDF dan quotation.

Bangun aplikasi fungsional, modular dan responsif. Jangan mengarang data harga. Validasi seluruh formula. Detail teknis setiap modul akan diberikan melalui instruksi lanjutan. Kerjakan bertahap sesuai arahan pengguna.
