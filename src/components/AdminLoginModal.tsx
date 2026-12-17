import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { auth, googleProvider } from '../lib/firebase';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  isAdmin: boolean;
  checkingAdmin: boolean;
}

export function AdminLoginModal({
  isOpen,
  onClose,
  currentUser,
  isAdmin,
  checkingAdmin,
}: AdminLoginModalProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleGoogleLogin() {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Jendela masuk Google ditutup sebelum proses selesai.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg('Browser memblokir jendela pop-up. Izinkan pop-up lalu coba lagi.');
      } else {
        setErrorMsg(`Gagal masuk: ${msg}`);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signOut(auth);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
    >
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4 bg-[#FBF9F5]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1E3A8A]" />
            <h2 id="admin-login-title" className="font-serif text-lg font-semibold text-stone-900">
              Kontrol Login Admin Desa
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog login"
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!currentUser ? (
            <>
              <p className="text-sm text-stone-600 leading-relaxed">
                Masuk menggunakan akun Google Administrator Desa Karanggan untuk mengubah tulisan
                penting, mengganti foto Kepala Desa Karanggan (ASDI, S.E.), serta memperbarui
                berkas panitia dan data Ketua RW terpilih.
              </p>

              {errorMsg && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full px-4 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading ? 'Menghubungkan ke Google...' : 'Masuk dengan Akun Google Admin'}
              </button>
            </>
          ) : checkingAdmin ? (
            <p className="text-sm text-stone-600">Memeriksa hak akses administrator...</p>
          ) : isAdmin ? (
            <div className="space-y-4">
              <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-3">
                Berhasil masuk sebagai Administrator ({currentUser.email}).
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full px-4 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors cursor-pointer"
              >
                Lanjutkan ke Panel Admin
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-md p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-amber-900">
                  Akses Terbatas Khusus Administrator
                </p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Anda sedang masuk sebagai <span className="font-mono">{currentUser.email}</span>,
                  namun akun ini belum terdaftar sebagai Admin Desa Karanggan.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleLogin}
                  className="flex-1 px-4 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors cursor-pointer"
                >
                  Ganti Akun Google
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSignOut}
                  className="px-4 py-2 text-xs font-medium bg-white text-stone-700 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
