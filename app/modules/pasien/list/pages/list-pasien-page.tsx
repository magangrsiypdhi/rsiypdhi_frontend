import { useEffect } from 'react'
import { data } from 'react-router'
import { getErrorOnCatch } from '~/lib/axios'
import { requireUserAuth } from '~/lib/guards'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import { DataTable } from '../components/tables/table'
import type { Route } from './+types/list-pasien-page'
import { PasienHeader } from './pasien-header'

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
        <div className="flex min-h-0 w-full flex-1 flex-col gap-3 p-3">
            <PasienHeader
                dokter={userAuth.dokter?.name}
                poliklinik={userAuth.poliklinik?.name}
                tanggalKunjungan="26 Nov 2026"
                expStr={userAuth.dokter?.exp_str}
                expSip={userAuth.dokter?.exp_sip}
            />
            <DataTable userAuth={userAuth} />
        </div>
    )
}

export default ListPasienPage
