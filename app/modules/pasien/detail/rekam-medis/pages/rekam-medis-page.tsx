import { data } from 'react-router'
import { getErrorOnCatch } from '~/lib/axios'
import { requireCurrentUser } from '~/lib/guards'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import Cppt from '../tabs/cppt/cppt'
import FileScan from '../tabs/filescan/filescan'
import ICareBpjs from '../tabs/icare-bpjs/icare-bpjs'
import LabRadiologi from '../tabs/lab-radiologi/lab-radiologi'
import { RiwayatKunjungan } from '../tabs/riwayat-kunjungan/riwayat-kunjungan'
import type { Route } from './+types/rekam-medis-page'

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

function RekamPage({ params, loaderData }: Route.ComponentProps) {
    const { searchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab')
    const pasienId = params.pasienId

    if (!activeTab) return null

    switch (activeTab) {
        case 'riwayat-kunjungan':
            return <RiwayatKunjungan pasienId={pasienId} userAuth={loaderData.userAuth} />
        case 'lab-radiologi':
            return <LabRadiologi />
        case 'cppt':
            return <Cppt />
        case 'file-scan':
            return <FileScan />
        case 'icare-bpjs':
            return <ICareBpjs />
    }
}

export default RekamPage
