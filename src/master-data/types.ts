/** Metadata wajib untuk setiap nilai master data, agar asal-usul angka dapat ditelusuri. */
export interface SourceMeta {
  sumber: string;          // contoh: "Penawaran vendor X, no. surat ..."
  tanggalBerlaku: string;  // ISO date, contoh: "2026-11-30"
  catatan?: string;
}

export interface MasterRecord<T> {
  id: string;
  nama: string;
  data: T;
  meta: SourceMeta;
}
