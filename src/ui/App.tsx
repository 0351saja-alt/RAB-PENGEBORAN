// Lapisan tampilan. Tidak berisi formula; semua angka dari src/results.
import { useMemo, useState } from 'react';
import { DEFAULT_INPUT, type DrillingPlanInput, type FleetItem } from '../inputs/drillingPlan';
import { DEFAULT_ASSUMPTIONS, type DrillingAssumptions, type MetodeTitik } from '../assumptions/drillingPlan';
import { RIG_TYPES, type RigTypeId } from '../master-data/rigs';
import { hitungDrillingPlan } from '../results/drillingPlan';
import { hitungHarga } from '../results/pricing';
import { DEFAULT_COST_INPUT, type CostInput } from '../inputs/costs';
import { CostPanel } from './CostPanel';
import { QuotationPanel } from './QuotationPanel';
import { TEMPLATE_JACRO175, type QuotationInput } from '../inputs/quotation';
import { hitungPenawaran } from '../results/quotation';
import { CONTOH_COST, CONTOH_PLAN } from '../inputs/contohJacro175';
import './styles.css';

const fmt = (n: number, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d });
const optNum = (v: string) => (v.trim() === '' ? undefined : Number(v));

export function App() {
  const [inp, setInp] = useState<DrillingPlanInput>(DEFAULT_INPUT);
  const [asm, setAsm] = useState<DrillingAssumptions>(DEFAULT_ASSUMPTIONS);
  const [cost, setCost] = useState<CostInput>(DEFAULT_COST_INPUT);
  const [quo, setQuo] = useState<QuotationInput>(TEMPLATE_JACRO175);
  const muatContoh = () => { setInp(CONTOH_PLAN); setCost(CONTOH_COST); setQuo(TEMPLATE_JACRO175); setAsm(DEFAULT_ASSUMPTIONS); };
  const kosongkan = () => { setInp(DEFAULT_INPUT); setCost(DEFAULT_COST_INPUT); setQuo(TEMPLATE_JACRO175); setAsm(DEFAULT_ASSUMPTIONS); };
  const set = <K extends keyof DrillingPlanInput>(k: K, v: DrillingPlanInput[K]) => setInp((p) => ({ ...p, [k]: v }));

  const hasil = useMemo(() => {
    try { return { ok: true as const, r: hitungDrillingPlan(inp, asm) }; }
    catch (e) { return { ok: false as const, err: (e as Error).message }; }
  }, [inp, asm]);

  const harga = useMemo(() => {
    if (!hasil.ok) return { r: null, err: undefined };
    try { return { r: hitungHarga(inp, asm, hasil.r, cost), err: undefined }; }
    catch (e) { return { r: null, err: (e as Error).message }; }
  }, [hasil, inp, asm, cost]);

  const penawaran = useMemo(() => {
    try { return { r: hitungPenawaran(inp, asm, cost, quo), err: undefined }; }
    catch (e) { return { r: null, err: (e as Error).message }; }
  }, [inp, asm, cost, quo]);

  const setFleet = (i: number, patch: Partial<FleetItem>) =>
    set('armada', inp.armada.map((a, j) => (j === i ? { ...a, ...patch } : a)));

  return (
    <div className="app">
      <header><h1>Drilling Plan</h1><span>RAB Pengeboran Eksplorasi · Drilling Plan, Harga per Meter & Penawaran</span>
        <div className="toolbar"><button onClick={muatContoh}>Muat contoh Jacro 175</button><button onClick={kosongkan}>Kosongkan</button></div></header>
      <main>
        <section className="card">
          <h2>Area & grid</h2>
          <Field label="Patokan perencanaan">
            <select value={inp.basis} onChange={(e) => set('basis', e.target.value as DrillingPlanInput['basis'])}>
              <option value="target-meter">Target meter (titik = meter ÷ kedalaman)</option>
              <option value="luas">Luas area (titik dari luas & spasi)</option>
            </select>
          </Field>
          <Field label="Lokasi proyek"><input value={inp.lokasi} onChange={(e) => set('lokasi', e.target.value)} /></Field>
          {inp.basis === 'target-meter' && <>
          <Field label="Target meter" hint="Patokan utama"><Num value={inp.targetMeterManual} onChange={(v) => set('targetMeterManual', v)} /></Field>
          </>}
          {inp.basis === 'luas' && <>
          <Field label="Luas (ha)"><Num value={inp.luasHa} onChange={(v) => set('luasHa', v ?? 0)} /></Field>
          <Field label="Area efektif (ha)" hint="Kosong = sama dengan luas"><Num value={inp.areaEfektifHa} onChange={(v) => set('areaEfektifHa', v)} /></Field>
          </>}
          <Field label="Spasi X (m)"><Num value={inp.spasiXM} onChange={(v) => set('spasiXM', v ?? 0)} /></Field>
          <Field label="Spasi Y (m)"><Num value={inp.spasiYM} onChange={(v) => set('spasiYM', v ?? 0)} /></Field>
          <Field label="Kedalaman (m)"><Num value={inp.kedalamanM} onChange={(v) => set('kedalamanM', v ?? 0)} /></Field>
          {inp.basis === 'luas' && <>
          <Field label="Metode jumlah titik" hint="Pilih per proyek">
            <select value={asm.metodeTitik} onChange={(e) => setAsm({ ...asm, metodeTitik: e.target.value as MetodeTitik })}>
              <option value="luas-sel">Luas sel: luas ÷ (sx × sy)</option>
              <option value="simpul-grid">Simpul grid: (P/sx+1) × (L/sy+1)</option>
            </select>
          </Field>
          {asm.metodeTitik === 'simpul-grid' && (<>
            <Field label="Panjang area (m)"><Num value={inp.panjangM} onChange={(v) => set('panjangM', v)} /></Field>
            <Field label="Lebar area (m)"><Num value={inp.lebarM} onChange={(v) => set('lebarM', v)} /></Field>
          </>)}
          <Field label="Target meter (manual)" hint="Kosong = otomatis"><Num value={inp.targetMeterManual} onChange={(v) => set('targetMeterManual', v)} /></Field>
          </>}
          <Field label="Jumlah titik (manual)" hint="Kosong = otomatis"><Num value={inp.jumlahTitikManual} onChange={(v) => set('jumlahTitikManual', v)} /></Field>
        </section>

        <section className="card">
          <h2>Jadwal & rig</h2>
          <Field label="Target durasi (hari kalender)"><Num value={inp.targetDurasiHariKalender} onChange={(v) => set('targetDurasiHariKalender', v ?? 0)} /></Field>
          <Field label="Hari kalender / efektif per bulan">
            <div className="row">
              <Num value={asm.hariKalenderPerBulan} onChange={(v) => setAsm({ ...asm, hariKalenderPerBulan: v ?? 0 })} />
              <Num value={asm.hariEfektifPerBulan} onChange={(v) => setAsm({ ...asm, hariEfektifPerBulan: v ?? 0 })} />
            </div>
          </Field>
          <Field label="Jumlah shift"><Num value={inp.jumlahShift} onChange={(v) => set('jumlahShift', v ?? 1)} /></Field>
          <h3>Produktivitas proyek (m/bulan per rig)</h3>
          {RIG_TYPES.map((r) => (
            <Field key={r.id} label={r.nama} hint={`Default ${r.data.produktivitasMPerBulan}; kosong = default`}>
              <Num value={inp.produktivitasOverride[r.id as RigTypeId]}
                onChange={(v) => set('produktivitasOverride', { ...inp.produktivitasOverride, [r.id]: v })} />
            </Field>
          ))}
          <Field label="Dasar penyesuaian produktivitas" hint="Mis. data ketebalan, litologi">
            <input value={inp.alasanProduktivitas} onChange={(e) => set('alasanProduktivitas', e.target.value)} />
          </Field>
          <Field label="Rig acuan kebutuhan">
            <RigSelect value={inp.tipeRigAcuan} onChange={(v) => set('tipeRigAcuan', v)} />
          </Field>
          <h3>Armada (mixed fleet)</h3>
          {inp.armada.map((a, i) => (
            <div className="row" key={i}>
              <RigSelect value={a.tipe} onChange={(v) => setFleet(i, { tipe: v })} />
              <Num value={a.jumlah} onChange={(v) => setFleet(i, { jumlah: v ?? 0 })} />
              <button onClick={() => set('armada', inp.armada.filter((_, j) => j !== i))} aria-label="Hapus">✕</button>
            </div>
          ))}
          <button onClick={() => set('armada', [...inp.armada, { tipe: 'jacro-175', jumlah: 1 }])}>+ Tambah rig</button>
          <Field label="Topografi"><input value={inp.topografi} onChange={(e) => set('topografi', e.target.value)} /></Field>
          <Field label="Akses"><input value={inp.akses} onChange={(e) => set('akses', e.target.value)} /></Field>
        </section>

        <section className="card result">
          <h2>Hasil</h2>
          {!hasil.ok ? <p className="err">{hasil.err}</p> : (<>
            <Kpi label="Jumlah titik" value={fmt(hasil.r.jumlahTitik)} tag={hasil.r.sumberTitik} />
            {inp.basis === 'target-meter' && <Kpi label="Area setara (titik × spasi)" value={`${fmt(hasil.r.areaDipakaiHa, 1)} ha`} />}
            <Kpi label="Total meter" value={`${fmt(hasil.r.totalMeter)} m`} tag={hasil.r.sumberMeter} />
            <Kpi label="Hari efektif target" value={fmt(hasil.r.hariEfektifTarget, 1)} />
            <Kpi label={`Rig dibutuhkan (${RIG_TYPES.find((r) => r.id === inp.tipeRigAcuan)?.nama})`} value={fmt(hasil.r.rigDibutuhkan)} />
            <Kpi label="Kapasitas armada" value={`${fmt(hasil.r.kapasitasHarianArmada, 1)} m/hari`} />
            <Kpi label="Durasi armada" value={`${fmt(hasil.r.durasiHariKalender, 1)} hari kalender`} tag={hasil.r.memenuhiTarget ? 'sesuai target' : 'lewat target'} warn={!hasil.r.memenuhiTarget} />
            <ul className="warn">{hasil.r.peringatan.map((p) => <li key={p}>{p}</li>)}</ul>
          </>)}
          <p className="src">Produktivitas default: Jacro 175 = 300, Jacro 200 = 330, MD = 200 m/bulan (spesifikasi v1), dapat diubah per proyek. Tidak dikali jumlah shift.</p>
        </section>

        <CostPanel c={cost} setC={setCost} r={harga.r} err={harga.err} adaMD={inp.armada.some((a) => a.tipe === 'md' && a.jumlah > 0)} />

        <QuotationPanel q={quo} setQ={setQuo} r={penawaran.r} err={penawaran.err} />
      </main>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="field"><span>{label}{hint && <em> · {hint}</em>}</span>{children}</label>;
}
function Num({ value, onChange }: { value?: number; onChange: (v: number | undefined) => void }) {
  return <input type="number" inputMode="decimal" value={value ?? ''} onChange={(e) => onChange(optNum(e.target.value))} />;
}
function RigSelect({ value, onChange }: { value: RigTypeId; onChange: (v: RigTypeId) => void }) {
  return <select value={value} onChange={(e) => onChange(e.target.value as RigTypeId)}>
    {RIG_TYPES.map((r) => <option key={r.id} value={r.id}>{r.nama}</option>)}
  </select>;
}
function Kpi({ label, value, tag, warn }: { label: string; value: string; tag?: string; warn?: boolean }) {
  return <div className="kpi"><span>{label}</span><strong>{value}</strong>{tag && <small className={warn ? 'bad' : ''}>{tag}</small>}</div>;
}
