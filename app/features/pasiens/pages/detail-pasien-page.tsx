import { ClipboardPen, FileSignature, FileText } from 'lucide-react'

import { PatientBanner } from '../components/detail-pasien/banner-pasien'

import type { LucideIcon } from 'lucide-react'
import type { SetURLSearchParams } from 'react-router'
import { Card, CardContent } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import SuratLeftSide from '../components/detail-pasien/surat-leftside'
import { VisitHistoryCard } from '../components/detail-pasien/visit-history-card'
import VisitSidebar from '../components/detail-pasien/visit-sidebar'
import AsesmenLanjutanKeperawatanPage from './assesment-lanjutan-keperawatan-page'
import CpptPage from './cppt-page'
import FileScanPage from './filescan-page'
import ICareBpjsPage from './icare-bpjs-page'
import LabRadiologiPage from './lab-radiologi-page'
import ResumeMedisPage from './resume-medis-page'
import SuratLeftSidebar from '../components/detail-pasien/surat-leftside'
import FormSuratKeteranganSakitPage from '../components/detail-pasien/form-surat-keterangan-sakit-page'
import EntryPemeriksaanLeftside from '../components/detail-pasien/entry-pemeriksaan-leftside'

type PemeriksaanTabItem = {
    id: 'entry-pemeriksaan' | 'rekam-medis' | 'surat'
    label: string
    icon: LucideIcon
}

const pemeriksaanTabs: PemeriksaanTabItem[] = [
    {
        id: 'rekam-medis',
        label: 'Rekam Medis',
        icon: FileText,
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

function RenderLeftSide({
    searchParams,
    setSearchParams,
}: {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
}) {
    switch (searchParams.get('t1')) {
        case 'rekam-medis':
            return <VisitSidebar searchParams={searchParams} setSearchParams={setSearchParams} />
        case 'surat':
            return <SuratLeftSidebar searchParams={searchParams} setSearchParams={setSearchParams} />
        case 'entry-pemeriksaan':
            return <EntryPemeriksaanLeftside searchParams={searchParams} setSearchParams={setSearchParams} />
        default:
            return <VisitSidebar searchParams={searchParams} setSearchParams={setSearchParams} />
    }
}

function RenderMainContent({ searchParams }: { searchParams: URLSearchParams }) {
    switch (searchParams.get('t2')) {
        case 'resume-medis':
            return <ResumeMedisPage />
        case 'assesmen-awal':
            return <AsesmenLanjutanKeperawatanPage />
        case 'cppt':
            return <CpptPage />
        case 'lab-radiologi':
            return <LabRadiologiPage />
        case 'file-scan':
            return <FileScanPage />
        case 'icare-bpjs':
            return <ICareBpjsPage />
        case 'riwayat-kunjungan':
            return <VisitHistoryCard />

        case 'surat-keterangan-sakit':
            return <FormSuratKeteranganSakitPage />
        case 'surat-keterangan-sehat':
            return <FormSuratKeteranganSakitPage />
        case 'surat-rujukan-kontrol':
            return <FormSuratKeteranganSakitPage />
        default:
            return <ResumeMedisPage />
    }
}

function DetailPasienPage() {
    const { searchParams, setSearchParams } = useReduceQueryParams()

    return (
        <div className="flex flex-col h-full p-3 gap-y-3 overflow-hidden">
            <div className="shrink-0">
                <PatientBanner />
            </div>

            <div className="grid grid-cols-[300px_1fr] gap-x-3 flex-1 min-h-0">
                {/* SIDEBAR KIRI */}
                <RenderLeftSide searchParams={searchParams} setSearchParams={setSearchParams} />

                {/* SIDEBAR KANAN (MAIN) */}
                <div className="w-full min-h-0 flex flex-col gap-y-2">
                    {/* filter bar */}
                    <Tabs defaultValue="rekam-medis">
                        <TabsList>
                            {pemeriksaanTabs.map((tab) => {
                                const Icon = tab.icon
                                return (
                                    <TabsTrigger
                                        key={tab.id}
                                        value={tab.id}
                                        onClick={() => {
                                            setSearchParams((old) => ({
                                                ...Object.fromEntries(old),
                                                t1: tab.id,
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
                    <Card className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden py-0 shadow-none">
                        <CardContent className="min-h-0 flex-1 p-0">
                            <ScrollArea className="h-full">
                                <div className="p-2">
                                    <RenderMainContent searchParams={searchParams} />
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default DetailPasienPage
