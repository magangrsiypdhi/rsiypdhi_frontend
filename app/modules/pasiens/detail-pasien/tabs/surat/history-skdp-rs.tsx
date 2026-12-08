import { CalendarClock, History, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Separator } from '~/components/ui/separator'
import { cn, logFn } from '~/lib/utils'

export type HistorySkdpRsItem = {
    id: string
    noSuratKontrol?: string
    noSep?: string
    poliklinik: string
    dokter: string
    tanggalKontrol: string
    jamKontrol?: string
    tglSuratRujukan: string
    diagnosa: string
    terapi: string
    alasanDirawat: string[]
    status?: string
}

type HistorySkdpRsProps = {
    items?: HistorySkdpRsItem[]
    onRefresh?: () => void | Promise<void>
    onSelectItem?: (item: HistorySkdpRsItem) => void
}

const DEFAULT_HISTORY_SKDP_RS_ITEMS: HistorySkdpRsItem[] = [
    {
        id: 'history-skdp-rs-1',
        noSuratKontrol: '0179R0081226V003711',
        noSep: '0179R0081226V003711',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '12/07/2026',
        jamKontrol: '09:21:03',
        tglSuratRujukan: '12/07/2026',
        diagnosa: 'DMT2 uncontrolled (), HT sekunder (), OA genu S ()',
        terapi: 'R/PIOGLITAZONE 30MG TABLET, Jumlah: 31\n1x1,\n----------------------------------------',
        alasanDirawat: ['1. Stabilisasi Penyakit', '2.', '3.'],
        status: 'Tercatat',
    },
    {
        id: 'history-skdp-rs-2',
        noSuratKontrol: '0179R0081226V003108',
        noSep: '0179R0081226V003108',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '14/06/2026',
        jamKontrol: '08:50:12',
        tglSuratRujukan: '10/06/2026',
        diagnosa: 'DMT2 uncontrolled (), HT sekunder ()',
        terapi: 'R/METFORMIN HCL 500MG TAB, Jumlah: 60\n2x1,\nR/AMLODIPINE 5MG TAB, Jumlah: 30\n1x1,\n----------------------------------------',
        alasanDirawat: ['1. Evaluasi respon terapi glikemik & tekanan darah', '2.', '3.'],
        status: 'Selesai',
    },
    {
        id: 'history-skdp-rs-3',
        noSuratKontrol: '0179R0081226V002640',
        noSep: '0179R0081226V002640',
        poliklinik: 'KLINIK JANTUNG & PEMBULUH DARAH',
        dokter: 'dr. BUDI SANTOSO, Sp.JP(K)',
        tanggalKontrol: '22/05/2026',
        jamKontrol: '10:15:00',
        tglSuratRujukan: '15/05/2026',
        diagnosa: 'Hipertensi sekunder, Dyslipidemia',
        terapi: 'R/SIMVASTATIN 20MG TAB, Jumlah: 30\n1x1 malam,\n----------------------------------------',
        alasanDirawat: ['1. Kontrol hasil laboratorium lipid & EKG', '2.', '3.'],
        status: 'Selesai',
    },
    {
        id: 'history-skdp-rs-4',
        noSuratKontrol: '0179R0081226V002019',
        noSep: '0179R0081226V002019',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '18/04/2026',
        jamKontrol: '09:05:45',
        tglSuratRujukan: '12/04/2026',
        diagnosa: 'OA genu S (), HT sekunder ()',
        terapi: 'R/MELOXICAM 15MG TAB, Jumlah: 10\n1x1 sesudah makan,\nR/OMEPRAZOLE 20MG CAPS, Jumlah: 20\n1x1 sebelum makan,\n----------------------------------------',
        alasanDirawat: ['1. Evaluasi nyeri sendi lutut kiri', '2. Proteksi mukosa lambung', '3.'],
        status: 'Selesai',
    },
    {
        id: 'history-skdp-rs-5',
        noSuratKontrol: '0179R0081226V001532',
        noSep: '0179R0081226V001532',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '10/03/2026',
        jamKontrol: '11:00:18',
        tglSuratRujukan: '05/03/2026',
        diagnosa: 'DMT2 uncontrolled (), Hipertensi sekunder',
        terapi: 'R/GLIMEPIRIDE 2MG TAB, Jumlah: 30\n1x1 pagi,\n----------------------------------------',
        alasanDirawat: ['1. Penyesuaian dosis obat antidiabetes oral', '2.', '3.'],
        status: 'Selesai',
    },
]

