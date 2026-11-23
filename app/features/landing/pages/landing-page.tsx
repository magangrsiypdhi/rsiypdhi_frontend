import { HeartPulseIcon, LogInIcon, ShieldCheckIcon, SparklesIcon, StethoscopeIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '~/components/ui/button'

const values = [
    {
        icon: HeartPulseIcon,
        title: 'Pelayanan Islami',
        description: 'Melayani dengan ihsan dan penuh keberkahan.',
    },
    {
        icon: StethoscopeIcon,
        title: 'Tenaga Profesional',
        description: 'Didukung tenaga kesehatan yang kompeten.',
    },
    {
        icon: ShieldCheckIcon,
        title: 'Aman & Nyaman',
        description: 'Fasilitas nyaman untuk proses kesembuhan.',
    },
]

function formatAppVersion(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0')

    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}.${pad(date.getHours())}`
}

function LandingPage() {
    const appVersion = formatAppVersion(new Date())

    return (
        <main className="relative flex h-svh flex-col overflow-hidden bg-background text-foreground">
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -top-32 -left-24 size-80 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-400/10" />
                <div className="absolute -right-24 -bottom-32 size-96 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-400/10" />
            </div>

            <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-10">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-lg shadow-emerald-700/20">
                        <HeartPulseIcon className="size-5" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold tracking-wide">RSIY PDHI</p>
                        <p className="text-xs text-muted-foreground">Rumah Sakit Islam Yogyakarta PDHI</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="hidden rounded-full border border-emerald-700/20 bg-background/70 px-3 py-1 text-xs font-medium text-emerald-800 backdrop-blur sm:inline-flex dark:text-emerald-300">
                        Assalamu&apos;alaikum
                    </span>
                    <Button
                        size="sm"
                        className="bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                        render={<Link to="/login" />}
                    >
                        <LogInIcon className="size-4" />
                        Login
                    </Button>
                </div>
            </header>

            <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-background/70 px-4 py-1.5 text-xs font-medium text-emerald-800 backdrop-blur dark:text-emerald-300">
                    <SparklesIcon className="size-3.5" />
                    Bismillah, layanan kesehatan yang islami
                </span>

                <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl md:text-5xl">
                    Melayani dengan hati,{' '}
                    <span className="text-emerald-700 dark:text-emerald-400">menyembuhkan dengan ilmu.</span>
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-balance text-muted-foreground sm:text-base">
                    RSIY PDHI menghadirkan pelayanan kesehatan yang profesional, ramah, dan bernuansa islami untuk Anda
                    dan keluarga.
                </p>

                <div className="mt-8 grid w-full max-w-3xl grid-cols-3 gap-3 sm:gap-4">
                    {values.map((value) => (
                        <div
                            key={value.title}
                            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card/70 p-3 backdrop-blur sm:p-4"
                        >
                            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-700/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">
                                <value.icon className="size-4.5" />
                            </div>
                            <p className="text-xs font-semibold sm:text-sm">{value.title}</p>
                            <p className="hidden text-xs leading-relaxed text-muted-foreground sm:block">
                                {value.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="relative z-10 flex flex-col items-center justify-between gap-1 px-6 py-4 text-[11px] text-muted-foreground sm:flex-row md:px-10">
                <p>© {new Date().getFullYear()} RSIY PDHI · Semoga Allah memberikan kesembuhan dan keberkahan.</p>
                <p suppressHydrationWarning>Versi {appVersion}</p>
            </footer>
        </main>
    )
}

export default LandingPage
