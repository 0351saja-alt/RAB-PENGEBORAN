import { describe, expect, it } from 'vitest';
import * as f from '../drillingPlan';
import { hitungDrillingPlan } from '../../results/drillingPlan';
import { DEFAULT_INPUT } from '../../inputs/drillingPlan';
import { DEFAULT_ASSUMPTIONS } from '../../assumptions/drillingPlan';

describe('jumlah titik', () => {
  it('luas sel: 1 ha spasi 50×50 = 4 titik', () => expect(f.titikLuasSel(1, 50, 50)).toBe(4));
  it('luas sel: 100 ha spasi 50×50 = 400 titik', () => expect(f.titikLuasSel(100, 50, 50)).toBe(400));
  it('luas sel membulatkan ke atas', () => expect(f.titikLuasSel(1.1, 50, 50)).toBe(5));
  it('simpul grid: 100×100 m spasi 50 = 9 titik', () => expect(f.titikSimpulGrid(100, 100, 50, 50)).toBe(9));
  it('simpul grid: 1000×1000 m spasi 50 = 441 titik', () => expect(f.titikSimpulGrid(1000, 1000, 50, 50)).toBe(441));
  it('menolak spasi 0', () => expect(() => f.titikLuasSel(1, 0, 50)).toThrow());
});

describe('kebutuhan rig dan durasi', () => {
  it('26 hari efektif dari 30 hari kalender', () => expect(f.hariEfektif(30, 26, 30)).toBe(26));
  it('Jacro 175 = 300/26 m per hari', () => expect(f.produktivitasHarian(300, 26)).toBeCloseTo(11.538, 3));
  it('300 m dalam 30 hari = 1 rig Jacro 175', () => expect(f.kebutuhanRig(300, 300 / 26, 26)).toBe(1));
  it('301 m dalam 30 hari = 2 rig Jacro 175', () => expect(f.kebutuhanRig(301, 300 / 26, 26)).toBe(2));
});

describe('hitungDrillingPlan', () => {
  it('100 ha default: 400 titik, 8.000 m, 27 rig Jacro 175 untuk 30 hari', () => {
    const r = hitungDrillingPlan({ ...DEFAULT_INPUT, basis: 'luas', targetMeterManual: undefined, luasHa: 100 }, DEFAULT_ASSUMPTIONS);
    expect(r.jumlahTitik).toBe(400);
    expect(r.totalMeter).toBe(8000);
    expect(r.rigDibutuhkan).toBe(27); // 8000 / 300 = 26,67 → 27
  });
  it('mixed fleet: 1 Jacro 175 + 1 Jacro 200 untuk 1.000 m', () => {
    const r = hitungDrillingPlan(
      { ...DEFAULT_INPUT, luasHa: 1, targetMeterManual: 1000, armada: [{ tipe: 'jacro-175', jumlah: 1 }, { tipe: 'jacro-200', jumlah: 1 }] },
      DEFAULT_ASSUMPTIONS,
    );
    expect(r.kapasitasHarianArmada).toBeCloseTo(630 / 26, 6);
    expect(r.durasiHariKalender).toBeCloseTo((1000 / 630) * 30, 6);
    expect(r.sumberMeter).toBe('manual');
  });
  it('produktivitas per proyek menggantikan default', () => {
    const r = hitungDrillingPlan(
      { ...DEFAULT_INPUT, basis: 'luas', targetMeterManual: undefined, luasHa: 100, produktivitasOverride: { 'jacro-175': 250 }, alasanProduktivitas: 'Ketebalan laterit tebal' },
      DEFAULT_ASSUMPTIONS,
    );
    expect(r.rigDibutuhkan).toBe(32); // 8000 / 250 = 32
    expect(r.peringatan.some((p) => p.includes('tanpa alasan'))).toBe(false);
  });
  it('override tanpa alasan memberi peringatan', () => {
    const r = hitungDrillingPlan({ ...DEFAULT_INPUT, luasHa: 1, produktivitasOverride: { 'jacro-175': 250 } }, DEFAULT_ASSUMPTIONS);
    expect(r.peringatan.some((p) => p.includes('tanpa alasan'))).toBe(true);
  });
  it('basis target meter: 2.000 m @20 m = 100 titik, spasi 200×200 setara 400 ha', () => {
    const r = hitungDrillingPlan({ ...DEFAULT_INPUT, targetMeterManual: 2000, spasiXM: 200, spasiYM: 200 }, DEFAULT_ASSUMPTIONS);
    expect(r.jumlahTitik).toBe(100);
    expect(r.totalMeter).toBe(2000);
    expect(r.areaDipakaiHa).toBe(400);
  });
  it('area efektif tidak boleh melebihi luas', () => {
    const r = hitungDrillingPlan({ ...DEFAULT_INPUT, basis: 'luas', targetMeterManual: undefined, luasHa: 1, areaEfektifHa: 2 }, DEFAULT_ASSUMPTIONS);
    expect(r.areaDipakaiHa).toBe(1);
    expect(r.peringatan.some((p) => p.includes('melebihi'))).toBe(true);
  });
});
