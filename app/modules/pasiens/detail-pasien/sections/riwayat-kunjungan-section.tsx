import { format } from 'date-fns'
import { History } from 'lucide-react'
import { Fragment, useState } from 'react'

import { Badge } from '~/components/ui/badge'
import { Card, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Field, FieldLabel } from '~/components/ui/field'
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemSeparator,
    ItemTitle,
} from '~/components/ui/item'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

type VisitType = 'RI' | 'RJ' | 'UGD'

type Visit = {
    id: string
    visitedAt: string
    unit: string
    doctor: string
    number: string
    type: VisitType
    isMyDoctor?: boolean
}

const visits: Visit[] = [
    {
        id: '1',
        visitedAt: '2026-11-30T08:05',
        unit: 'Poli Penyakit Dalam',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RJ-20261130-0014',
        type: 'RJ',
        isMyDoctor: true,
    },
    {
        id: '2',
        visitedAt: '2026-10-12T09:15',
        unit: 'Poli Umum',
        doctor: 'dr. Sinta Maharani',
        number: 'RJ-20261012-0089',
        type: 'RJ',
    },
    {
        id: '3',
        visitedAt: '2026-07-18T14:30',
        unit: 'Bangsal Cempaka 3B',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RI-20260718-0005',
        type: 'RI',
        isMyDoctor: true,
    },
    {
        id: '4',
        visitedAt: '2026-07-18T11:10',
        unit: 'UGD',
        doctor: 'dr. Reza Mahendra',
        number: 'RJ-20260718-0002',
        type: 'UGD',
    },
    {
        id: '5',
        visitedAt: '2026-06-05T10:20',
        unit: 'Poli Jantung dan Pembuluh Darah',
        doctor: 'dr. Budi Santoso, Sp.JP',
        number: 'RJ-20260605-0031',
        type: 'RJ',
    },
    {
        id: '6',
        visitedAt: '2026-04-22T13:00',
        unit: 'Poli Penyakit Dalam',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RJ-20260422-0040',
        type: 'RJ',
        isMyDoctor: true,
    },
    {
        id: '7',
        visitedAt: '2026-03-14T08:45',
        unit: 'Poli Mata',
        doctor: 'dr. Nadia Kusuma, Sp.M',
        number: 'RJ-20260314-0019',
        type: 'RJ',
    },
    {
        id: '8',
        visitedAt: '2026-02-09T16:20',
        unit: 'UGD',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RJ-20260209-0007',
        type: 'UGD',
        isMyDoctor: true,
    },
    {
        id: '9',
        visitedAt: '2026-02-09T18:05',
        unit: 'Bangsal Melati 2A',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RI-20260209-0003',
        type: 'RI',
        isMyDoctor: true,
    },
    {
        id: '10',
        visitedAt: '2026-01-21T09:50',
        unit: 'Poli Paru',
        doctor: 'dr. Agung Pratama, Sp.P',
        number: 'RJ-20260121-0024',
        type: 'RJ',
    },
]

const legend = [
    { label: 'RI', className: 'bg-emerald-500 border-emerald-500' },
    { label: 'RJ', className: 'bg-background border-border' },
    { label: 'UGD', className: 'bg-red-500 border-red-500' },
    { label: 'Dokter Aktif', className: 'bg-amber-400 border-amber-400' },
]

const stripe: Record<VisitType, string> = {
    RI: 'border-l-emerald-500',
    RJ: 'border-l-transparent',
    UGD: 'border-l-red-500',
}

export function RiwayatKunjunganSection() {
    const [onlyMine, setOnlyMine] = useState(false)
    const data = onlyMine ? visits.filter((v) => v.isMyDoctor) : visits

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden bg-muted/30 py-0 shadow-none">
            {/* Header */}
            <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2">
                <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
                    <History className="size-4 shrink-0 font-semibold text-muted-foreground" />
                    <span className="font-semibold">Riwayat Kunjungan</span>
                </CardTitle>

                <Field orientation="horizontal" className="w-auto items-center gap-1.5">
                    <Checkbox
                        id="dokter-saya"
                        checked={onlyMine}
                        onCheckedChange={(v) => setOnlyMine(v === true)}
                        className="cursor-pointer"
                    />
                    <FieldLabel htmlFor="dokter-saya" className="w-auto cursor-pointer select-none text-xs font-normal">
                        Dokter Saya
                    </FieldLabel>
                </Field>
            </CardHeader>

            {/* Legend */}
            <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-xs">
                {legend.map((l) => (
                    <span key={l.label} className="flex items-center gap-1">
                        <span className={cn('size-3 rounded-[3px] border', l.className)} />
                        {l.label}
                    </span>
                ))}
            </div>

            {/* Kepala kolom */}
            <div className="flex shrink-0 items-center justify-between border-y px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <span>Tanggal / Unit</span>
                <span>Rawat</span>
            </div>

            {/* Daftar */}
            <ScrollArea className="min-h-0 flex-1">
                <ItemGroup className="gap-0">
                    {data.map((v, i) => (
                        <Fragment key={v.id}>
                            <Item
                                variant="default"
                                size="xs"
                                className={cn(
                                    'items-start rounded-none border-0 border-l-2 px-3 py-2',
                                    stripe[v.type],
                                    v.isMyDoctor && 'bg-amber-50/70',
                                )}
                            >
                                <ItemContent className="gap-0.5">
                                    <span className="text-[11px] text-muted-foreground underline underline-offset-2">
                                        {format(new Date(v.visitedAt), 'yyyy-MM-dd HH:mm')}
                                    </span>
                                    <ItemTitle>{v.unit}</ItemTitle>
                                    <ItemDescription>{v.doctor}</ItemDescription>
                                </ItemContent>

                                <ItemActions>
                                    <Badge variant="secondary" className="h-5 px-2 text-[10px]">
                                        {v.number.split('-')[0]}
                                    </Badge>
                                </ItemActions>
                            </Item>
                            {i < data.length - 1 && <ItemSeparator className="my-0" />}
                        </Fragment>
                    ))}

                    {data.length === 0 && (
                        <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                            Belum ada kunjungan dari dokter Anda.
                        </p>
                    )}
                </ItemGroup>
            </ScrollArea>
        </Card>
    )
}
