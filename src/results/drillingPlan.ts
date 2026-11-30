import type { DrillingPlanInput } from '../inputs/drillingPlan';
import type { DrillingAssumptions } from '../assumptions/drillingPlan';
import { getRig, type RigTypeId } from '../master-data/rigs';
import * as f from '../formulas/drillingPlan';

export type Sumber = 'otomatis' | 'manual';

export interface DrillingPlanResult {
  areaDipakaiHa: number;
  jumlahTitik: number;
  sumberTitik: Sumber;
  totalMeter: number;
  sumberMeter: Sumber;
  hariEfektifTarget: number;
  rigDibutuhkan: number;
  kapasitasHarianArmada: number;
  durasiHariEfektif: number;
  durasiHariKalender: number;
  memenuhiTarget: boolean;
  peringatan: string[];
}

export function hitungDrillingPlan(inp: DrillingPlanInput, asm: DrillingAssumptions): DrillingPlanResult {
  const peringatan: string[] = [];

  let areaDipakaiHa = inp.areaEfektifHa ?? inp.luasHa;
  if (inp.basis !== 'target-meter' && areaDipakaiHa > inp.luasHa) {
    peringatan.push('Area efektif melebihi luas; dibatasi sama dengan luas.');
    areaDipakaiHa = inp.luasHa;
  }

  let titikOtomatis: number;
  const basisMeter = inp.basis === 'target-meter';
  if (basisMeter) {
    // Patokan = target meter (keputusan pengguna 2026-11-30). Titik = target ÷ kedalaman.
    const target = inp.targetMeterManual ?? 0;
    if (inp.targetMeterManual == null) peringatan.push('Basis target meter: isi target meter.');
    if (!(inp.kedalamanM > 0)) throw new Error('Kedalaman harus > 0');
    titikOtomatis = Math.ceil(target / inp.kedalamanM - 1e-9);
    areaDipakaiHa = (titikOtomatis * inp.spasiXM * inp.spasiYM) / 10_000;
  } else if (asm.metodeTitik === 'simpul-grid') {
    if (!inp.panjangM || !inp.lebarM) {
      peringatan.push('Metode simpul grid butuh panjang dan lebar area; jumlah titik = 0.');
      titikOtomatis = 0;
    } else {
      titikOtomatis = f.titikSimpulGrid(inp.panjangM, inp.lebarM, inp.spasiXM, inp.spasiYM);
      const luasDimensi = (inp.panjangM * inp.lebarM) / 10_000;
      if (Math.abs(luasDimensi - areaDipakaiHa) > 0.01 * Math.max(areaDipakaiHa, 1e-9)) {
        peringatan.push(`Panjang × lebar (${luasDimensi.toFixed(2)} ha) tidak sama dengan area yang dipakai (${areaDipakaiHa} ha).`);
      }
    }
  } else {
    titikOtomatis = f.titikLuasSel(areaDipakaiHa, inp.spasiXM, inp.spasiYM);
  }

  const sumberTitik: Sumber = inp.jumlahTitikManual != null ? 'manual' : 'otomatis';
  const jumlahTitik = inp.jumlahTitikManual ?? titikOtomatis;

  const meterOtomatis = f.totalMeter(jumlahTitik, inp.kedalamanM);
  const sumberMeter: Sumber = inp.targetMeterManual != null ? 'manual' : 'otomatis';
  const totalMeter = inp.targetMeterManual ?? meterOtomatis;
  if (!basisMeter && sumberMeter === 'manual' && totalMeter !== meterOtomatis) {
    peringatan.push(`Target meter manual (${totalMeter} m) berbeda dari titik × kedalaman (${meterOtomatis} m).`);
  }

  const hariEfektifTarget = f.hariEfektif(inp.targetDurasiHariKalender, asm.hariEfektifPerBulan, asm.hariKalenderPerBulan);
  const produktivitasDipakai = (tipe: RigTypeId) =>
    inp.produktivitasOverride[tipe] ?? getRig(tipe).data.produktivitasMPerBulan;
  const harian = (tipe: RigTypeId) => f.produktivitasHarian(produktivitasDipakai(tipe), asm.hariEfektifPerBulan);
  const tipeDipakai = new Set<RigTypeId>([inp.tipeRigAcuan, ...inp.armada.map((a) => a.tipe)]);
  for (const t of tipeDipakai) {
    const v = produktivitasDipakai(t);
    if (!(v > 0)) throw new Error(`Produktivitas ${getRig(t).nama} harus > 0`);
    if (inp.produktivitasOverride[t] != null && !inp.alasanProduktivitas.trim()) {
      peringatan.push(`Produktivitas ${getRig(t).nama} diubah tanpa alasan; isi dasar penyesuaiannya.`);
    }
  }

  const rigDibutuhkan = f.kebutuhanRig(totalMeter, harian(inp.tipeRigAcuan), hariEfektifTarget);

  const kapasitasHarianArmada = inp.armada.reduce((s, a) => s + a.jumlah * harian(a.tipe), 0);
  let durasiEf = 0;
  if (totalMeter > 0) {
    if (kapasitasHarianArmada > 0) durasiEf = f.durasiHariEfektif(totalMeter, kapasitasHarianArmada);
    else peringatan.push('Armada belum dipilih; durasi tidak dapat dihitung.');
  }
  const durasiKal = f.hariKalenderDariEfektif(durasiEf, asm.hariEfektifPerBulan, asm.hariKalenderPerBulan);
  const memenuhiTarget = kapasitasHarianArmada > 0 && durasiKal <= inp.targetDurasiHariKalender + 1e-9;
  if (kapasitasHarianArmada > 0 && !memenuhiTarget) {
    peringatan.push('Armada terpilih tidak memenuhi target durasi.');
  }
  peringatan.push('Durasi belum termasuk moving antar titik, setup, dan mob/demob.');

  return {
    areaDipakaiHa, jumlahTitik, sumberTitik, totalMeter, sumberMeter, hariEfektifTarget,
    rigDibutuhkan, kapasitasHarianArmada, durasiHariEfektif: durasiEf, durasiHariKalender: durasiKal,
    memenuhiTarget, peringatan,
  };
}
