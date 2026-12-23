import { format } from 'date-fns'
import { useEffect } from 'react'
import { data } from 'react-router'
import { api, getErrorOnCatch } from '~/lib/axios'
import { requireUserAuth } from '~/lib/guards'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import DatePicker from '~/components/ui/date-picker'
import { DataTable } from '../components/tables/table'
import type { Route } from './+types/list-pasien-page'
import { PasienHeader } from './pasien-header'
import { PerawatFilter } from './perawat-filter'
import { useQuery } from '@tanstack/react-query'
import type { Dokter } from '~/lib/types'

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
    try {
        const user = await requireUserAuth()
        return { userAuth: user, params }
    } catch (err) {
        const errObject = getErrorOnCatch(err)
        throw data(errObject.message || 'Something went wrong', {
            status: errObject.status_code || 500,
        })
    }
}

function ListPasienPage({ loaderData }: Route.ComponentProps) {
    const userAuth = loaderData.userAuth
    const isPerawat = userAuth.groups.map((group) => group.id).includes('perawat')

    console.log(userAuth)

    const { searchParams, setSearchParams } = useReduceQueryParams()
    const queryParamsObject = {
        dokterId: searchParams.get('dokter_id') || null,
        poliId: searchParams.get('poli_id') || null,
        tanggal: searchParams.get('tanggal') || null,
        statusPeriksa: searchParams.get('status_periksa') || null,
        page: Number(searchParams.get('page')) || null,
        perPage: Number(searchParams.get('per_page')) || null,
    }

    const { data: dokterData } = useQuery({
        queryKey: [queryParamsObject.dokterId],
        queryFn: async () => {
            if (isPerawat) {
                const response = await api.get('/api/auth/dokter', {
                    params: { dokter_id: queryParamsObject.dokterId },
                })

                return response.data as Dokter
            }
        },
    })

    useEffect(() => {
        // _HARDCODED INITIAL DATA FOR DEVELOPMENT, DONT TOUCH
        setSearchParams((old) => {
            if (!isPerawat) {
                old.set('dokter_id', 'SPPD')
                old.set('poli_id', 'PO03')
                old.set('tanggal', '2026-12-11')

                old.set('status_periksa', 'semua')
                old.set('page', '1')
                old.set('per_page', '10')
            }

            return old
        })

        // _FINALCODE LATER, DONT TOUCH
        // setSearchParams((old) => {
        //     old.set('dokter_id', loaderData.userAuth.dr_id ?? '')
        //     old.set('poli_id', loaderData.userAuth.poliklinik?.poli_id ?? '')
        //     old.set('tanggal', format(new Date(), 'yyyy-MM-dd'))

        //     old.set('status_periksa', 'semua')
        //     old.set('page', '1')
        //     old.set('per_page', '10')
        //     return old
        // })
    }, [])

    // if (isPerawat) {
    //     return (
    //         <div className="flex min-h-0 w-full flex-1 flex-col gap-3 p-3">
    //             <PerawatFilter />
    //         </div>
    //     )
    // }

    return (
        <div className="flex min-h-0 w-full flex-1 flex-col gap-3 p-3">
            {isPerawat && (
                <>
                    <PerawatFilter />
                    {isPerawat && (queryParamsObject.dokterId || queryParamsObject.poliId) && (
                        <>
                            <PasienHeader
                                dokter={userAuth.dokter?.name || dokterData?.name}
                                poliklinik={userAuth.poliklinik?.name || dokterData?.name}
                                tanggalKunjungan="26 Nov 2026"
                                expStr={userAuth.dokter?.exp_str || dokterData?.exp_str}
                                expSip={userAuth.dokter?.exp_sip || dokterData?.exp_sip}
                            />
                            <DataTable userAuth={userAuth} setSearchParams={setSearchParams} queryParamsObject={queryParamsObject} />
                        </>
                    )}
                </>
            )}

            {!isPerawat && (
                <>
                    <div className="flex items-center gap-2">
                        <DatePicker
                            value={queryParamsObject.tanggal || format(new Date(), 'yyyy-MM-dd')}
                            onChange={(date) =>
                                setSearchParams((old) => {
                                    old.set('tanggal', date)
                                    old.set('page', '1')
                                    return old
                                })
                            }
                            className="w-40"
                        />
                    </div>

                    <PasienHeader
                        dokter={userAuth.dokter?.name}
                        poliklinik={userAuth.poliklinik?.name}
                        tanggalKunjungan="26 Nov 2026"
                        expStr={userAuth.dokter?.exp_str}
                        expSip={userAuth.dokter?.exp_sip}
                    />
                    <DataTable userAuth={userAuth} setSearchParams={setSearchParams} queryParamsObject={queryParamsObject} />
                </>
            )}
        </div>
    )
}

export default ListPasienPage
