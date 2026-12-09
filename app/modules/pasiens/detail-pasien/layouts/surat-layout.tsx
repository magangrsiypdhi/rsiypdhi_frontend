import { useEffect, type ReactNode } from 'react'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import SuratLeftSide from '../components/surat-leftside'
import DischargePlanning from '../tabs/surat/discharge-planning/discharge-planning'
import HistorySkdpRs from '../tabs/surat/histori-skdp-rs/history-skdp-rs'
import Kematian from '../tabs/surat/kematian/kematian'
import KesehatanJiwa from '../tabs/surat/kesehatan-jiwa/kesehatan-jiwa'
import KeteranganEmergency from '../tabs/surat/keterangan-emergency/keterangan-emergency'
import KeteranganSakit from '../tabs/surat/keterangan-sakit/keterangan-sakit'
import KeteranganSehat from '../tabs/surat/keterangan-sehat/keterangan-sehat'
import PengantarAudiometri from '../tabs/surat/pengantar-audiometri/pengantar-audiometri'
import PerintahMondok from '../tabs/surat/perintah-mondok/perintah-mondok'
import RiwayatSep from '../tabs/surat/riwayat-sep/riwayat-sep'
import RujukInternal from '../tabs/surat/rujuk-internal/rujuk-internal'
import RujukanFktp from '../tabs/surat/rujukan-fktp/rujukan-fktp'
import SkdpOffline from '../tabs/surat/skdp-offline/skdp-offline'
import SkdpOnline from '../tabs/surat/skdp-online/skdp-online'
import Skdp from '../tabs/surat/skdp/skdp'

const TabComponents = {
    'surat-keterangan-sakit': <KeteranganSakit />,
    'surat-keterangan-sehat': <KeteranganSehat />,
    'surat-keterangan-emergency': <KeteranganEmergency />,

    skdp: <Skdp />,
    'skdp-offline': <SkdpOffline />,
    'skdp-online': <SkdpOnline />,
    'history-skdp-rs': <HistorySkdpRs />,
    'riwayat-sep': <RiwayatSep />,
    'rujukan-fktp': <RujukanFktp />,

    'discharge-planning': <DischargePlanning />,
    'kesehatan-jiwa': <KesehatanJiwa />,
    'surat-perintah-mondok': <PerintahMondok />,
    'surat-rujuk-internal': <RujukInternal />,
    'surat-pengantar-audiometri': <PengantarAudiometri />,
    'surat-kematian': <Kematian />,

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
