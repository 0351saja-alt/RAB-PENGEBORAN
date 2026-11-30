import type { CostInput } from '../inputs/costs';
import type { PricingResult } from '../results/pricing';
import { JABATAN } from '../master-data/manpower';
import { TARIF } from '../master-data/costs';
import type { Lapisan } from '../formulas/pricing';

const rp = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const GAJI_OPSI = Array.from({ length: (50 - 3) * 2 + 1 }, (_, i) => 3_000_000 + i * 500_000);

interface Props { c: CostInput; setC: (c: CostInput) => void; r: PricingResult | null; err?: string; adaMD: boolean }

export function CostPanel({ c, setC, r, err, adaMD }: Props) {
  const upd = <K extends keyof CostInput>(k: K, v: CostInput[K]) => setC({ ...c, [k]: v });
  return (<>
    <section className="card">
      <h2>Manpower</h2>
      {JABATAN.map((j) => <GajiField key={j.id} label={j.nama} value={c.gajiPerBulan[j.id]}
        onChange={(v) => upd('gajiPerBulan', { ...c.gajiPerBulan, [j.id]: v })} />)}
      <F label="Beban tambahan (% gaji)" hint="Tunjangan, BPJS, THR, dll."><N v={c.bebanTambahanPersen} on={(v) => upd('bebanTambahanPersen', v)} /></F>
    </section>

    <section className="card">
      <h2>Equipment & operasional</h2>
      <p className="src">Rental Jacro {rp(TARIF.rentalJacroPerBulan.data)}/bln · tools 20% · LV {rp(TARIF.lvPerBulan.data)}/bln · excavator {rp(TARIF.excavatorPerHM.data)}/HM</p>
      {adaMD && <F label="Rental MD (Rp/bulan)"><N v={c.rentalMDPerBulan} on={(v) => upd('rentalMDPerBulan', v)} /></F>}
      <F label="Harga solar industri (Rp/liter)" hint="Isi dari sumber resmi + tanggal"><N v={c.hargaSolarPerLiter} on={(v) => upd('hargaSolarPerLiter', v)} /></F>
      <F label="Solar rig (liter/hari efektif)"><N v={c.solarLiterPerHariRig} on={(v) => upd('solarLiterPerHariRig', v)} /></F>
      <F label="Solar LV (liter/hari)"><N v={c.solarLiterPerHariLV} on={(v) => upd('solarLiterPerHariLV', v)} /></F>
      <F label="Excavator moving">
        <select value={c.excavatorManual == null ? 'auto' : c.excavatorManual ? 'on' : 'off'}
          onChange={(e) => upd('excavatorManual', e.target.value === 'auto' ? null : e.target.value === 'on')}>
          <option value="auto">Otomatis (aktif bila spasi &gt; 50 m)</option>
          <option value="on">Paksa aktif</option>
          <option value="off">Paksa nonaktif</option>
        </select>
      </F>
      {r?.excavatorAktif && (<>
        <F label="HM per moving titik"><N v={c.hmPerMoving} on={(v) => upd('hmPerMoving', v)} /></F>
        <F label="Solar excavator (liter/HM)"><N v={c.solarLiterPerHMExcavator} on={(v) => upd('solarLiterPerHMExcavator', v)} /></F>
      </>)}
      <F label="Mess/camp & catering 3×/hari (Rp/orang/hari)"><N v={c.campCateringPerOrangPerHari} on={(v) => upd('campCateringPerOrangPerHari', v)} /></F>
      <h3>Lain-lain (lump sum per proyek)</h3>
      {c.lainLain.map((l, i) => (
        <F key={i} label={l.nama}><N v={l.nilai} on={(v) => upd('lainLain', c.lainLain.map((x, j) => (j === i ? { ...x, nilai: v } : x)))} /></F>
      ))}
      <F label="Mob + demob (Rp)" hint="Sementara lump sum; worksheet menyusul"><N v={c.mobDemob} on={(v) => upd('mobDemob', v)} /></F>
    </section>

    <section className="card">
      <h2>Overhead & margin</h2>
      <F label="Overhead / manajemen (%)" hint="× biaya langsung"><N v={c.overheadPersen} on={(v) => upd('overheadPersen', v)} /></F>
      <F label="Contingency (%)" hint="× (langsung + overhead)"><N v={c.contingencyPersen} on={(v) => upd('contingencyPersen', v)} /></F>
      <F label="Margin (%)" hint="atas harga jual"><N v={c.marginPersen} on={(v) => upd('marginPersen', v)} /></F>
      <F label="Pajak (%)" hint="atas harga sebelum pajak"><N v={c.pajakPersen} on={(v) => upd('pajakPersen', v)} /></F>
    </section>

    <section className="card result wide">
      <h2>Harga per meter</h2>
      {err ? <p className="err">{err}</p> : r && (<>
        <div className="kpis">
          <Kpi l="Meter aktual / billable" v={`${r.meterAktual.toLocaleString('id-ID')} / ${r.meterBillable.toLocaleString('id-ID')} m`} />
          <Kpi l="HPP per meter aktual (all-in)" v={rp(r.hppPerMeterAktual)} />
          <Kpi l={`Rate all-in / meter${r.belumLengkap.length ? " (sementara)" : ""}`} v={rp(r.allIn.ratePerMeter)} big />
          <Kpi l={`Rate / meter tanpa mob/demob${r.belumLengkap.length ? " (sementara)" : ""}`} v={rp(r.terpisah.rate.ratePerMeter)} big />
          <Kpi l="+ Mob/demob lump sum" v={rp(r.terpisah.mobDemob.hargaSebelumPajak)} />
          <Kpi l="Total kontrak sebelum pajak" v={rp(r.allIn.hargaSebelumPajak)} />
          <Kpi l="Total termasuk pajak" v={rp(r.allIn.hargaTermasukPajak)} />
          <Kpi l="Rig / LV / personel / bulan" v={`${r.jumlahRig} / ${r.jumlahLV} / ${r.totalPersonel} / ${r.bulanProyek.toFixed(2)}`} />
        </div>
        {r.belumLengkap.length > 0 && <div className="warnbox"><strong>Data belum diisi ({r.belumLengkap.length}), dihitung 0:</strong> {r.belumLengkap.join(' · ')}</div>}
        <h3>Lapisan harga (all-in)</h3>
        <LapisanTabel l={r.allIn} />
        <h3>Rincian biaya langsung</h3>
        <div className="tbl"><table>
          <thead><tr><th>Kelompok</th><th>Item</th><th>Qty</th><th className="num">Nilai</th></tr></thead>
          <tbody>{r.rincian.map((x, i) => <tr key={i} className={x.lengkap ? '' : 'miss'}><td>{x.kelompok}</td><td>{x.item}</td><td>{x.qty}</td><td className="num">{rp(x.nilai)}</td></tr>)}
            <tr><td colSpan={3}>Mob/demob</td><td className="num">{rp(r.mobDemob)}</td></tr></tbody>
        </table></div>
        <p className="src">Biaya waktu dihitung selama durasi pemboran armada; hari mob/demob, setup, dan standby belum termasuk.</p>
      </>)}
    </section>
  </>);
}

