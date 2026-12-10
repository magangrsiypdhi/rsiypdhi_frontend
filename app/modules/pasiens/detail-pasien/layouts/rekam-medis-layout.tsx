import { useEffect } from 'react'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import RekamMedisLeftside from '../components/rekam-medis-leftside'
import CpptTab from '../tabs/cppt/cppt-tab'
import FileScanTab from '../tabs/filescan/filescan-tab'
import ICareBpjsTab from '../tabs/icare-bpjs/icare-bpjs-tab'
import LabRadiologiTab from '../tabs/lab-radiologi/lab-radiologi-tab'
import { RiwayatKunjunganTab } from '../tabs/riwayat-kunjungan/riwayat-kunjungan-tab'

function RenderContentFromTab({ tab }: { tab: string | null }) {
    if (!tab) return null

    switch (tab) {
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

function RekamMedisLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab')

    useEffect(() => {
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            tab: 'riwayat-kunjungan',
        }))
    }, [])

    return (
        <div className="grid h-full min-h-0 grid-cols-[250px_minmax(0,1fr)] gap-x-2">
            {/* Sidebar */}
            <RekamMedisLeftside searchParams={searchParams} setSearchParams={setSearchParams} />

            {/* Main Content */}
            <RenderContentFromTab tab={activeTab} />
        </div>
    )
}

export default RekamMedisLayout
