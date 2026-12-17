import { Building2, FileEdit } from 'lucide-react';
import { useState } from 'react';
import { HERO_BALAI_DESA_URL } from '../lib/defaultData';
import type { RwCombinedRecord, SiteSettings } from '../types/election';

interface HeroAndNoticeSectionProps {
  settings: SiteSettings;
  rwRecords: RwCombinedRecord[];
  isAdmin: boolean;
  onEditNoticeClick: () => void;
}

export function HeroAndNoticeSection({
  settings,
  rwRecords,
  isAdmin,
  onEditNoticeClick,
}: HeroAndNoticeSectionProps) {
  const [heroImageError, setHeroImageError] = useState(false);

  const totalRw = rwRecords.length;
  const completeBerkasCount = rwRecords.filter((r) => r.berkasStatus === 'Lengkap').length;
  const demokrasiCount = rwRecords.filter((r) => r.selectionMethod === 'Demokrasi').length;
  const aklamasiCount = rwRecords.filter((r) => r.selectionMethod === 'Aklamasi').length;
  const electedCount = rwRecords.filter(
    (r) => r.electedTermStatus === 'Terpilih' && r.electedName.trim().length > 0,
  ).length;

  return (
    <section id="ringkasan" className="pt-10 pb-14 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Two-column editorial split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between py-2 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono tracking-wider text-stone-600">
                Pemerintah Desa Karanggan · {settings.electionPeriod} · 3 Dusun · 13 RW
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-stone-900 leading-[1.12] text-balance">
                {settings.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl">
                {settings.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#berkas-panitia"
                className="px-5 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0"
              >
                Periksa Berkas Panitia
              </a>
              <a
                href="#ketua-rw"
                className="px-5 py-2.5 text-sm font-medium bg-white text-stone-800 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
              >
                Daftar Ketua RW Terpilih
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="h-full flex flex-col bg-stone-100 border border-stone-200 rounded-lg overflow-hidden">
              {!heroImageError ? (
                <img
                  src={HERO_BALAI_DESA_URL}
                  alt="Balai Desa Karanggan pada pagi hari sebagai pusat administrasi pemilihan Ketua RW"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="w-full h-64 sm:h-72 lg:h-full min-h-[260px] object-cover"
                />
              ) : (
                <div className="w-full h-64 sm:h-72 lg:h-full min-h-[260px] bg-gradient-to-br from-stone-200 to-stone-100 flex flex-col items-center justify-center p-6 text-center gap-3">
                  <Building2 className="w-10 h-10 text-stone-500" />
                  <p className="font-serif text-lg font-medium text-stone-800">
                    Balai Desa Karanggan
                  </p>
                  <p className="text-xs text-stone-500">
                    Sekretariat Panitia Pemilihan Ketua RW Se-Desa Karanggan
                  </p>
                </div>
              )}
              <figcaption className="px-4 py-2.5 bg-white border-t border-stone-200 text-xs text-stone-500 flex items-center justify-between gap-4">
                <span>Sekretariat Pemilihan · Balai Desa Karanggan</span>
                <span className="font-mono tabular-nums">RW 001 – RW 013</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Full-width 4-column KPI strip below hero split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-stone-200 rounded-lg bg-white divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
          <div className="p-5 space-y-1">
            <p className="text-xs text-stone-500">Cakupan Wilayah Pemilihan</p>
            <p className="text-2xl font-serif font-semibold text-stone-900 font-mono tabular-nums">
              {totalRw} RW
            </p>
            <p className="text-xs text-stone-600">Dusun 1, Dusun 2, dan Dusun 3</p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-stone-500">Kelengkapan Berkas Panitia</p>
            <p className="text-2xl font-serif font-semibold text-stone-900 font-mono tabular-nums">
              {completeBerkasCount} / {totalRw}
            </p>
            <p className="text-xs text-stone-600">RW berstatus berkas lengkap</p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-stone-500">Metode Pemilihan Tercatat</p>
            <p className="text-2xl font-serif font-semibold text-stone-900 font-mono tabular-nums">
              {demokrasiCount} / {aklamasiCount}
            </p>
            <p className="text-xs text-stone-600">Demokrasi · Aklamasi</p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-stone-500">Ketua RW Terpilih</p>
            <p className="text-2xl font-serif font-semibold text-stone-900 font-mono tabular-nums">
              {electedCount} / {totalRw}
            </p>
            <p className="text-xs text-stone-600">Telah ditetapkan resmi</p>
          </div>
        </div>

        {/* Editable Important Notice / Tulisan Penting */}
        <div className="bg-[#F3EFE7] border border-stone-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 max-w-4xl">
              <p className="text-xs font-mono tracking-wider text-[#92400E]">
                Pengumuman &amp; Tulisan Penting Desa Karanggan
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900">
                {settings.importantNoticeTitle}
              </h2>
              <p className="text-sm sm:text-base text-stone-700 leading-relaxed whitespace-pre-line">
                {settings.importantNoticeBody}
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={onEditNoticeClick}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white text-stone-800 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileEdit className="w-3.5 h-3.5" />
                <span>Ubah Tulisan Penting</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
