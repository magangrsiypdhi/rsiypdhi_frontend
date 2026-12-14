import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { BadgeCheck, CalendarDays, FileCheck2, Hospital, Stethoscope } from 'lucide-react'
import { useEffect } from 'react'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '~/components/ui/item'
import { apiInternal } from '~/lib/axios'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import { logFn } from '~/lib/utils'
import { DataTable } from '../components/tables/table'

function ListPasienPage() {
    const { setSearchParams } = useReduceQueryParams()
    const { parsedQueryParamsUrl } = useReduceQueryParams()
    const { data } = useQuery({
        queryKey: ['pasien-list'],
        queryFn: async () => {
            try {
                const responseData = await apiInternal.get(
                    `/api/rawat-jalan/pasien/list?status_periksa=semua&tanggal=2026-06-10&poli_id=&dr_id=&page=1&per_page=10`,
                )
                return responseData.data
            } catch (err) {
                throw err
            }
        },
    })

    console.log({ data })

    // REMOVE::FUTURE
    useEffect(() => {
        setSearchParams((old) => {
            old.set('status_periksa', 'sudah')
            old.set('page', '1')
            old.set('per_page', '10')
            return old
        })
    }, [])

    logFn('log')({ getListPasien: data })

    return (
        <div className="flex min-h-0 w-full flex-1 flex-col gap-2 p-3">
            {/* header */}
            <div className="flex w-full shrink-0 justify-between gap-x-24">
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

            {/* main */}
            <DataTable />
        </div>
    )
}

export default ListPasienPage
