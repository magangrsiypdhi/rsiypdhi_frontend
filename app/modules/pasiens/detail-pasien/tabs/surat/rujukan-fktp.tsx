import { Building2, CalendarClock, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Separator } from '~/components/ui/separator'
import { cn, logFn } from '~/lib/utils'

export type RujukanFktpItem = {
    id: string
    noRujukan?: string
    noSep?: string
    asalFktp: string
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

type RujukanFktpListP = {
    items?: RujukanFktpItem[]
    onRefresh?: () => void | Promise<void>
    onSelectItem?: (item: RujukanFktpItem) => void
}

const DEFAULT_RUJUKAN_FKTP_ITEMS: RujukanFktpItem[] = [
    {
        id: 'rujukan-fktp-1',
        noRujukan: '017900010726P001248',
        noSep: '0179R0081226V003711',
        asalFktp: 'PUSKESMAS KALASAN',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '12/07/2026',
        jamKontrol: '09:21:03',
        tglSuratRujukan: '12/07/2026',
        diagnosa: 'DMT2 uncontrolled (), HT sekunder (), OA genu S ()',
        terapi: 'R/PIOGLITAZONE 30MG TABLET, Jumlah: 31\n1x1,\n----------------------------------------',
        alasanDirawat: ['1. Stabilisasi Penyakit', '2.', '3.'],
        status: 'Aktif',
    },
    {
        id: 'rujukan-fktp-2',
        noRujukan: '017900020626P000914',
        noSep: '0179R0081226V003108',
        asalFktp: 'KLINIK PRATAMA SEHAT SENTOSA',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '14/06/2026',
        jamKontrol: '08:40:15',
        tglSuratRujukan: '10/06/2026',
        diagnosa: 'DMT2 uncontrolled (), HT sekunder ()',
        terapi: 'R/METFORMIN HCL 500MG TAB, Jumlah: 60\n2x1,\nR/AMLODIPINE 5MG TAB, Jumlah: 30\n1x1,\n----------------------------------------',
        alasanDirawat: ['1. Tatalaksana lanjutan gula darah & tekanan darah', '2.', '3.'],
        status: 'Terpakai',
    },
    {
        id: 'rujukan-fktp-3',
        noRujukan: '017900010526P000772',
        noSep: '0179R0081226V002640',
        asalFktp: 'PUSKESMAS KALASAN',
        poliklinik: 'KLINIK JANTUNG & PEMBULUH DARAH',
        dokter: 'dr. BUDI SANTOSO, Sp.JP(K)',
        tanggalKontrol: '22/05/2026',
        jamKontrol: '10:10:00',
        tglSuratRujukan: '15/05/2026',
        diagnosa: 'Hipertensi sekunder, Dyslipidemia',
        terapi: 'R/SIMVASTATIN 20MG TAB, Jumlah: 30\n1x1 malam,\n----------------------------------------',
        alasanDirawat: ['1. Evaluasi risiko kardiovaskular lanjutan', '2.', '3.'],
        status: 'Terpakai',
    },
    {
        id: 'rujukan-fktp-4',
        noRujukan: '017900030426P000519',
        noSep: '0179R0081226V002019',
        asalFktp: 'PUSKESMAS BERBAH',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '18/04/2026',
        jamKontrol: '09:30:25',
        tglSuratRujukan: '12/04/2026',
        diagnosa: 'OA genu S (), HT sekunder ()',
        terapi: 'R/MELOXICAM 15MG TAB, Jumlah: 10\n1x1 sesudah makan,\n----------------------------------------',
        alasanDirawat: ['1. Konsultasi nyeri lutut kronis di FKTL', '2.', '3.'],
        status: 'Selesai',
    },
    {
        id: 'rujukan-fktp-5',
        noRujukan: '017900010326P000308',
        noSep: '0179R0081226V001532',
        asalFktp: 'PUSKESMAS KALASAN',
        poliklinik: 'KLINIK PENYAKIT DALAM',
        dokter: 'dr. ANDRI RAIS, Sp.PD',
        tanggalKontrol: '10/03/2026',
        jamKontrol: '10:55:10',
        tglSuratRujukan: '05/03/2026',
        diagnosa: 'DMT2 uncontrolled (), Hipertensi sekunder',
        terapi: 'R/GLIMEPIRIDE 2MG TAB, Jumlah: 30\n1x1 pagi,\n----------------------------------------',
        alasanDirawat: ['1. Optimalisasi terapi diabetes melitus tipe 2', '2.', '3.'],
        status: 'Selesai',
    },
]

export default function RujukanFktp({
    items = DEFAULT_RUJUKAN_FKTP_ITEMS,
    onRefresh,
    onSelectItem,
}: RujukanFktpListP = {}) {
    const [isRefreshing, setIsRefreshing] = useState(false)

    async function handleRefresh() {
        logFn()({ action: 'refresh_rujukan_fktp', totalItems: items.length })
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
                    <Building2 className="size-4 text-emerald-700" />
                    <div>
                        <CardTitle className="text-sm font-semibold">Rujukan FKTP</CardTitle>
                        <CardDescription className="text-[11px]">
                            Daftar data rujukan FKTP pasien (read-only)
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
                                            <p className="text-[11px] font-medium text-muted-foreground">
                                                Asal FKTP: {item.asalFktp}
                                                {item.noRujukan ? ` · No. Rujukan: ${item.noRujukan}` : ''}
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
                            Tidak ada data Rujukan FKTP untuk ditampilkan.
                        </div>
                    )}
                </CardContent>
            </ScrollArea>
        </Card>
    )
}
