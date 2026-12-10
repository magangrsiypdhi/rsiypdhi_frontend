import { ShieldCheck } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Separator } from '~/components/ui/separator'
import { iCareBpjsData } from './consts'

export default function ICareBpjsTab() {
    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-3 rounded-xl border bg-muted/30 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="size-4 shrink-0 text-emerald-700" />
                        <span className="text-sm font-semibold">Riwayat Pelayanan BPJS Kesehatan (iCare JKN)</span>
                    </div>
                    <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                        {iCareBpjsData.penjamin}
                    </Badge>
                </div>

                <div className="space-y-2 rounded-md border bg-background p-3 leading-relaxed">
                    <p className="font-semibold text-emerald-700">Penjamin: {iCareBpjsData.penjamin}</p>
                    <Separator />
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <p className="text-muted-foreground">
                            No. Kartu JKN:{' '}
                            <span className="font-mono font-medium text-foreground">{iCareBpjsData.noKartuJkn}</span>
                        </p>
                        <p className="text-muted-foreground">
                            Kode BPJS DPJP:{' '}
                            <span className="font-mono font-medium text-foreground">{iCareBpjsData.kodeBpjsDpjp}</span>
                        </p>
                    </div>
                </div>
            </div>
        </ScrollArea>
    )
}
