import { useEffect, type ReactNode } from 'react'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import SuratLeftSide from '../components/surat-leftside'
import FormSuratKeteranganSakitTab from '../tabs/surat/form-surat-keterangan-sakit-tab'
import FormSuratKeteranganSehatTab from '../tabs/surat/form-surat-keterangan-sehat-tab'
import HistorySkdpRs from '../tabs/surat/history-skdp-rs'
import RiwayatSep from '../tabs/surat/riwayat-sep'
import RujukanFktp from '../tabs/surat/rujukan-fktp'
import SuratDischargePlanningTab from '../tabs/surat/surat-discharge-planning'
import SuratKesehatanJiwaTab from '../tabs/surat/surat-kesehatan-jiwa'
import FormSuratKeteranganEmergencyTab from '../tabs/surat/surat-keterangan-emergency'
import SuratPengantarAudiometriTab from '../tabs/surat/surat-pengantar-audiometri'
import SuratPerintahMondokTab from '../tabs/surat/surat-perintah-mondok'
import SuratRujukInternalTab from '../tabs/surat/surat-rujuk-internal'
import SuratSkdpTab from '../tabs/surat/surat-skdp'
import SuratSkdpOfflineTab from '../tabs/surat/surat-skdp-offline-tab'
import SkdpOnline from '../tabs/surat/surat-skdp-online'

const TabComponents = {
    'surat-keterangan-sakit': <FormSuratKeteranganSakitTab />,
    'surat-keterangan-sehat': <FormSuratKeteranganSehatTab />,
    'surat-keterangan-emergency': <FormSuratKeteranganEmergencyTab />,
    skdp: <SuratSkdpTab />,
    'skdp-offline': <SuratSkdpOfflineTab />,
    'discharge-planning': <SuratDischargePlanningTab />,
    'kesehatan-jiwa': <SuratKesehatanJiwaTab />,
    'surat-perintah-mondok': <SuratPerintahMondokTab />,
    'surat-rujuk-internal': <SuratRujukInternalTab />,
    'surat-pengantar-audiometri': <SuratPengantarAudiometriTab />,

    'skdp-online': <SkdpOnline />,
    'history-skdp-rs': <HistorySkdpRs />,
    'riwayat-sep': <RiwayatSep />,
    'rujukan-fktp': <RujukanFktp />,

    'not-found': <p>tab not found</p>,
} as Record<string, ReactNode>

function RekamMedisLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab')

    useEffect(() => {
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            tab: 'surat-keterangan-sakit',
        }))
    }, [])

    return (
        <div className="grid h-full min-h-0 grid-cols-[300px_minmax(0,1fr)] gap-x-3">
            {/* Sidebar */}
            <SuratLeftSide searchParams={searchParams} setSearchParams={setSearchParams} />

            {/* Main Content */}
            <Card className="min-h-0 overflow-hidden py-0 shadow-none ring-0">
                <ScrollArea className="h-full">
                    <div className="p-px">
                        {TabComponents[activeTab as string]
                            ? TabComponents[activeTab as string]
                            : TabComponents['not-found']}
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}

export default RekamMedisLayout
