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
  const updAir = (p: Partial<CostInput['air']>) => setC({ ...c, air: { ...c.air, ...p } });
  return (<>
    <section className="card">
      <h2>Manpower</h2>
      {JABATAN.map((j) => <GajiField key={j.id} label={j.nama} value={c.gajiPerBulan[j.id]}
        onChange={(v) => upd('gajiPerBulan', { ...c.gajiPerBulan, [j.id]: v })} />)}
      <h3>Personel tambahan (di luar komposisi baku)</h3>
      {c.personelTambahan.map((p, i) => {
        const set = (patch: Partial<typeof p>) => upd('personelTambahan', c.personelTambahan.map((x, j) => (j === i ? { ...x, ...patch } : x)));
        return (
          <div key={i} className="field">
            <div className="row">
              <input aria-label="Nama jabatan" value={p.nama} onChange={(e) => set({ nama: e.target.value })} />
              <input aria-label="Jumlah" type="number" value={p.jumlah} onChange={(e) => set({ jumlah: Number(e.target.value) })} />
              <button aria-label="Hapus" onClick={() => upd('personelTambahan', c.personelTambahan.filter((_, j) => j !== i))}>✕</button>
            </div>
            <label className="check"><input type="checkbox" checked={p.perRig} onChange={(e) => set({ perRig: e.target.checked })} /> Jumlah per rig</label>
            <GajiField label={p.nama || 'personel'} value={p.gaji} onChange={(v) => set({ gaji: v })} />
          </div>
        );
      })}
      <button onClick={() => upd('personelTambahan', [...c.personelTambahan, { nama: 'TL', jumlah: 1, perRig: true }])}>+ Tambah personel</button>
      <F label="Beban tambahan (% gaji)" hint="Tunjangan, BPJS, THR, dll."><N v={c.bebanTambahanPersen} on={(v) => upd('bebanTambahanPersen', v)} /></F>
    </section>

    <section className="card">
      <h2>Equipment & operasional</h2>
      <p className="src">Rental Jacro {rp(TARIF.rentalJacroPerBulan.data)}/bln · tools 20% · LV {rp(TARIF.lvPerBulan.data)}/bln · excavator {rp(TARIF.excavatorPerHM.data)}/HM</p>
      <F label="Rental Jacro proyek ini (Rp/unit/bulan)" hint={`Kosong = ${rp(TARIF.rentalJacroPerBulan.data)}`}><N v={c.rentalJacroProyekPerBulan} on={(v) => upd('rentalJacroProyekPerBulan', v)} /></F>
      <label className="check"><input type="checkbox" checked={c.rentalTermasukTools} onChange={(e) => upd('rentalTermasukTools', e.target.checked)} /> Tools sudah termasuk rental</label>
      <div className="field"><span>Personel sudah termasuk rental</span>
        {JABATAN.filter((j) => j.basis === 'per-rig-shift').map((j) => (
          <label key={j.id} className="check"><input type="checkbox" checked={c.personelTermasukRental.includes(j.id)}
            onChange={(e) => upd('personelTermasukRental', e.target.checked ? [...c.personelTermasukRental, j.id] : c.personelTermasukRental.filter((x) => x !== j.id))} /> {j.nama}</label>
        ))}
      </div>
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
      <F label="Makan 3×/hari (Rp/orang/hari)"><N v={c.makanPerOrangPerHari} on={(v) => upd('makanPerOrangPerHari', v)} /></F>
      <F label="Mess/camp (Rp/bulan)"><N v={c.campPerBulan} on={(v) => upd('campPerBulan', v)} /></F>
      <label className="check"><input type="checkbox" checked={c.lvTermasukDriver} onChange={(e) => upd('lvTermasukDriver', e.target.checked)} /> Sewa LV sudah termasuk driver</label>
      <h3>Lain-lain (lump sum per proyek)</h3>
      {c.lainLain.map((l, i) => (
        <F key={i} label={l.nama}><N v={l.nilai} on={(v) => upd('lainLain', c.lainLain.map((x, j) => (j === i ? { ...x, nilai: v } : x)))} /></F>
      ))}
      <F label="Mob + demob (Rp)" hint="Sementara lump sum; worksheet menyusul"><N v={c.mobDemob} on={(v) => upd('mobDemob', v)} /></F>
    </section>

    <section className="card">
      <h2>Suplai air</h2>
      <F label="Jarak sumber air ke rig (m)"><N v={c.air.jarakSumberAirM} on={(v) => updAir({ jarakSumberAirM: v })} /></F>
      <F label="Jangkauan per pompa (m)" hint="Sesuai spek pompa & beda elevasi"><N v={c.air.jangkauanPerPompaM} on={(v) => updAir({ jangkauanPerPompaM: v })} /></F>
      <F label="Jalur air">
        <select value={c.air.jalur} onChange={(e) => updAir({ jalur: e.target.value as 'per-rig' | 'bersama' })}>
          <option value="per-rig">Per rig (tiap rig jalur sendiri)</option>
          <option value="bersama">Satu jalur untuk semua rig</option>
        </select>
      </F>
      <F label="Waterman per titik transit per shift"><N v={c.air.watermanPerTransitPerShift} on={(v) => updAir({ watermanPerTransitPerShift: v ?? 0 })} /></F>
      {r?.air && <p className="src">Per jalur: 1 pompa sedot + 1 pompa suplai + {r.air.transitPerJalur} transit · total {r.air.pompa} pompa, {r.air.bak} bak, {r.air.waterman} waterman, {r.air.panjangSelangM.toLocaleString('id-ID')} m selang</p>}
      <F label="Rental pompa (Rp/unit/bulan)"><N v={c.air.pompaPerBulan} on={(v) => updAir({ pompaPerBulan: v })} /></F>
      <F label="Bak transit (Rp/unit)"><N v={c.air.bakPerUnit} on={(v) => updAir({ bakPerUnit: v })} /></F>
      <F label="Selang (Rp/m)"><N v={c.air.selangPerM} on={(v) => updAir({ selangPerM: v })} /></F>
      <F label="Solar pompa (liter/hari)"><N v={c.air.solarLiterPerHariPompa} on={(v) => updAir({ solarLiterPerHariPompa: v })} /></F>
      <GajiField label="Waterman" value={c.air.gajiWaterman} onChange={(v) => updAir({ gajiWaterman: v })} />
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
