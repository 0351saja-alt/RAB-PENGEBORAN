/** Input biaya per proyek. Kosong (undefined) = belum diisi, dihitung 0 dan diberi peringatan. */
export interface CostInput {
  rentalMDPerBulan?: number;
  /** Harga rental Jacro yang didapat untuk proyek ini (Rp/unit/bulan). Kosong = master data. */
  rentalJacroProyekPerBulan?: number;
  /** Tools sudah termasuk dalam harga rental (tidak dikenakan 20%). */
  rentalTermasukTools: boolean;
  /** Jabatan yang gajinya sudah termasuk dalam harga rental (id jabatan). */
  personelTermasukRental: string[];
  gajiPerBulan: Record<string, number | undefined>; // per id jabatan
  /** Personel di luar komposisi baku (mis. TL). perRig = jumlah dikali jumlah rig. */
  personelTambahan: { nama: string; jumlah: number; perRig: boolean; gaji?: number }[];
  /** Beban tambahan atas gaji (tunjangan, BPJS, THR, dll.) dalam % gaji. */
  bebanTambahanPersen?: number;
  /** Konsumsi solar (liter/hari efektif) per rig dan per LV; excavator liter/HM. */
  solarLiterPerHariRig?: number;
  solarLiterPerHariLV?: number;
  solarLiterPerHMExcavator?: number;
  hargaSolarPerLiter?: number;
  /** Jam excavator per perpindahan titik (HM). */
  hmPerMoving?: number;
  /** null = otomatis dari spasi; true/false = manual override. */
  excavatorManual: boolean | null;
  /** Makan 3×/hari (Rp/orang/hari). */
  makanPerOrangPerHari?: number;
  /** Sewa mess/camp (Rp/bulan, lump sum proyek). */
  campPerBulan?: number;
  /** Harga LV sudah termasuk driver. */
  lvTermasukDriver: boolean;
  /** Biaya lump sum lain (Rp per proyek). */
  lainLain: { nama: string; nilai?: number }[];
  /** Total mob + demob (Rp), sampai worksheet mob/demob dibangun. */
  mobDemob?: number;
  /** Suplai air. */
  air: {
    jarakSumberAirM?: number;
    /** Jarak maksimum yang dapat dilayani satu pompa (m), sesuai spesifikasi pompa & beda elevasi. */
    jangkauanPerPompaM?: number;
    /** per-rig = tiap rig punya jalur air sendiri; bersama = satu jalur untuk semua rig. */
    jalur: 'per-rig' | 'bersama';
    watermanPerTransitPerShift: number;
    pompaPerBulan?: number;
    bakPerUnit?: number;
    selangPerM?: number;
    solarLiterPerHariPompa?: number;
    gajiWaterman?: number;
  };
  overheadPersen?: number;
  contingencyPersen?: number;
  marginPersen?: number;
  pajakPersen?: number;
}

export const DEFAULT_COST_INPUT: CostInput = {
  gajiPerBulan: {},
  personelTambahan: [],
  excavatorManual: null,
  rentalTermasukTools: false,
  lvTermasukDriver: false,
  personelTermasukRental: [],
  air: { jalur: 'per-rig', watermanPerTransitPerShift: 1 },
  lainLain: [
    { nama: 'Sampling' }, { nama: 'Laboratorium' }, { nama: 'HSE & APD' },
    { nama: 'Site preparation' }, { nama: 'Maintenance' },
  ],
};
