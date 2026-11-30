/** Suplai air per jalur: 1 pompa sedot dekat mesin + 1 pompa suplai di sumber air.
 *  Bila jarak > jangkauan satu pompa, ditambah pompa transit; tiap titik transit
 *  memakai 1 bak dan waterman (spesifikasi pengguna, 2026-11-30). */
export interface KebutuhanAir {
  jalur: number;
  transitPerJalur: number;
  pompa: number;
  bak: number;
  waterman: number;
  panjangSelangM: number;
}

export function titikTransit(jarakM: number, jangkauanM: number): number {
  if (jarakM <= 0) return 0;
  if (!(jangkauanM > 0)) throw new Error('Jangkauan per pompa harus > 0');
  return Math.max(Math.ceil(jarakM / jangkauanM - 1e-9) - 1, 0);
}

export function kebutuhanAir(jarakM: number, jangkauanM: number, jalur: number, watermanPerTransitPerShift: number, shift: number): KebutuhanAir {
  const t = titikTransit(jarakM, jangkauanM);
  return {
    jalur,
    transitPerJalur: t,
    pompa: jalur * (2 + t),
    bak: jalur * t,
    waterman: jalur * t * watermanPerTransitPerShift * shift,
    panjangSelangM: jalur * jarakM,
  };
}
