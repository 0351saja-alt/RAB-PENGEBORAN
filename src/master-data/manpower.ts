/** Komposisi personel dari spesifikasi v1 Bagian 4. Jumlah dikunci; gaji diisi pengguna. */
export type Basis = 'per-rig-shift' | 'per-5-rig' | 'per-lv' | 'per-proyek';

export interface Jabatan {
  id: string;
  nama: string;
  jumlahPerBasis: number;
  basis: Basis;
}

export const JABATAN: Jabatan[] = [
  { id: 'driller', nama: 'Driller', jumlahPerBasis: 1, basis: 'per-rig-shift' },
  { id: 'asst-driller', nama: 'Assistant Driller', jumlahPerBasis: 1, basis: 'per-rig-shift' },
  { id: 'crew', nama: 'Crew', jumlahPerBasis: 2, basis: 'per-rig-shift' },
  { id: 'wsg', nama: 'WSG', jumlahPerBasis: 1, basis: 'per-rig-shift' },
  { id: 'asst-wsg', nama: 'Assistant WSG', jumlahPerBasis: 1, basis: 'per-rig-shift' },
  { id: 'mekanik', nama: 'Mekanik', jumlahPerBasis: 1, basis: 'per-5-rig' },
  { id: 'helper', nama: 'Helper', jumlahPerBasis: 1, basis: 'per-5-rig' },
  { id: 'admin', nama: 'Admin', jumlahPerBasis: 1, basis: 'per-5-rig' },
  { id: 'driver', nama: 'Driver LV', jumlahPerBasis: 1, basis: 'per-lv' },
  { id: 'pjo', nama: 'PJO', jumlahPerBasis: 1, basis: 'per-proyek' },
  { id: 'db-geologist', nama: 'Database Geologist', jumlahPerBasis: 1, basis: 'per-proyek' },
];
