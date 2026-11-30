import { describe, expect, it } from 'vitest';
import { hitungPenawaran } from '../../results/quotation';
import { TEMPLATE_JACRO175 } from '../../inputs/quotation';
import { CONTOH_COST, CONTOH_PLAN } from '../../inputs/contohJacro175';
import { DEFAULT_ASSUMPTIONS } from '../../assumptions/drillingPlan';

describe('penawaran format klien', () => {
  const r = hitungPenawaran(CONTOH_PLAN, DEFAULT_ASSUMPTIONS, CONTOH_COST, TEMPLATE_JACRO175);
  const row = (id: string) => r.groups.flatMap((g) => g.rows).find((x) => x.item.id === id)!;

  it('grand total klien sama dengan tabel klien: Rp3.838 jt', () => expect(r.totalKlien).toBe(3_838_000_000));
  it('qty drilling hanya di spasi proyek (200×200 = 2.000 m)', () => {
    expect(row('drill-200').qty).toBe(2000);
    expect(row('drill-100').qty).toBe(0);
    expect(row('stakeout').qty).toBe(100);
  });
  it('HPP drilling 200×200 sama dengan sheet: ±Rp681.583/m', () => expect(row('drill-200').hppPerUnit!).toBeCloseTo(681_583.33, 0));
  it('spasi 50 tanpa excavator: HPP turun Rp19.800/m', () => expect(row('drill-50').hppPerUnit!).toBeCloseTo(681_583.33 - 19_800, 0));
  it('harga usulan: acuan 200 ÷ (1−20%), spasi 100 −25 rb, spasi 50 −50 rb', () => {
    expect(row('drill-200').hargaUsulan!).toBeCloseTo(851_979.17, 0);
    expect(row('drill-100').hargaUsulan!).toBeCloseTo(826_979.17, 0);
    expect(row('drill-50').hargaUsulan!).toBeCloseTo(801_979.17, 0);
  });
  it('selisih drilling 200×200 ±Rp436,8 jt', () => expect(row('drill-200').selisih!).toBeCloseTo(436_833_333, -1));
});
