import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import Cppt from '../tabs/cppt/cppt'
import FileScan from '../tabs/filescan/filescan'
import ICareBpjs from '../tabs/icare-bpjs/icare-bpjs'
import LabRadiologi from '../tabs/lab-radiologi/lab-radiologi'
import { RiwayatKunjungan } from '../tabs/riwayat-kunjungan/riwayat-kunjungan'

function RekamPage() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab')

    if (!activeTab) return null

    switch (activeTab) {
        case 'riwayat-kunjungan':
            return <RiwayatKunjungan />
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
