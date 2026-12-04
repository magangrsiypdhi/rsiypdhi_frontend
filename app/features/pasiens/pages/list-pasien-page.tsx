import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { AppWindowIcon, BadgeCheck, CalendarDays, FileCheck2, Hospital, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '~/components/ui/item'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { apiInternal } from '~/lib/axios'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import { columns } from '../components/list-pasien/columns'
import { fetchData } from '../components/list-pasien/fetch-data'
import { DataTable } from '../components/list-pasien/table'
import { Clock, CheckCircle2, ArrowRightLeft, Users, type LucideIcon } from 'lucide-react'

type FilterTabId = 'belum' | 'sudah' | 'mutasi' | 'semua'
type FilterTabItem = {
    id: FilterTabId
    label: string
    count: number
    icon: LucideIcon
}

function ListPasienPage() {
    const { searchParams, setSearchParams, parsedUrlString } = useReduceQueryParams()
    const [globalFilter, setGlobalFilter] = useState('')

    const {
        data: pasienData,
        isLoading,
        isError,
    } = useQuery({
        queryFn: async () => {
            await apiInternal.get(`/api/rawat-jalan/pasien/list${parsedUrlString || ''}`)
            return fetchData()
        },
        queryKey: ['list-pasien', searchParams.get('periksa')],
    })

    const filterTabs: FilterTabItem[] = [
        { id: 'belum', label: 'Belum Diperiksa', count: 16, icon: Clock },
        { id: 'sudah', label: 'Sudah Diperiksa', count: 4, icon: CheckCircle2 },
        { id: 'mutasi', label: 'Pasien Mutasi Ranap', count: 0, icon: ArrowRightLeft },
        { id: 'semua', label: 'Semua', count: 20, icon: Users },
    ]

    return (
        <div className="p-3 w-full flex flex-col gap-3">
            {/* header */}
            <div className="w-full flex justify-between gap-x-24">
                {/* Kiri: Info Dokter, Poliklinik, & Tanggal Kunjungan */}
                <div className="flex flex-2 items-center gap-x-2">
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <Stethoscope />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Dokter Pemeriksa</ItemTitle>
                            <ItemDescription>dr. Ahmad Fauzi Sp.PD</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <Hospital />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Poliklinik</ItemTitle>
                            <ItemDescription>Poliklinik Penyakit Dalam</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <CalendarDays />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Tanggal Kunjungan</ItemTitle>
                            <ItemDescription>26 Nov 2026</ItemDescription>
                        </ItemContent>
                    </Item>
                </div>

                {/* Kanan: Info STR & SIP */}
                <div className="flex flex-1 items-center gap-x-2">
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <BadgeCheck />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Masa Berlaku STR</ItemTitle>
                            <ItemDescription>{format(new Date(), 'dd MMM yyyy', { locale: id })}</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <FileCheck2 />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Masa Berlaku SIP</ItemTitle>
                            <ItemDescription>{format(new Date(), 'dd MMM yyyy', { locale: id })}</ItemDescription>
                        </ItemContent>
                    </Item>
                </div>
            </div>

            {/* filter bar */}
            <Tabs defaultValue="belum3">
                <TabsList>
                    {filterTabs.map((tab) => {
                        return (
                            <TabsTrigger
                                onClick={() => {
                                    setSearchParams((old) => ({
                                        ...Object.fromEntries(old),
                                        periksa: tab.id,
                                    }))
                                }}
                                key={tab.id}
                                value={tab.id}
                            >
                                <tab.icon className="size-4" />
                                {tab.label}
                            </TabsTrigger>
                        )
                    })}
                </TabsList>
            </Tabs>

            {/* main */}
            <div>
                {isLoading && <p>Loading...</p>}
                {!isLoading && isError && <p>Error</p>}
                {pasienData && !isLoading && !isError && (
                    <DataTable
                        globalFilter={globalFilter}
                        setGlobalFilter={setGlobalFilter}
                        columns={columns}
                        data={pasienData}
                    />
                )}
            </div>
        </div>
    )
}

export default ListPasienPage
