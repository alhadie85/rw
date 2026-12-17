import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminControlDrawer, type AdminTab } from './components/AdminControlDrawer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { BerkasPanitiaSection } from './components/BerkasPanitiaSection';
import { ElectedRwDirectorySection } from './components/ElectedRwDirectorySection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroAndNoticeSection } from './components/HeroAndNoticeSection';
import { KadesSection } from './components/KadesSection';
import { DEFAULT_SITE_SETTINGS, mergeRwRecords } from './lib/defaultData';
import {
  checkUserIsAdmin,
  fetchRwPrivateMap,
  subscribeRwPublic,
  subscribeSiteSettings,
} from './lib/electionService';
import { auth, testConnection } from './lib/firebase';
import type { RwPrivateRecord, RwPublicRecord, SiteSettings } from './types/election';

function PortalContent() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [settingsPersisted, setSettingsPersisted] = useState(false);
  const [rwPublicDocs, setRwPublicDocs] = useState<RwPublicRecord[]>([]);
  const [rwPrivateMap, setRwPrivateMap] = useState<Record<string, RwPrivateRecord>>({});
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<AdminTab>('settings');
  const [drawerRwId, setDrawerRwId] = useState<string>('rw-001');

  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setIsAdmin(false);
        setRwPrivateMap({});
        return;
      }
      setCheckingAdmin(true);
      try {
        const adminFlag = await checkUserIsAdmin(nextUser);
        setIsAdmin(adminFlag);
      } catch (err) {
        setAsyncError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setCheckingAdmin(false);
      }
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const unsubSettings = subscribeSiteSettings(
      (nextSettings, persisted) => {
        setSettings(nextSettings);
        setSettingsPersisted(persisted);
      },
      (err) => setAsyncError(err),
    );
    const unsubRw = subscribeRwPublic(
      (docs) => setRwPublicDocs(docs),
      (err) => setAsyncError(err),
    );
    return () => {
      unsubSettings();
      unsubRw();
    };
  }, [authReady]);

  const refreshPrivate = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    try {
      const priv = await fetchRwPrivateMap();
      setRwPrivateMap(priv);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void refreshPrivate();
    }
  }, [authReady, isAdmin, refreshPrivate]);

  const rwRecords = useMemo(
    () => mergeRwRecords(rwPublicDocs, rwPrivateMap),
    [rwPublicDocs, rwPrivateMap],
  );

  function openAdminAt(tab: AdminTab, rwId = 'rw-001') {
    setDrawerTab(tab);
    setDrawerRwId(rwId);
    setDrawerOpen(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setLoginModalOpen(true)}
        onOpenAdminPanel={() => openAdminAt('settings')}
      />

      <main className="flex-1">
        <HeroAndNoticeSection
          settings={settings}
          rwRecords={rwRecords}
          isAdmin={isAdmin}
          onEditNoticeClick={() => openAdminAt('settings')}
        />

        <BerkasPanitiaSection
          rwRecords={rwRecords}
          isAdmin={isAdmin}
          onEditRw={(rwId) => openAdminAt('rw', rwId)}
        />

        <ElectedRwDirectorySection
          settings={settings}
          rwRecords={rwRecords}
          isAdmin={isAdmin}
          onEditRw={(rwId) => openAdminAt('rw', rwId)}
        />

        <KadesSection
          settings={settings}
          isAdmin={isAdmin}
          onEditKadesClick={() => openAdminAt('settings')}
        />
      </main>

      <footer className="bg-white border-t border-stone-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
          <div className="space-y-1">
            <p className="font-serif text-sm font-semibold text-stone-800">
              Pemerintah Desa Karanggan
            </p>
            <p>
              Portal Resmi Pemilihan Ketua RW · Dusun 1, Dusun 2, dan Dusun 3 (RW 001 – RW 013)
            </p>
          </div>
          <div className="flex items-center gap-5">
            <a href="#berkas-panitia" className="hover:text-stone-900">
              Berkas Panitia
            </a>
            <a href="#ketua-rw" className="hover:text-stone-900">
              Ketua RW Terpilih
            </a>
            <button
              type="button"
              onClick={() => (isAdmin ? openAdminAt('settings') : setLoginModalOpen(true))}
              className="hover:text-stone-900 cursor-pointer"
            >
              {isAdmin ? 'Panel Admin' : 'Login Admin'}
            </button>
          </div>
        </div>
      </footer>

      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        currentUser={user}
        isAdmin={isAdmin}
        checkingAdmin={checkingAdmin}
      />

      {isAdmin && user && (
        <AdminControlDrawer
          isOpen={drawerOpen}
          initialTab={drawerTab}
          initialRwId={drawerRwId}
          onClose={() => setDrawerOpen(false)}
          user={user}
          settings={settings}
          settingsPersisted={settingsPersisted}
          rwRecords={rwRecords}
          onRefreshPrivate={refreshPrivate}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalContent />
    </ErrorBoundary>
  );
}
