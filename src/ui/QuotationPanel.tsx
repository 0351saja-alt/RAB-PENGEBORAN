import { useState } from 'react';
import type { QuotationInput, QuotationItem } from '../inputs/quotation';
import type { QuotationResult } from '../results/quotation';

const rp = (n: number | null) => (n == null ? '' : n === 0 ? '-' : Math.round(n).toLocaleString('id-ID'));
const pc = (n: number | null) => (n == null ? '' : (n * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%');

interface Props { q: QuotationInput; setQ: (q: QuotationInput) => void; r: QuotationResult | null; err?: string }

export function QuotationPanel({ q, setQ, r, err }: Props) {
  const [salin, setSalin] = useState('');
  const updItem = (gi: number, id: string, patch: Partial<QuotationItem>) =>
    setQ({ ...q, groups: q.groups.map((g, i) => (i !== gi ? g : { ...g, items: g.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) })) });

  const salinTabel = async () => {
    if (!r) return;
    const lines = [['No', 'Description', 'Qty', 'Unit', 'Harga Klien', 'Total Klien', 'HPP/Unit', 'Total HPP', 'Selisih', 'Margin', 'Harga Usulan', 'Remarks'].join('\t')];
    r.groups.forEach((g, gi) => {
      lines.push([gi + 1, g.nama].join('\t'));
      g.rows.forEach((x) => lines.push(['', x.item.deskripsi, x.qty, x.item.satuan, x.item.hargaKlien ?? '', x.totalKlien,
        x.hppPerUnit == null ? '' : Math.round(x.hppPerUnit), x.totalHpp == null ? '' : Math.round(x.totalHpp),
        x.selisih == null ? '' : Math.round(x.selisih), x.margin == null ? '' : x.margin.toFixed(4),
        x.hargaUsulan == null ? '' : Math.round(x.hargaUsulan), [x.item.remarks, x.catatan].filter(Boolean).join('; ')].join('\t')));
    });
    lines.push(['', `Grand Total ${q.judul}`, '', '', '', r.totalKlien, '', Math.round(r.totalHppTerhitung), Math.round(r.selisihTerhitung)].join('\t'));
    const text = lines.join('\n');
    try { await navigator.clipboard.writeText(text); setSalin('Tabel tersalin. Tempel (paste) ke Excel.'); }
    catch { setSalin('Browser menolak menyalin otomatis.'); }
  };

  return (
    <section className="card wide quotation">
      <div className="qhead">
        <h2>Penawaran {q.judul}: harga klien vs hitungan kita</h2>
        <button onClick={salinTabel}>Salin tabel ke Excel</button>
      </div>
      {salin && <p className="src">{salin}</p>}
      {err ? <p className="err">{err}</p> : r && (<>
        <div className="kpis">
          <div className="kpi"><span>Total harga klien</span><strong>Rp {rp(r.totalKlien)}</strong></div>
          <div className="kpi"><span>Total HPP (item yang ada datanya)</span><strong>Rp {rp(r.totalHppTerhitung)}</strong></div>
          <div className="kpi big"><span>Selisih · margin</span><strong>Rp {rp(r.selisihTerhitung)} · {pc(r.marginTerhitung)}</strong></div>
          <div className="kpi"><span>Item tanpa HPP</span><strong>{r.itemTanpaHpp}</strong></div>
        </div>
        <div className="row potongan">
          <label className="field"><span>Spasi acuan harga usulan (m)</span>
            <input type="number" value={q.spasiAcuanM} onChange={(e) => setQ({ ...q, spasiAcuanM: Number(e.target.value) })} /></label>
          {[400, 100, 50].map((s) => (
            <label key={s} className="field"><span>Potongan spasi {s} (Rp/m)</span>
              <input type="number" value={q.potonganPerSpasi[s] ?? ''} onChange={(e) => setQ({ ...q, potonganPerSpasi: { ...q.potonganPerSpasi, [s]: e.target.value === '' ? undefined : Number(e.target.value) } })} /></label>
          ))}
        </div>
        <p className="src">Harga usulan acuan = HPP/m spasi acuan ÷ (1 − margin) = Rp {rp(r.hargaAcuan)}/m. Kolom putih dapat diedit; HPP drilling dihitung otomatis dari modul biaya.</p>
        <div className="tbl"><table>
          <thead><tr>
            <th>No</th><th>Description</th><th className="num">Qty</th><th>Unit</th><th className="num">Harga Klien</th><th className="num">Total Klien</th>
            <th className="num">HPP/Unit</th><th className="num">Total HPP</th><th className="num">Selisih</th><th className="num">Margin</th><th className="num">Harga Usulan</th><th>Remarks</th>
          </tr></thead>
          <tbody>
            {r.groups.map((g, gi) => [
              <tr key={g.nama} className="grp"><td>{gi + 1}</td><td colSpan={11}>{g.nama}</td></tr>,
              ...g.rows.map((x) => (
                <tr key={x.item.id}>
                  <td></td><td>{x.item.deskripsi}</td>
                  <td className="num">{x.item.qtySumber === 'manual'
                    ? <input className="cell" type="number" value={x.item.qty ?? ''} onChange={(e) => updItem(gi, x.item.id, { qty: e.target.value === '' ? undefined : Number(e.target.value) })} />
                    : rp(x.qty)}</td>
                  <td>{x.item.satuan}</td>
                  <td className="num"><input className="cell" type="number" value={x.item.hargaKlien ?? ''} onChange={(e) => updItem(gi, x.item.id, { hargaKlien: e.target.value === '' ? undefined : Number(e.target.value) })} /></td>
                  <td className="num">{rp(x.totalKlien)}</td>
                  <td className="num calc">{x.item.hpp.kind === 'manual'
                    ? <input className="cell" type="number" placeholder="isi" value={x.item.hpp.hppPerUnit ?? ''} onChange={(e) => updItem(gi, x.item.id, { hpp: { kind: 'manual', hppPerUnit: e.target.value === '' ? undefined : Number(e.target.value) } })} />
                    : rp(x.hppPerUnit)}</td>
                  <td className="num calc">{rp(x.totalHpp)}</td>
                  <td className={'num calc' + (x.selisih != null && x.selisih < 0 ? ' neg' : '')}>{rp(x.selisih)}</td>
                  <td className="num calc">{pc(x.margin)}</td>
                  <td className="num calc">{rp(x.hargaUsulan)}</td>
                  <td className="rem">{[x.item.remarks, x.catatan].filter(Boolean).join(' · ')}</td>
                </tr>
              )),
            ])}
            <tr className="tot"><td></td><td>Grand Total {q.judul}</td><td></td><td></td><td></td><td className="num">{rp(r.totalKlien)}</td><td></td>
              <td className="num">{rp(r.totalHppTerhitung)}</td><td className="num">{rp(r.selisihTerhitung)}</td><td className="num">{pc(r.marginTerhitung)}</td><td></td><td></td></tr>
          </tbody>
        </table></div>
      </>)}
    </section>
  );
}
