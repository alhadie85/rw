interface HeaderProps {
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onOpenAdminPanel: () => void;
}

export function Header({ isAdmin, onOpenAdminLogin, onOpenAdminPanel }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#ringkasan"
          className="font-serif text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
        >
          Desa Karanggan
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          <a
            href="#ringkasan"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ringkasan
          </a>
          <a
            href="#berkas-panitia"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Berkas Panitia
          </a>
          <a
            href="#ketua-rw"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ketua RW Terpilih
          </a>
          <a
            href="#sambutan-kades"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Sambutan Kades
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              Panel Admin
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="px-4 py-2 text-xs sm:text-sm font-medium bg-stone-900 text-white rounded-md hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              Masuk Admin
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
