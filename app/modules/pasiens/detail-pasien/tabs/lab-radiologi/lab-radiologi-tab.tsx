import { FlaskConical, Microscope, ScanLine } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Separator } from '~/components/ui/separator'
import { laboratoriumData, penunjangLainData, radiologiData } from './consts'

export default function LabRadiologiTab() {
    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="grid grid-cols-1 gap-3 text-xs lg:grid-cols-3">
                {/* KOLOM 1: LABORATORIUM */}
                <div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/30 p-3">
                    <div className="flex items-center justify-between gap-2 pb-1">
                        <div className="flex items-center gap-2">
                            <FlaskConical className="size-4 shrink-0 text-emerald-700" />
                            <span className="text-sm font-semibold">Laboratorium</span>
                            <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                {laboratoriumData.length}
                            </Badge>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => window.print()}
                            className="h-7 bg-background px-2.5 text-[11px] font-medium text-emerald-700"
                        >
                            Cetak Hasil Lab
                        </Button>
                    </div>

                    <div className="space-y-3 rounded-md border bg-background p-3 leading-relaxed">
                        {laboratoriumData.map((item, index) => (
                            <div key={item.id} className="space-y-1.5">
                                {index > 0 && <Separator className="my-2.5" />}
                                <p className="font-semibold text-foreground">
                                    {index + 1}. {item.nama}
                                </p>
                                <div className="space-y-1 text-[11px] text-muted-foreground">
                                    <div>
                                        <span className="font-semibold text-foreground">HASIL: </span>
                                        <div className="mt-0.5 space-y-0.5 font-mono text-[11px] text-foreground">
                                            {item.hasilLines.map((line) => (
                                                <p key={line}>{line}</p>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 gap-1 pt-0.5 sm:grid-cols-2">
                                        <p>
                                            Dokter: <span className="font-medium text-foreground">{item.dokter}</span>
                                        </p>
                                        <p>
                                            Waktu: <span className="font-medium text-foreground">{item.waktu}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* KOLOM 2: RADIOLOGI */}
                <div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/30 p-3">
                    <div className="flex items-center justify-between gap-2 pb-1">
                        <div className="flex items-center gap-2">
                            <ScanLine className="size-4 shrink-0 text-emerald-700" />
                            <span className="text-sm font-semibold">Radiologi</span>
                            <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                {radiologiData.length}
                            </Badge>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            className="h-7 bg-background px-2.5 text-[11px] font-medium text-emerald-700"
                        >
                            Lihat PACS
                        </Button>
                    </div>

                    <div className="space-y-3 rounded-md border bg-background p-3 leading-relaxed">
                        {radiologiData.map((item, index) => (
                            <div key={item.id} className="space-y-1.5">
                                {index > 0 && <Separator className="my-2.5" />}
                                <p className="font-semibold text-foreground">
                                    {index + 1}. {item.nama}
                                </p>
                                <div className="space-y-1 text-[11px] text-muted-foreground">
                                    <div>
                                        <span className="font-semibold text-foreground">HASIL: </span>
                                        <p className="mt-0.5 whitespace-pre-line text-foreground">{item.hasil}</p>
                                    </div>
                                    <p>
                                        Dokter: <span className="font-medium text-foreground">{item.dokter}</span>
                                    </p>
                                    <p>
                                        Radiografer:{' '}
                                        <span className="font-medium text-foreground">{item.radiografer}</span>
                                    </p>
                                    <p>
                                        Waktu: <span className="font-medium text-foreground">{item.waktu}</span>
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* KOLOM 3: PENUNJANG LAIN */}
                <div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/30 p-3">
                    <div className="flex items-center justify-between gap-2 pb-1">
                        <div className="flex items-center gap-2">
                            <Microscope className="size-4 shrink-0 text-emerald-700" />
                            <span className="text-sm font-semibold">Penunjang Lain</span>
                            <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                {penunjangLainData.length}
                            </Badge>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            className="h-7 bg-background px-2.5 text-[11px] font-medium text-foreground"
                        >
                            Riwayat Penunjang
                        </Button>
                    </div>

                    <div className="space-y-3 rounded-md border bg-background p-3 leading-relaxed">
                        {penunjangLainData.map((item, index) => (
                            <div key={item.id} className="space-y-1.5">
                                {index > 0 && <Separator className="my-2.5" />}
                                <p className="font-semibold text-foreground">
                                    {index + 1}. {item.nama}
                                </p>
                                <div className="space-y-1 text-[11px] text-muted-foreground">
                                    <div>
                                        <span className="font-semibold text-foreground">KESIMPULAN: </span>
                                        <p className="mt-0.5 whitespace-pre-line text-foreground">{item.kesimpulan}</p>
                                    </div>
                                    <p>
                                        Dokter Pengirim:{' '}
                                        <span className="font-medium text-foreground">{item.dokterPengirim}</span>
                                    </p>
                                    <p>
                                        Dokter Periksa:{' '}
                                        <span className="font-medium text-foreground">{item.dokterPeriksa}</span>
                                    </p>
                                    <p>
                                        Waktu: <span className="font-medium text-foreground">{item.waktu}</span>
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </ScrollArea>
    )
}