export default function HistorySkdpRs({
    items = DEFAULT_HISTORY_SKDP_RS_ITEMS,
    onRefresh,
    onSelectItem,
}: HistorySkdpRsProps = {}) {
    const [isRefreshing, setIsRefreshing] = useState(false)

    async function handleRefresh() {
        logFn()({ action: 'refresh_history_skdp_rs', totalItems: items.length })
        if (!onRefresh) return
        try {
            setIsRefreshing(true)
            await onRefresh()
        } finally {
            setIsRefreshing(false)
        }
    }

    return (
        <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
            <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-2">
                    <History className="size-4 text-emerald-700" />
                    <div>
                        <CardTitle className="text-sm font-semibold">History SKDP RS</CardTitle>
                        <CardDescription className="text-[11px]">
                            Riwayat data SKDP RS pasien (read-only)
                        </CardDescription>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Badge
                        variant="outline"
                        className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                    >
                        {items.length} Data
                    </Badge>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="h-7 gap-1.5 px-2.5 text-xs font-medium text-emerald-700"
                    >
                        <RefreshCw className={cn('size-3.5', isRefreshing && 'animate-spin')} />
                        Refresh
                    </Button>
                </div>
            </CardHeader>

            <ScrollArea className="min-h-0 flex-1">
                <CardContent className="p-3 text-xs">
                    {items.length > 0 ? (
                        <ul className="divide-y rounded-lg border">
                            {items.map((item) => (
                                <li
                                    key={item.id}
                                    onClick={() => onSelectItem?.(item)}
                                    className={cn(
                                        'space-y-2 p-3 transition-colors',
                                        onSelectItem && 'cursor-pointer hover:bg-muted/40',
                                    )}
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-semibold text-foreground">
                                                {item.poliklinik} · {item.dokter}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                                <span className="inline-flex items-center gap-1">
                                                    <CalendarClock className="size-3 text-emerald-700" />
                                                    Kontrol: {item.tanggalKontrol}
                                                    {item.jamKontrol ? ` (${item.jamKontrol})` : ''}
                                                </span>
                                                <span>·</span>
                                                <span>Tgl Surat Rujukan: {item.tglSuratRujukan}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {item.noSep && (
                                                <Badge
                                                    variant="outline"
                                                    className="font-mono text-[11px] text-emerald-700"
                                                >
                                                    SEP: {item.noSep}
                                                </Badge>
                                            )}
                                            {item.status && (
                                                <Badge variant="outline" className="text-[11px] text-emerald-700">
                                                    {item.status}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    <Separator />

                                    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <div className="space-y-0.5">
                                            <dt className="text-[11px] font-semibold text-muted-foreground">
                                                Diagnosa
                                            </dt>
                                            <dd className="whitespace-pre-line text-xs text-foreground">
                                                {item.diagnosa || '-'}
                                            </dd>
                                        </div>

                                        <div className="space-y-0.5">
                                            <dt className="text-[11px] font-semibold text-muted-foreground">
                                                Alasan Masih Dirawat
                                            </dt>
                                            <dd className="space-y-0.5 text-xs text-foreground">
                                                {item.alasanDirawat.length > 0 ? (
                                                    item.alasanDirawat.map((alasan, idx) => (
                                                        <div key={`${item.id}-alasan-${idx}`}>{alasan || '-'}</div>
                                                    ))
                                                ) : (
                                                    <span>-</span>
                                                )}
                                            </dd>
                                        </div>

                                        <div className="space-y-0.5 sm:col-span-2">
                                            <dt className="text-[11px] font-semibold text-muted-foreground">Terapi</dt>
                                            <dd className="whitespace-pre-line font-mono text-[11px] leading-relaxed text-foreground">
                                                {item.terapi || '-'}
                                            </dd>
                                        </div>
                                    </dl>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="rounded-lg border py-8 text-center text-xs text-muted-foreground">
                            Tidak ada data History SKDP RS untuk ditampilkan.
                        </div>
                    )}
                </CardContent>
            </ScrollArea>
        </Card>
    )
}
