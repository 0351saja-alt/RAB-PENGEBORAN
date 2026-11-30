/** Formula murni untuk lapisan harga. Urutan (asumsi E3, menunggu konfirmasi):
 *  overhead = % × biaya langsung
 *  contingency = % × (biaya langsung + overhead)
 *  harga sebelum pajak = (langsung + overhead + contingency) / (1 − margin)   [margin atas harga jual]
 *  pajak = % × harga sebelum pajak
 */
export interface Lapisan {
  langsung: number;
  overhead: number;
  contingency: number;
  hpp: number;
  margin: number;
  hargaSebelumPajak: number;
  pajak: number;
  hargaTermasukPajak: number;
}

export function lapisanHarga(langsung: number, overheadP: number, contingencyP: number, marginP: number, pajakP: number): Lapisan {
  if (marginP >= 1) throw new Error('Margin harus < 100%');
  const overhead = langsung * overheadP;
  const contingency = (langsung + overhead) * contingencyP;
  const hpp = langsung + overhead + contingency;
  const hargaSebelumPajak = hpp / (1 - marginP);
  const pajak = hargaSebelumPajak * pajakP;
  return { langsung, overhead, contingency, hpp, margin: hargaSebelumPajak - hpp, hargaSebelumPajak, pajak, hargaTermasukPajak: hargaSebelumPajak + pajak };
}

export function billableMeter(aktual: number, minimum: number): number {
  return Math.max(aktual, minimum);
}

/** Jumlah personel menurut basis komposisi. */
export function jumlahPersonel(per: number, basis: 'per-rig-shift' | 'per-5-rig' | 'per-lv' | 'per-proyek', rig: number, shift: number, lv: number): number {
  switch (basis) {
    case 'per-rig-shift': return per * rig * shift;
    case 'per-5-rig': return per * Math.ceil(rig / 5);
    case 'per-lv': return per * lv;
    case 'per-proyek': return rig > 0 ? per : 0;
  }
}
