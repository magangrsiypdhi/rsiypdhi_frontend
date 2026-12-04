import { ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'

const iCareBpjsData = {
    penjamin: 'Belum terdata',
    noKartuJkn: '-',
    kodeBpjsDpjp: '112233',
}

export default function ICareBpjsSection() {
    return (
        <Card className="gap-0 overflow-hidden py-0 shadow-none">
            <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                <ShieldCheck className="size-4 shrink-0 text-emerald-700" />
                <CardTitle className="text-sm font-semibold">Riwayat Pelayanan BPJS Kesehatan (iCare JKN)</CardTitle>
            </CardHeader>

            <CardContent className="p-2">
                <div className="space-y-1 rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed">
                    <p className="font-semibold text-emerald-700">Penjamin: {iCareBpjsData.penjamin}</p>
                    <p className="text-muted-foreground">
                        No. Kartu JKN: <span className="text-foreground">{iCareBpjsData.noKartuJkn}</span>
                    </p>
                    <p className="text-muted-foreground">
                        Kode BPJS DPJP: <span className="font-mono text-foreground">{iCareBpjsData.kodeBpjsDpjp}</span>
                    </p>
                </div>
            </CardContent>
        </Card>
    )
}
