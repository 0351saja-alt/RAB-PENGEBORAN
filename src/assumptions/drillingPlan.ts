/**
 * Asumsi Modul Drilling Plan. Nilai default dari spesifikasi v1 Bagian 2.
 * Butir bertanda SEMENTARA menunggu konfirmasi pengguna (docs/telaah-spesifikasi-v1.md).
 */
export type MetodeTitik = 'luas-sel' | 'simpul-grid';

export interface DrillingAssumptions {
  hariKalenderPerBulan: number; // spesifikasi: 30
  hariEfektifPerBulan: number;  // spesifikasi: 26
  /** SEMENTARA (A4): pengali produktivitas per shift tambahan. 1 = produktivitas bulanan sudah final. */
  faktorShift: number;
  /** A1 (diputuskan): metode hitung jumlah titik, dipilih per proyek. */
  metodeTitik: MetodeTitik;
}

export const DEFAULT_ASSUMPTIONS: DrillingAssumptions = {
  hariKalenderPerBulan: 30,
  hariEfektifPerBulan: 26,
  faktorShift: 1,
  metodeTitik: 'luas-sel',
};
