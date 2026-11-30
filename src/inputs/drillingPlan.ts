import type { RigTypeId } from '../master-data/rigs';

export interface FleetItem {
  tipe: RigTypeId;
  jumlah: number;
}

export interface DrillingPlanInput {
  /** Patokan perencanaan: target meter (default) atau luas area. */
  basis: 'target-meter' | 'luas';
  lokasi: string;
  luasHa: number;
  /** Area efektif (ha). Kosong = sama dengan luas. */
  areaEfektifHa?: number;
  /** Dimensi area (m), hanya dipakai metode simpul grid. */
  panjangM?: number;
  lebarM?: number;
  spasiXM: number;
  spasiYM: number;
  kedalamanM: number;
  /** Manual override; kosong = dihitung otomatis. */
  jumlahTitikManual?: number;
  targetMeterManual?: number;
  targetDurasiHariKalender: number;
  /** Tipe rig acuan untuk menghitung kebutuhan rig. */
  tipeRigAcuan: RigTypeId;
  /** Armada yang dipilih (mixed fleet), untuk menghitung durasi aktual. */
  armada: FleetItem[];
  jumlahShift: number;
  /** Produktivitas per proyek (m/bulan per rig). Kosong = default master data. */
  produktivitasOverride: Partial<Record<RigTypeId, number>>;
  /** Dasar penyesuaian produktivitas, misalnya data ketebalan/litologi lokasi. */
  alasanProduktivitas: string;
  topografi: string;
  akses: string;
}

/** Default dari spesifikasi v1 Bagian 2. Luas dan lokasi wajib diisi pengguna. */
export const DEFAULT_INPUT: DrillingPlanInput = {
  basis: 'target-meter',
  targetMeterManual: 1000, // minimum basis simulasi, spesifikasi v1 Bagian 7
  lokasi: '',
  luasHa: 0,
  spasiXM: 50,
  spasiYM: 50,
  kedalamanM: 20,
  targetDurasiHariKalender: 30,
  tipeRigAcuan: 'jacro-175',
  armada: [{ tipe: 'jacro-175', jumlah: 1 }],
  jumlahShift: 1,
  produktivitasOverride: {},
  alasanProduktivitas: '',
  topografi: '',
  akses: '',
};
