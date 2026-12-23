# Audit Hardcoded Value — `rsiypdhi_frontend`

Dokumen ini hasil scan menyeluruh terhadap seluruh source code frontend (186 file `.ts/.tsx`, `vite.config.ts`, `Dockerfile`, `.env`, `docs.md`) untuk menemukan **semua** nilai hardcoded: URL/API, kredensial, path aset, data mock/fixed ID, magic number, konstanta bisnis, locale/format tanggal, dan config yang seharusnya di `.env`.

## Status sistem env saat ini

- **`.env` ADA** (terisi `PORT`, `VITE_BACKEND_URL`, `VITE_FRONTEND_URL`, `VITE_HCAPTCHA_SITE_KEY`, `VITE_LOGIN_WITH_CHAPTCHA`, `VITE_LOGGER_ACTIVE`) dan **sudah di-gitignore** (`.gitignore:2`).
- **`.env.example` / `.env.local.example` TIDAK ADA** → developer baru tidak tahu var apa saja yang dibutuhkan.
- Pemakaian `import.meta.env` sudah ada di 5 titik: `app/lib/axios.ts:4`, `app/lib/utils.ts:7`, `app/modules/auth/pages/login-page.tsx:17,191`, `app/modules/auth/pages/ganti-password-page.tsx:232`.
- **`VITE_FRONTEND_URL` tidak pernah dibaca** oleh kode manapun (hanya dideklarasikan di `.env:3` dan `Dockerfile:45,51`).
- **`Dockerfile` tidak meneruskan `VITE_LOGIN_WITH_CHAPTCHA`** (ARG/ENV hanya 4 var) → build produksi punya perilaku captcha berbeda dari dev.
- **Tidak ditemukan** API key/secret/private key/token hardcoded di source code. hCaptcha hanya memakai *site key* (publik, wajar).

---

## Prioritas

### Critical

1. **Fallback ID pasien & transaksi hardcoded** — request API memakai ID pasien/trx fiks milik data contoh bila param URL kosong → bisa menampilkan/menyimpan data pasien yang salah untuk user lain.
   - `app/modules/pasien/detail/entry-pemeriksaan/tabs/vital-sign/vital-sign.tsx:32-33`
   - `app/modules/pasien/detail/entry-pemeriksaan/tabs/diagnosa-procedure/diagnosa-procedure.tsx:43-44`
   - `app/modules/pasien/detail/entry-pemeriksaan/tabs/permasalahan-medis/permasalahan-medis.tsx:23-24`
   - `app/modules/pasien/detail/entry-pemeriksaan/tabs/anamnesa/anamnesa.tsx:27`
   - `app/modules/pasien/detail/rekam-medis/tabs/riwayat-kunjungan/riwayat-kunjungan-detail.tsx:144`
2. **`HARDCODED_PEMERIKSAAN_STATE` (mock klinis) dipakai sebagai state tampilan** di 5 tab Entry Pemeriksaan → data pasien contoh tampil di layar produksi.
   - `app/modules/pasien/detail/entry-pemeriksaan/tabs/mock-data.ts:3`
   - dipakai di `tindakan-billing.tsx:18`, `catatan-penting-status.tsx:30`, `resep-obat.tsx:19`, `tata-laksana.tsx:29`, `penunjang-history.tsx:88`, `diagnosa-procedure.tsx:39`
3. **Default filter list pasien hardcode tanggal/poli/dokter** (`'2019-07-23'`, `'PO03'`, `'SPPD'`) → daftar pasien default salah (tidak memakai poli/dr user yang login).
   - `app/modules/pasien/list/components/tables/table.tsx:120-122`

### High

4. **`VITE_LOGIN_WITH_CHAPTCHA` tidak dibawa ke Docker build** (`Dockerfile:44-53`) → perilaku captcha produksi ≠ dev, dan env name typo (`CHAPTCHA`) menyebar ke 3 tempat.
5. **Tidak ada `.env.example`** → onboarding & CI/CD rawan salah konfigurasi.
6. **Role guard hardcoded** `['admin', 'dokter', 'rinap', 'rjalan']` di `ganti-password-page.tsx:22` — role ID/logic bisnis tersebar, tidak ada konstanta terpusat.
7. **Endpoint API literal tersebar di ~50+ file** (`api.get('/api/...')`) → tidak terpusat, sulit rename versioning (lihat kategori *URL & Endpoint*).
8. **Seluruh modul Surat (8 tab) + beberapa tab Rekam Medis masih memakai mock/fixed data** (nama pasien asli, no SEP, no RM, nama dokter) → data palsu bisa tercetak jadi surat.
9. **Status HTTP hardcoded** (`429`, `423`, `401`, `403`, `404`) di logika alur login/error (`login-page.tsx:56,65`, `ganti-password-page.tsx:110`, `error-page.tsx:19,27,35`).

### Medium

10. **Branding/teks rumah sakit hardcoded** di 12+ tempat (`SIMRS RSIY PDHI`, `Rumah Sakit Islam Yogyakarta`, logo `/rsiy-pdhi-logo-1.png`) → ganti branding harus edit banyak file.
11. **Path aset hardcoded** `/rsiy-pdhi-logo-1.png` (7 lokasi) & `/rsiy-pdhi-bg-1.png` (2 lokasi).
12. **Format tanggal/locale hardcoded** (`id-ID`, `'yyyy-MM-dd HH:mm'`, `'dd/MM/yyyy'`, `'EEEE, d MMMM yyyy'`, `formatTanggal()` manual) — tidak ada helper format terpusat + `html lang="en"` di `root.tsx:16`.
13. **Poliklinik/dokter ID hardcoded** (`'PO01'`, `'PO03'`, `'PO10'`, `'PO17'`, `'PO19'`, `'PO21'`, `'PO23'`, `'SPPD'`) — diduplikasi di 4 file, tanpa sumber data master.
14. **Host dev hardcoded** `test.mydomain.com` di `vite.config.ts:52,90` dan `.env:2-3` (seharusnya env-only) + `docs.md`.
15. **Magic number caching/debounce/countdown** (`staleTime`, `gcTime`, `350`, `300`, `1000`, `59`, `90 hari`, `768px`, `PAGE_SIZE=6`) tidak dikonfigurasi.

### Low

16. **Data mock landing/dashboard** (`MOCK_PATIENTS`, `summaryItems`, `weeklyVisits`, `doctorSchedules`) menampilkan nama dokter & pasien fiktif.
17. **Komentar/docs drift**: `docs.md` menyebut `apiInternal`, `requireRoles`, redirect per-role (`/dashboard/pasien/135157/assesment_awal`) yang tidak ada di kode; `README.md` masih template (`localhost:5173`).
18. **File debug** `app/components/debug/current-user-debug.tsx` (dikomentari di `root.tsx:35`) berisi hardcoded route list & sample `RM-000001`.
19. **`register-page.tsx`** non-aktif tapi menyimpan link `/lupa-password` yang tidak ada routenya.
20. **Duplikasi `@import` CSS** di `app/app.css:1-13` (import `tw-animate-css`/`shadcn/tailwind.css`/`inter` berulang 4x).

---

---

## 1. URL & Endpoint

- [ ] `app/lib/axios.ts:4` — `baseURL: import.meta.env.VITE_BACKEND_URL,`
  - **Masalah**: Sudah benar memakai env, **tetapi** tidak ada fallback/validasi — bila `VITE_BACKEND_URL` kosong (mis. lupa `--build-arg` di Docker), axios akan memanggil path relatif ke host frontend dan semua request gagal membingungkan.
  - **Fix**: tambahkan default eksplisit per environment, mis. `baseURL: import.meta.env.VITE_BACKEND_URL ?? ''` + cek `throw new Error('VITE_BACKEND_URL belum di-set')` saat build/startup.

- [ ] `app/lib/axios.ts:5` — `timeout: undefined,`
  - **Masalah**: Request tanpa timeout → UI bisa hang selamanya bila backend mati.
  - **Fix**: `timeout: Number(import.meta.env.VITE_API_TIMEOUT ?? 30000)`.

- [ ] Endpoint literal `/sanctum/csrf-cookie` — `app/modules/auth/pages/login-page.tsx:41`, `app/modules/auth/pages/ganti-password-page.tsx:82`
  - **Masalah**: Path Laravel Sanctum tertulis inline di 2 tempat.
  - **Fix**: pindahkan ke `app/lib/endpoints.ts` (`ENDPOINTS.csrfCookie`).

