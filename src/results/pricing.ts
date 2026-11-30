import type { DrillingPlanInput } from '../inputs/drillingPlan';
import type { DrillingAssumptions } from '../assumptions/drillingPlan';
import type { CostInput } from '../inputs/costs';
import type { DrillingPlanResult } from './drillingPlan';
import { TARIF } from '../master-data/costs';
import { JABATAN } from '../master-data/manpower';
import { kebutuhanAir, type KebutuhanAir } from '../formulas/water';
import { billableMeter, jumlahPersonel, lapisanHarga, type Lapisan } from '../formulas/pricing';

export interface BarisBiaya { kelompok: string; item: string; qty: string; nilai: number; lengkap: boolean }

export interface PricingResult {
  bulanProyek: number;
  jumlahRig: number;
  jumlahLV: number;
  totalPersonel: number;
  excavatorAktif: boolean;
  air: KebutuhanAir | null;
  rincian: BarisBiaya[];
  biayaLangsungTanpaMob: number;
  mobDemob: number;
  meterAktual: number;
  meterBillable: number;
  allIn: Lapisan & { ratePerMeter: number };
  terpisah: { rate: Lapisan & { ratePerMeter: number }; mobDemob: Lapisan };
  hppPerMeterAktual: number;
  belumLengkap: string[];
}

const pct = (v?: number) => (v ?? 0) / 100;

