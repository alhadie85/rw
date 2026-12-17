import { ImageIcon, UserCheck } from 'lucide-react';
import { useState } from 'react';
import type { SiteSettings } from '../types/election';

interface KadesSectionProps {
  settings: SiteSettings;
  isAdmin: boolean;
  onEditKadesClick: () => void;
}

export function KadesSection({ settings, isAdmin, onEditKadesClick }: KadesSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="sambutan-kades" className="py-14 border-b border-stone-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Portrait Column */}
          <div className="lg:col-span-4">
            <figure className="h-full flex flex-col bg-[#FBF9F5] border border-stone-200 rounded-lg overflow-hidden">
              {settings.kadesPhotoUrl && !imgError ? (
                <img
                  key={settings.kadesPhotoUrl}
                  src={settings.kadesPhotoUrl}
                  alt={`Potret resmi ${settings.kadesName}, ${settings.kadesTitle}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full aspect-[3/4] lg:h-full object-cover object-center"
                />
              ) : (
                <div className="w-full aspect-[3/4] lg:h-full bg-gradient-to-br from-stone-200 to-stone-100 flex flex-col items-center justify-center p-6 text-center gap-3">
                  <UserCheck className="w-10 h-10 text-stone-500" />
                  <p className="font-serif text-lg font-medium text-stone-800">
                    {settings.kadesName}
                  </p>
                  <p className="text-xs text-stone-500">{settings.kadesTitle}</p>
                </div>
              )}
              <figcaption className="px-4 py-3 bg-white border-t border-stone-200">
                <p className="font-serif text-base font-semibold text-stone-900">
                  {settings.kadesName}
                </p>
                <p className="text-xs text-stone-500">{settings.kadesTitle}</p>
              </figcaption>
            </figure>
          </div>

          {/* Editorial Statement Column */}
          <div className="lg:col-span-8 flex flex-col justify-between py-2 space-y-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                <div>
                  <p className="text-xs font-mono tracking-wider text-stone-500">
                    Sambutan Pimpinan Pemerintah Desa
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 mt-1">
                    Arahan {settings.kadesTitle}
                  </h2>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onEditKadesClick}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#FBF9F5] text-stone-800 border border-stone-300 rounded-md hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Ganti Foto &amp; Sambutan Kades</span>
                  </button>
                )}
              </div>

              <blockquote className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-prose whitespace-pre-line font-normal">
                {settings.kadesMessage}
              </blockquote>
            </div>

            <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4 text-sm text-stone-600">
              <div>
                <p className="font-serif text-lg font-semibold text-stone-900">
                  {settings.kadesName}
                </p>
                <p className="text-xs text-stone-500">
                  {settings.kadesTitle} · {settings.electionPeriod}
                </p>
              </div>
              <p className="text-xs text-stone-500">
                Dusun 1 (RW 001–005) · Dusun 2 (RW 006–008) · Dusun 3 (RW 009–013)
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
