import { FileText } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Separator } from '~/components/ui/separator'
import { cn } from '~/lib/utils'
import { cpptData } from './consts'

export default function CpptTab() {
    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-3 rounded-xl border bg-muted/30 p-3 text-xs">
                <div className="flex items-center justify-between gap-2 pb-1">
                    <div className="flex items-center gap-2">
                        <FileText className="size-4 shrink-0 text-emerald-700" />
                        <span className="text-sm font-semibold">Catatan Perkembangan Pasien Terintegrasi (CPPT)</span>
                    </div>
                    <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                        {cpptData.length} Catatan
                    </Badge>
                </div>

                <div className="space-y-3">
                    {cpptData.map((item) => (
                        <div key={item.id} className="space-y-2 rounded-md border bg-background p-3 leading-relaxed">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'h-5 shrink-0 rounded px-1.5 text-[10px] font-semibold tracking-wide',
                                            item.role === 'DOKTER' ? 'text-emerald-700' : 'text-teal-700',
                                        )}
                                    >
                                        {item.role}
                                    </Badge>
                                    <span className="truncate font-semibold text-foreground">{item.petugas}</span>
                                </div>
                                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                                    {item.waktu}
                                </span>
                            </div>

                            <Separator />

                            <div className="space-y-1 text-foreground">
                                <p>
                                    <span className="font-semibold text-muted-foreground">S:</span> {item.soap.s}
                                </p>
                                <p>
                                    <span className="font-semibold text-muted-foreground">O:</span> {item.soap.o}
                                </p>
                                <p>
                                    <span className="font-semibold text-muted-foreground">A:</span> {item.soap.a}
                                </p>
                                <p>
                                    <span className="font-semibold text-muted-foreground">P:</span> {item.soap.p}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </ScrollArea>
    )
}
