import { FileCheck2 } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Separator } from '~/components/ui/separator'
import { berkasScanData } from './consts'

export default function FileScanTab() {
    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-3 rounded-xl border bg-muted/30 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <div className="flex items-center gap-2">
                        <FileCheck2 className="size-4 shrink-0 text-emerald-700" />
                        <span className="text-sm font-semibold">Berkas Scan Rekam Medis</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            RM: {berkasScanData.noRm}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-[11px]">
                            {berkasScanData.items.length} Berkas
                        </Badge>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {berkasScanData.items.map((item) => (
                        <div
                            key={item.id}
                            className="flex min-w-0 flex-col gap-1.5 rounded-md border bg-background p-3 leading-relaxed"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] font-medium text-emerald-700">
                                    {item.tanggal}
                                </span>
                            </div>
                            <Separator />
                            <p className="font-semibold text-foreground">{item.judul}</p>
                            <p className="text-[11px] text-muted-foreground">{item.deskripsi}</p>
                        </div>
                    ))}
                </div>
            </div>
        </ScrollArea>
    )
}
