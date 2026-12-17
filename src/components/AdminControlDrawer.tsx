import { signOut, type User } from 'firebase/auth';
import {
  CheckCircle2,
  Database,
  FileText,
  ImagePlus,
  LogOut,
  RotateCcw,
  Save,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { DEFAULT_KADES_PHOTO_URL, DUSUN_GROUPS } from '../lib/defaultData';
import {
  addSecondaryAdmin,
  fetchAdminsList,
  initializeVillageDatabase,
  saveRwRecord,
  saveSiteSettings,
} from '../lib/electionService';
import { auth } from '../lib/firebase';
import {
  CHECKLIST_ITEMS,
  compressImageFileToDataUrl,
  deriveBerkasStatus,
} from '../lib/validation';
import type {
  AdminUserRecord,
  BerkasStatus,
  CommitteeChecklist,
  ElectedTermStatus,
  RwCombinedRecord,
  RwPrivateRecord,
  RwPublicRecord,
  SelectionMethod,
  SiteSettings,
} from '../types/election';

export type AdminTab = 'settings' | 'rw' | 'account';

interface AdminControlDrawerProps {
  isOpen: boolean;
  initialTab: AdminTab;
  initialRwId: string;
  onClose: () => void;
  user: User;
  settings: SiteSettings;
  settingsPersisted: boolean;
  rwRecords: RwCombinedRecord[];
  onRefreshPrivate: () => Promise<void>;
}

export function AdminControlDrawer({
  isOpen,
  initialTab,
  initialRwId,
  onClose,
  user,
  settings,
  settingsPersisted,
  rwRecords,
  onRefreshPrivate,
}: AdminControlDrawerProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [selectedRwId, setSelectedRwId] = useState<string>(initialRwId || 'rw-001');

  // Form state: SiteSettings & Kepala Desa
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Form state: Selected RW
  const [rwPublicForm, setRwPublicForm] = useState<RwPublicRecord | null>(null);
  const [rwPrivateForm, setRwPrivateForm] = useState<RwPrivateRecord | null>(null);
  const [savingRw, setSavingRw] = useState(false);
  const [initializingDb, setInitializingDb] = useState(false);

  // Form state: Admin Registry
  const [adminsList, setAdminsList] = useState<AdminUserRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      if (initialRwId) setSelectedRwId(initialRwId);
      setSettingsForm(settings);
      setFeedback(null);
    }
  }, [isOpen, initialTab, initialRwId, settings]);

  useEffect(() => {
    const found = rwRecords.find((r) => r.rwId === selectedRwId) ?? rwRecords[0];
    if (found) {
      const { privateData, isPersisted: _isPersisted, ...pubFields } = found;
      setRwPublicForm({ ...pubFields });
      setRwPrivateForm(
        privateData ?? {
          rwId: found.rwId,
          nik: '',
          fullAddress: '',
          whatsapp: '',
        },
      );
    }
  }, [selectedRwId, rwRecords]);

  useEffect(() => {
    if (isOpen && activeTab === 'account') {
      fetchAdminsList()
        .then(setAdminsList)
        .catch(() => {
          setAdminsList([]);
        });
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const unpersistedCount = rwRecords.filter((r) => !r.isPersisted).length;

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploadingPhoto(true);
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      setSettingsForm((prev) => ({ ...prev, kadesPhotoUrl: compressedDataUrl }));
      setFeedback({
        type: 'success',
        text: 'Foto baru berhasil dimuat. Tekan "Simpan Konten & Foto" untuk menerbitkan.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal memproses file foto.',
      });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSavingSettings(true);
    try {
      await saveSiteSettings(settingsForm, user.uid);
      setFeedback({
        type: 'success',
        text: 'Tulisan penting, profil, dan foto Kepala Desa Karanggan berhasil disimpan.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan pengaturan portal.',
      });
    } finally {
      setSavingSettings(false);
    }
  }

  function toggleChecklistItem(key: keyof CommitteeChecklist) {
    if (!rwPublicForm) return;
    const updatedChecklist = {
      ...rwPublicForm.checklist,
      [key]: !rwPublicForm.checklist[key],
    };
    setRwPublicForm({
      ...rwPublicForm,
      checklist: updatedChecklist,
      berkasStatus: deriveBerkasStatus(updatedChecklist),
    });
  }

  async function handleSaveRw(e: FormEvent) {
    e.preventDefault();
    if (!rwPublicForm || !rwPrivateForm) return;
    setFeedback(null);
    setSavingRw(true);
    try {
      await saveRwRecord(rwPublicForm, rwPrivateForm, user.uid);
      await onRefreshPrivate();
      setFeedback({
        type: 'success',
        text: `Data ${rwPublicForm.rwLabel} (${rwPublicForm.dusun}) berhasil disimpan ke database.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan data RW.',
      });
    } finally {
      setSavingRw(false);
    }
  }

  async function handleInitializeDatabase() {
    setFeedback(null);
    setInitializingDb(true);
    try {
      const existingIds = new Set(
        rwRecords.filter((r) => r.isPersisted).map((r) => r.rwId),
      );
      await initializeVillageDatabase(settingsForm, existingIds, user.uid);
      await onRefreshPrivate();
      setFeedback({
        type: 'success',
        text: 'Seluruh 13 data RW dan pengaturan awal Desa Karanggan berhasil diinisialisasi ke Firestore.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menginisialisasi database.',
      });
    } finally {
      setInitializingDb(false);
    }
  }

  async function handleAddAdmin(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setAddingAdmin(true);
    try {
      await addSecondaryAdmin(newAdminUid, newAdminEmail, newAdminName);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      const updated = await fetchAdminsList();
      setAdminsList(updated);
      setFeedback({
        type: 'success',
        text: 'Admin baru berhasil ditambahkan.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menambahkan admin.',
      });
    } finally {
      setAddingAdmin(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-drawer-title"
    >
      <div className="w-full max-w-3xl bg-[#FBF9F5] h-full flex flex-col border-l border-stone-200 shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-mono text-stone-500">
              Administrator · {user.email}
            </p>
            <h2 id="admin-drawer-title" className="font-serif text-xl font-semibold text-stone-900">
              Panel Kontrol Admin Desa Karanggan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Admin"
            className="p-2 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-3 bg-white border-b border-stone-200 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('settings');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#F3EFE7] text-stone-700 hover:text-stone-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Tulisan Penting &amp; Kepala Desa</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('rw');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'rw'
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#F3EFE7] text-stone-700 hover:text-stone-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Kelola 13 RW &amp; Berkas</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('account');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'account'
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#F3EFE7] text-stone-700 hover:text-stone-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Akun Admin</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {(unpersistedCount > 0 || !settingsPersisted) && (
            <div className="bg-white border border-stone-300 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-stone-900">
                  Sinkronisasi Database Awal ({unpersistedCount} RW belum tersimpan di cloud)
                </p>
                <p className="text-xs text-stone-600">
                  Simpan struktur lengkap RW 001–RW 013 serta profil Kepala Desa ASDI, S.E. ke
                  Firestore agar seluruh perangkat membaca data yang seragam.
                </p>
              </div>
              <button
                type="button"
                disabled={initializingDb}
                onClick={handleInitializeDatabase}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-stone-900 text-white rounded-md hover:bg-stone-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>
                  {initializingDb ? 'Menyimpan...' : 'Inisialisasi Data ke Database'}
                </span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`rounded-md p-3.5 text-xs flex items-start gap-2.5 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : 'bg-red-50 text-red-900 border-red-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* TAB 1: TULISAN PENTING & FOTO KEPALA DESA */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Foto &amp; Identitas Kepala Desa Karanggan
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                  <div className="sm:col-span-4 space-y-2">
                    <div className="aspect-[3/4] bg-stone-100 border border-stone-200 rounded-md overflow-hidden">
                      <img
                        src={settingsForm.kadesPhotoUrl || DEFAULT_KADES_PHOTO_URL}
                        alt={`Pratinjau ${settingsForm.kadesName}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors cursor-pointer">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{uploadingPhoto ? 'Memproses...' : 'Unggah Foto Baru'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handlePhotoUpload}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            kadesPhotoUrl: DEFAULT_KADES_PHOTO_URL,
                          }))
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-stone-700 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset Foto Bawaan</span>
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-8 space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Nama Kepala Desa
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={settingsForm.kadesName}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, kadesName: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Jabatan Resmi
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={settingsForm.kadesTitle}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, kadesTitle: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        URL Gambar Kepala Desa (Opsional jika tidak unggah file)
                      </label>
                      <input
                        type="text"
                        value={
                          settingsForm.kadesPhotoUrl.startsWith('data:')
                            ? '[Foto terunggah dari perangkat]'
                            : settingsForm.kadesPhotoUrl
                        }
                        onChange={(e) => {
                          if (e.target.value !== '[Foto terunggah dari perangkat]') {
                            setSettingsForm((prev) => ({
                              ...prev,
                              kadesPhotoUrl: e.target.value,
                            }));
                          }
                        }}
                        placeholder="/src/assets/images/... atau https://..."
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Sambutan / Arahan Kepala Desa
                      </label>
                      <textarea
                        rows={4}
                        required
                        maxLength={2000}
                        value={settingsForm.kadesMessage}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, kadesMessage: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Tulisan Penting &amp; Tajuk Portal
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Judul Utama Portal
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={settingsForm.heroTitle}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, heroTitle: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Periode Pemilihan
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={settingsForm.electionPeriod}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, electionPeriod: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Subjudul Portal
                  </label>
                  <textarea
                    rows={2}
                    required
                    maxLength={400}
                    value={settingsForm.heroSubtitle}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Judul Pengumuman / Tulisan Penting
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={settingsForm.importantNoticeTitle}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        importantNoticeTitle: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Isi Pengumuman / Tulisan Penting
                  </label>
                  <textarea
                    rows={4}
                    required
                    maxLength={2000}
                    value={settingsForm.importantNoticeBody}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        importantNoticeBody: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSettings ? 'Menyimpan...' : 'Simpan Konten & Foto'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: KELOLA 13 RW */}
          {activeTab === 'rw' && rwPublicForm && rwPrivateForm && (
            <form onSubmit={handleSaveRw} className="space-y-6">
              {/* RW Picker by Dusun */}
              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <p className="text-xs font-mono text-stone-500">
                  Pilih Wilayah RW (13 RW Se-Desa Karanggan)
                </p>
                <div className="space-y-3">
                  {DUSUN_GROUPS.map((group) => (
                    <div key={group.dusun} className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-stone-700 w-20 shrink-0">
                        {group.dusun}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {group.rwNumbers.map((num) => {
                          const id = `rw-${num}`;
                          const active = selectedRwId === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => {
                                setSelectedRwId(id);
                                setFeedback(null);
                              }}
                              className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer tabular-nums ${
                                active
                                  ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                                  : 'bg-[#FBF9F5] text-stone-700 border-stone-200 hover:border-stone-400'
                              }`}
                            >
                              RW {num}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Berkas Panitia & Metode Pemilihan */}
              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                  <h3 className="font-serif text-lg font-semibold text-stone-900">
                    Berkas Panitia Pemilihan · {rwPublicForm.rwLabel} ({rwPublicForm.dusun})
                  </h3>
                  <span className="text-xs font-mono text-stone-500">{rwPublicForm.rwId}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Metode Pemilihan
                    </label>
                    <select
                      value={rwPublicForm.selectionMethod}
                      onChange={(e) =>
                        setRwPublicForm({
                          ...rwPublicForm,
                          selectionMethod: e.target.value as SelectionMethod,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    >
                      <option value="Belum Ditentukan">Belum Ditentukan</option>
                      <option value="Demokrasi">Demokrasi (Pemungutan Suara)</option>
                      <option value="Aklamasi">Aklamasi (Musyawarah Mufakat)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Status Kelengkapan Berkas
                    </label>
                    <select
                      value={rwPublicForm.berkasStatus}
                      onChange={(e) =>
                        setRwPublicForm({
                          ...rwPublicForm,
                          berkasStatus: e.target.value as BerkasStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    >
                      <option value="Belum Masuk">Belum Masuk</option>
                      <option value="Proses">Proses</option>
                      <option value="Lengkap">Lengkap</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Nama Ketua Tim Panitia RW
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={rwPublicForm.committeeChair}
                      onChange={(e) =>
                        setRwPublicForm({ ...rwPublicForm, committeeChair: e.target.value })
                      }
                      placeholder="Nama ketua tim panitia pemilihan"
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Tanggal Penyerahan Berkas
                    </label>
                    <input
                      type="date"
                      value={rwPublicForm.submissionDate}
                      onChange={(e) =>
                        setRwPublicForm({ ...rwPublicForm, submissionDate: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <p className="text-xs font-medium text-stone-700">
                    Checklist 6 Dokumen Penyerahan Tim Panitia
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CHECKLIST_ITEMS.map((item) => (
                      <label
                        key={item.key}
                        className="flex items-start gap-2.5 p-2.5 border border-stone-200 rounded-md hover:bg-[#FBF9F5] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={rwPublicForm.checklist[item.key]}
                          onChange={() => toggleChecklistItem(item.key)}
                          className="mt-0.5 h-4 w-4 accent-[#1E3A8A]"
                        />
                        <div>
                          <p className="text-xs font-medium text-stone-900">{item.label}</p>
                          <p className="text-[11px] text-stone-500">{item.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Catatan Verifikasi Panitia Desa
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={rwPublicForm.berkasNotes}
                    onChange={(e) =>
                      setRwPublicForm({ ...rwPublicForm, berkasNotes: e.target.value })
                    }
                    placeholder="Contoh: Berkas berita acara aklamasi telah diverifikasi lengkap."
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              {/* Ketua RW Terpilih */}
              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Data Ketua RW Terpilih · {rwPublicForm.rwLabel}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Nama Ketua RW Terpilih
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={rwPublicForm.electedName}
                      onChange={(e) =>
                        setRwPublicForm({ ...rwPublicForm, electedName: e.target.value })
                      }
                      placeholder="Nama lengkap sesuai KTP"
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Status Penetapan
                    </label>
                    <select
                      value={rwPublicForm.electedTermStatus}
                      onChange={(e) =>
                        setRwPublicForm({
                          ...rwPublicForm,
                          electedTermStatus: e.target.value as ElectedTermStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    >
                      <option value="Menunggu Penetapan">Menunggu Penetapan</option>
                      <option value="Terpilih">Terpilih</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      NIK (16 Digit — Privat Khusus Admin)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      value={rwPrivateForm.nik}
                      onChange={(e) =>
                        setRwPrivateForm({
                          ...rwPrivateForm,
                          nik: e.target.value.replace(/\D/g, ''),
                        })
                      }
                      placeholder="16 digit NIK"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      No. WhatsApp (Privat Khusus Admin)
                    </label>
                    <input
                      type="text"
                      maxLength={25}
                      value={rwPrivateForm.whatsapp}
                      onChange={(e) =>
                        setRwPrivateForm({ ...rwPrivateForm, whatsapp: e.target.value })
                      }
                      placeholder="Contoh: 081234567890"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Wilayah / Kampung Publik (Tampil ke Warga Umum)
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={rwPublicForm.publicAddressArea}
                    onChange={(e) =>
                      setRwPublicForm({
                        ...rwPublicForm,
                        publicAddressArea: e.target.value,
                      })
                    }
                    placeholder="Contoh: Kp. Karanggan RT 01–04, Dusun 1"
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Alamat Domisili Lengkap (Privat Khusus Admin)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={rwPrivateForm.fullAddress}
                    onChange={(e) =>
                      setRwPrivateForm({ ...rwPrivateForm, fullAddress: e.target.value })
                    }
                    placeholder="Alamat lengkap jalan/blok/nomor rumah Ketua RW terpilih"
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingRw}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {savingRw ? 'Menyimpan Data RW...' : `Simpan Data ${rwPublicForm.rwLabel}`}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: AKUN ADMIN */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Sesi Administrator Aktif
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-stone-500">Email Terverifikasi</dt>
                    <dd className="font-mono text-stone-900">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-stone-500">User ID (UID)</dt>
                    <dd className="font-mono text-xs text-stone-700 break-all">{user.uid}</dd>
                  </div>
                </dl>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-stone-900 text-white rounded-md hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar dari Mode Admin</span>
                  </button>
                </div>
              </div>

              <form
                onSubmit={handleAddAdmin}
                className="bg-white border border-stone-200 rounded-lg p-5 space-y-4"
              >
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Tambahkan Operator Admin Sekunder
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Masukkan UID Firebase Auth dan email Google terverifikasi milik operator desa
                  tambahan jika ingin memberikan akses kelola panel ini.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="Firebase Auth UID"
                    className="px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-md"
                  />
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Email Google"
                    className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                  />
                  <input
                    type="text"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Nama Operator"
                    className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={addingAdmin}
                  className="px-4 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {addingAdmin ? 'Menambahkan...' : 'Daftarkan Admin'}
                </button>

                {adminsList.length > 0 && (
                  <div className="pt-3 border-t border-stone-100 space-y-2">
                    <p className="text-xs font-medium text-stone-700">
                      Operator Terdaftar di Koleksi Admins
                    </p>
                    <ul className="divide-y divide-stone-100 text-xs">
                      {adminsList.map((adm) => (
                        <li key={adm.uid} className="py-2 flex items-center justify-between gap-2">
                          <span className="font-medium text-stone-900">{adm.displayName}</span>
                          <span className="font-mono text-stone-500">{adm.email}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
