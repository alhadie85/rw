import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  Clock,
  FileCheck2,
  Pencil,
} from 'lucide-react';
import { Fragment, useState } from 'react';
import { CHECKLIST_ITEMS, countChecklistCompleted } from '../lib/validation';
import type {
  DusunName,
  RwCombinedRecord,
  SelectionMethod,
} from '../types/election';

interface BerkasPanitiaSectionProps {
  rwRecords: RwCombinedRecord[];
  isAdmin: boolean;
  onEditRw: (rwId: string) => void;
}

const DUSUN_FILTERS: Array<'Semua' | DusunName> = [
  'Semua',
  'Dusun 1',
  'Dusun 2',
  'Dusun 3',
];

const METHOD_FILTERS: Array<'Semua' | SelectionMethod> = [
  'Semua',
  'Demokrasi',
  'Aklamasi',
  'Belum Ditentukan',
];

export function BerkasPanitiaSection({
  rwRecords,
  isAdmin,
  onEditRw,
}: BerkasPanitiaSectionProps) {
  const [selectedDusun, setSelectedDusun] = useState<'Semua' | DusunName>('Semua');
  const [selectedMethod, setSelectedMethod] = useState<'Semua' | SelectionMethod>('Semua');
  const [expandedRwId, setExpandedRwId] = useState<string | null>('rw-001');

  const filtered = rwRecords.filter((rw) => {
    const matchDusun = selectedDusun === 'Semua' || rw.dusun === selectedDusun;
    const matchMethod =
      selectedMethod === 'Semua' || rw.selectionMethod === selectedMethod;
    return matchDusun && matchMethod;
  });

  return (
    <section id="berkas-panitia" className="py-14 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono tracking-wider text-stone-500">
              Administrasi Penyerahan Tim Panitia Pemilihan
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
              Kelengkapan Berkas &amp; Metode Pemilihan (Demokrasi / Aklamasi)
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Pemantauan serah terima 6 dokumen utama tim panitia pemilihan di seluruh 13 RW
              (Dusun 1 RW 001–005, Dusun 2 RW 006–008, dan Dusun 3 RW 009–013).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div
              role="group"
              aria-label="Filter Dusun"
              className="flex items-center gap-1 p-1 bg-[#F3EFE7] border border-stone-200 rounded-lg overflow-x-auto max-w-full"
            >
              {DUSUN_FILTERS.map((dusun) => (
                <button
                  key={dusun}
                  type="button"
                  onClick={() => setSelectedDusun(dusun)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDusun === dusun
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {dusun}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter Metode Pemilihan"
              className="flex items-center gap-1 p-1 bg-[#F3EFE7] border border-stone-200 rounded-lg overflow-x-auto max-w-full"
            >
              {METHOD_FILTERS.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setSelectedMethod(method)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedMethod === method
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {method === 'Belum Ditentukan' ? 'Belum' : method}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Checklist Legend Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CHECKLIST_ITEMS.map((item, idx) => (
            <div
              key={item.key}
              className="bg-white border border-stone-200 rounded-lg p-4 flex items-start gap-3"
            >
              <span className="font-mono text-xs text-stone-500 pt-0.5 tabular-nums">
                0{idx + 1}.
              </span>
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-stone-900">{item.label}</p>
                <p className="text-xs text-stone-500 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Institutional RW Berkas Table */}
        <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-[#FBF9F5] text-xs font-medium text-stone-500">
                  <th className="py-3.5 px-4 whitespace-nowrap">Wilayah RW</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Metode Pemilihan</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Ketua Tim Panitia</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Tgl. Penyerahan</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Kelengkapan Berkas</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Rincian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 px-4 text-center text-stone-500">
                      Tidak ada data RW yang sesuai dengan filter dusun dan metode pemilihan.
                    </td>
                  </tr>
                ) : (
                  filtered.map((rw) => {
                    const completedCount = countChecklistCompleted(rw.checklist);
                    const isExpanded = expandedRwId === rw.rwId;

                    return (
                      <Fragment key={rw.rwId}>
                        <tr
                          className="hover:bg-[#FBF9F5]/80 transition-colors"
                        >
                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <p className="font-mono font-semibold text-stone-900 tabular-nums">
                              {rw.rwLabel}
                            </p>
                            <p className="text-xs text-stone-500">{rw.dusun}</p>
                          </td>
                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <span
                              className={`font-medium ${
                                rw.selectionMethod === 'Demokrasi'
                                  ? 'text-[#1E3A8A]'
                                  : rw.selectionMethod === 'Aklamasi'
                                    ? 'text-[#92400E]'
                                    : 'text-stone-500'
                              }`}
                            >
                              {rw.selectionMethod}
                            </span>
                          </td>
                          <td className="py-4 px-4 align-middle text-stone-700">
                            {rw.committeeChair ? (
                              <span>{rw.committeeChair}</span>
                            ) : (
                              <span className="text-stone-400">Belum diinput</span>
                            )}
                          </td>
                          <td className="py-4 px-4 align-middle font-mono text-xs text-stone-600 tabular-nums whitespace-nowrap">
                            {rw.submissionDate || '—'}
                          </td>
                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-24 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#1E3A8A] transition-all"
                                  style={{
                                    width: `${(completedCount / CHECKLIST_ITEMS.length) * 100}%`,
                                  }}
                                />
                              </div>
                              <span className="font-mono text-xs text-stone-700 tabular-nums">
                                {completedCount}/{CHECKLIST_ITEMS.length}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-800">
                              {rw.berkasStatus === 'Lengkap' && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                              )}
                              {rw.berkasStatus === 'Proses' && (
                                <Clock className="w-4 h-4 text-amber-700" />
                              )}
                              {rw.berkasStatus === 'Belum Masuk' && (
                                <CircleDashed className="w-4 h-4 text-stone-400" />
                              )}
                              <span>{rw.berkasStatus}</span>
                            </span>
                          </td>
                          <td className="py-4 px-4 align-middle text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => onEditRw(rw.rwId)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1E3A8A] bg-[#1E3A8A]/5 border border-[#1E3A8A]/20 rounded hover:bg-[#1E3A8A]/10 transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Kelola</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedRwId(isExpanded ? null : rw.rwId)
                                }
                                aria-expanded={isExpanded}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 border border-stone-200 rounded hover:bg-stone-50 transition-colors cursor-pointer"
                              >
                                <FileCheck2 className="w-3.5 h-3.5" />
                                <span>Berkas</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${rw.rwId}-detail`} className="bg-[#FBF9F5]">
                            <td colSpan={7} className="px-4 py-5 border-t border-stone-200">
                              <div className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-xs font-mono text-stone-600">
                                    Rincian Checklist Penyerahan Berkas · {rw.rwLabel} ({rw.dusun})
                                  </p>
                                  {rw.berkasNotes && (
                                    <p className="text-xs text-stone-600">
                                      Catatan: {rw.berkasNotes}
                                    </p>
                                  )}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                  {CHECKLIST_ITEMS.map((item) => {
                                    const checked = rw.checklist[item.key];
                                    return (
                                      <div
                                        key={item.key}
                                        className="flex items-center justify-between gap-3 bg-white border border-stone-200 rounded-md px-3.5 py-2.5"
                                      >
                                        <span className="text-xs font-medium text-stone-800">
                                          {item.label}
                                        </span>
                                        <span
                                          className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                                            checked ? 'text-emerald-800' : 'text-stone-400'
                                          }`}
                                        >
                                          {checked ? (
                                            <>
                                              <CheckCircle2 className="w-3.5 h-3.5" />
                                              <span>Ada</span>
                                            </>
                                          ) : (
                                            <>
                                              <CircleDashed className="w-3.5 h-3.5" />
                                              <span>Belum</span>
                                            </>
                                          )}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
