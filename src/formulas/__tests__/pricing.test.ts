import { describe, expect, it } from 'vitest';
import { billableMeter, jumlahPersonel, lapisanHarga } from '../pricing';
import { hitungHarga } from '../../results/pricing';
import { hitungDrillingPlan } from '../../results/drillingPlan';
import { DEFAULT_INPUT } from '../../inputs/drillingPlan';
import { DEFAULT_ASSUMPTIONS } from '../../assumptions/drillingPlan';
import { DEFAULT_COST_INPUT, type CostInput } from '../../inputs/costs';

describe('lapisan harga', () => {
  it('overhead, contingency, margin atas harga jual, pajak', () => {
    const l = lapisanHarga(100, 0.1, 0.05, 0.2, 0.11);
    expect(l.overhead).toBeCloseTo(10);
    expect(l.contingency).toBeCloseTo(5.5);
    expect(l.hpp).toBeCloseTo(115.5);
    expect(l.hargaSebelumPajak).toBeCloseTo(144.375);
    expect(l.margin / l.hargaSebelumPajak).toBeCloseTo(0.2);
    expect(l.hargaTermasukPajak).toBeCloseTo(144.375 * 1.11);
  });
  it('menolak margin 100%', () => expect(() => lapisanHarga(1, 0, 0, 1, 0)).toThrow());
  it('billable minimum 1.000 m', () => {
    expect(billableMeter(400, 1000)).toBe(1000);
    expect(billableMeter(8000, 1000)).toBe(8000);
  });
});

describe('komposisi personel', () => {
  it('per rig/shift: 2 rig × 2 shift × 2 crew = 8', () => expect(jumlahPersonel(2, 'per-rig-shift', 2, 2, 1)).toBe(8));
  it('per 5 rig: 6 rig = 2 mekanik', () => expect(jumlahPersonel(1, 'per-5-rig', 6, 1, 2)).toBe(2));
  it('per proyek tetap 1', () => expect(jumlahPersonel(1, 'per-proyek', 12, 2, 3)).toBe(1));
});

describe('hitungHarga', () => {
  const plan = { ...DEFAULT_INPUT, basis: 'luas' as const, targetMeterManual: undefined, luasHa: 100, armada: [{ tipe: 'jacro-175' as const, jumlah: 2 }] };
  const r0 = hitungDrillingPlan(plan, DEFAULT_ASSUMPTIONS);
  const lengkap: CostInput = {
    ...DEFAULT_COST_INPUT,
    gajiPerBulan: Object.fromEntries(['driller','asst-driller','crew','wsg','asst-wsg','mekanik','helper','admin','driver','pjo','db-geologist'].map((k) => [k, 5_000_000])),
    bebanTambahanPersen: 0, solarLiterPerHariRig: 0, solarLiterPerHariLV: 0, hargaSolarPerLiter: 0,
    makanPerOrangPerHari: 0, campPerBulan: 0, lainLain: [], mobDemob: 50_000_000,
    overheadPersen: 10, contingencyPersen: 5, marginPersen: 20, pajakPersen: 11,
  };

  it('personel 2 rig 1 shift: 12 inti + 3 support + 1 driver + 2 proyek = 18', () => {
    const r = hitungHarga(plan, DEFAULT_ASSUMPTIONS, r0, lengkap);
    expect(r.totalPersonel).toBe(18);
    expect(r.jumlahLV).toBe(1);
  });

  it('rental Jacro + tools 20% sesuai durasi', () => {
    const r = hitungHarga(plan, DEFAULT_ASSUMPTIONS, r0, lengkap);
    const bulan = r0.durasiHariKalender / 30;
    const rental = r.rincian.find((x) => x.item === 'Rental Jacro 175')!;
    expect(rental.nilai).toBeCloseTo(60_000_000 * 2 * bulan);
    const tools = r.rincian.find((x) => x.item.startsWith('Tools'))!;
    expect(tools.nilai).toBeCloseTo(rental.nilai * 0.2);
  });

  it('rental proyek Rp45 jt termasuk driller & tools', () => {
    const r = hitungHarga(plan, DEFAULT_ASSUMPTIONS, r0, { ...lengkap, rentalJacroProyekPerBulan: 45_000_000, rentalTermasukTools: true, personelTermasukRental: ['driller'] });
    const bulan = r0.durasiHariKalender / 30;
    expect(r.rincian.find((x) => x.item === 'Rental Jacro 175')!.nilai).toBeCloseTo(45_000_000 * 2 * bulan);
    expect(r.rincian.some((x) => x.item.startsWith('Tools'))).toBe(false);
    expect(r.rincian.find((x) => x.item.startsWith('Driller'))!.nilai).toBe(0);
    expect(r.totalPersonel).toBe(18); // tetap dihitung untuk camp
  });

  it('makan per orang per hari + camp per bulan; LV termasuk driver', () => {
    const r = hitungHarga(plan, DEFAULT_ASSUMPTIONS, r0, { ...lengkap, makanPerOrangPerHari: 150_000, campPerBulan: 20_000_000, lvTermasukDriver: true });
    const bulan = r0.durasiHariKalender / 30;
    expect(r.rincian.find((x) => x.item === 'Makan 3×/hari')!.nilai).toBeCloseTo(18 * r0.durasiHariKalender * 150_000);
    expect(r.rincian.find((x) => x.item === 'Mess/camp')!.nilai).toBeCloseTo(20_000_000 * bulan);
    expect(r.rincian.find((x) => x.item.startsWith('Driver LV'))!.nilai).toBe(0);
  });

  it('total all-in = total versi terpisah (tanpa double counting)', () => {
    const r = hitungHarga(plan, DEFAULT_ASSUMPTIONS, r0, lengkap);
    expect(r.allIn.hargaSebelumPajak).toBeCloseTo(r.terpisah.rate.hargaSebelumPajak + r.terpisah.mobDemob.hargaSebelumPajak, 4);
  });

  it('excavator hanya aktif bila spasi > 50 m, dengan override', () => {
    expect(hitungHarga(plan, DEFAULT_ASSUMPTIONS, r0, lengkap).excavatorAktif).toBe(false);
    const p2 = { ...plan, spasiXM: 100 };
    expect(hitungHarga(p2, DEFAULT_ASSUMPTIONS, hitungDrillingPlan(p2, DEFAULT_ASSUMPTIONS), lengkap).excavatorAktif).toBe(true);
    expect(hitungHarga(p2, DEFAULT_ASSUMPTIONS, hitungDrillingPlan(p2, DEFAULT_ASSUMPTIONS), { ...lengkap, excavatorManual: false }).excavatorAktif).toBe(false);
  });

  it('daftar data belum lengkap bila input kosong', () => {
    const r = hitungHarga(plan, DEFAULT_ASSUMPTIONS, r0, DEFAULT_COST_INPUT);
    expect(r.belumLengkap).toContain('Gaji Driller');
    expect(r.belumLengkap).toContain('Harga solar industri (Rp/liter)');
  });
});
