import type { LucideIcon } from 'lucide-react'
import { ClipboardCheck, ClipboardPen, FileSignature, FileText } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SetURLSearchParams } from 'react-router'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import { PatientBanner } from '../components/banner-pasien'
import EntryPemeriksaanLeftside, {
    type BagianPengisianId,
    type PemeriksaanUIState,
} from '../components/entry-pemeriksaan-leftside'
import { INITIAL_PEMERIKSAAN_STATE } from '../components/entry-pemeriksaan-state'
import RekamMedisLeftside from '../components/rekam-medis-leftside'
import SuratLeftSide from '../components/surat-leftside'
import AsesmenKeperawatanLengkapSection from '../sections/assesment-lanjutan-keperawatan-section'
import CpptSection from '../sections/cppt-section'
import EntryPemeriksaanSection from '../sections/entry-pemeriksaan-section'
import FileScanSection from '../sections/filescan-section'
import FormSuratKeteranganSakitSection from '../sections/form-surat-keterangan-sakit-section'
import ICareBpjsSection from '../sections/icare-bpjs-section'
import LabRadiologiSection from '../sections/lab-radiologi-section'
import { default as ResumeMedisSection } from '../sections/resume-medis-section'
import { RiwayatKunjunganSection } from '../sections/riwayat-kunjungan-section'

const _pemeriksaanTabs: {
    id: 'entry-pemeriksaan' | 'rekam-medis' | 'assessment' | 'surat'
    label: string
    icon: LucideIcon
}[] = [
    {
        id: 'rekam-medis',
        label: 'Rekam Medis',
        icon: FileText,
    },
    {
        id: 'assessment',
        label: 'Asesmen Awal',
        icon: ClipboardCheck,
    },
    {
        id: 'surat',
        label: 'Surat',
        icon: FileSignature,
    },
    {
        id: 'entry-pemeriksaan',
        label: 'Entry Pemeriksaan',
        icon: ClipboardPen,
    },
]

const _onMountedPanelInit: Record<string, string> = {
    'rekam-medis': 'riwayat-kunjungan',
    assessment: 'assesmen-awal',
    surat: 'surat-keterangan-sakit',
    'entry-pemeriksaan': 'anamnesa',
}

const _mainSectionFromTabObject = {
    'rekam-medis': {
        'riwayat-kunjungan': <RiwayatKunjunganSection />,
        'resume-medis': <ResumeMedisSection />,
        'assesmen-awal': <AsesmenKeperawatanLengkapSection />,
        cppt: <CpptSection />,
        'lab-radiologi': <LabRadiologiSection />,
        'file-scan': <FileScanSection />,
        'icare-bpjs': <ICareBpjsSection />,
    },
    surat: {
        'surat-keterangan-sakit': <FormSuratKeteranganSakitSection />,
        'surat-keterangan-sehat': <FormSuratKeteranganSakitSection />,
        'surat-rujukan-kontrol': <FormSuratKeteranganSakitSection />,
    },
}

