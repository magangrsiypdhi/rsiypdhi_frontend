import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import CpptTab from '../tabs/cppt/cppt-tab'
import FileScanTab from '../tabs/filescan/filescan-tab'
import ICareBpjsTab from '../tabs/icare-bpjs/icare-bpjs-tab'
import LabRadiologiTab from '../tabs/lab-radiologi/lab-radiologi-tab'
import { RiwayatKunjunganTab } from '../tabs/riwayat-kunjungan/riwayat-kunjungan-tab'

function RekamPage() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab')

    if (!activeTab) return null

    switch (activeTab) {
        case 'riwayat-kunjungan':
            return <RiwayatKunjunganTab />
        case 'lab-radiologi':
            return <LabRadiologiTab />
        case 'cppt':
            return <CpptTab />
        case 'file-scan':
            return <FileScanTab />
        case 'icare-bpjs':
            return <ICareBpjsTab />
    }
}

export default RekamPage
