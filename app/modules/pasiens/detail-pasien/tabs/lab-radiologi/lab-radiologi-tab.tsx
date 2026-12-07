import { FlaskConical, Microscope, ScanLine } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { laboratoriumData, penunjangLainData, radiologiData } from './consts'

export default function LabRadiologiTab() {
    return (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            {/* KOLOM 1: LABORATORIUM */}
            <Card className="flex min-w-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                    <div className="flex items-center gap-2.5">
                        <FlaskConical className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Laboratorium</CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-6 border-emerald-200/80 bg-emerald-50/70 px-2 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100/70"
                    >
                        Cetak Hasil Lab
                    </Button>
                </CardHeader>

                <CardContent className="min-h-0 flex-1 p-2">
                    <div className="rounded-lg border bg-muted/30">
                        <div className="space-y-4 p-3 text-xs leading-relaxed">
                            {laboratoriumData.map((item, index) => (
                                <div key={item.id} className="space-y-1">
                                    <p className="font-semibold text-foreground">
                                        {index + 1}. {item.nama}
                                    </p>
                                    <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                        <li>
                                            <span className="text-foreground">HASIL :</span>
                                            <div className="mt-0.5 space-y-0.5 text-muted-foreground">
                                                {item.hasilLines.map((line) => (
                                                    <p key={line}>{line}</p>
                                                ))}
                                            </div>
                                        </li>
                                        <li>
                                            Dokter : <span className="text-foreground">{item.dokter}</span>
                                        </li>
                                        <li>
                                            Waktu : <span className="text-foreground">{item.waktu}</span>
                                        </li>
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* KOLOM 2: RADIOLOGI */}
            <Card className="flex min-w-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                    <div className="flex items-center gap-2.5">
                        <ScanLine className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Radiologi</CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-6 border-emerald-200/80 bg-emerald-50/70 px-2 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100/70"
                    >
                        Lihat PACS
                    </Button>
                </CardHeader>

                <CardContent className="min-h-0 flex-1 p-2">
                    <div className="space-y-3 rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed">
                        {radiologiData.map((item, index) => (
                            <div key={item.id} className="space-y-1">
                                <p className="font-semibold text-foreground">
                                    {index + 1}. {item.nama}
                                </p>
                                <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                    <li>
                                        <span className="text-foreground">HASIL :</span>
                                        <p className="mt-0.5 text-muted-foreground">{item.hasil}</p>
                                    </li>
                                    <li>
                                        Dokter : <span className="text-foreground">{item.dokter}</span>
                                    </li>
                                    <li>
                                        Radiografer : <span className="text-foreground">{item.radiografer}</span>
                                    </li>
                                    <li>
                                        Waktu : <span className="text-foreground">{item.waktu}</span>
                                    </li>
                                </ul>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* KOLOM 3: PENUNJANG LAIN */}
            <Card className="flex min-w-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                    <div className="flex items-center gap-2.5">
                        <Microscope className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Penunjang Lain</CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-6 bg-background px-2 text-[11px] font-medium text-foreground"
                    >
                        Riwayat Penunjang
                    </Button>
                </CardHeader>

                <CardContent className="min-h-0 flex-1 p-2">
                    <div className="space-y-3 rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed">
                        {penunjangLainData.map((item, index) => (
                            <div key={item.id} className="space-y-1">
                                <p className="font-semibold text-foreground">
                                    {index + 1}. {item.nama}
                                </p>
                                <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                    <li>
                                        <span className="text-foreground">KESIMPULAN :</span>
                                        <p className="mt-0.5 text-muted-foreground">{item.kesimpulan}</p>
                                    </li>
                                    <li>
                                        Dokter Pengirim : <span className="text-foreground">{item.dokterPengirim}</span>
                                    </li>
                                    <li>
                                        Dokter Periksa : <span className="text-foreground">{item.dokterPeriksa}</span>
                                    </li>
                                    <li>
                                        Waktu : <span className="text-foreground">{item.waktu}</span>
                                    </li>
                                </ul>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