export function hitungHarga(inp: DrillingPlanInput, asm: DrillingAssumptions, plan: DrillingPlanResult, c: CostInput): PricingResult {
  const belumLengkap: string[] = [];
  const need = (label: string, v: number | undefined) => { if (v == null) belumLengkap.push(label); return v ?? 0; };
  const rincian: BarisBiaya[] = [];
  const add = (kelompok: string, item: string, qty: string, nilai: number, lengkap = true) => rincian.push({ kelompok, item, qty, nilai, lengkap });

  const bulan = plan.durasiHariKalender / asm.hariKalenderPerBulan;
  const hariEf = plan.durasiHariEfektif;
  const hariKal = plan.durasiHariKalender;
  const rig = inp.armada.reduce((s, a) => s + a.jumlah, 0);
  const lv = rig > 0 ? Math.ceil(rig / 5) : 0;

  // Rig + tools
  for (const a of inp.armada) {
    if (a.jumlah <= 0) continue;
    const isMD = a.tipe === 'md';
    const rental = isMD ? need('Rental MD per bulan', c.rentalMDPerBulan) : (c.rentalJacroProyekPerBulan ?? TARIF.rentalJacroPerBulan.data);
    const nama = a.tipe === 'md' ? 'MD' : a.tipe === 'jacro-175' ? 'Jacro 175' : 'Jacro 200';
    add('Equipment', `Rental ${nama}`, `${a.jumlah} unit × ${bulan.toFixed(2)} bln`, rental * a.jumlah * bulan, !(isMD && c.rentalMDPerBulan == null));
    if (!c.rentalTermasukTools) add('Equipment', `Tools ${nama} (20% rental)`, '', rental * TARIF.toolsPersenRental.data * a.jumlah * bulan, !(isMD && c.rentalMDPerBulan == null));
  }

  // Manpower
  let totalPersonel = 0;
  const beban = 1 + pct(c.bebanTambahanPersen);
  if (c.bebanTambahanPersen == null) belumLengkap.push('Beban tambahan gaji (tunjangan, BPJS, THR) %');
  for (const j of JABATAN) {
    const n = jumlahPersonel(j.jumlahPerBasis, j.basis, rig, inp.jumlahShift, lv);
    if (n === 0) continue;
    totalPersonel += n;
    if (j.id === 'driver' && c.lvTermasukDriver) {
      add('Manpower', 'Driver LV (termasuk sewa LV)', `${n} org`, 0);
      continue;
    }
    if (c.personelTermasukRental.includes(j.id)) {
      add('Manpower', `${j.nama} (termasuk rental)`, `${n} org`, 0);
      continue;
    }
    const gaji = need(`Gaji ${j.nama}`, c.gajiPerBulan[j.id]);
    add('Manpower', j.nama, `${n} org × ${bulan.toFixed(2)} bln`, n * gaji * beban * bulan, c.gajiPerBulan[j.id] != null);
  }

  for (const p of c.personelTambahan) {
    const n = p.perRig ? p.jumlah * rig : p.jumlah;
    if (n <= 0) continue;
    totalPersonel += n;
    const gaji = need(`Gaji ${p.nama}`, p.gaji);
    add('Manpower', `${p.nama} (tambahan)`, `${n} org × ${bulan.toFixed(2)} bln`, n * gaji * beban * bulan, p.gaji != null);
  }

  // LV (unit saja; driver di manpower, BBM di bawah)
  add('Operasional', c.lvTermasukDriver ? 'LV 4x4 (termasuk driver, tanpa BBM)' : 'LV 4x4 (tanpa driver & BBM)', `${lv} unit`, lv * TARIF.lvPerBulan.data * bulan);

  // Excavator
  const otomatis = Math.max(inp.spasiXM, inp.spasiYM) > TARIF.batasSpasiTanpaExcavatorM.data;
  const excavatorAktif = c.excavatorManual ?? otomatis;
  let hmTotal = 0;
  if (excavatorAktif) {
    const hm = need('HM excavator per moving', c.hmPerMoving);
    const moving = Math.max(plan.jumlahTitik - 1, 0);
    hmTotal = hm * moving;
    add('Operasional', 'Excavator moving', `${moving} moving × ${hm} HM`, hmTotal * TARIF.excavatorPerHM.data, c.hmPerMoving != null);
  }

  // BBM
  const harga = need('Harga solar industri (Rp/liter)', c.hargaSolarPerLiter);
  const lRig = need('Konsumsi solar rig (liter/hari)', c.solarLiterPerHariRig);
  const lLV = need('Konsumsi solar LV (liter/hari)', c.solarLiterPerHariLV);
  const lEx = excavatorAktif ? need('Konsumsi solar excavator (liter/HM)', c.solarLiterPerHMExcavator) : 0;
  add('Operasional', 'Solar rig', `${rig} rig × ${hariEf.toFixed(1)} hari ef.`, rig * hariEf * lRig * harga, c.solarLiterPerHariRig != null && c.hargaSolarPerLiter != null);
  add('Operasional', 'Solar LV', `${lv} LV × ${hariKal.toFixed(1)} hari`, lv * hariKal * lLV * harga, c.solarLiterPerHariLV != null && c.hargaSolarPerLiter != null);
  if (excavatorAktif) add('Operasional', 'Solar excavator', `${hmTotal} HM`, hmTotal * lEx * harga, c.solarLiterPerHMExcavator != null && c.hargaSolarPerLiter != null);

  // Suplai air
  let air: KebutuhanAir | null = null;
  const a = c.air;
  if (rig > 0) {
    const jarak = need('Jarak sumber air (m)', a.jarakSumberAirM);
    const jangkauan = a.jangkauanPerPompaM;
    if (jangkauan == null) belumLengkap.push('Jangkauan per pompa (m)');
    air = kebutuhanAir(jarak, jangkauan ?? Math.max(jarak, 1), a.jalur === 'per-rig' ? rig : 1, a.watermanPerTransitPerShift, inp.jumlahShift);
    const ok = (v?: number) => v != null;
    add('Suplai air', 'Pompa (sedot + suplai + transit)', `${air.pompa} unit × ${bulan.toFixed(2)} bln`, air.pompa * need('Rental pompa (Rp/unit/bulan)', a.pompaPerBulan) * bulan, ok(a.pompaPerBulan));
    if (air.bak > 0) add('Suplai air', 'Bak transit', `${air.bak} unit`, air.bak * need('Bak (Rp/unit)', a.bakPerUnit), ok(a.bakPerUnit));
    add('Suplai air', 'Selang', `${air.panjangSelangM.toLocaleString('id-ID')} m`, air.panjangSelangM * need('Selang (Rp/m)', a.selangPerM), ok(a.selangPerM));
    const lP = need('Solar pompa (liter/hari)', a.solarLiterPerHariPompa);
    add('Suplai air', 'Solar pompa', `${air.pompa} pompa × ${hariEf.toFixed(1)} hari ef.`, air.pompa * hariEf * lP * harga, ok(a.solarLiterPerHariPompa) && c.hargaSolarPerLiter != null);
    if (air.waterman > 0) {
      totalPersonel += air.waterman;
      add('Manpower', 'Waterman (transit)', `${air.waterman} org × ${bulan.toFixed(2)} bln`, air.waterman * need('Gaji Waterman', a.gajiWaterman) * beban * bulan, ok(a.gajiWaterman));
    }
  }

  // Camp & catering (semua personel, hari kalender)
  const makan = need('Makan 3×/hari (Rp/orang/hari)', c.makanPerOrangPerHari);
  add('Operasional', 'Makan 3×/hari', `${totalPersonel} org × ${hariKal.toFixed(1)} hari`, totalPersonel * hariKal * makan, c.makanPerOrangPerHari != null);
  const camp = need('Mess/camp (Rp/bulan)', c.campPerBulan);
  add('Operasional', 'Mess/camp', `${bulan.toFixed(2)} bln`, camp * bulan, c.campPerBulan != null);

  for (const l of c.lainLain) {
    add('Lain-lain', l.nama, 'lump sum', need(l.nama, l.nilai), l.nilai != null);
  }

  const biayaLangsungTanpaMob = rincian.reduce((s, r) => s + r.nilai, 0);
  const mobDemob = need('Mob/demob (Rp)', c.mobDemob);
  for (const [label, v] of [['Overhead %', c.overheadPersen], ['Contingency %', c.contingencyPersen], ['Margin %', c.marginPersen], ['Pajak %', c.pajakPersen]] as const) need(label, v);

  const L = (x: number) => lapisanHarga(x, pct(c.overheadPersen), pct(c.contingencyPersen), pct(c.marginPersen), pct(c.pajakPersen));
  const meterAktual = plan.totalMeter;
  const meterBillable = billableMeter(meterAktual, TARIF.minimumBillableM.data);
  const perM = (l: Lapisan) => ({ ...l, ratePerMeter: meterBillable > 0 ? l.hargaSebelumPajak / meterBillable : 0 });

  const allIn = perM(L(biayaLangsungTanpaMob + mobDemob));
  const terpisah = { rate: perM(L(biayaLangsungTanpaMob)), mobDemob: L(mobDemob) };

  return {
    bulanProyek: bulan, jumlahRig: rig, jumlahLV: lv, totalPersonel, excavatorAktif, air, rincian,
    biayaLangsungTanpaMob, mobDemob, meterAktual, meterBillable, allIn, terpisah,
    hppPerMeterAktual: meterAktual > 0 ? allIn.hpp / meterAktual : 0,
    belumLengkap,
  };
}
