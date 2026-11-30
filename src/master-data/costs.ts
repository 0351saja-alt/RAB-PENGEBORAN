import type { MasterRecord } from './types';

const SPEK = { sumber: 'Spesifikasi pengguna v1 (docs/spesifikasi-v1.md)', tanggalBerlaku: '2026-11-30' };

/** Tarif yang sudah diberikan pengguna. Nilai lain WAJIB diisi pengguna per proyek. */
export const TARIF = {
  /** Bagian 3. Belum dikonfirmasi apakah berlaku untuk Jacro 175 dan 200 sekaligus (B1). */
  rentalJacroPerBulan: { id: 'rental-jacro', nama: 'Rental Jacro', data: 60_000_000, meta: { ...SPEK, catatan: 'Diterapkan ke Jacro 175 & 200 sampai dikonfirmasi' } },
  /** Bagian 3: tools = 20% harga rental. */
  toolsPersenRental: { id: 'tools-persen', nama: 'Tools (% rental)', data: 0.2, meta: SPEK },
  /** Bagian 5: LV 4x4, driver dan BBM terpisah. */
  lvPerBulan: { id: 'lv-4x4', nama: 'LV 4x4', data: 28_000_000, meta: SPEK },
  /** Bagian 5: excavator rental per hour meter. */
  excavatorPerHM: { id: 'excavator-hm', nama: 'Excavator rental', data: 400_000, meta: SPEK },
  /** Bagian 5: spasi maksimal tanpa excavator moving (m). */
  batasSpasiTanpaExcavatorM: { id: 'batas-spasi-exca', nama: 'Batas spasi tanpa excavator', data: 50, meta: SPEK },
  /** Bagian 7: minimum basis simulasi penawaran (m). */
  minimumBillableM: { id: 'min-billable', nama: 'Minimum billable meter', data: 1000, meta: SPEK },
} satisfies Record<string, MasterRecord<number>>;
