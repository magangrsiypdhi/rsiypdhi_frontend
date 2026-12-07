import { BookAIcon, ClipboardPen, FileSignature, FileText, type LucideIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Outlet, useNavigate, useParams } from 'react-router'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { PatientBanner } from '../components/banner-pasien'

const pemeriksaanTabs: {
    id: 'entry-pemeriksaan' | 'assesment-awal' | 'rekam-medis' | 'surat'
    label: string
    icon: LucideIcon
}[] = [
    {
        id: 'rekam-medis',
        label: 'Rekam Medis',
        icon: FileText,
    },
    {
        id: 'assesment-awal',
        label: 'Assesmen Awal',
        icon: BookAIcon,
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

function DetailPasienLayout() {
    const navigate = useNavigate()
    const { rmId } = useParams()

    useEffect(() => {
        navigate(`/dashboard/pasien/${rmId}/rekam-medis?tab=riwayat-kunjungan`)
    }, [])

    return (
        <div className="flex h-full min-h-0 flex-col gap-y-3 overflow-hidden p-3">
            {/* Patient Header */}
            <div className="shrink-0">
                <PatientBanner />
            </div>

            {/* Navigation */}
            <Tabs defaultValue="rekam-medis" className="shrink-0">
                <TabsList variant="line">
                    {pemeriksaanTabs.map((tab) => {
                        const Icon = tab.icon

                        return (
                            <TabsTrigger
                                key={tab.id}
                                value={tab.id}
                                onClick={() => navigate(`/dashboard/pasien/${rmId}/${tab.id}`)}
                            >
                                <div className="flex items-center gap-x-1">
                                    <Icon className="size-3.5" />
                                    <span className="text-sm tracking-tight">{tab.label}</span>
                                </div>
                            </TabsTrigger>
                        )
                    })}
                </TabsList>
            </Tabs>

            {/* Tab Content */}
            <div className="min-h-0 flex-1">
                <Outlet />
            </div>
        </div>
    )
}

export default DetailPasienLayout