- [ ] Endpoint literal `/api/auth/*`:
  - `app/modules/auth/pages/login-page.tsx:42` — `await api.post('/api/auth/login', {`
  - `app/modules/auth/pages/ganti-password-page.tsx:83` — `await api.post('/api/auth/ganti_password', {`
  - `app/modules/auth/pages/ganti-password-page.tsx:94` — `await api.post('/api/auth/logout')`
  - `app/components/shared/nav-user.tsx:44` — `await api.post('/api/auth/logout')`
  - `app/lib/guards.ts:5` — `const response = await api.get('/api/auth/current_user')`
  - `app/hooks/use-fetch-internal-user.ts:14` — `const response = await api.get('/api/auth/current_user')`
  - **Masalah**: 6 penulisan literal, 2 di antaranya duplikat (`current_user`, `logout`) → rawan typo & tidak bisa diubah di satu tempat.
  - **Fix**: `export const AUTH_ENDPOINTS = { login: '/api/auth/login', logout: '/api/auth/logout', currentUser: '/api/auth/current_user', gantiPassword: '/api/auth/ganti_password' } as const`.

- [ ] Endpoint literal `/api/dashboard/layout/menu_items?formatter=tree` — `app/lib/guards.ts:19`, `app/hooks/use-fetch-internal-user.ts:27`
  - **Masalah**: Query string `?formatter=tree` (bentuk response) hardcoded di 2 tempat; kalau backend berubah format, semua pemanggil harus diedit.
  - **Fix**: buat `MENU_ENDPOINT` + helper `buildMenuQuery({ formatter: 'tree' })`.

- [ ] Endpoint `/api/rawat_jalan/pasien/list` — `app/modules/pasien/list/components/tables/table.tsx:182`
  - **Masalah**: Path resource pasien literal.
  - **Fix**: kumpulkan ke `endpoints.ts`.

- [ ] Endpoint `/api/rawat_jalan/pasien/${targetId}/banner` — `app/modules/pasien/detail/components/banner-pasien.tsx:147`
  - **Masalah**: URL builder inline.
  - **Fix**: `buildPasienUrl(id, 'banner')`.

- [ ] Endpoint `rekam_medis` — `app/modules/pasien/detail/rekam-medis/tabs/riwayat-kunjungan/riwayat-kunjungan.tsx:47` (`/rekam_medis/riwayat_kunjungan`), `riwayat-kunjungan-detail.tsx:133` (`/rekam_medis/detail_kunjungan`), `riwayat-kunjungan-detail.tsx:145` (`/rekam_medis/lab_radiologi`)
  - **Masalah**: 3 path literal.
  - **Fix**: konstanta `REKAM_MEDIS_ENDPOINTS`.

- [ ] Endpoint `entry_pemeriksaan` (10 path literal):
  - `tabs/vital-sign/vital-sign.tsx:42` (GET) & `:81` (POST) `.../entry_pemeriksaan/vital_sign`
  - `tabs/anamnesa/anamnesa.tsx:37` (GET) & `:85` (POST) `.../entry_pemeriksaan/anamnesa`
  - `tabs/permasalahan-medis/permasalahan-medis.tsx:33,44,60` (`GET/POST/POST .../permasalahan_medis[/delete]`)
  - `tabs/diagnosa-procedure/diagnosa-procedure.tsx:67,82,93,105,117,129,141` (`diagnosa`, `diagnosa/delete`, `diagnosa/kasus`, `prosedur`, `prosedur/delete`)
  - **Masalah**: 14 titik penulisan URL identik berulang → 100% rawan typo saat penambahan endpoint baru.
  - **Fix**: `const ep = (pid: string, sub: string) => \`/api/rawat_jalan/pasien/${pid}/entry_pemeriksaan/${sub}\`` atau object endpoints.

- [ ] Endpoint `asesmen_awal` (14 path literal):
  - `scrollable-tab/assesment-keperawatan.tsx:150,180,193,210,237,279` (`keperawatan`, `keperawatan/obat/master`, `keperawatan/resiko_tinggi`, `keperawatan/obat[/delete]`)
  - `scrollable-tab/tindakan-diagnosa-tab.tsx:50,78,90,116` (`keperawatan`, `keperawatan/diagnosa/master`, `keperawatan/diagnosa[/delete]`)
  - `scrollable-tab/pengkajian-keperawatan-tab.tsx:73,110` (`pengkajian_keperawatan`, `pengkajian_keperawatan/latest`)
  - `scrollable-tab/asesmen-psikologis-tab.tsx:88,123` (`psikososial`)
  - `scrollable-tab/pengkajian-spiritual-tab.tsx:87,124` (`spiritual`)
  - `scrollable-tab/asesmen-lanjutan-tab.tsx:70` (`lanjutan`)
  - `scrollable-tab/risiko-jatuh-dewasa-tab.tsx:865,958` (`risiko_jatuh_gizi`, `keperawatan/resiko_tinggi`)
  - **Masalah**: sama seperti di atas — path terpisah-pisah, duplikat (`keperawatan`, `resiko_tinggi`, `diagnosa`).
  - **Fix**: `ASESMEN_ENDPOINTS` terpusat.

- [ ] `docs.md:96` — `- Semua request backend memakai `apiInternal` dari `app/lib/axios.ts`.`
  - **Masalah**: Dokumen menyebut nama export `apiInternal` yang **tidak ada** (yang ada `api`) → membingungkan.
  - **Fix**: perbarui docs ke `api`.

---

## 2. Kredensial & Secret

- [ ] `.env:2` — `VITE_BACKEND_URL=http://test.mydomain.com:8000`
  - **Masalah**: URL backend hardcode di file env (bukan masalah keamanan, tapi hanya 1 nilai & domain contoh `test.mydomain.com` dipakai di banyak tempat).
  - **Fix**: sediakan `.env.example` berisi `VITE_BACKEND_URL=http://localhost:8000` dan isi `.env` lokal per developer.

- [ ] `.env:5` — `VITE_HCAPTCHA_SITE_KEY=34d60cdc-8586-4768-befe-3a9e7312bf62`
  - **Masalah**: Site key hCaptcha (publik) tertanam. **Bukan secret**, tetapi tidak ada dokumentasi bahwa ini hanya site key, dan tidak ada `.env.example`.
  - **Fix**: buat `.env.example` dengan placeholder `VITE_HCAPTCHA_SITE_KEY=<your-site-key>`; pastikan *secret key* tetap hanya di backend.

- [ ] `Dockerfile:44-53` —
  ```
  ARG VITE_BACKEND_URL
  ARG VITE_FRONTEND_URL
  ARG VITE_HCAPTCHA_SITE_KEY
  ARG VITE_LOGGER_ACTIVE
  ...
  ENV VITE_LOGGER_ACTIVE=${VITE_LOGGER_ACTIVE}
  ```
  - **Masalah**: **`VITE_LOGIN_WITH_CHAPTCHA` tidak didefinisikan** padahal dipakai di `login-page.tsx:17`. Akibatnya pada build Docker, `skipHCaptcha` selalu `false` → hCaptcha **wajib** di produksi meski `.env` dev menonaktifkannya (atau sebaliknya bila backend dev menonaktifkan). Inkonsistensi env antar environment.
  - **Fix**: tambahkan `ARG VITE_LOGIN_WITH_CHAPTCHA` + `ENV VITE_LOGIN_WITH_CHAPTCHA=${VITE_LOGIN_WITH_CHAPTCHA}` (atau sekalian pakai nama env yang benar, lihat butir typo di bawah).

- [ ] `.env:6-7`, `login-page.tsx:17` — `VITE_LOGIN_WITH_CHAPTCHA` / `import.meta.env.VITE_LOGIN_WITH_CHAPTCHA === 'true'`
  - **Masalah**: Nama env salah eja (`CHAPTCHA` vs `CAPTCHA`) dan dikomentari harus "match backend LOGIN_WITH_CHAPTCHA" → coupling rahasia ke env backend yang tidak dicek otomatis.
  - **Fix**: rename ke `VITE_ENABLE_HCAPTCHA` (atau `VITE_LOGIN_WITH_CAPTCHA`), beri warning saat nilai tidak dikenal, dan dokumentasikan di `.env.example`.

- [ ] `app/lib/utils.ts:7` — `if (import.meta.env.VITE_LOGGER_ACTIVE === 'false') return`
  - **Masalah**: Logika **terbalik & tidak aman**: nilai apa pun selain string persis `'false'` (termasuk `undefined` saat env tidak diset) → logger **aktif**. Logger menarik data request ke console di browser.
  - **Fix**: `if (import.meta.env.VITE_LOGGER_ACTIVE !== 'true') return` (default mati) atau `=== 'true'` untuk mengaktifkan.

- [ ] `.env:8` — `VITE_LOGGER_ACTIVE=false`
  - **Masalah**: Nilai default keamanan diset di file env, bukan di kode → kalau `.env` hilang, logger menyala (lihat butir di atas).
  - **Fix**: default aman di kode + komentar di `.env.example`.