const ENTRY_PEMERIKSAAN_PANELS: BagianPengisianId[] = [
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

function _RenderLeftSideFromTab({
    searchParams,
    setSearchParams,
    pemeriksaanState,
    onUpdatePemeriksaan,
}: {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
    pemeriksaanState: PemeriksaanUIState
    onUpdatePemeriksaan: <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => void
}) {
    switch (searchParams.get('tab')) {
        case 'rekam-medis':
            return <RekamMedisLeftside searchParams={searchParams} setSearchParams={setSearchParams} />
        case 'surat':
            return <SuratLeftSide searchParams={searchParams} setSearchParams={setSearchParams} />
        case 'entry-pemeriksaan':
            return (
                <EntryPemeriksaanLeftside
                    searchParams={searchParams}
                    setSearchParams={setSearchParams}
                    state={pemeriksaanState}
                    onUpdate={onUpdatePemeriksaan}
                />
            )
        case 'assessment':
            return null
    }
}

function _RenderMainSectionFromTab({
    searchParams,
    setSearchParams,
    pemeriksaanState,
    onUpdatePemeriksaan,
}: {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
    pemeriksaanState: PemeriksaanUIState
    onUpdatePemeriksaan: <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => void
}) {
    const activePanel = searchParams.get('panel')

    if (activePanel && ENTRY_PEMERIKSAAN_PANELS.includes(activePanel as BagianPengisianId)) {
        return (
            <EntryPemeriksaanSection
                activePanel={activePanel as BagianPengisianId}
                state={pemeriksaanState}
                onUpdate={(key, value) =>
                    onUpdatePemeriksaan(
                        key as keyof PemeriksaanUIState,
                        value as PemeriksaanUIState[keyof PemeriksaanUIState],
                    )
                }
            />
        )
    }

    switch (activePanel) {
        case 'riwayat-kunjungan':
            return _mainSectionFromTabObject['rekam-medis'][activePanel]
        case 'resume-medis':
            return _mainSectionFromTabObject['rekam-medis'][activePanel]
        case 'assesmen-awal':
            return searchParams.get('tab') === 'assessment'
                ? _mainSectionFromTabObject['rekam-medis']['assesmen-awal']
                : _mainSectionFromTabObject['rekam-medis'][activePanel]
        case 'cppt':
            return _mainSectionFromTabObject['rekam-medis'][activePanel]
        case 'lab-radiologi':
            return _mainSectionFromTabObject['rekam-medis'][activePanel]
        case 'file-scan':
            return _mainSectionFromTabObject['rekam-medis'][activePanel]
        case 'icare-bpjs':
            return _mainSectionFromTabObject['rekam-medis'][activePanel]
        case 'surat-keterangan-sakit':
            return _mainSectionFromTabObject.surat[activePanel]
        case 'surat-keterangan-sehat':
            return _mainSectionFromTabObject.surat[activePanel]
        case 'surat-rujukan-kontrol':
            return _mainSectionFromTabObject.surat[activePanel]
        default:
            return null
    }
}

function DetailPasienPage() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab')
    const isAssessmentTab = activeTab === 'assessment'
    const isEntryPemeriksaanTab = activeTab === 'entry-pemeriksaan'

    const [pemeriksaanState, setPemeriksaanState] = useState<PemeriksaanUIState>(INITIAL_PEMERIKSAAN_STATE)

    const handleUpdatePemeriksaan = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setPemeriksaanState((prev) => ({ ...prev, [key]: value }))
    }

    useEffect(() => {
        if (activeTab === null) {
            setSearchParams((old) => ({
                ...Object.fromEntries(old),
                tab: 'rekam-medis',
                panel: 'riwayat-kunjungan',
            }))
        }

        if (activeTab !== null && _onMountedPanelInit[activeTab]) {
            setSearchParams((old) => ({
                ...Object.fromEntries(old),
                panel: _onMountedPanelInit[activeTab],
            }))
        }
    }, [activeTab])

    return (
        <div className="flex flex-col h-full p-3 gap-y-3 overflow-hidden">
            <div className="shrink-0">
                <PatientBanner />
            </div>

            <div
                className={
                    isAssessmentTab
                        ? 'grid grid-cols-1 gap-x-3 flex-1 min-h-0'
                        : 'grid grid-cols-[300px_1fr] gap-x-3 flex-1 min-h-0'
                }
            >
                {/* SIDEBAR KIRI */}
                {!isAssessmentTab && (
                    <_RenderLeftSideFromTab
                        searchParams={searchParams}
                        setSearchParams={setSearchParams}
                        pemeriksaanState={pemeriksaanState}
                        onUpdatePemeriksaan={handleUpdatePemeriksaan}
                    />
                )}

                {/* SIDEBAR KANAN (MAIN) */}
                <div className="w-full min-h-0 flex flex-col gap-y-2">
                    {/* filter bar */}
                    <Tabs value={activeTab ?? 'rekam-medis'}>
                        <TabsList>
                            {_pemeriksaanTabs.map((tab) => {
                                const Icon = tab.icon
                                return (
                                    <TabsTrigger
                                        key={tab.id}
                                        value={tab.id}
                                        onClick={() => {
                                            setSearchParams((old) => ({
                                                ...Object.fromEntries(old),
                                                tab: tab.id,
                                            }))
                                        }}
                                    >
                                        <Icon className="size-3.5" />
                                        {tab.label}
                                    </TabsTrigger>
                                )
                            })}
                        </TabsList>
                    </Tabs>

                    {/* main content of filter tab */}
                    {isEntryPemeriksaanTab ? (
                        <div className="flex min-h-0 flex-1 flex-col">
                            <_RenderMainSectionFromTab
                                searchParams={searchParams}
                                setSearchParams={setSearchParams}
                                pemeriksaanState={pemeriksaanState}
                                onUpdatePemeriksaan={handleUpdatePemeriksaan}
                            />
                        </div>
                    ) : (
                        <Card className="flex min-h-0 flex-1 flex-col gap-0 py-0 ovhid shadow-none">
                            <ScrollArea className="h-full">
                                <div className="p-1.5">
                                    <_RenderMainSectionFromTab
                                        searchParams={searchParams}
                                        setSearchParams={setSearchParams}
                                        pemeriksaanState={pemeriksaanState}
                                        onUpdatePemeriksaan={handleUpdatePemeriksaan}
                                    />
                                </div>
                            </ScrollArea>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DetailPasienPage
