import { Download, Lock, MessageCircle, Pencil, Printer, Search } from 'lucide-react';
import { useState } from 'react';
import { DUSUN_GROUPS } from '../lib/defaultData';
import { downloadStandaloneIndexHtml } from '../lib/exportHtml';
import { formatWhatsappHref } from '../lib/validation';
import type { DusunName, RwCombinedRecord, SiteSettings } from '../types/election';

interface ElectedRwDirectorySectionProps {
  settings: SiteSettings;
  rwRecords: RwCombinedRecord[];
  isAdmin: boolean;
  onEditRw: (rwId: string) => void;
}

const DUSUN_TABS: Array<'Semua' | DusunName> = [
  'Semua',
  'Dusun 1',
  'Dusun 2',
  'Dusun 3',
];

export function ElectedRwDirectorySection({
  settings,
  rwRecords,
  isAdmin,
  onEditRw,
}: ElectedRwDirectorySectionProps) {
  const [dusunFilter, setDusunFilter] = useState<'Semua' | DusunName>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleGroups = DUSUN_GROUPS.filter(
    (g) => dusunFilter === 'Semua' || g.dusun === dusunFilter,
  );

  return (
    <section id="ketua-rw" className="py-14 border-b border-stone-200 bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono tracking-wider text-stone-500">
              Direktori Resmi Hasil Pemilihan
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
              Daftar Nama Ketua RW Terpilih Se-Desa Karanggan
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Susunan Ketua RW terpilih di wilayah Dusun 1 (RW 001–005), Dusun 2 (RW 006–008),
              dan Dusun 3 (RW 009–013). Data pribadi lengkap (NIK, alamat rumah, dan WhatsApp)
              dilindungi untuk akses Admin Desa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 no-print">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari RW atau nama..."
                aria-label="Cari RW atau nama Ketua RW"
                className="pl-9 pr-3 py-2 text-sm bg-white border border-stone-300 rounded-md text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A] w-52"
              />
            </div>

            <div
              role="group"
              aria-label="Filter Dusun Direktori"
              className="flex items-center gap-1 p-1 bg-[#F3EFE7] border border-stone-200 rounded-lg"
            >
              {DUSUN_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDusunFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dusunFilter === tab
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white text-stone-800 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Rekap</span>
            </button>

            <button
              type="button"
              onClick={() => downloadStandaloneIndexHtml(settings, rwRecords, isAdmin)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh index.html</span>
            </button>
          </div>
        </div>

        {/* Grouped by Dusun 1, Dusun 2, Dusun 3 */}
        <div className="space-y-12">
          {visibleGroups.map((group) => {
            const groupRws = rwRecords.filter((rw) => {
              if (rw.dusun !== group.dusun) return false;
              if (!normalizedQuery) return true;
              return (
                rw.rwLabel.toLowerCase().includes(normalizedQuery) ||
                rw.electedName.toLowerCase().includes(normalizedQuery) ||
                rw.publicAddressArea.toLowerCase().includes(normalizedQuery)
              );
            });

            return (
              <div key={group.dusun} className="space-y-5">
                <div className="flex items-baseline justify-between border-b border-stone-300 pb-2.5">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900">
                      {group.dusun}
                    </h3>
                    <span className="text-xs font-mono text-stone-500 tabular-nums">
                      {group.rangeLabel}
                    </span>
                  </div>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {groupRws.length} RW
                  </span>
                </div>

                {groupRws.length === 0 ? (
                  <p className="text-sm text-stone-500 py-4">
                    Tidak ada RW pada {group.dusun} yang cocok dengan pencarian Anda.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {groupRws.map((rw) => {
                      const priv = rw.privateData;
                      const displayNik = isAdmin
                        ? priv?.nik || rw.maskedNik || 'Belum diinput'
                        : rw.maskedNik
                          ? `${rw.maskedNik} (Terlindungi)`
                          : 'Belum diinput';
                      const displayAddress = isAdmin
                        ? priv?.fullAddress || rw.publicAddressArea || 'Belum diinput'
                        : rw.publicAddressArea || `${rw.dusun}, Desa Karanggan`;
                      const displayWhatsapp = isAdmin
                        ? priv?.whatsapp || 'Belum diinput'
                        : rw.electedName
                          ? 'Terlindungi · Khusus Admin'
                          : 'Belum diinput';
                      const waHref =
                        isAdmin && priv?.whatsapp
                          ? formatWhatsappHref(priv.whatsapp)
                          : '';

                      return (
                        <article
                          key={rw.rwId}
                          className="bg-white border border-stone-200 rounded-lg p-5 flex flex-col justify-between space-y-4"
                        >
                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
                              <div>
                                <p className="text-xs font-mono text-stone-500 tabular-nums">
                                  {rw.dusun} · {rw.selectionMethod}
                                </p>
                                <h4 className="font-serif text-lg font-semibold text-stone-900 mt-0.5 font-mono tabular-nums">
                                  {rw.rwLabel}
                                </h4>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs font-medium ${
                                    rw.electedTermStatus === 'Terpilih'
                                      ? 'text-emerald-800'
                                      : 'text-stone-500'
                                  }`}
                                >
                                  {rw.electedTermStatus}
                                </span>
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => onEditRw(rw.rwId)}
                                    aria-label={`Edit data ${rw.rwLabel}`}
                                    className="p-1.5 text-stone-600 hover:text-[#1E3A8A] border border-stone-200 rounded hover:bg-stone-50 transition-colors cursor-pointer no-print"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <dl className="space-y-2.5 text-sm">
                              <div className="grid grid-cols-12 gap-2">
                                <dt className="col-span-4 text-xs text-stone-500 pt-0.5">
                                  Nama
                                </dt>
                                <dd className="col-span-8 font-medium text-stone-900 break-words">
                                  {rw.electedName || (
                                    <span className="text-stone-400 font-normal">
                                      Belum ditetapkan
                                    </span>
                                  )}
                                </dd>
                              </div>

                              <div className="grid grid-cols-12 gap-2">
                                <dt className="col-span-4 text-xs text-stone-500 pt-0.5">
                                  NIK
                                </dt>
                                <dd className="col-span-8 font-mono text-xs text-stone-800 tabular-nums flex items-center gap-1.5 break-all">
                                  {!isAdmin && rw.maskedNik && (
                                    <Lock className="w-3 h-3 text-stone-400 shrink-0" />
                                  )}
                                  <span>{displayNik}</span>
                                </dd>
                              </div>

                              <div className="grid grid-cols-12 gap-2">
                                <dt className="col-span-4 text-xs text-stone-500 pt-0.5">
                                  Alamat
                                </dt>
                                <dd className="col-span-8 text-xs text-stone-700 leading-relaxed break-words">
                                  {displayAddress}
                                </dd>
                              </div>

                              <div className="grid grid-cols-12 gap-2">
                                <dt className="col-span-4 text-xs text-stone-500 pt-0.5">
                                  No. WhatsApp
                                </dt>
                                <dd className="col-span-8 font-mono text-xs text-stone-800 tabular-nums flex items-center gap-1.5">
                                  {waHref ? (
                                    <a
                                      href={waHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-[#1E3A8A] hover:underline"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                                      <span>{displayWhatsapp}</span>
                                    </a>
                                  ) : (
                                    <>
                                      {!isAdmin && rw.electedName && (
                                        <Lock className="w-3 h-3 text-stone-400 shrink-0" />
                                      )}
                                      <span className={!isAdmin ? 'text-stone-500 font-sans' : ''}>
                                        {displayWhatsapp}
                                      </span>
                                    </>
                                  )}
                                </dd>
                              </div>
                            </dl>
                          </div>

                          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                            <span>Berkas Panitia</span>
                            <span className="font-medium text-stone-700">
                              {rw.berkasStatus}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
