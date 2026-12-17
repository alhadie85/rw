export type DusunName = 'Dusun 1' | 'Dusun 2' | 'Dusun 3';

export type SelectionMethod = 'Demokrasi' | 'Aklamasi' | 'Belum Ditentukan';

export type BerkasStatus = 'Lengkap' | 'Proses' | 'Belum Masuk';

export type ElectedTermStatus = 'Terpilih' | 'Menunggu Penetapan';

export interface CommitteeChecklist {
  skPanitia: boolean;
  beritaAcara: boolean;
  daftarHadir: boolean;
  daftarPemilihTetap: boolean;
  hasilPerhitungan: boolean;
  suratPernyataan: boolean;
}

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  electionPeriod: string;
  importantNoticeTitle: string;
  importantNoticeBody: string;
  kadesName: string;
  kadesTitle: string;
  kadesMessage: string;
  kadesPhotoUrl: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface RwPublicRecord {
  rwId: string;
  rwNumber: string;
  rwLabel: string;
  dusun: DusunName;
  selectionMethod: SelectionMethod;
  committeeChair: string;
  submissionDate: string;
  checklist: CommitteeChecklist;
  berkasStatus: BerkasStatus;
  berkasNotes: string;
  electedName: string;
  electedTermStatus: ElectedTermStatus;
  maskedNik: string;
  publicAddressArea: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface RwPrivateRecord {
  rwId: string;
  nik: string;
  fullAddress: string;
  whatsapp: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface RwCombinedRecord extends RwPublicRecord {
  privateData?: RwPrivateRecord;
  isPersisted?: boolean;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  createdAt?: unknown;
}
