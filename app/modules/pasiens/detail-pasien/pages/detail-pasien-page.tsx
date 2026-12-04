import type { LucideIcon } from 'lucide-react'
import { ClipboardPen, FileSignature, FileText } from 'lucide-react'
import type { SetURLSearchParams } from 'react-router'
import { Card, CardContent } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import SuratLeftSide from '../components/surat-leftside'
import RekamMedisLeftside from '../components/rekam-medis-leftside'
import { PatientBanner } from '../components/banner-pasien'
import EntryPemeriksaanLeftside from '../components/entry-pemeriksaan-leftside'
import AsesmenKeperawatanLengkapSection from '../sections/assesment-lanjutan-keperawatan-section'
import CpptSection from '../sections/cppt-section'
import FileScanSection from '../sections/filescan-section'
import FormSuratKeteranganSakitSection from '../sections/form-surat-keterangan-sakit-section'
import ICareBpjsSection from '../sections/icare-bpjs-section'
import LabRadiologiSection from '../sections/lab-radiologi-section'
import { default as ResumeMedisSection } from '../sections/resume-medis-section'
import { RiwayatKunjunganSection } from '../sections/riwayat-kunjungan-section'

const pemeriksaanTabs: {
    id: 'entry-pemeriksaan' | 'rekam-medis' | 'surat'
    label: string
    icon: LucideIcon
}[] = [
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

function RenderLeftSideFromTab({
    searchParams,
    setSearchParams,
}: {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
}) {
    switch (searchParams.get('t1')) {
        case 'rekam-medis':
            return <RekamMedisLeftside searchParams={searchParams} setSearchParams={setSearchParams} />
        case 'surat':
            return <SuratLeftSide searchParams={searchParams} setSearchParams={setSearchParams} />
        case 'entry-pemeriksaan':
            return <EntryPemeriksaanLeftside searchParams={searchParams} setSearchParams={setSearchParams} />
    }
}

function RenderMainSectionFromTab({ searchParams }: { searchParams: URLSearchParams }) {
    switch (searchParams.get('t2')) {
        case 'resume-medis':
            return <ResumeMedisSection />
        case 'assesmen-awal':
            return <AsesmenKeperawatanLengkapSection />
        case 'cppt':
            return <CpptSection />
        case 'lab-radiologi':
            return <LabRadiologiSection />
        case 'file-scan':
            return <FileScanSection />
        case 'icare-bpjs':
            return <ICareBpjsSection />
        case 'riwayat-kunjungan':
            return <RiwayatKunjunganSection />

        case 'surat-keterangan-sakit':
            return <FormSuratKeteranganSakitSection />
        case 'surat-keterangan-sehat':
            return <FormSuratKeteranganSakitSection />
        case 'surat-rujukan-kontrol':
            return <FormSuratKeteranganSakitSection />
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
                <RenderLeftSideFromTab searchParams={searchParams} setSearchParams={setSearchParams} />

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
                                    <RenderMainSectionFromTab searchParams={searchParams} />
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
