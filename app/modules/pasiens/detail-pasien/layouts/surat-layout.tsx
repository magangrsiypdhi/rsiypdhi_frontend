import { useEffect, type ReactNode } from 'react'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import SuratLeftSide from '../components/surat-leftside'
import FormSuratKeteranganSakitTab from '../tabs/surat/form-surat-keterangan-sakit-tab'
import FormSuratKeteranganSehatTab from '../tabs/surat/form-surat-keterangan-sehat-tab'
import HistorySkdpRs from '../tabs/surat/histori-skdp-rs/history-skdp-rs'
import SuratKematian from '../tabs/surat/kematian/kematian'
import SuratPerintahMondok from '../tabs/surat/perintah-mondok/perintah-mondok'
import RiwayatSep from '../tabs/surat/riwayat-sep/riwayat-sep'
import RujukanFktp from '../tabs/surat/rujukan-fktp/rujukan-fktp'
import SkdpOffline from '../tabs/surat/skdp-offline/skdp-offline'
import SkdpOnline from '../tabs/surat/skdp-online/skdp-online'
import SuratSkdp from '../tabs/surat/skdp/skdp'
import SuratDischargePlanningTab from '../tabs/surat/surat-discharge-planning'
import SuratKesehatanJiwaTab from '../tabs/surat/surat-kesehatan-jiwa'
import FormSuratKeteranganEmergencyTab from '../tabs/surat/surat-keterangan-emergency'
import SuratPengantarAudiometriTab from '../tabs/surat/surat-pengantar-audiometri'
import SuratRujukInternalTab from '../tabs/surat/surat-rujuk-internal'

const TabComponents = {
    'surat-keterangan-sakit': <FormSuratKeteranganSakitTab />,
    'surat-keterangan-sehat': <FormSuratKeteranganSehatTab />,
    'surat-keterangan-emergency': <FormSuratKeteranganEmergencyTab />,

    skdp: <SuratSkdp />,
    'skdp-offline': <SkdpOffline />,
    'skdp-online': <SkdpOnline />,
    'history-skdp-rs': <HistorySkdpRs />,
    'riwayat-sep': <RiwayatSep />,
    'rujukan-fktp': <RujukanFktp />,

    'discharge-planning': <SuratDischargePlanningTab />,
    'kesehatan-jiwa': <SuratKesehatanJiwaTab />,
    'surat-perintah-mondok': <SuratPerintahMondok />,
    'surat-rujuk-internal': <SuratRujukInternalTab />,
    'surat-pengantar-audiometri': <SuratPengantarAudiometriTab />,
    'surat-kematian': <SuratKematian />,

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
        <div className="grid h-full min-h-0 grid-cols-[250px_minmax(0,1fr)] gap-x-3">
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
