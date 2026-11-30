/** Formula murni Modul Drilling Plan. Tidak ada angka hardcode; semua dari parameter. */

const M2_PER_HA = 10_000; // konversi satuan, bukan asumsi

/** Metode luas sel: ceil(luas m² / (sx × sy)). */
export function titikLuasSel(areaHa: number, spasiX: number, spasiY: number): number {
  assertPositive({ spasiX, spasiY });
  if (areaHa <= 0) return 0;
  return Math.ceil((areaHa * M2_PER_HA) / (spasiX * spasiY) - 1e-9);
}

/** Metode simpul grid pada area persegi panjang: (floor(P/sx)+1) × (floor(L/sy)+1). */
export function titikSimpulGrid(panjang: number, lebar: number, spasiX: number, spasiY: number): number {
  assertPositive({ spasiX, spasiY });
  if (panjang <= 0 || lebar <= 0) return 0;
  return (Math.floor(panjang / spasiX + 1e-9) + 1) * (Math.floor(lebar / spasiY + 1e-9) + 1);
}

export function totalMeter(jumlahTitik: number, kedalaman: number): number {
  return jumlahTitik * kedalaman;
}

export function hariEfektif(hariKalender: number, efektifPerBulan: number, kalenderPerBulan: number): number {
  return (hariKalender * efektifPerBulan) / kalenderPerBulan;
}

/** Produktivitas harian per rig (m/hari efektif). m/bulan sudah final, tidak dikali jumlah shift (A4). */
export function produktivitasHarian(mPerBulan: number, efektifPerBulan: number): number {
  assertPositive({ efektifPerBulan });
  return mPerBulan / efektifPerBulan;
}

export function kebutuhanRig(totalM: number, mPerHari: number, hariEfektifTarget: number): number {
  if (totalM <= 0) return 0;
  assertPositive({ mPerHari, hariEfektifTarget });
  return Math.ceil(totalM / (mPerHari * hariEfektifTarget) - 1e-9);
}

/** Durasi pemboran (hari efektif) dari total kapasitas harian armada. */
export function durasiHariEfektif(totalM: number, kapasitasHarianArmada: number): number {
  if (totalM <= 0) return 0;
  assertPositive({ kapasitasHarianArmada });
  return totalM / kapasitasHarianArmada;
}

export function hariKalenderDariEfektif(hariEf: number, efektifPerBulan: number, kalenderPerBulan: number): number {
  return (hariEf * kalenderPerBulan) / efektifPerBulan;
}

function assertPositive(vals: Record<string, number>) {
  for (const [k, v] of Object.entries(vals)) {
    if (!(v > 0)) throw new Error(`${k} harus > 0 (diterima: ${v})`);
  }
}
