import type {
  DusunName,
  RwCombinedRecord,
  RwPrivateRecord,
  RwPublicRecord,
  SiteSettings,
} from '../types/election';

export const DEFAULT_KADES_PHOTO_URL = '/src/assets/images/kepala_desa_karanggan_asdi.jpg';
export const HERO_BALAI_DESA_URL = '/src/assets/images/desa_karanggan_hero_1797345774051.jpg';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Pemilihan Ketua RW Se-Desa Karanggan',
  heroSubtitle:
    'Portal resmi transparansi kelengkapan berkas tim panitia pemilihan (Demokrasi & Aklamasi) serta penetapan Ketua RW terpilih di Dusun 1, Dusun 2, dan Dusun 3 (RW 001–RW 013).',
  electionPeriod: 'Masa Bakti 2026–2031',
  importantNoticeTitle: 'Pengumuman Resmi Penyerahan Berkas Tim Panitia Pemilihan RW',
  importantNoticeBody:
    'Seluruh Tim Panitia Pemilihan Ketua RW dari RW 001 hingga RW 013 di wilayah Dusun 1, Dusun 2, dan Dusun 3 dimohon menyerahkan kelengkapan berkas hasil pemilihan (baik melalui mekanisme Demokrasi maupun Aklamasi) kepada Sekretariat Pemerintah Desa Karanggan paling lambat 7 hari kerja setelah musyawarah atau pemungutan suara selesai dilaksanakan.',
  kadesName: 'ASDI, S.E.',
  kadesTitle: 'Kepala Desa Karanggan',
  kadesMessage:
    'Pemilihan Ketua RW merupakan wujud nyata kedaulatan dan gotong royong warga di tingkat lingkungan. Baik melalui pemungutan suara secara demokratis maupun musyawarah mufakat (aklamasi), seluruh tim panitia wajib menjunjung tinggi keterbukaan, ketertiban administrasi berkas, dan kerukunan warga Dusun 1, Dusun 2, serta Dusun 3 demi kemajuan Desa Karanggan.',
  kadesPhotoUrl: DEFAULT_KADES_PHOTO_URL,
};

export const DUSUN_GROUPS: Array<{
  dusun: DusunName;
  rangeLabel: string;
  rwNumbers: string[];
}> = [
  {
    dusun: 'Dusun 1',
    rangeLabel: 'RW 001 – RW 005',
    rwNumbers: ['001', '002', '003', '004', '005'],
  },
  {
    dusun: 'Dusun 2',
    rangeLabel: 'RW 006 – RW 008',
    rwNumbers: ['006', '007', '008'],
  },
  {
    dusun: 'Dusun 3',
    rangeLabel: 'RW 009 – RW 013',
    rwNumbers: ['009', '010', '011', '012', '013'],
  },
];

function createEmptyChecklist() {
  return {
    skPanitia: false,
    beritaAcara: false,
    daftarHadir: false,
    daftarPemilihTetap: false,
    hasilPerhitungan: false,
    suratPernyataan: false,
  };
}

export const DEFAULT_RW_PUBLIC_RECORDS: RwPublicRecord[] = DUSUN_GROUPS.flatMap((group) =>
  group.rwNumbers.map((num) => ({
    rwId: `rw-${num}`,
    rwNumber: num,
    rwLabel: `RW ${num}`,
    dusun: group.dusun,
    selectionMethod: 'Belum Ditentukan',
    committeeChair: '',
    submissionDate: '',
    checklist: createEmptyChecklist(),
    berkasStatus: 'Belum Masuk',
    berkasNotes: '',
    electedName: '',
    electedTermStatus: 'Menunggu Penetapan',
    maskedNik: '',
    publicAddressArea: `${group.dusun}, Desa Karanggan`,
  })),
);

export const DEFAULT_RW_PRIVATE_RECORDS: Record<string, RwPrivateRecord> = Object.fromEntries(
  DEFAULT_RW_PUBLIC_RECORDS.map((rw) => [
    rw.rwId,
    {
      rwId: rw.rwId,
      nik: '',
      fullAddress: '',
      whatsapp: '',
    },
  ]),
);

export function mergeRwRecords(
  publicDocs: RwPublicRecord[],
  privateMap: Record<string, RwPrivateRecord>,
): RwCombinedRecord[] {
  const pubById = new Map(publicDocs.map((doc) => [doc.rwId, doc]));
  return DEFAULT_RW_PUBLIC_RECORDS.map((base) => {
    const persisted = pubById.get(base.rwId);
    const mergedPublic = persisted ?? base;
    return {
      ...mergedPublic,
      privateData: privateMap[base.rwId],
      isPersisted: Boolean(persisted),
    };
  });
}