- [ ] Tidak ada `.env.example` / `.env.sample` di root proyek
  - **Masalah**: 6 variabel (`PORT`, `VITE_BACKEND_URL`, `VITE_FRONTEND_URL`, `VITE_HCAPTCHA_SITE_KEY`, `VITE_LOGIN_WITH_CHAPTCHA`, `VITE_LOGGER_ACTIVE`) tidak terdokumentasi selain di `docs.md:41-49` (yang juga belum menyebut `VITE_LOGIN_WITH_CHAPTCHA`).
  - **Fix**: buat `.env.example` komplet + pastikan masuk git (`.gitignore` hanya memblokir `.env`).

- [ ] `docs.md:43-49` (tabel Environment Variables)
  - **Masalah**: Tabel env **tidak mencantumkan `VITE_LOGIN_WITH_CHAPTCHA`** yang dipakai kode → dokumentasi tidak lengkap.
  - **Fix**: tambahkan baris + jelaskan efeknya terhadap login.

---

---

## 3. Data Mock / Fix ID (data contoh menempel di kode produksi)

### 3a. Fallback ID pasien & transaksi (KRITIS — memengaruhi request API)

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/vital-sign/vital-sign.tsx:31-33`
  ```
  // _HARDCODED fallback
  const pasienId = pasien_id ?? '041100002794'
  const trxId = s.get('trx_id') ?? '051000006514201311182042'
  ```
  - **Masalah**: Bila param route/trx kosong, tab akan GET/POST data vital sign milik **pasien & kunjungan contoh** — bisa menampilkan/menyimpan data klinis ke pasien yang salah.
  - **Fix**: jika `pasien_id`/`trx_id` tidak ada → render error/empty state ("Parameter tidak lengkap"), jangan fallback ke ID lain.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/diagnosa-procedure/diagnosa-procedure.tsx:42-44`
  ```
  // _HARDCODED fallback
  const pasienId = pasien_id ?? '041100002794'
  const trxId = s.get('trx_id') ?? '051000006514201311182042'
  ```
  - **Masalah**: sama seperti di atas (7 endpoint diagnosa/prosedur memakai ID contoh bila param hilang).
  - **Fix**: wajibkan param, tampilkan error state.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/permasalahan-medis/permasalahan-medis.tsx:22-24`
  ```
  // _HARDCODED fallback
  const pasienId = pasien_id ?? '041100002794'
  const trxId = s.get('trx_id') ?? '051000006514201311182042'
  ```
  - **Masalah**: sama — GET/POST permasalahan medis memakai ID contoh.
  - **Fix**: wajibkan param.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/anamnesa/anamnesa.tsx:25-27`
  ```
  // _HARDCODED trx_id
  const pasienId = pasien_id ?? ''
  const trxId = s.get('trx_id') ?? '122600008679202612111002'
  ```
  - **Masalah**: `trx_id` contoh **berbeda** dari file lain (`122600008679202612111002` vs `051000006514201311182042`) → tidak konsisten, dan tetap mengirim request dengan ID sembarangan.
  - **Fix**: wajibkan param.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/riwayat-kunjungan/riwayat-kunjungan-detail.tsx:143-146`
  ```
  // _HARDCODED trx_id
  const HARDCODED_trx_id = '051000006514201311182042'
  const response = await api.get<...>(`/api/rawat_jalan/pasien/${props.pasienId}/rekam_medis/lab_radiologi`, {
      params: { trx_id: HARDCODED_trx_id, rawat: props.rawat },
  })
  ```
  - **Masalah**: query detail penunjang **mengabaikan** `props.trxId` yang benar dan selalu memakai trx contoh → lab/radiologi yang tampil bisa milik kunjungan lain.
  - **Fix**: pakai `props.trxId`.

### 3b. State pemeriksaan mock dipakai sebagai data tampilan

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/mock-data.ts:3` — `export const HARDCODED_PEMERIKSAAN_STATE: PemeriksaanUIState = {`
  - **Masalah**: 126 baris data klinis contoh (keluhan, diagnosa `K29.5`, resep Omeprazole, tensi `130/85`, noRm, dll) — dan **dipakai langsung** oleh:
    - `tabs/tindakan-billing.tsx:18` — `const state = HARDCODED_PEMERIKSAAN_STATE`
    - `tabs/catatan-penting-status.tsx:30` — `const state = HARDCODED_PEMERIKSAAN_STATE`
    - `tabs/resep-obat.tsx:19` — `const state = HARDCODED_PEMERIKSAAN_STATE`
    - `tabs/tata-laksana.tsx:29` — `const state = HARDCODED_PEMERIKSAAN_STATE`
    - `tabs/penunjang-history.tsx:88` — `HARDCODED_PEMERIKSAAN_STATE.poliId === 'PO21'`
    - `tabs/diagnosa-procedure/diagnosa-procedure.tsx:39` — `const state = HARDCODED_PEMERIKSAAN_STATE`
  - **Masalah lanjutan**: `mock-data.ts:4` `poliId: 'PO01'` → `penunjang-history.tsx:88` selalu menganggap poli jiwa/normal berdasarkan data mock, bukan pasien nyata.
  - **Fix**: hapus mock dari komponen render; sambungkan ke API (atau gate di `import.meta.env.DEV`).

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/components/entry-pemeriksaan-leftside.tsx:168-176`
  ```
  export const initialPemeriksaanState: PemeriksaanUIState = {
      noRm: '135157',
      namaPasien: 'Pasien Tanpa Nama',
      jenisLayanan: 'RAWAT JALAN',
      poliId: 'PO01',
      namaPoli: 'Poli Penyakit Dalam',
      tanggal: '07/12/2026',
      jam: '10:50',
  ```
  - **Masalah**: default state memuat no RM contoh `135157`, poli contoh, tanggal/jam contoh → tampil sebelum data asli dimuat.
  - **Fix**: default kosong (`noRm: ''`, `tanggal: ''`) + loading state.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/penunjang-history.tsx:72-83` — `const HARDCODED_RIWAYAT_KUNJUNGAN = [...]` (tanggal `'12 Nov 2026'`, `'28 Okt 2026'`, poli/dokter contoh) & `:207-208` merendernya
  - **Masalah**: riwayat penunjang selalu menampilkan data contoh.
  - **Fix**: ambil dari API / hapus.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/resep-obat.tsx:44`
  `<DatePicker id="resep-tgl-iter" value={state.tglIter || '2026-12-10'} ... />`
  - **Masalah**: tanggal iter default hardcode `'2026-12-10'`.
  - **Fix**: default kosong.

### 3c. Modul Surat — data pasien/dokter/SEP contoh (bisa tercetak)

- [ ] `app/modules/pasien/detail/surat/tabs/skdp/skdp.tsx:36-56` — `DEFAULT_PASIEN`/`DEFAULT_KONTROL`/`DEFAULT_KETERANGAN` berisi `namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074'` (:37), `namaDokter: 'dr. ANDRI RAIS, SP.PD'` (:45), `tanggal: '2026-07-12'` (:46), `tglSuratRujukan: '2026-07-12'` (:54)
  - **Masalah**: identitas pasien & dokter contoh jadi default form surat SKDP.
  - **Fix**: default kosong, ambil dari data pasien yang login/route.

- [ ] `app/modules/pasien/detail/surat/tabs/skdp-offline/skdp-offline.tsx:36-54` — `namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074'` (:37), `tanggal: '2026-12-10'` (:46), `tglSuratRujukan: '2026-12-10'` (:54)
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/rujuk-internal/rujuk-internal.tsx:28-49` — `namaNoRm: 'NURCHOLISAH CHOIRIL BARIAH, NY/ 284948'` (:29), `noKartuBpjs: '0000557345182'` (:30), `noSep: '0179R0081226V003711'` (:32), `namaDokter: 'dr. ANDRI RAIS, SP.PD'` (:37)
  - **Masalah**: nomor kartu BPJS & SEP contoh (data identitas sensitif) jadi default.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/keterangan-emergency/keterangan-emergency.tsx:17-35` — `namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074'` (:18), `tanggal: '2026-03-12'` (:27), `namaDokter: 'dr. ANDRI RAIS, SP.PD'` (:26)
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/pengantar-audiometri/pengantar-audiometri.tsx:23-33` — `namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074'` (:24), `namaDokter: 'dr. ANDRI RAIS, SP.PD'` (:32), `tanggal: '2026-07-12'` (:33)
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/discharge-planning/discharge-planning.tsx:31-41` — `namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074'` (:32), `namaDokter: 'dr. ANDRI RAIS, SP.PD'` (:40), `tanggal: '2026-07-12'` (:41)
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/kesehatan-jiwa/kesehatan-jiwa.tsx:24-34` — `namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074'` (:25), `namaDokter: 'dr. ANDRI RAIS, SP.PD'` (:33), `tanggal: '2026-07-12'` (:34)
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/keterangan-sakit/keterangan-sakit.tsx:44-55` — `noRm: '165123'` (:46), `tglPeriksa: '2026-07-12'` (:51), `tglRawatMulai/Selesai: '2026-08-12'` (:54-55)
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/keterangan-sehat/keterangan-sehat.tsx:44-51` — `noRm: '165123'` (:46), `tglPeriksa: '2026-07-12'` (:51)
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/kematian/kematian.tsx:29-34` — `noSurat: 'SKM-2026/12/000017'` (:30), `mulaiRawat: '2026-12-09'` (:31), `dokter: 'dr. ANDRI RAIS, SP.PD'` (:33), `tanggalMeninggal: '2026-12-09'` (:34)
  - **Masalah**: nomor surat kematian & data contoh.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/perintah-mondok/perintah-mondok.tsx:17-37` — `ASAL_RUJUKAN_OPTIONS = ['IGD RSUD Sleman', 'Rawat Jalan Poliklinik', ...]` (:18), `ruang: 'dr. ANDRI RAIS, SP.PD'` (:37), `tanggalRujukan: '2026-12-09'` (:35)
  - **Masalah**: nama fasilitas **rumah sakit lain** (`IGD RSUD Sleman`) masuk pilihan asal rujukan + dokter contoh.
  - **Fix**: opsi dari API/master data; default kosong.

- [ ] `app/modules/pasien/detail/surat/tabs/surat-lainnya/…` + `tables/fetch-data.ts` (8 file mock total):
  - `skdp/tables/fetch-data.ts:7-68` — `tanggalKontrol: '2026-12-12'`, `noSurat: '3185'`, `noSep: '0179R0081226K002718'`, catatan klinis panjang berisi nama `dr. Rengganis, Sp.PD`
  - `skdp-offline/tables/fetch-data.ts:7-29` — `noSurat: '1042'/'1058'`, `status: 'Tercatat'`
  - `skdp-online/tables/fetch-data.ts:10-121` — `noSurat`/`sepAsal`/`tglRencanaKontrol`/`tglTerbit`/`tglSep` + `statusTerbit: 'Terbit' | 'Selesai'` + 10 nama dokter contoh (`dr. ANDRI RAIS, Sp.PD`, `dr. RATNA DEWI, Sp.M`, …)
  - `history-skdp-rs/tables/fetch-data.ts:7-41` — `tanggal: '07 Dec 2026'` + dokter contoh
  - `riwayat-sep/tables/fetch-data.ts:7-56` — `noSep: '0179R0081226V00381'`, `ppk: 'RSIY PDHI'` (6x)
  - `rujukan-fktp/tables/fetch-data.ts:8-117` — `kodeProvider: '00000001'/'01790101'/…`, `nomorKunjungan: '000000011126Y000001'`
  - `perintah-mondok/tables/fetch-data.ts:7-22` — `noSurat: '1601'`, `rujukan: 'IGD RSUD Sleman'`
  - `kematian/tables/fetch-data.ts:7-22` — `noSurat: 'SKM-2026/12/000015'`, `dokter: 'dr. Muhammad Yusuf Hisam, Sp. An.'`
  - **Masalah**: seluruh tabel surat menyajikan data contoh; user bisa mengira itu data nyata (dan `columns.tsx` memakai string status dari mock sebagai referensi tipe).
  - **Fix**: ganti dengan fetch API, atau bungkus dengan flag `VITE_USE_MOCK` + tampil badge "DATA CONTOH".

- [ ] `app/modules/pasien/detail/surat/tabs/consts.ts:1-8`
  ```
  export const poliklinikOptions = ['KLINIK PENYAKIT DALAM', 'KLINIK JANTUNG & PEMBULUH DARAH', 'KLINIK SARAF', 'KLINIK PARU']
  export const dokterOptions = ['dr. ANDRI RAIS, SP.PD', 'dr. HENDRA WIJAYA, SP.PD', 'dr. BUDI SANTOSO, SP.JP']
  ```
  - **Masalah**: master poli & dokter hardcode (tidak dari API) — pilihan surat terbatas & salah bila dokter berubah.
  - **Fix**: ambil dari endpoint master (atau dari `userAuth`).

### 3d. Rekam medis / asesmen — data contoh

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/riwayat-kunjungan/consts.ts:1-186` — `RIWAYAT_KUNJUNGAN` (10 kunjungan: `number: 'RJ-20261130-0014'`, `doctor: 'dr. Hendra Wijaya, Sp.PD'`, dst) + `RESUME_MEDIS` (`dokter: 'dr. Hendra Wijaya, Sp.PD'` :108, `tarifRs: 'Rp 485.000'` :184, `tarifInaCbg: 'Rp 40.000'` :185)
  - **Masalah**: riwayat & resume medis selalu menampilkan data contoh.
  - **Fix**: sambungkan ke API.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/resume-medis/consts.ts:1-83` — `noKunjungan: 'RJ-20261130-0014'` (:2), `dokter: 'dr. Hendra Wijaya, Sp.PD'` (:5), `nomor: '1102R0011126V004829'` (:80), `tarifRs: 'Rp 485.000'` (:81), `tarifInaCbg: 'Rp 40.000'` (:82)
  - **Masalah**: sama — **angka tarif rupiah** adalah data bisnis yang salah bila ditampilkan sebagai fakta.
  - **Fix**: API + format `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })`.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/cppt/consts.ts:1-28` — `cpptData` (`role: 'DOKTER'/'PERAWAT'`, `petugas: 'dr. Hendra Wijaya, Sp.PD'`, `waktu: '2026-11-30 08:28'`)
  - **Masalah**: CPPT contoh.
  - **Fix**: API.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/lab-radiologi/consts.ts:1-38` — `dokter: 'dr. Ratna Sari, Sp.PK'` (:6,:13), `nama: 'Foto Thorax PA (RAD-20261130-01)'` (:21), `waktu: '2026-11-30 08:10'` (:7)
  - **Masalah**: hasil lab/radiologi contoh.
  - **Fix**: API.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/filescan/consts.ts:1-25` — `noRm: '135157'` (:4), 3 item scan contoh
  - **Masalah**: berkas pasien contoh.
  - **Fix**: API.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/icare-bpjs/consts.ts:1-5` — `kodeBpjsDpjp: '112233'`
  - **Masalah**: kode DPJP contoh.
  - **Fix**: API.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/riwayat-kunjungan/dialog-document.tsx:38,46,61,65`
  ```
  RI-20260718-0005
  Bangsal Cempaka 3B • DPJP: dr. Hendra Wijaya, Sp.PD
  2026-07-18 14:30
  2026-07-21 10:00
  ```
  - **Masalah**: isi dialog dokumen (no kunjungan, bangsal, DPJP, waktu) hardcode.
  - **Fix**: props dari data kunjungan terpilih.

- [ ] `app/modules/pasien/detail/assesment-awal/scrollable-tab/peresepan-hd.tsx:96-115`
  ```
  <span ...>SRI MARSANTI, NY</span>
  <span ...>RM: 185193</span>
  <span ...>61 Tahun</span>
  Tgl Lahir: 08 November 1965 · Masuk: 12/07/2026 08:56:21
  dr. Andri Rais, Sp.PD
  ... Mesin 16 · F8HPS
  ```
  - **Masalah**: header identitas pasien **dokter nyata/contoh** hardcode di modal peresepan HD.
  - **Fix**: ambil dari data pasien.

- [ ] `app/modules/pasien/detail/assesment-awal/scrollable-tab/peresepan-hd.tsx:343,577,595,606` — `defaultValue="2000"` / `"3000"` (dosis & uf)
  - **Masalah**: nilai terapi default hardcode pada input angka.
  - **Fix**: default kosong / 0.

- [ ] `app/components/debug/current-user-debug.tsx:188,214` — `useState('RM-000001')`, `sampleRmId.trim() || 'RM-000001'`
  - **Masalah**: sample ID contoh di komponen debug (saat ini dikomentari di `root.tsx:35`, tapi tetap di-bundle).
  - **Fix**: pindah ke flag `import.meta.env.DEV` / hapus dari build produksi.

---

## 4. Magic Number & Business Logic

### 4a. Role, guard & routing

- [ ] `app/modules/auth/pages/ganti-password-page.tsx:22` — `if (!requireUserGroupIds(user, ['admin', 'dokter', 'rinap', 'rjalan'])) {`
  - **Masalah**: daftar role hardcode sebagai array string inline; hanya 1 tempat memakai guard role, padahal banyak halaman klinis seharusnya terproteksi.
  - **Fix**: `export const ROLE = { ADMIN: 'admin', DOKTER: 'dokter', RANAP: 'rinap', RAJAL: 'rjalan' } as const` di `app/lib/constants.ts` + `ALLOWED_ROLES_GANTI_PASSWORD`.

- [ ] `app/lib/guards.ts:13-16` — `export function requireUserGroupIds(userAuth: UserAuth, roles: string[])` … `roles.includes(group.id)`
  - **Masalah**: tidak ada guard serupa untuk route klinis (`entry_pemeriksaan`, `assesment_awal`, `surat`) — siapa pun yang login bisa membuka.
  - **Fix**: tambahkan `requireRole(...)` di `clientLoader` tiap halaman sensitif.

- [ ] `app/components/shared/error-page.tsx:19,27,35` — `if (status === 404) {` / `if (status === 401) {` / `if (status === 403) {`
  - **Masalah**: kode status HTTP literal di logika tampilan.
  - **Fix**: konstanta `HTTP_STATUS = { UNAUTHORIZED: 401, FORBIDDEN: 403, NOT_FOUND: 404 }`.

- [ ] `app/modules/auth/pages/login-page.tsx:56` — `if (getErrorData.status_code === 429) {`
  - **Masalah**: 429 = rate limit, literal.
  - **Fix**: `HTTP_STATUS.TOO_MANY_REQUESTS`.

- [ ] `app/modules/auth/pages/login-page.tsx:61` — `reqAttemptRetry: Number.isFinite(retryAfter) ? retryAfter : 59,`
  - **Masalah**: angka fallback countdown `59` detik tidak dijelaskan asalnya (harusnya 60?).
  - **Fix**: `DEFAULT_RETRY_SECONDS = 60` + komentar.

- [ ] `app/modules/auth/pages/login-page.tsx:65` — `if (getErrorData.status_code === 423) {`
  - **Masalah**: 423 = account locked, literal.
  - **Fix**: `HTTP_STATUS.LOCKED`.

- [ ] `app/modules/auth/pages/ganti-password-page.tsx:110` — `if (getErrorData.status_code === 401) {`
  - **Masalah**: literal.
  - **Fix**: sama.

- [ ] `app/modules/auth/pages/ganti-password-page.tsx:100` — `window.location.href = '/login'`
  - **Masalah**: hard reload full page padahal sudah ada `navigate('/login', { replace: true })` di baris 111 → inkonsisten.
  - **Fix**: pakai `navigate` saja.

- [ ] `app/modules/pasien/detail/layouts/detail-pasien-layout.tsx:20` — `const activeTab = pathname.split('/')[4] ?? 'rekam_medis'`
  - **Masalah**: index array magic (`[4]`) + default tab hardcode — rapuh bila struktur route berubah.
  - **Fix**: derive dari `useParams` / route id, dan `DEFAULT_TAB` di konstanta.

### 4b. ID Poliklinik / Dokter / Pemeriksa (master data hardcode)

- [ ] `app/modules/pasien/list/components/tables/table.tsx:120-122`
  ```
  const tanggal = searchParams.get('tanggal') || '2019-07-23'
  const poliId = searchParams.get('poli_id') || 'PO03'
  const drId = searchParams.get('dr_id') || 'SPPD'
  ```
  - **Masalah** (KRITIS): `getDrId`/`getPoliId` dari user login (baris 118-119) **tidak dipakai** — default justru poli `PO03` + dokter `SPPD` + tanggal **2019-07-23**. Daftar pasien default menampilkan data poli/dokter/tanggal yang salah.
  - **Fix**: default dari `userAuth.poliklinik.poli_id` / `userAuth.dr_id` + `new Date()`; tanggal format ISO.

- [ ] `app/modules/pasien/list/pages/list-pasien-page.tsx:41` — `tanggalKunjungan="26 Nov 2026"`
  - **Masalah**: header menampilkan tanggal kunjungan contoh, bukan tanggal hari ini.
  - **Fix**: format `new Date()` dengan helper tanggal terpusat.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/mock-data.ts:4-5` — `poliId: 'PO01',` / `namaPoli: 'Poli Penyakit Dalam',`
  - **Masalah**: ID poli contoh jadi sumber `isPoliRehab`/`isPoliJiwa` di tab lain.
  - **Fix**: dari data pasien.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/components/entry-pemeriksaan-leftside.tsx:172-173` — `poliId: 'PO01',` / `namaPoli: 'Poli Penyakit Dalam',`
  - **Masalah**: sama.
  - **Fix**: default kosong.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/tata-laksana.tsx:30` — `const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)`
  - **Masalah**: daftar poli rehabilitasi hardcode **dan diduplikasi identik** di 2 file lain:
    - `tabs/diagnosa-procedure/diagnosa-procedure.tsx:40`
    - `components/entry-pemeriksaan-leftside.tsx:297`
  - **Fix**: `export const POLI_REHAB_IDS = ['PO10','PO17','PO23','PO19'] as const` di `app/lib/constants.ts` (atau dari master poli API).

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/penunjang-history.tsx:88` — `const isPoliJiwa = HARDCODED_PEMERIKSAAN_STATE.poliId === 'PO21'`
  - **Masalah**: logika poli jiwa (`PO21`) hardcode **dan** bersumber dari state mock → hampir selalu salah.
  - **Fix**: dari `state.poliId` pasien nyata + konstanta `POLI_JIWA_ID`.

- [ ] `app/modules/pasien/detail/assesment-awal/scrollable-tab/assesment-keperawatan.tsx:100-101`
  ```
  const poliId = (sp.get('poli-id') ?? 'non-hd') as PoliId
  const isHd = poliId === 'hd'
  ```
  - **Masalah**: string `'hd'`/`'non-hd'` sebagai saklar bisnis hemodialisa (juga di `risiko-jatuh-dewasa-tab.tsx:573` `poliId === 'hd'` dan `types.ts:5` `type PoliId = 'hd' | 'non-hd'`).
  - **Fix**: konstanta `POLI_HD = 'hd'`, `POLI_NON_HD = 'non-hd'` + helper `isPoliklinikHd()`.

### 4c. Status & logika string bisnis

- [ ] `app/modules/pasien/detail/surat/tabs/skdp-online/tables/columns.tsx:65` — `const isTerbit = status === 'Terbit'` (dan `:15` `statusTerbit: 'Terbit' | 'Selesai'`)
  - **Masalah**: status surat sebagai string literal — berubah jadi `'Diterbitkan'` → badge mati.
  - **Fix**: enum/union `STATUS_SURAT` terpusat + map label/warna.

- [ ] `app/index.tsx:195-196,220,226,460` — `row.status !== 'Menunggu'`, `'Selesai'`, `row.status === 'Selesai'`
  - **Masalah**: status antrean hardcode (landing mock).
  - **Fix**: `STATUS_ANTRIAN = { MENUNGGU: 'Menunggu', SELESAI: 'Selesai' }`.

- [ ] `app/modules/dashboard/pages/index-page.tsx:84-88` — `statusStyles: Record<string,string> = { Selesai: …, Diperiksa: …, Menunggu: … }`
  - **Masalah**: mapping warna status memakai string Indonesia sebagai key.
  - **Fix**: enum + konstanta warna.

- [ ] `app/components/debug/current-user-debug.tsx:111` — `const isActive = status === '1' || status?.toLowerCase() === 'aktif'`
  - **Masalah**: kode status DB (`'1'`) dan label hardcode; logika parsing tersebar.
  - **Fix**: helper `isUserActive(status)` dengan konstanta.

- [ ] `app/modules/pasien/detail/assesment-awal/scrollable-tab/risiko-jatuh-dewasa-tab.tsx:880-882`
  ```
  rawScore === '1' || rawScore === '>=12'
      : rawScore === '0' || rawScore === '<12'
  ```
  - **Masalah**: ambang skor risiko jatuh (string mentah dari backend) hardcode di UI → perubahan kriteria skoring harus edit kode frontend.
  - **Fix**: pindahkan ke backend/konstanta terpusat (`RISK_SCORE_THRESHOLDS`).

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/diagnosa-procedure/diagnosa-procedure.tsx:151` — `const statusKasusKey: StatusKasusKey = diagnosaData?.status_kasus_key ?? 'baru'`
  - **Masalah**: default status kasus string literal.
  - **Fix**: konstanta `STATUS_KASUS.BARU`.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/resep-obat.tsx:16` — `const ATURAN_PAKAI_OPTIONS = ['1x1', '2x1', '3x1', '1x2', '2x2', '3x2'] as const`
  - **Masalah**: master aturan pakai hardcode di UI (bisa beda dengan master obat backend).
  - **Fix**: dari master data / konstanta terpusat.

- [ ] `app/modules/pasien/detail/entry-pemeriksaan/tabs/catatan-penting-status.tsx:11-27` — `SIFAT_PENYAKIT_OPTIONS`, `TINGKAT_PENULARAN_OPTIONS`, `RUANG_ISOLASI_OPTIONS`, `KEWASPADAAN_TRANSMISI_OPTIONS = ['Kontak','Droplet','Airborne']`
  - **Masalah**: opsi klinis hardcode per-file (juga `tata-laksana.tsx:12-22`, `vital-sign.tsx:17-19`).
  - **Fix**: `app/lib/constants/clinical-options.ts`.

- [ ] `app/modules/pasien/detail/surat/tabs/perintah-mondok/tables/columns.tsx:17` & `skdp-offline/tables/columns.tsx:17` — `status: 'Tercatat'` (tipe literal berdasarkan mock)
  - **Masalah**: tipe data turunan dari mock, bukan dari API type.
  - **Fix**: type dari response API.

### 4d. Timeout, cache, debounce, limit (magic number)

- [ ] `app/modules/pasien/list/components/tables/table.tsx:197` — `staleTime: 30 * 1000,`
  - **Masalah**: angka cache hardcode (juga `:150` debounce `350` ms).
  - **Fix**: `QUERY_CACHE = { STALE_TIME: 30_000, GC_TIME: 15 * 60_000, DEBOUNCE: 350 }`.

- [ ] `app/modules/pasien/detail/components/banner-pasien.tsx:143-144` — `staleTime: 5 * 60_000,` / `gcTime: 15 * 60_000,`
  - **Masalah**: beda nilai dari file lain tanpa alasan terdokumentasi.
  - **Fix**: konstanta bersama.

- [ ] `staleTime: 60_000` di 6 file assessement: `assesment-keperawatan.tsx:147,177`, `tindakan-diagnosa-tab.tsx:46,74`, `asesmen-psikologis-tab.tsx:84`, `asesmen-lanjutan-tab.tsx:66`, `pengkajian-keperawatan-tab.tsx:69`, `risiko-jatuh-dewasa-tab.tsx:861`; `staleTime: 0` di `pengkajian-spiritual-tab.tsx:83`
  - **Masalah**: duplikasi nilai di 7 file; `staleTime: 0` tidak konsisten.
  - **Fix**: konstanta `STALE_TIME_ASESMEN`.

- [ ] `app/modules/pasien/detail/assesment-awal/scrollable-tab/tindakan-diagnosa-tab.tsx:67` — `setTimeout(..., 300)` (debounce) dan `assesment-keperawatan.tsx:167` `setTimeout(...)`
  - **Masalah**: angka debounce berbeda-beda (300 vs 350 di `table.tsx:150`).
  - **Fix**: `DEBOUNCE_MS`.

- [ ] `app/modules/auth/pages/login-page.tsx:90` — `}, 1000)` (interval countdown detik)
  - **Masalah**: literal 1000 ms.
  - **Fix**: `TICK_MS = 1000`.

- [ ] `app/modules/pasien/list/pages/pasien-header.tsx:4` — `const WARNING_DAYS = 90`
  - **Masalah**: ambang peringatan lisensi STR/SIP 90 hari hardcode (mungkin kebijakan RS).
  - **Fix**: konstanta + komentar kebijakan / env bila berubah per instalasi.

- [ ] `app/hooks/use-mobile.ts:3` — `const MOBILE_BREAKPOINT = 768`
  - **Masalah**: breakpoint hardcode (Tailwind default) — harus sinkron dengan `md:` di CSS.
  - **Fix**: ekstrak dari token tema atau dokumentasikan sinkronisasi.

- [ ] `app/index.tsx:183` — `const PAGE_SIZE = 6` (landing preview)
  - **Masalah**: limit halaman mock.
  - **Fix**: nilai lokal (mock) — tidak kritis, pindahkan ke folder mock.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/riwayat-kunjungan/riwayat-kunjungan.tsx:24` — `const PER_PAGE_OPTIONS = [10, 20, 50, 100]`
  - **Masalah**: opsi limit tabel hardcode; default `per_page` juga hardcode `'10'` di `list-pasien-page.tsx:31` dan `table.tsx:115`.
  - **Fix**: konstanta `DEFAULT_PER_PAGE` + `PER_PAGE_OPTIONS`.

- [ ] `app/lib/debug-log-store.ts:16-17` — `const MAX_ENTRIES = 200` / `const MAX_MESSAGE_LENGTH = 2000`
  - **Masalah**: limit debug log hardcode.
  - **Fix**: konstanta (cukup) — pindahkan ke `constants.ts` bila perlu diubah.

- [ ] `app/modules/auth/pages/ganti-password-page.tsx:199,222` — `minLength={8}`
  - **Masalah**: kebijakan password 8 karakter hardcode di 2 field (harus sama dengan backend).
  - **Fix**: `PASSWORD_MIN_LENGTH` + pastikan sinkron dengan backend.

- [ ] `app/components/debug/current-user-debug.tsx:221` — `setTimeout(..., 1200)` (toast copy)
  - **Masalah**: durasi indikator hardcode.
  - **Fix**: konstanta.

---

---

## 5. Konfigurasi & Env

- [ ] `vite.config.ts:52` — `const DEV_HOSTNAME = 'test.mydomain.com'`
  - **Masalah**: hostname dev hardcode di config (seharusnya `process.env.DEV_HOSTNAME` atau `VITE_DEV_HOSTNAME`), sama dengan nilai di `.env:2-3`.
  - **Fix**: `const DEV_HOSTNAME = process.env.VITE_DEV_HOSTNAME ?? 'localhost'` + dokumentasi di `.env.example`.

- [ ] `vite.config.ts:90` — `allowedHosts: ['test.mydomain.com'],`
  - **Masalah**: domain hardcode → deploy ke domain lain harus edit kode.
  - **Fix**: dari env `VITE_ALLOWED_HOSTS` (split koma).

- [ ] `vite.config.ts:66` — `const isLocalHost = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)`
  - **Masalah**: daftar host lokal hardcode (wajar untuk plugin, tapi tidak terdokumentasi).
  - **Fix**: pindahkan ke konstanta bernama `LOCAL_HOSTS` dengan komentar.

- [ ] `vite.config.ts:75` — `server.config.server.port ?? 5173`
  - **Masalah**: port default 5173 hardcode (juga muncul di `README.md:35` dan `docs.md:33,39`).
  - **Fix**: `process.env.PORT ?? 5173`.

- [ ] `vite.config.ts:89` — `host: '0.0.0.0',`
  - **Masalah**: bind semua interface hardcode (security/dev concern).
  - **Fix**: `process.env.VITE_HOST ?? 'localhost'`.

- [ ] `.env:1` — `PORT=3000` vs `Dockerfile:69` — `EXPOSE 3000`
  - **Masalah**: port diduplikasi di 2 tempat (env + Dockerfile), tidak dijadikan satu `ARG PORT`.
  - **Fix**: `ARG PORT=3000` / `ENV PORT` di Dockerfile dan pakai `EXPOSE ${PORT}`.

- [ ] `Dockerfile:30` — `# MODIFIED KAM 10 DES 2026 21.23`
  - **Masalah**: komentar tanggal manual sudah usang (dan `docs.md` menyebut versi berbeda `26.11.2026.0814`).
  - **Fix**: hapus komentar changelog manual dari Dockerfile.

- [ ] `app/lib/constants.ts:1` — `export const appVersion = '17.12.2026.0816'`
  - **Masalah**: file ini **ditulis ulang oleh Vite plugin saat build** (`vite.config.ts:47` `writeFileSync(constantsPath, ...)`) → file source di-repo berisi timestamp build lama dan berubah tiap build (dirty working tree).
  - **Fix**: tulis ke folder `build/` / `node_modules/.cache`, atau commit-ignore hasilnya; jangan menimpa file source.

- [ ] `vite.config.ts:11-14` — `formatAppVersion(date)` memakai waktu **server lokal** (`getDate()`, `getHours()`)
  - **Masalah**: versi build bergantung timezone mesin build (WIB vs UTC → tanggal geser).
  - **Fix**: pakai timezone eksplisit `Asia/Jakarta` (`Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', ... })`).

- [ ] `app/root.tsx:16` — `<html lang="en" suppressHydrationWarning>`
  - **Masalah**: bahasa dokumen `en` padahal seluruh UI berbahasa Indonesia → aksesibilitas/screen reader salah.
  - **Fix**: `lang="id"`.

- [ ] `docs.md:33,36,39,46,47` — referensi `http://test.mydomain.com:5173` / `127.0.0.1 test.mydomain.com`
  - **Masalah**: domain contoh menempel di dokumentasi setup (developer mengira itu wajib).
  - **Fix**: ganti dengan placeholder `http://localhost:5173` + catatan opsional untuk hCaptcha.

- [ ] `README.md:35` — `Your application will be available at \`http://localhost:5173\`.`
  - **Masalah**: README masih template React Router (juga badge StackBlitz `README.md:5`, `components.json:2,25` URL registry shadcn/react-bits) — tidak mencerminkan setup proyek ini.
  - **Fix**: tulis ulang README proyek.

- [ ] `docs.md:89` — route `/dashboard/pasien/:pasien_id/tambah_rekam_medis`
  - **Masalah**: route didokumentasikan tapi **tidak ada** di `app/routes.ts` (begitu juga `docs.md:117-120` redirect per-role & `docs.md:97` `requireRoles`) → docs basi.
  - **Fix**: selaraskan docs dengan `app/routes.ts` aktual.

---

---

## 6. Lainnya

### 6a. Branding / teks rumah sakit (seharusnya konfigurasi terpusat)

- [ ] `app/index.tsx:614-615` — `<p …>RSIY PDHI</p>` / `<p …>Rumah Sakit Islam Yogyakarta</p>`
  - **Masalah**: nama & identitas RS hardcode di landing page.
  - **Fix**: `APP_BRANDING = { name: 'RSIY PDHI', fullName: 'Rumah Sakit Islam Yogyakarta', appName: 'SIMRS RSIY PDHI' }` di `constants.ts` (atau env `VITE_APP_NAME`).

- [ ] Teks `SIMRS Rsiy Pdhi` / `SIMRS RSIY-PDHI` hardcode di 6 file:
  - `app/modules/auth/pages/login-page.tsx:142` — `<h1 …>SIMRS Rsiy Pdhi</h1>`
  - `app/modules/auth/pages/login-page.tsx:145` — `Masuk untuk mengakses SIMRS RSIY-PDHI`
  - `app/modules/auth/pages/ganti-password-page.tsx:166` — `<h1 …>SIMRS Rsiy Pdhi</h1>`
  - `app/modules/auth/pages/ganti-password-page.tsx:169` — `Ubah password akun SIMRS RSIY-PDHI Anda`
  - `app/modules/dashboard/pages/index-page.tsx:101` — `Ringkasan operasional SIMRS RSIY PDHI.`
  - `app/index.tsx:637` — `SIMRS RSIY PDHI`
  - **Masalah**: 3 ejaan berbeda (`Rsiy Pdhi`, `RSIY-PDHI`, `RSIY PDHI`) → inkonsisten + harus edit 6 file bila ganti nama.
  - **Fix**: satu konstanta `APP_NAME`.

- [ ] `app/modules/auth/pages/register-page.tsx:25-26` — `<FieldLegend>RSIY PDHI</FieldLegend>` / `Daftar untuk akses resource RSIY PDHI`
  - **Masalah**: komponen non-aktif (tidak ada route) tapi masih menyimpan teks branding + link mati `/lupa-password` (:38) yang route-nya tidak ada di `routes.ts`.
  - **Fix**: hapus file atau daftarkan routenya.

- [ ] Keterangan alternatif `alt="RSIY PDHI"` di `login-page.tsx:139,253`, `ganti-password-page.tsx:165,279`, `index.tsx:263,612`, `root.tsx:51`, `app-sidebar.tsx:174`, `current-user-debug.tsx:452`
  - **Masalah**: string alt teks hardcode di 9 tempat.
  - **Fix**: konstanta branding.

### 6b. Path aset gambar

- [ ] `/rsiy-pdhi-logo-1.png` hardcode di 7 lokasi:
  - `app/root.tsx:51` — `<img src="/rsiy-pdhi-logo-1.png" …>`
  - `app/index.tsx:262` — `src="/rsiy-pdhi-logo-1.png"`
  - `app/index.tsx:612` — `<img src="/rsiy-pdhi-logo-1.png" …>`
  - `app/modules/auth/pages/login-page.tsx:138` — `src="/rsiy-pdhi-logo-1.png"`
  - `app/modules/auth/pages/ganti-password-page.tsx:165` — `<img src="/rsiy-pdhi-logo-1.png" …>`
  - `app/components/shared/app-sidebar.tsx:174` — `<img src="/rsiy-pdhi-logo-1.png" …>`
  - `app/components/debug/current-user-debug.tsx:20` — `const LOGO_SRC = '/rsiy-pdhi-logo-1.png'` (satu-satunya yang sudah dikonstantakan)
  - **Masalah**: 6 duplikasi literal; ganti logo = edit 6 file (rawan kelewat).
  - **Fix**: `export const ASSETS = { logo: '/rsiy-pdhi-logo-1.png', loginBg: '/rsiy-pdhi-bg-1.png' } as const` + re-export `LOGO_SRC` dari sana.

- [ ] `/rsiy-pdhi-bg-1.png` hardcode di 2 lokasi:
  - `app/modules/auth/pages/login-page.tsx:252` — `src="/rsiy-pdhi-bg-1.png"`
  - `app/modules/auth/pages/ganti-password-page.tsx:278` — `src="/rsiy-pdhi-bg-1.png"`
  - **Masalah**: duplikasi.
  - **Fix**: konstanta `ASSETS.loginBg`.

- [ ] `public/` berisi `rsiy-pdhi-logo-1.png` (28 KB) & `rsiy-pdhi-bg-1.png` (536 KB) + `placeholder.svg` yang tidak dipakai
  - **Masalah**: aset besar (536 KB) dimuat sebagai `<img>` biasa tanpa optimasi/`loading="lazy"`.
  - **Fix**: kompres/optimasi gambar, tambahkan `loading="lazy"` untuk bg.

### 6c. Format tanggal, zona waktu, locale, mata uang

- [ ] `app/modules/pasien/list/pages/pasien-header.tsx:6-10` — `const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })`
  - **Masalah**: formatter dibuat per-file dengan `id-ID`; tempat lain pakai date-fns locale `id` → dua sistem formatting berbeda.
  - **Fix**: `app/lib/dates.ts` export `formatTanggalPendek()`, `formatTanggalPanjang()`, dst.

- [ ] `app/modules/pasien/detail/rekam-medis/tabs/riwayat-kunjungan/riwayat-kunjungan.tsx:129` — `format(new Date(v.datetime), 'yyyy-MM-dd HH:mm')`
  - **Masalah**: format tanggal hardcode (ISO-like) + tanpa zona waktu eksplisit (jam server vs jam user bisa beda).
  - **Fix**: helper terpusat + `timeZone: 'Asia/Jakarta'`.

- [ ] `app/modules/dashboard/pages/index-page.tsx:93` — `format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })`
  - **Masalah**: format tanggal lain lagi (hardcode) di file lain.
  - **Fix**: helper terpusat.

- [ ] `app/components/ui/date-picker.tsx:42,67` — `format(date, 'yyyy-MM-dd')` dan `format(activeDate, 'dd/MM/yyyy', { locale: localeId })`
  - **Masalah**: 2 format berbeda di 1 file (`yyyy-MM-dd` untuk value, `dd/MM/yyyy` untuk display) → rawan salah interpretasi `07/12/2026`.
  - **Fix**: pisahkan konstanta `DATE_FORMAT_ISO` & `DATE_FORMAT_DISPLAY` + komentar urutan hari/bulan.

- [ ] `app/lib/utils.ts:19-21` — `export function formatTanggal(iso: string) { return iso.split('-').reverse().join('/') || '-' }`
  - **Masalah**: format tanggal manual (`YYYY-MM-DD` → `DD/MM/YYYY`) tanpa validasi tanggal valid; duplikat fungsi formatting.
  - **Fix**: pakai date-fns `format(parseISO(iso), 'dd/MM/yyyy')`.

- [ ] Tanggal mock dalam berbagai format tidak konsisten (contoh representatif):
  - `'26 Nov 2026'` — `app/index.tsx:47`, `list-pasien-page.tsx:41`
  - `'07 Dec 2026'` — `surat/tabs/history-skdp-rs/tables/fetch-data.ts:7`
  - `'12 Nov 2026'` — `entry-pemeriksaan/tabs/penunjang-history.tsx:75`
  - `'18 Nov 2026'` — `history-skdp-rs/tables/fetch-data.ts:15`
  - `'04 Desember 2026'` — `surat/tabs/kematian/tables/fetch-data.ts:8`
  - `'07/12/2026'` — `entry-pemeriksaan/components/entry-pemeriksaan-leftside.tsx:174`
  - `'12/07/2026'` — `surat/tabs/skdp-online/tables/fetch-data.ts:10`
  - `'06-12-2026'` — `surat/tabs/kematian/tables/fetch-data.ts:11`
  - `'2026-11-30 08:05'` — `rekam-medis/tabs/resume-medis/consts.ts:3`
  - `'2026-11-30T08:05'` — `rekam-medis/tabs/riwayat-kunjungan/consts.ts:6`
  - `'08 November 1965 · Masuk: 12/07/2026 08:56:21'` — `assesment-awal/scrollable-tab/peresepan-hd.tsx:100`
  - **Masalah**: minimal 8 format tanggal berbeda tersebar di data & rendering → tampilan tidak konsisten dan parsing rawan gagal.
  - **Fix**: satu helper `formatTanggal()` + seragamkan data mock (atau parse lalu format saat render).

- [ ] `app/lib/utils.ts:12-17` — `formatSegment()` & penggunaan `'-'` sebagai placeholder di banyak file (`pasien-header.tsx:32,56,58`, `table.tsx:206,208`, dst.)
  - **Masalah**: placeholder `'-'` literal di puluhan tempat.
  - **Fix**: `const EMPTY_PLACEHOLDER = '-'` / `EMPTY_TEXT`.

- [ ] Mata uang hardcode: `tarifRs: 'Rp 485.000'` / `tarifInaCbg: 'Rp 40.000'` — `rekam-medis/tabs/resume-medis/consts.ts:81-82` dan `rekam-medis/tabs/riwayat-kunjungan/consts.ts:184-185`
  - **Masalah**: string Rupiah manual (tanpa `Intl.NumberFormat`) + angka contoh.
  - **Fix**: format `new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })` dan ambil nilai dari API.

### 6d. Data mock landing page & dashboard

- [ ] `app/index.tsx:52-181` — `const MOCK_PATIENTS: MockPatientRow[] = [...]` (10 pasien: RM `135157`–`135169`, alamat Sleman, catatan dokter, label `PRIORITAS`/`BELUM TRIASE`)
  - **Masalah**: data pasien contoh di halaman publik (`/`) — bisa disalahartikan sebagai data asli; juga `:44-50` `SUMMARY_CARDS` berisi `dr. Ahmad Fauzi Sp.PD`, `'26 Nov 2026'`, masa berlaku STR/SIP contoh.
  - **Fix**: pisahkan ke `app/modules/landing/mock.ts` + beri tanda "demo" / `import.meta.env.DEV`.

- [ ] `app/modules/dashboard/pages/index-page.tsx:20-82` — `summaryItems` (`'128'`, `'+12,2%'`, `'96'`, `'32'`, `'14'`), `weeklyVisits`, `doctorSchedules` (`dr. Ahmad Fauzi, Sp.PD`, `dr. Siti Rahma, Sp.A`, …), `recentPatients` (`RM-001245`…)
  - **Masalah**: dashboard utama **100% angka & nama contoh** — tidak ada data real; angka persentase (`+12,2%`, `6,8%`, `790 kunjungan` di `:175,179`) tidak pernah berubah.
  - **Fix**: sambungkan ke endpoint dashboard, atau tampilkan placeholder jelas "belum terhubung".

- [ ] `app/modules/dashboard/pages/index-page.tsx:175,179` — `790 kunjungan` / `6,8% dari minggu lalu`
  - **Masalah**: angka ringkasan hardcoded di JSX (bahkan tidak di array data).
  - **Fix**: hitung dari `weeklyVisits` atau ambil dari API.

- [ ] `app/components/shared/app-sidebar.tsx:39-56` — `iconByMenuPrefix` (`DASH`, `REG`, `APO`, `MED`, `PEN`, `SYS`, `FRO`) & `iconByMenuImage` (`dashboard`, `registration`, `medical`, `laboratory`, `settings`, `report`)
  - **Masalah**: mapping prefix ID menu & nama ikon hardcode — menu baru dari backend tidak punya ikon (fallback `FolderIcon`/`FileTextIcon`).
  - **Fix**: konfigurasi map yang bisa ditambah tanpa edit komponen, atau kirim field icon dari backend.

- [ ] `app/components/shared/app-sidebar.tsx:105-116` — `secondaryItems` (`url: '/dashboard'`, `url: '/ganti_password'`)
  - **Masalah**: route hardcode di komponen (juga `nav-user.tsx:51,92`, `index.tsx:623,645`, `error-page.tsx:75`, dll — ~25 kemunculan literal `'/dashboard...'`, `'/login'`).
  - **Fix**: `ROUTES = { login: '/login', dashboard: '/dashboard', gantiPassword: '/ganti_password', pasienList: '/dashboard/pasien/list' }`.

- [ ] `app/modules/dashboard/layouts/dashboard-layout.tsx:10` — `pathname.split('/').filter((path) => path !== '' && path !== 'dashboard')`
  - **Masalah**: segment `'dashboard'` hardcode (magic string) — ganti prefix route harus edit kode.
  - **Fix**: konstanta `ROUTE_PREFIX = 'dashboard'`.

- [ ] `app/components/shared/nav-main.tsx:39` / `nav-secondary.tsx:21` — `if (url.startsWith('http'))`
  - **Masalah**: deteksi URL eksternal via string literal.
  - **Fix**: helper `isExternalUrl()`.

### 6e. Debug & kode mati

- [ ] `app/root.tsx:35,37` — `{/* <CurrentUserDebug /> */}` dan `{/* <ReactQueryDevtools initialIsOpen={true} /> */}`
  - **Masalah**: komponen debug dikomentari manual (bukan lewat env) — developer lain bisa lupa menonaktifkan saat test.
  - **Fix**: gate dengan `import.meta.env.DEV` / `VITE_DEBUG`.

- [ ] `app/components/debug/current-user-debug.tsx:55-100` — daftar route hardcode (`'/dashboard/pasien/:pasien_id/rekam_medis'`, `'/dashboard/pasien/:pasien_id/surat'`, …)
  - **Masalah**: duplikasi sumber kebenaran route (harusnya dari `routes.ts`).
  - **Fix**: impor dari `routes.ts` / konstanta.

- [ ] `app/components/shared/team-switcher.tsx:60,81` — label `Teams` / `Add team`
  - **Masalah**: komponen shadcn contoh (bahasa Inggris) — kemungkinan tidak terpakai, tapi masih di bundle bila diimpor.
  - **Fix**: hapus bila tidak dipakai.

- [ ] `app/app.css:1-13` — `@import 'tw-animate-css'` & `@import 'shadcn/tailwind.css'` & `@import '@fontsource-variable/inter'` **diulang 4×**
  - **Masalah**: duplikasi import (konsekuensi copy-paste) → build lebih lambat, risiko konflik.
  - **Fix**: sisakan satu set import.

- [ ] `app/app.css:96,183` — `--font-sans: Outfit, sans-serif` sementara `:4,7,10` mengimpor font `plus-jakarta-sans` & `inter`
  - **Masalah**: font `Outfit` dideklarasikan tapi tidak diimpor → jatuh ke fallback, inkonsisten dengan font yang di-bundle.
  - **Fix**: samakan deklarasi dengan font yang benar-benar diimpor.

---

## Ringkasan saran perbaikan (urutan eksekusi)

1. **Amankan data**: hapus semua fallback ID (`'041100002794'`, `'051000006514201311182042'`, `'122600008679202612111002'`) dan jadikan param wajib + error state.
2. **Putuskan mock**: bungkus semua `fetch-data.ts` / `consts.ts` / `mock-data.ts` dengan flag `VITE_USE_MOCK` + badge "DATA CONTOH", atau sambungkan ke API.
3. **Pusatkan konstanta**: `app/lib/constants.ts` (roles, status, poli ID, route, aset, branding) + `app/lib/endpoints.ts` + `app/lib/dates.ts`.
4. **Rapikan env**: buat `.env.example`, tambahkan `VITE_LOGIN_WITH_CHAPTCHA` ke Dockerfile, perbaiki logika `VITE_LOGGER_ACTIVE`, rename env typo `CHAPTCHA`.
5. **Selaraskan dokumentasi**: perbarui `docs.md` (route, env, `apiInternal` → `api`, redirect role) dan `README.md`.

---

### Catatan asli `todo.md` (dipertahankan dari file sebelumnya)

```
nav Utama
+asesmen awal

- prosedur & diagnose
- penunjang
  +obat
  +Tindakan
  +lab & radiologi

table menu rekam medis
+vital sign

#vital sign : tensi dipisah inputnya diastolic dan sistolic

<!-- lakukan data fetching pada @rsiypdhi_frontend/app/modules/pasien/detail/assesment-awal/ seperti di @rsiypdhi_frontend/app/modules/pasien-old/ assesment awal -->
```
