import { DEFAULT_INPUT, type DrillingPlanInput } from './drillingPlan';
import { DEFAULT_COST_INPUT, type CostInput } from './costs';

/**
 * Contoh proyek dari percakapan dengan pengguna (30-11-2026).
 * Angka bertanda ASUMSI bukan data pengguna dan harus diganti dengan data riil.
 */
export const CONTOH_PLAN: DrillingPlanInput = {
  ...DEFAULT_INPUT,
  lokasi: 'Contoh penawaran Jacro 175',
  basis: 'target-meter',
  targetMeterManual: 2000,
  spasiXM: 200, spasiYM: 200, kedalamanM: 20,
  tipeRigAcuan: 'jacro-175',
  armada: [{ tipe: 'jacro-175', jumlah: 2 }],
  targetDurasiHariKalender: 100,
};

const ASUMSI_GAJI_LAIN = 5_000_000; // ASUMSI
export const CONTOH_COST: CostInput = {
  ...DEFAULT_COST_INPUT,
  rentalJacroProyekPerBulan: 45_000_000,       // pengguna, termasuk driller
  rentalTermasukTools: true,                   // ASUMSI (belum dikonfirmasi)
  personelTermasukRental: ['driller'],
  gajiPerBulan: {
    wsg: 6_000_000, 'db-geologist': 7_000_000, pjo: 15_000_000, // pengguna
    'asst-driller': ASUMSI_GAJI_LAIN, crew: ASUMSI_GAJI_LAIN, 'asst-wsg': ASUMSI_GAJI_LAIN,
    mekanik: ASUMSI_GAJI_LAIN, helper: ASUMSI_GAJI_LAIN, admin: ASUMSI_GAJI_LAIN, driver: ASUMSI_GAJI_LAIN,
  },
  personelTambahan: [{ nama: 'TL', jumlah: 1, perRig: true, gaji: 4_500_000 }], // pengguna: Rp150 rb/hari × 30
  bebanTambahanPersen: 19,          // ASUMSI: THR 1/12 + BPJS pemberi kerja
  makanPerOrangPerHari: 150_000,    // pengguna
  campPerBulan: 20_000_000,         // pengguna
  hargaSolarPerLiter: 25_000,       // pengguna
  solarLiterPerHariRig: 30,         // ASUMSI
  solarLiterPerHariLV: 10,          // ASUMSI
  hmPerMoving: 1,                   // ASUMSI
  overheadPersen: 0, contingencyPersen: 0, marginPersen: 20, pajakPersen: 0,
  lainLain: DEFAULT_COST_INPUT.lainLain.map((l) => ({ ...l })),
};