function LapisanTabel({ l }: { l: Lapisan }) {
  const rows: [string, number][] = [['Biaya langsung', l.langsung], ['Overhead', l.overhead], ['Contingency', l.contingency], ['HPP', l.hpp], ['Margin', l.margin], ['Harga sebelum pajak', l.hargaSebelumPajak], ['Pajak', l.pajak], ['Harga termasuk pajak', l.hargaTermasukPajak]];
  return <div className="tbl"><table><tbody>{rows.map(([k, v]) => <tr key={k}><td>{k}</td><td className="num">{rp(v)}</td></tr>)}</tbody></table></div>;
}
function GajiField({ label, value, onChange }: { label: string; value?: number; onChange: (v?: number) => void }) {
  const custom = value != null && !GAJI_OPSI.includes(value);
  return <F label={`Gaji ${label} (Rp/bulan)`}>
    <div className="row">
      <select value={value == null ? '' : custom ? 'custom' : String(value)}
        onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value === 'custom' ? (value ?? 0) + 1 : Number(e.target.value))}>
        <option value="">— belum diisi —</option>
        {GAJI_OPSI.map((g) => <option key={g} value={g}>{(g / 1e6).toLocaleString('id-ID')} jt</option>)}
        <option value="custom">Custom…</option>
      </select>
      {custom && <N v={value} on={onChange} />}
    </div>
  </F>;
}
function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="field"><span>{label}{hint && <em> · {hint}</em>}</span>{children}</label>;
}
function N({ v, on }: { v?: number; on: (v?: number) => void }) {
  return <input type="number" inputMode="decimal" value={v ?? ''} onChange={(e) => on(e.target.value.trim() === '' ? undefined : Number(e.target.value))} />;
}
function Kpi({ l, v, big }: { l: string; v: string; big?: boolean }) {
  return <div className={'kpi' + (big ? ' big' : '')}><span>{l}</span><strong>{v}</strong></div>;
}
