import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { BadgeCheck, CalendarDays, FileCheck2, Hospital, Stethoscope } from 'lucide-react'
import { useEffect } from 'react'
import { data } from 'react-router'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '~/components/ui/item'
import { getErrorOnCatch } from '~/lib/axios'
import { requireCurrentUser } from '~/lib/guards'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import { DataTable } from '../components/tables/table'
import type { Route } from './+types/list-pasien-page'

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
    try {
        const user = await requireCurrentUser()
        return { userAuth: user, params }
    } catch (err) {
        const errObject = getErrorOnCatch(err)
        throw data(errObject.message || 'Something went wrong', {
            status: errObject.status_code || 500,
        })
    }
}

function ListPasienPage({ params, loaderData }: Route.ComponentProps) {
    const { setSearchParams } = useReduceQueryParams()
    const userAuth = loaderData.userAuth

    // REMOVE::FUTURE
    useEffect(() => {
        setSearchParams((old) => {
            old.set('status_periksa', 'semua')
            old.set('page', '1')
            old.set('per_page', '10')
            return old
        })
    }, [])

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
                            <ItemDescription>{userAuth.dokter?.name ?? 'dr. Akhwan'}</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <Hospital />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Poliklinik</ItemTitle>
                            <ItemDescription>{userAuth.poliklinik?.name ?? 'Poliklinik Penyakit'}</ItemDescription>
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
                            <ItemDescription>{userAuth.dokter?.exp_str ?? '-'}</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <FileCheck2 />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Masa Berlaku SIP</ItemTitle>
                            <ItemDescription>{userAuth.dokter?.exp_sip ?? '-'}</ItemDescription>
                        </ItemContent>
                    </Item>
                </div>
            </div>

            {/* main */}
            <DataTable {...{ userAuth: loaderData.userAuth }} />
        </div>
    )
}

export default ListPasienPage
