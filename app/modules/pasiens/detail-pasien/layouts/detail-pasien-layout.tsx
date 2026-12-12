import { BookAIcon, ClipboardPen, FileSignature, FileText, type LucideIcon } from 'lucide-react'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { PatientBanner } from '../components/banner-pasien'

type PemeriksaanTabId = 'entry-pemeriksaan' | 'assesment-awal' | 'rekam-medis' | 'surat'

const pemeriksaanTabs: { id: PemeriksaanTabId; label: string; icon: LucideIcon }[] = [
    { id: 'rekam-medis', label: 'Rekam Medis', icon: FileText },
    { id: 'assesment-awal', label: 'Assesmen Awal', icon: BookAIcon },
    { id: 'surat', label: 'Surat', icon: FileSignature },
    { id: 'entry-pemeriksaan', label: 'Entry Pemeriksaan', icon: ClipboardPen },
]

function DetailPasienLayout() {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const { rmId } = useParams()

    const activeTab = pathname.split('/')[4] ?? 'rekam-medis'

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-y-2 overflow-hidden p-3">
            <div className="shrink-0">
                <PatientBanner />
            </div>

            <Tabs
                value={activeTab}
                onValueChange={(tab) => navigate(`/dashboard/pasien/${rmId}/${tab}`)}
                className="shrink-0"
            >
                <TabsList className="ring ring-black/10">
                    {pemeriksaanTabs.map(({ id, label, icon: Icon }) => (
                        <TabsTrigger key={id} value={id}>
                            <div className="flex items-center gap-x-1">
                                <Icon className="size-3.5" />
                                <span className="text-xs tracking-tight">{label}</span>
                            </div>
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            <div className="flex min-h-0 flex-1 flex-col">
                <Outlet />
            </div>
        </div>
    )
}

export default DetailPasienLayout
