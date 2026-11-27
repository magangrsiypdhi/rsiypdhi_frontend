import { isRouteErrorResponse, Link, useNavigate } from 'react-router'
import { Button } from '~/components/ui/button'

function getErrorInfo(error: unknown) {
    const status = isRouteErrorResponse(error) ? error.status : null

    if (status === 404) {
        return {
            code: '404',
            title: 'Halaman tidak ditemukan',
            description: 'Halaman yang Anda cari mungkin sudah dipindahkan, dihapus, atau alamatnya salah.',
        }
    }

    if (status === 401) {
        return {
            code: '401',
            title: 'Sesi Anda telah berakhir',
            description: 'Silakan masuk kembali untuk melanjutkan.',
        }
    }

    if (status === 403) {
        return {
            code: '403',
            title: 'Akses ditolak',
            description: 'Anda tidak memiliki izin untuk membuka halaman ini. Hubungi administrator jika ini keliru.',
        }
    }

    if (status !== null && status >= 500) {
        return {
            code: String(status),
            title: 'Terjadi kesalahan pada server',
            description: 'Kami tidak dapat memproses permintaan Anda saat ini. Silakan coba beberapa saat lagi.',
        }
    }

    return {
        code: status ? String(status) : 'Error',
        title: 'Terjadi kesalahan',
        description: 'Sesuatu yang tidak terduga terjadi. Silakan muat ulang halaman.',
    }
}

function getDetails(error: unknown): string | null {
    if (isRouteErrorResponse(error)) {
        const data = typeof error.data === 'string' ? error.data : JSON.stringify(error.data, null, 2)

        return `${error.status} ${error.statusText}\n\n${data ?? ''}`.trim()
    }

    if (error instanceof Error) {
        return error.stack ?? error.message
    }

    return error ? String(error) : null
}

export function ErrorPage({ error }: { error: unknown }) {
    const navigate = useNavigate()
    const { code, title, description } = getErrorInfo(error)
    const details = import.meta.env.DEV ? getDetails(error) : null
    const isUnauthorized = code === '401'

    return (
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
            <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Error {code}</p>
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                <p className="max-w-md text-sm text-muted-foreground">{description}</p>
            </div>

            <div className="flex gap-2">
                <Button>
                    <Link to={isUnauthorized ? '/login' : '/dashboard'}>
                        {isUnauthorized ? 'Masuk kembali' : 'Ke Dashboard'}
                    </Link>
                </Button>
                <Button variant="outline" onClick={() => navigate(-1)}>
                    Kembali
                </Button>
            </div>

            {/* {details && (
                <pre className="max-h-56 w-full max-w-xl overflow-auto rounded-md border bg-muted p-3 text-left text-xs whitespace-pre-wrap">
                    {details}
                </pre>
            )} */}
        </main>
    )
}
