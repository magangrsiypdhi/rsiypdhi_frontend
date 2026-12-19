# RSIY PDHI Frontend

Dokumentasi singkat frontend SIMRS RSIY PDHI.

## Teknologi

- React 19 + TypeScript
- React Router v8 (SPA, client-side loaders)
- Vite 8
- Tailwind CSS v4
- shadcn/ui (`base-vega` style) + Base UI
- TanStack Query
- TanStack Table v9
- TanStack Form
- Axios
- Zustand
- date-fns
- lucide-react

## Kebutuhan

- Node.js 22+
- pnpm
- Backend Laravel berjalan (lihat `APP_URL` di backend, default dev: `http://test.mydomain.com:8000`)

## Setup

```bash
pnpm install
pnpm dev
```

Aplikasi berjalan di `http://test.mydomain.com:5173`. hCaptcha menolak `localhost`/`127.0.0.1`, jadi tambahkan hosts entry berikut bila belum ada:

```text
127.0.0.1 test.mydomain.com
```

Saat `pnpm dev`, permintaan halaman dari `localhost:5173` otomatis diarahkan (302) ke `http://test.mydomain.com:5173` agar origin, cookie, dan CORS konsisten.

### Environment Variables

| Variable                  | Keterangan                                              |
| ------------------------- | ------------------------------------------------------- |
| `PORT`                    | Port dev server (opsional)                              |
| `VITE_BACKEND_URL`        | Base URL backend, mis. `http://test.mydomain.com:8000`  |
| `VITE_FRONTEND_URL`       | Base URL frontend, mis. `http://test.mydomain.com:5173` |
| `VITE_HCAPTCHA_SITE_KEY`  | Site key hCaptcha                                       |
| `VITE_LOGGER_ACTIVE`      | `true` untuk menampilkan log request/response           |

## Perintah

```bash
pnpm dev        # jalankan dev server
pnpm typecheck  # react-router typegen + tsc
pnpm build      # build production ke folder build/
pnpm start      # jalankan hasil build
```

## Struktur Project

```
app/
├── components/
│   ├── shared/        # sidebar, nav, team switcher, user menu
│   └── ui/            # komponen shadcn/ui
├── features/
│   ├── auth/          # layout & halaman auth
│   ├── dashboard/     # layout & halaman dashboard
│   ├── landing/       # landing page
│   └── pasiens/       # layout, halaman, store pasien
├── hooks/             # custom hooks
├── lib/               # axios, query client, utils, types
├── app.css            # Tailwind + theme variables
├── root.tsx           # root layout
└── routes.ts          # konfigurasi route
```

## Route

| Path                                         | Halaman                   |
| -------------------------------------------- | ------------------------- |
| `/`                                          | Landing page              |
| `/login`                                     | Login                     |
| `/ganti_password`                            | Ganti password            |
| `/dashboard`                                 | Dashboard                 |
| `/dashboard/pasien/list`                     | Daftar pasien             |
| `/dashboard/pasien/:pasien_id`               | Detail rekam medis pasien |
| `/dashboard/pasien/:pasien_id/tambah_rekam_medis` | Form tambah rekam medis   |
| `/dashboard/pasien/:pasien_id/assesment_awal`     | Asesmen awal rawat jalan  |

Route didefinisikan di `app/routes.ts`.

## API & Data Fetching

- Semua request backend memakai `apiInternal` dari `app/lib/axios.ts`.
- Route guard (`requireRoles`) dijalankan lewat `clientLoader`, sehingga berjalan di browser (SPA).
- `baseURL` diambil dari `VITE_BACKEND_URL`.
- Axios memakai `withCredentials` (Sanctum cookie session).
- Response interceptor mengembalikan body response, sehingga pemanggilan biasanya:
    ```ts
    const response = await apiInternal.get('/api/...')
    const data = response.data
    ```
- Data server memakai TanStack Query (`useQuery` / `useMutation`).
- Menu sidebar diambil dari:
    ```
    GET /api/dashboard/layout/menu_items?formatter=tree
    ```
    Response sudah berbentuk tree dengan field `children`, jadi tidak perlu parsing level lagi.
- Endpoint menu memerlukan sesi login (Sanctum). Daftar menu belum difilter berdasarkan role; middleware role hanya membatasi akses ke endpoint.

## Login & Redirect

- Login mengirim `user_id`, `password`, dan `hcaptcha_token` (hCaptcha).
- Pesan error kredensial dibuat generik oleh backend, jadi frontend cukup menampilkan `message` dari response.
- Setelah login sukses, redirect ditentukan dari `data.roles`:
    - role `dokter` → `/dashboard/pasien/list?lyt=true`
    - role `perawat` → `/dashboard/pasien/135157/assesment_awal`
    - role lain → `/dashboard`
- Status `423` berarti akun terkunci setelah 3 percobaan login gagal.

## Konvensi UI

- Gunakan komponen dari `app/components/ui` (shadcn/ui).
- Gunakan token tema (`bg-background`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-destructive`, dll.), hindari warna hardcoded jika memungkinkan.
- Icon memakai `lucide-react`.
- Import path memakai alias `~/` (contoh `~/components/ui/button`).
- Format kode mengikuti Prettier:
    - single quote
    - tanpa semicolon
    - print width 120
    - indent 4 spasi

## Konvensi State

Untuk halaman dengan banyak state terkait, gunakan satu `useState` berbentuk object:

```tsx
type PageState = {
    loading: boolean
    dialogOpen: boolean
    form: { nama: string; alamat: string }
}

const [state, setState] = useState<PageState>({ ... })

const updateState = (patch: Partial<PageState>) =>
    setState((prev) => ({ ...prev, ...patch }))
```

## Tabel

- Gunakan komponen `Table` dari `app/components/ui/table`.
- Logic tabel (filter, pencarian, kolom) memakai TanStack Table v9 (`useTable`, `tableFeatures`).

## Troubleshooting

### `504 Outdated Optimize Dep`

Vite sedang memakai cache dependency lama. Jalankan:

```bash
rm -rf node_modules/.vite
pnpm dev --force
```

Lalu hard reload browser (Cmd+Shift+R).

### Type error setelah `react-router typegen`

```bash
pnpm typecheck
```

Pastikan tipe/route yang diimpor memang diekspor dari file asalnya.

## Build Version

Saat `pnpm build` selesai, Vite plugin di `vite.config.ts` menulis waktu build ke `app/lib/constants.ts`:

```ts
export const appVersion = '26.11.2026.0814'
```

Format: `DD.MM.YYYY.HHmm`. Nilai `appVersion` dipakai di landing page, login, dan ubah password. Karena versi dihitung saat build, nilai tersebut tidak berubah mengikuti waktu browser.

## Build & Deploy

```bash
pnpm build
pnpm start
```

Aplikasi berjalan dalam mode SPA (`ssr: false` di `react-router.config.ts`). Semua route menggunakan `clientLoader`, sehingga autentikasi dan pengambilan data dijalankan di browser.

Hasil build:

```
build/
├── client/   # index.html + asset static
└── server/   # entry server SPA (menyajikan build/client/index.html)
```

### `Catatan`

Ui masih harus di diskusikan

1. Apakah halaman yang terdapat scroll
   masih sesuai dengan kebutuhan
2. Satu screen harus mengakomodasi kebutuhan semua ui/data yang ditampilkan ui?
