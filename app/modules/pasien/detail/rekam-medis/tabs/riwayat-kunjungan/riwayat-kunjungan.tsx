import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { Fragment, useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Card, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible'
import { Field, FieldLabel } from '~/components/ui/field'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '~/components/ui/item'
import { ScrollArea } from '~/components/ui/scroll-area'
import { api } from '~/lib/axios'
import type { User } from '~/lib/types'
import { cn } from '~/lib/utils'
import { legend, stripe, visits } from './consts'
import RenderDialogDocument from './dialog-document'
import { RiwayatKunjunganLoadingSkeleton } from './loading-skeleton'
import RenderRiwayatPasienDetail from './riwayat-kunjungan-detail'
import type { RiwayatKunjunganItem } from './types'

type RiwayatKunjunganProps = {
    pasienId: string
    userAuth: User
}

export function RiwayatKunjungan({ pasienId, userAuth }: RiwayatKunjunganProps) {
    const dokterId = userAuth.dr_id
    const [onlyMine, setOnlyMine] = useState(false)

    console.log({ pasienId })

    const {
        data: riwayatKunjunganData,
        isLoading: isRiwayatKunjunganDataLoading,
        isError: isRiwayatKunjunganDataError,
    } = useQuery({
        queryKey: ['riwayat-kunjungan-pasien', onlyMine],
        queryFn: async () => {
            const response = await api.get(
                // _HARDCODED PAGE & PER_PAGE
                `/api/rawat-jalan/pasien/${pasienId}/riwayat-kunjungan?dr_id=${onlyMine ? dokterId : ''}&page=1&per_page=100`,
            )
            return response.data as RiwayatKunjunganItem[]
        },
    })

    const data = onlyMine ? visits.filter((v) => v.isMyDoctor) : visits

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden py-0 shadow-none">
            {/* Header */}
            <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2">
                <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
                    <span className="font-medium">Riwayat Kunjungan</span>
                </CardTitle>

                <Field orientation="horizontal" className="w-auto items-center gap-1.5">
                    <Checkbox id="dokter-saya" checked={onlyMine} onCheckedChange={(v) => setOnlyMine(v === true)} className="cursor-pointer" />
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
            {isRiwayatKunjunganDataLoading && !isRiwayatKunjunganDataError && (
                <div className="py-1 px-2">
                    <RiwayatKunjunganLoadingSkeleton />
                </div>
            )}

            {!isRiwayatKunjunganDataLoading && isRiwayatKunjunganDataError && <p>Error...</p>}

            {!isRiwayatKunjunganDataLoading && !isRiwayatKunjunganDataError && riwayatKunjunganData && (
                <ScrollArea className="min-h-0 flex-1">
                    <ItemGroup className="gap-0">
                        {riwayatKunjunganData.map((v, i) => {
                            const defineStripe = v.rawat as keyof typeof stripe

                            return (
                                <Fragment key={i}>
                                    <Collapsible>
                                        <CollapsibleTrigger render={<div className="cursor-pointer select-none" />}>
                                            <Item
                                                variant="default"
                                                size="xs"
                                                className={cn(
                                                    'items-start rounded-none border-0 border-l-11 py-2 pr-6 pl-3 transition-colors',
                                                    stripe[defineStripe],
                                                    v.dr_id === dokterId ? 'bg-yellow-300 hover:bg-yellow-300/90' : 'hover:bg-muted/50',
                                                )}
                                            >
                                                <ItemContent className="min-w-0 gap-1 py-1.5">
                                                    {/* INFO TANGGAL, POLI-UMUM, DAN DOKTER */}
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0 space-y-0.5">
                                                            <span className="block font-mono text-xs text-muted-foreground underline underline-offset-2">
                                                                {format(new Date(v.datetime), 'yyyy-MM-dd HH:mm')}
                                                            </span>
                                                            <ItemTitle className="font-semibold text-foreground">{v.tempat}</ItemTitle>
                                                            <ItemDescription className="text-muted-foreground">{v.nmdokter}</ItemDescription>
                                                        </div>

                                                        <Badge
                                                            variant="outline"
                                                            className="h-5 shrink-0 rounded-full border-emerald-200 bg-emerald-50 px-2 font-mono text-[11px] font-medium text-emerald-700"
                                                        >
                                                            {v.rawat}
                                                        </Badge>
                                                    </div>

                                                    {/* DATA FETCH ON COLLAPSIBLE CONTENT IS APPEAR */}
                                                    <CollapsibleContent className="mt-2.5 space-y-3 text-xs leading-relaxed text-foreground">
                                                        {/* OPEN DOCUMENT DIALOG */}
                                                        {v.rawat === 'RI' && (
                                                            <div className="flex justify-end">
                                                                <RenderDialogDocument />
                                                            </div>
                                                        )}

                                                        {/* ON OPEN SHOW DETAIL RIWAYAT PASIEN */}
                                                        <RenderRiwayatPasienDetail
                                                            {...{
                                                                drId: v.dr_id,
                                                                pasienId: pasienId,
                                                                trxId: v.trxid,
                                                                rawat: v.rawat,
                                                            }}
                                                        />
                                                    </CollapsibleContent>
                                                </ItemContent>
                                            </Item>
                                        </CollapsibleTrigger>
                                    </Collapsible>
                                    {i < data.length - 1 && <ItemSeparator className="my-0" />}
                                </Fragment>
                            )
                        })}

                        {data.length === 0 && (
                            <p className="px-3 py-6 text-center text-xs text-muted-foreground">Belum ada kunjungan dari dokter Anda.</p>
                        )}
                    </ItemGroup>
                </ScrollArea>
            )}
        </Card>
    )
}
