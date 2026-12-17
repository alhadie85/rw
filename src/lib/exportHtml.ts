import { DUSUN_GROUPS } from './defaultData';
import { CHECKLIST_ITEMS, countChecklistCompleted } from './validation';
import type { RwCombinedRecord, SiteSettings } from '../types/election';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildStandaloneIndexHtml(
  settings: SiteSettings,
  rwRecords: RwCombinedRecord[],
  includePrivatePii: boolean,
): string {
  const kadesPhotoSrc = settings.kadesPhotoUrl || '';
  const safeTitle = escapeHtml(settings.heroTitle);
  const safeSubtitle = escapeHtml(settings.heroSubtitle);
  const safePeriod = escapeHtml(settings.electionPeriod);
  const safeNoticeTitle = escapeHtml(settings.importantNoticeTitle);
  const safeNoticeBody = escapeHtml(settings.importantNoticeBody).replace(/\n/g, '<br />');
  const safeKadesName = escapeHtml(settings.kadesName);
  const safeKadesTitle = escapeHtml(settings.kadesTitle);
  const safeKadesMessage = escapeHtml(settings.kadesMessage).replace(/\n/g, '<br />');

  const tableRows = rwRecords
    .map((rw) => {
      const done = countChecklistCompleted(rw.checklist);
      return `<tr>
        <td><strong>${escapeHtml(rw.rwLabel)}</strong><br /><small>${escapeHtml(rw.dusun)}</small></td>
        <td>${escapeHtml(rw.selectionMethod)}</td>
        <td>${escapeHtml(rw.committeeChair || 'Belum diinput')}</td>
        <td>${escapeHtml(rw.submissionDate || '—')}</td>
        <td>${done}/${CHECKLIST_ITEMS.length} Berkas</td>
        <td>${escapeHtml(rw.berkasStatus)}</td>
      </tr>`;
    })
    .join('\n');

  const dusunSections = DUSUN_GROUPS.map((group) => {
    const cards = rwRecords
      .filter((rw) => rw.dusun === group.dusun)
      .map((rw) => {
        const nikText = includePrivatePii
          ? rw.privateData?.nik || rw.maskedNik || 'Belum diinput'
          : rw.maskedNik
            ? `${rw.maskedNik} (Terlindungi)`
            : 'Belum diinput';
        const alamatText = includePrivatePii
          ? rw.privateData?.fullAddress || rw.publicAddressArea || 'Belum diinput'
          : rw.publicAddressArea || `${rw.dusun}, Desa Karanggan`;
        const waText = includePrivatePii
          ? rw.privateData?.whatsapp || 'Belum diinput'
          : rw.electedName
            ? 'Terlindungi · Khusus Admin'
            : 'Belum diinput';

        return `<article class="card">
          <div class="card-head">
            <div>
              <div class="meta">${escapeHtml(rw.dusun)} · ${escapeHtml(rw.selectionMethod)}</div>
              <h4>${escapeHtml(rw.rwLabel)}</h4>
            </div>
            <span class="status">${escapeHtml(rw.electedTermStatus)}</span>
          </div>
          <dl>
            <div><dt>Nama</dt><dd>${escapeHtml(rw.electedName || 'Belum ditetapkan')}</dd></div>
            <div><dt>NIK</dt><dd class="mono">${escapeHtml(nikText)}</dd></div>
            <div><dt>Alamat</dt><dd>${escapeHtml(alamatText)}</dd></div>
            <div><dt>No. WhatsApp</dt><dd class="mono">${escapeHtml(waText)}</dd></div>
          </dl>
        </article>`;
      })
      .join('\n');

    return `<section class="dusun-block">
      <div class="dusun-header">
        <h3>${escapeHtml(group.dusun)}</h3>
        <span class="mono">${escapeHtml(group.rangeLabel)}</span>
      </div>
      <div class="grid">${cards}</div>
    </section>`;
  }).join('\n');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Desa Karanggan</title>
  <style>
    :root { --bg:#FBF9F5; --card:#FFFFFF; --ink:#1C1917; --muted:#57534E; --line:#E7E5E4; --accent:#1E3A8A; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--ink); line-height:1.6; }
    .container { max-width:1120px; margin:0 auto; padding:24px 20px; }
    header { background:#fff; border-bottom:1px solid var(--line); }
    header .inner { max-width:1120px; margin:0 auto; padding:14px 20px; display:flex; justify-content:space-between; align-items:center; gap:16px; }
    nav a { color:var(--muted); text-decoration:none; margin-left:18px; font-size:14px; }
    nav a:hover { color:var(--ink); text-decoration:underline; }
    h1,h2,h3,h4 { font-family: Georgia, serif; margin:0 0 8px; }
    .meta { font-size:12px; color:var(--muted); font-family: ui-monospace, monospace; }
    .mono { font-family: ui-monospace, monospace; font-size:12px; }
    .notice { background:#F3EFE7; border:1px solid var(--line); border-radius:8px; padding:20px; margin:24px 0; }
    table { width:100%; border-collapse:collapse; background:#fff; border:1px solid var(--line); border-radius:8px; overflow:hidden; margin-top:16px; }
    th,td { padding:12px 14px; border-bottom:1px solid var(--line); text-align:left; font-size:13px; }
    th { background:#FBF9F5; color:var(--muted); font-weight:600; }
    .dusun-block { margin-top:32px; }
    .dusun-header { display:flex; justify-content:space-between; align-items:baseline; border-bottom:1px solid #D6D3D1; padding-bottom:6px; margin-bottom:14px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:16px; }
    .card { background:#fff; border:1px solid var(--line); border-radius:8px; padding:16px; }
    .card-head { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #F5F5F4; padding-bottom:10px; margin-bottom:10px; }
    .status { font-size:12px; color:var(--accent); font-weight:600; }
    dl { margin:0; display:grid; gap:8px; }
    dl > div { display:grid; grid-template-columns:100px 1fr; gap:8px; font-size:13px; }
    dt { color:var(--muted); font-size:12px; }
    dd { margin:0; word-break:break-word; }
    .kades { display:grid; grid-template-columns:260px 1fr; gap:24px; background:#fff; border:1px solid var(--line); border-radius:8px; padding:24px; margin-top:36px; align-items:start; }
    .kades img { width:100%; border-radius:6px; border:1px solid var(--line); object-fit:cover; }
    @media (max-width:720px) { .kades { grid-template-columns:1fr; } nav { display:none; } }
  </style>
</head>
<body>
  <header>
    <div class="inner">
      <strong>Desa Karanggan</strong>
      <nav>
        <a href="#ringkasan">Ringkasan</a>
        <a href="#berkas">Berkas Panitia</a>
        <a href="#ketua-rw">Ketua RW Terpilih</a>
        <a href="#kades">Sambutan Kades</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <section id="ringkasan">
      <div class="meta">Pemerintah Desa Karanggan · ${safePeriod} · 3 Dusun · 13 RW</div>
      <h1>${safeTitle}</h1>
      <p>${safeSubtitle}</p>
      <div class="notice">
        <div class="meta">Pengumuman &amp; Tulisan Penting</div>
        <h2>${safeNoticeTitle}</h2>
        <p>${safeNoticeBody}</p>
      </div>
    </section>

    <section id="berkas">
      <h2>Kelengkapan Berkas Penyerahan Tim Panitia Pemilihan (Demokrasi / Aklamasi)</h2>
      <table>
        <thead>
          <tr>
            <th>Wilayah RW</th>
            <th>Metode</th>
            <th>Ketua Panitia</th>
            <th>Tgl. Penyerahan</th>
            <th>Kelengkapan</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
    </section>

    <section id="ketua-rw" style="margin-top:36px;">
      <h2>Daftar Nama Ketua RW Terpilih Se-Desa Karanggan</h2>
      ${dusunSections}
    </section>

    <section id="kades" class="kades">
      <div>
        ${
          kadesPhotoSrc
            ? `<img src="${escapeHtml(kadesPhotoSrc)}" alt="${safeKadesName}" />`
            : ''
        }
        <p style="margin:8px 0 0;"><strong>${safeKadesName}</strong><br /><small>${safeKadesTitle}</small></p>
      </div>
      <div>
        <div class="meta">Sambutan Pimpinan Pemerintah Desa</div>
        <h2>Arahan ${safeKadesTitle}</h2>
        <p>${safeKadesMessage}</p>
      </div>
    </section>
  </main>
</body>
</html>`;
}

export function downloadStandaloneIndexHtml(
  settings: SiteSettings,
  rwRecords: RwCombinedRecord[],
  includePrivatePii: boolean,
): void {
  const html = buildStandaloneIndexHtml(settings, rwRecords, includePrivatePii);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'index.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
