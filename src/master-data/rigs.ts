import type { MasterRecord } from './types';

export type RigTypeId = 'jacro-175' | 'jacro-200' | 'md';

export interface RigSpec {
  /** Produktivitas per rig per bulan (m/bulan), sesuai basis bulan di asumsi. */
  produktivitasMPerBulan: number;
}

const SUMBER_USER = { sumber: 'Spesifikasi pengguna v1 (docs/spesifikasi-v1.md, Bagian 3)', tanggalBerlaku: '2026-11-30' };

export const RIG_TYPES: MasterRecord<RigSpec>[] = [
  { id: 'jacro-175', nama: 'Jacro 175', data: { produktivitasMPerBulan: 300 }, meta: SUMBER_USER },
  { id: 'jacro-200', nama: 'Jacro 200', data: { produktivitasMPerBulan: 330 }, meta: SUMBER_USER },
  { id: 'md', nama: 'MD', data: { produktivitasMPerBulan: 200 }, meta: SUMBER_USER },
];

export function getRig(id: RigTypeId): MasterRecord<RigSpec> {
  const rig = RIG_TYPES.find((r) => r.id === id);
  if (!rig) throw new Error(`Tipe rig tidak dikenal: ${id}`);
  return rig;
}
