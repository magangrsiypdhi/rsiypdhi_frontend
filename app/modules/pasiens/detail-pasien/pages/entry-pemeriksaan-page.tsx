import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import type { BagianPengisianId } from '../components/entry-pemeriksaan-leftside'
import AnamnesaTab from '../tabs/entry-pemeriksaan/anamnesa-tab'
import CatatanPentingStatusTab from '../tabs/entry-pemeriksaan/catatan-penting-status-tab'
import DiagnosaProsedurTab from '../tabs/entry-pemeriksaan/diagnosa-procedure-tab'
import PenunjangHistoriTab from '../tabs/entry-pemeriksaan/penunjang-history-tab'
import PermasalahanMedisTab from '../tabs/entry-pemeriksaan/permasalahan-medis-tab'
import ResepObatTab from '../tabs/entry-pemeriksaan/resep-obat'
import TataLaksanaTab from '../tabs/entry-pemeriksaan/tata-laksana-tab'
import TindakanBillingTab from '../tabs/entry-pemeriksaan/tindakan-billing'
import VitalSignTab from '../tabs/entry-pemeriksaan/vital-sign-tab'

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
            return <AnamnesaTab />
        case 'vital-sign':
            return <VitalSignTab />
        case 'permasalahan-medis':
            return <PermasalahanMedisTab />
        case 'diagnosa-prosedur':
            return <DiagnosaProsedurTab />
        case 'resep-obat':
            return <ResepObatTab />
        case 'tata-laksana':
            return <TataLaksanaTab />
        case 'tindakan-billing':
            return <TindakanBillingTab />
        case 'catatan-penting-status':
            return <CatatanPentingStatusTab />
        case 'penunjang-histori':
            return <PenunjangHistoriTab />
    }
}

export default EntryPemeriksaanPage
