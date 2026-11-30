/** Penawaran dalam format tabel klien. Harga klien & qty adalah data input per penawaran. */
export type HppSumber =
  | { kind: 'drilling'; spasiM: number }      // HPP/m dihitung aplikasi untuk spasi ini
  | { kind: 'supervision'; spasiM: number }   // biaya personel supervisi sudah di HPP drilling
  | { kind: 'manual'; hppPerUnit?: number };  // diisi pengguna (harga vendor, dll.)

export type QtySumber = 'manual' | 'meter-jika-spasi' | 'titik';

export interface QuotationItem {
  id: string;
  deskripsi: string;
  qty?: number;          // dipakai bila qtySumber = manual
  qtySumber: QtySumber;
  satuan: string;
  hargaKlien?: number;
  hpp: HppSumber;
  remarks?: string;
}

export interface QuotationGroup { nama: string; items: QuotationItem[] }

export interface QuotationInput {
  judul: string;
  groups: QuotationGroup[];
  /** Spasi acuan harga usulan (m) dan potongan per spasi (Rp/m) dari harga acuan. */
  spasiAcuanM: number;
  potonganPerSpasi: Record<number, number | undefined>;
}

const tiers = (prefix: string, kind: 'drilling' | 'supervision', harga: [number, number][]): QuotationItem[] =>
  harga.map(([s, h]) => ({
    id: `${prefix}-${s}`, deskripsi: `Space ${s}m x ${s}m`, qtySumber: 'meter-jika-spasi', satuan: 'Meter',
    hargaKlien: h, hpp: { kind, spasiM: s },
  }));

/** Struktur dari tabel penawaran Jacro 175 yang dikirim pengguna (30-11-2026). */
export const TEMPLATE_JACRO175: QuotationInput = {
  judul: 'Jacro 175',
  spasiAcuanM: 200,
  potonganPerSpasi: { 400: 0, 200: 0, 100: 25_000, 50: 50_000 },
  groups: [
    { nama: 'Mobilization-Demobilization Jacro', items: [
      { id: 'mob-jacro', deskripsi: 'Jacro 175 Drilling Unit', qty: 2, qtySumber: 'manual', satuan: 'Unit', hargaKlien: 20_000_000, hpp: { kind: 'manual' } },
      { id: 'mob-exca', deskripsi: 'Bulldozer/Excavator', qty: 1, qtySumber: 'manual', satuan: 'Unit', hargaKlien: 20_000_000, hpp: { kind: 'manual' } },
    ] },
    { nama: 'Jacro 175 Drilling', items: tiers('drill', 'drilling', [[400, 1_000_000], [200, 900_000], [100, 800_000], [50, 700_000]]) },
    { nama: 'Drilling Supervision', items: tiers('sup', 'supervision', [[400, 175_000], [200, 150_000], [100, 125_000], [50, 100_000]]) },
    { nama: 'Sample Handling, Preparation & Laboratorium Analysis', items: [
      { id: 'prep', deskripsi: 'Sample Handling & Preparation', qty: 2200, qtySumber: 'manual', satuan: 'Sample', hargaKlien: 30_000, hpp: { kind: 'manual' }, remarks: 'Min 10 Mesh' },
      { id: 'delivery', deskripsi: 'Sample Delivery', qty: 2, qtySumber: 'manual', satuan: 'Trip', hargaKlien: 5_000_000, hpp: { kind: 'manual' }, remarks: 'Site to KDI' },
      { id: 'umpire', deskripsi: 'External Check (5%)', qty: 110, qtySumber: 'manual', satuan: 'Sample', hargaKlien: 700_000, hpp: { kind: 'manual' }, remarks: 'Umpire Lab (QAQC)' },
      { id: 'analysis', deskripsi: 'Sample Analysis', qty: 2200, qtySumber: 'manual', satuan: 'Sample', hargaKlien: 450_000, hpp: { kind: 'manual' }, remarks: 'Carsurin, Anindya, Etc' },
    ] },
    { nama: 'Ground Survey', items: [
      { id: 'stakeout', deskripsi: 'Stake Out and Resurvey Drill Holes', qtySumber: 'titik', satuan: 'Point', hargaKlien: 250_000, hpp: { kind: 'manual' } },
      { id: 'bm', deskripsi: 'Bench Marks (BM)', qty: 2, qtySumber: 'manual', satuan: 'Point', hargaKlien: 15_000_000, hpp: { kind: 'manual' } },
      { id: 'topo', deskripsi: 'Topografy Survey', qty: 200, qtySumber: 'manual', satuan: 'Ha', hargaKlien: 650_000, hpp: { kind: 'manual' }, remarks: 'Lidar or Ground Topo' },
    ] },
    { nama: 'Reporting', items: [
      { id: 'report', deskripsi: 'Final Exploration Report (CP Sign)', qty: 1, qtySumber: 'manual', satuan: 'Lps', hargaKlien: 100_000_000, hpp: { kind: 'manual' } },
      { id: 'resources', deskripsi: 'Resources & Reserves Estimation (CP Sign)', qty: 1, qtySumber: 'manual', satuan: 'Lps', hargaKlien: 250_000_000, hpp: { kind: 'manual' } },
    ] },
  ],
};
