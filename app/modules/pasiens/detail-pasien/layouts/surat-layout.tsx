import type { ComponentType } from 'react'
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

const DEFAULT_TAB = 'surat-keterangan-sakit'

const tabComponents: Record<string, ComponentType> = {
    'surat-keterangan-sakit': KeteranganSakit,
    'surat-keterangan-sehat': KeteranganSehat,
    'surat-keterangan-emergency': KeteranganEmergency,

    skdp: Skdp,
    'skdp-offline': SkdpOffline,
    'skdp-online': SkdpOnline,
    'history-skdp-rs': HistorySkdpRs,
    'riwayat-sep': RiwayatSep,
    'rujukan-fktp': RujukanFktp,

    'discharge-planning': DischargePlanning,
    'kesehatan-jiwa': KesehatanJiwa,
    'surat-perintah-mondok': PerintahMondok,
    'surat-rujuk-internal': RujukInternal,
    'surat-pengantar-audiometri': PengantarAudiometri,
    'surat-kematian': Kematian,
}

function NotFoundTab() {
    return <p className="p-4 text-sm text-muted-foreground">Tab tidak ditemukan.</p>
}

function SuratLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab') ?? DEFAULT_TAB
    const ActiveTab = tabComponents[activeTab] ?? NotFoundTab

    return (
        <div className="grid min-h-0 flex-1 grid-cols-[250px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-x-2">
            {/* Sidebar */}
            <SuratLeftSide searchParams={searchParams} setSearchParams={setSearchParams} />

            {/* Main Content */}
            <section className="flex min-h-0 min-w-0 flex-col rounded-xl">
                <ActiveTab />
            </section>
        </div>
    )
}

export default SuratLayout
