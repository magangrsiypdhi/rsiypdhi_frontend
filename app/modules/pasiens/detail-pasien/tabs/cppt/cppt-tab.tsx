import { FileText } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { cn } from '~/lib/utils'
import { cpptData } from './consts'

export default function CpptTab() {
    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="flex flex-row items-center gap-2.5 px-3 py-2.5">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <CardTitle className="text-sm font-semibold">Catatan Perkembangan Pasien Terintegrasi (CPPT)</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 p-3">
                {cpptData.map((item) => (
                    <div key={item.id} className="space-y-2 rounded-lg border p-3 text-xs leading-relaxed">
                        <div className="flex items-center justify-between gap-2">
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
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{item.waktu}</span>
                        </div>

                        <div className="space-y-0.5 text-foreground">
                            <p>
                                <span className="font-medium">S:</span> {item.soap.s}
                            </p>
                            <p>
                                <span className="font-medium">O:</span> {item.soap.o}
                            </p>
                            <p>
                                <span className="font-medium">A:</span> {item.soap.a}
                            </p>
                            <p>
                                <span className="font-medium">P:</span> {item.soap.p}
                            </p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
