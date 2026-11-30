import { BedDoubleIcon, ChartBarIcon, StethoscopeIcon, UsersIcon } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'

const summaryItems = [
    {
        title: 'Pasien Hari Ini',
        value: '—',
        description: 'Belum ada data kunjungan',
        icon: UsersIcon,
    },
    {
        title: 'Rawat Jalan',
        value: '—',
        description: 'Belum ada data poliklinik',
        icon: StethoscopeIcon,
    },
    {
        title: 'Rawat Inap',
        value: '—',
        description: 'Belum ada data bangsal',
        icon: BedDoubleIcon,
    },
]

function DashboardIndexPage() {
    return (
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
                <p className="text-sm text-muted-foreground">Ringkasan operasional SIMRS RSIY PDHI.</p>
            </div>

            <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                {summaryItems.map((item) => {
                    const Icon = item.icon

                    return (
                        <Card key={item.title}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {item.title}
                                </CardTitle>
                                <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                    <Icon className="size-4" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-semibold">{item.value}</div>
                                <p className="text-xs text-muted-foreground">{item.description}</p>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>

            <Card className="flex flex-1 flex-col">
                <CardHeader className="flex flex-row items-start justify-between">
                    <div className="flex flex-col gap-1">
                        <CardTitle>Ringkasan Aktivitas</CardTitle>
                        <CardDescription>Pantau aktivitas layanan rumah sakit dari sini.</CardDescription>
                    </div>
                    <Badge variant="secondary">Hari ini</Badge>
                </CardHeader>
                <CardContent className="flex flex-1">
                    <div className="grid min-h-[360px] flex-1 place-items-center rounded-lg border border-dashed bg-muted/30">
                        <div className="flex flex-col items-center gap-2 text-center">
                            <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <ChartBarIcon className="size-5" />
                            </div>
                            <p className="text-sm font-medium">Belum ada data aktivitas</p>
                            <p className="max-w-xs text-xs text-muted-foreground">
                                Data ringkasan akan tampil di sini setelah layanan mulai digunakan.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default DashboardIndexPage
