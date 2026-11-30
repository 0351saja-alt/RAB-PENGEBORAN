import type { DrillingPlanInput } from '../inputs/drillingPlan';
import type { DrillingAssumptions } from '../assumptions/drillingPlan';
import type { CostInput } from '../inputs/costs';
import type { QuotationInput, QuotationItem } from '../inputs/quotation';
import { hitungDrillingPlan } from './drillingPlan';
import { hitungHarga } from './pricing';

export interface DrillingPerSpasi { spasiM: number; hppPerM: number; excavator: boolean }

/** HPP drilling per meter (tanpa mob/demob) bila proyek yang sama dibor pada spasi tertentu. */
export function hppDrillingPadaSpasi(inp: DrillingPlanInput, asm: DrillingAssumptions, c: CostInput, spasiM: number): DrillingPerSpasi {
  const p = { ...inp, spasiXM: spasiM, spasiYM: spasiM };
  const plan = hitungDrillingPlan(p, asm);
  const h = hitungHarga(p, asm, plan, c);
  return { spasiM, hppPerM: plan.totalMeter > 0 ? h.terpisah.rate.hpp / plan.totalMeter : 0, excavator: h.excavatorAktif };
}

export interface BarisPenawaran {
  item: QuotationItem;
  qty: number;
  totalKlien: number;
  hppPerUnit: number | null;
  totalHpp: number | null;
  selisih: number | null;
  margin: number | null;
  hargaUsulan: number | null;
  catatan: string;
}

export interface QuotationResult {
  groups: { nama: string; rows: BarisPenawaran[] }[];
  totalKlien: number;
  totalHppTerhitung: number;
  selisihTerhitung: number;
  marginTerhitung: number | null;
  itemTanpaHpp: number;
  hargaAcuan: number;
}

export function hitungPenawaran(inp: DrillingPlanInput, asm: DrillingAssumptions, c: CostInput, q: QuotationInput): QuotationResult {
  const plan = hitungDrillingPlan(inp, asm);
  const meter = plan.totalMeter;
  const spasiProyek = Math.max(inp.spasiXM, inp.spasiYM);
  const margin = (c.marginPersen ?? 0) / 100;
  const cache = new Map<number, DrillingPerSpasi>();
  const perSpasi = (s: number) => {
    if (!cache.has(s)) cache.set(s, hppDrillingPadaSpasi(inp, asm, c, s));
    return cache.get(s)!;
  };
  // Harga usulan acuan: HPP/m pada spasi acuan ÷ (1 − margin); spasi lain = acuan − potongan.
  const hargaAcuan = margin < 1 ? perSpasi(q.spasiAcuanM).hppPerM / (1 - margin) : 0;

  let totalKlien = 0, totalHpp = 0, selisih = 0, klienTerhitung = 0, tanpa = 0;
  const groups = q.groups.map((g) => ({
    nama: g.nama,
    rows: g.items.map((it): BarisPenawaran => {
      let qty = it.qty ?? 0;
      if (it.qtySumber === 'titik') qty = plan.jumlahTitik;
      if (it.qtySumber === 'meter-jika-spasi') {
        const s = it.hpp.kind === 'manual' ? -1 : it.hpp.spasiM;
        qty = s === spasiProyek ? meter : 0;
      }
      const tk = qty * (it.hargaKlien ?? 0);
      let hppPerUnit: number | null = null, hargaUsulan: number | null = null, catatan = '';
      if (it.hpp.kind === 'drilling') {
        const d = perSpasi(it.hpp.spasiM);
        hppPerUnit = d.hppPerM;
        hargaUsulan = hargaAcuan - (q.potonganPerSpasi[it.hpp.spasiM] ?? 0);
        catatan = d.excavator ? 'dengan excavator moving' : 'tanpa excavator moving';
      } else if (it.hpp.kind === 'supervision') {
        hppPerUnit = 0;
        catatan = 'Gaji WSG, DB Geologist, PJO sudah di HPP drilling';
      } else if (it.hpp.hppPerUnit != null) {
        hppPerUnit = it.hpp.hppPerUnit;
      } else {
        catatan = 'HPP belum diisi';
      }
      const th = hppPerUnit == null ? null : qty * hppPerUnit;
      const sel = th == null ? null : tk - th;
      totalKlien += tk;
      if (th != null) { totalHpp += th; selisih += sel!; klienTerhitung += tk; } else if (tk > 0) tanpa++;
      return {
        item: it, qty, totalKlien: tk, hppPerUnit, totalHpp: th, selisih: sel,
        margin: sel != null && tk > 0 ? sel / tk : null,
        hargaUsulan, catatan,
      };
    }),
  }));
  return {
    groups, totalKlien, totalHppTerhitung: totalHpp, selisihTerhitung: selisih,
    marginTerhitung: klienTerhitung > 0 ? selisih / klienTerhitung : null, itemTanpaHpp: tanpa, hargaAcuan,
  };
}
