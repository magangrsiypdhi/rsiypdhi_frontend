import { useCallback, useEffect, useState } from 'react'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import EntryPemeriksaanLeftside, { initialPemeriksaanState, type BagianPengisianId, type PemeriksaanUIState } from '../components/entry-pemeriksaan-leftside'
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
    'layanan-kedokteran-fisik-rehabilitasi',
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

function RenderContentFromTab({
    tab,
    state,
    onUpdate,
}: {
    tab: BagianPengisianId
    state: PemeriksaanUIState
    onUpdate: <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => void
}) {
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
        case 'layanan-kedokteran-fisik-rehabilitasi':
            return <LayananFisikRehabilitasiTab state={state} onUpdate={onUpdate} />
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
    const [pemeriksaanState, setPemeriksaanState] = useState<PemeriksaanUIState>(initialPemeriksaanState)

    const activeTab = resolveTab(searchParams.get('tab'))

    useEffect(() => {
        const currentTab = searchParams.get('tab')
        if (!currentTab || currentTab === 'anamnesa-fisik') {
            setSearchParams((old) => ({
                ...Object.fromEntries(old),
                tab: DEFAULT_TAB,
            }))
        }
    }, [searchParams, setSearchParams])

    const handleUpdate = useCallback(<K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setPemeriksaanState((prev) => ({
            ...prev,
            [key]: value,
        }))
    }, [])

    const handleSimpan = useCallback(() => {
        console.log('Simpan pemeriksaan:', pemeriksaanState)
    }, [pemeriksaanState])

    const handleCetakResume = useCallback(() => {
        console.log('Cetak resume:', pemeriksaanState)
    }, [pemeriksaanState])

    return (
        <div className="grid h-full min-h-0 grid-cols-[260px_minmax(0,1fr)] gap-x-3">
            {/* Sidebar */}
            <EntryPemeriksaanLeftside
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                state={pemeriksaanState}
                onUpdate={handleUpdate}
                onSimpan={handleSimpan}
                onCetakResume={handleCetakResume}
            />

            {/* Main Content */}
            <Card className="min-h-0 overflow-hidden py-0 shadow-none">
                <ScrollArea className="h-full">
                    <div className="p-3">
                        <RenderContentFromTab tab={activeTab} state={pemeriksaanState} onUpdate={handleUpdate} />
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}

export default RekamMedisLayout
