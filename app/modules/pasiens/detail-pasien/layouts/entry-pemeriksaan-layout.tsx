import { useEffect, useState } from 'react'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import EntryPemeriksaanLeftside, {
    initialPemeriksaanState,
    type BagianPengisianId,
    type PemeriksaanUIState,
} from '../components/entry-pemeriksaan-leftside'
import AnamnesaTab from '../tabs/entry-pemeriksaan/anamnesa-tab'
import CatatanPentingStatusTab from '../tabs/entry-pemeriksaan/catatan-penting-status-tab'
import DiagnosaProsedurTab from '../tabs/entry-pemeriksaan/diagnosa-procedure-tab'
import LayananFisikRehabilitasiTab from '../tabs/entry-pemeriksaan/layanan-fisik-rehabilitasi-tab'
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
    'layanan-fisik-rehabilitasi',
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

type RenderContentProps = {
    tab: BagianPengisianId
    state: PemeriksaanUIState
    onUpdate: <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => void
}

function RenderContentFromTab({ tab, state, onUpdate }: RenderContentProps) {
    switch (tab) {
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
        case 'layanan-fisik-rehabilitasi':
            return (
                <LayananFisikRehabilitasiTab
                    state={state}
                    onUpdate={onUpdate}
                />
            )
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

function RekamMedisLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const activeTab = resolveTab(searchParams.get('tab'))
    const [pemeriksaanState, setPemeriksaanState] = useState<PemeriksaanUIState>(initialPemeriksaanState)

    const handleUpdate = <K extends keyof PemeriksaanUIState>(
        key: K,
        value: PemeriksaanUIState[K],
    ) => {
        setPemeriksaanState((current) => ({
            ...current,
            [key]: value,
        }))
    }

    useEffect(() => {
        const currentTab = searchParams.get('tab')
        if (!currentTab || currentTab === 'anamnesa-fisik') {
            setSearchParams((old) => ({
                ...Object.fromEntries(old),
                tab: DEFAULT_TAB,
            }))
        }
    }, [searchParams, setSearchParams])

    return (
        <div className="grid h-full min-h-0 grid-cols-[260px_minmax(0,1fr)] gap-x-2">
            {/* Sidebar */}
            <EntryPemeriksaanLeftside
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                state={pemeriksaanState}
                onUpdate={handleUpdate}
                onSimpan={() => {}}
                onCetakResume={() => {}}
            />

            {/* Main Content (tanpa Card pembungkus agar Card di dalam tiap tab tidak menumpuk) */}
            <ScrollArea className="h-full min-h-0">
                <RenderContentFromTab
                    tab={activeTab}
                    state={pemeriksaanState}
                    onUpdate={handleUpdate}
                />
            </ScrollArea>
        </div>
    )
}

export default RekamMedisLayout