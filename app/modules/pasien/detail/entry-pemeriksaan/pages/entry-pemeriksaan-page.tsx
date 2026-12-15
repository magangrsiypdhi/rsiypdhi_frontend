import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import type { BagianPengisianId } from '../components/entry-pemeriksaan-leftside'
import Anamnesa from '../tabs/anamnesa'
import CatatanPentingStatus from '../tabs/catatan-penting-status'
import DiagnosaProsedur from '../tabs/diagnosa-procedure'
import PenunjangHistori from '../tabs/penunjang-history'
import PermasalahanMedis from '../tabs/permasalahan-medis'
import ResepObat from '../tabs/resep-obat'
import TataLaksana from '../tabs/tata-laksana'
import TindakanBilling from '../tabs/tindakan-billing'
import VitalSign from '../tabs/vital-sign'

const DEFAULT_TAB: BagianPengisianId = 'anamnesa'

const VALID_TABS: BagianPengisianId[] = [
    'anamnesa',
    'vital-sign',
    'permasalahan-medis',
    'diagnosa-prosedur',
    'resep-obat',
    'tata-laksana',
    'tindakan-billing',
    'catatan-penting-status',
    'penunjang-histori',
]

function resolveTab(tab: string | null): BagianPengisianId {
    if (tab === 'anamnesa-fisik') return 'anamnesa'
    if (tab && VALID_TABS.includes(tab as BagianPengisianId)) {
        return tab as BagianPengisianId
    }
    return DEFAULT_TAB
}

function EntryPemeriksaanPage() {
    const { searchParams } = useReduceQueryParams()
    const activeTab = resolveTab(searchParams.get('tab'))

    switch (activeTab) {
        case 'anamnesa':
            return <Anamnesa />
        case 'vital-sign':
            return <VitalSign />
        case 'permasalahan-medis':
            return <PermasalahanMedis />
        case 'diagnosa-prosedur':
            return <DiagnosaProsedur />
        case 'resep-obat':
            return <ResepObat />
        case 'tata-laksana':
            return <TataLaksana />
        case 'tindakan-billing':
            return <TindakanBilling />
        case 'catatan-penting-status':
            return <CatatanPentingStatus />
        case 'penunjang-histori':
            return <PenunjangHistori />
    }
}

export default EntryPemeriksaanPage
