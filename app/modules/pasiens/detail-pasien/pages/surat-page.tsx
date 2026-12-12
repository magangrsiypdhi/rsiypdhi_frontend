import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import DischargePlanning from '../tabs/surat/discharge-planning/discharge-planning'
import HistorySkdpRs from '../tabs/surat/histori-skdp-rs/history-skdp-rs'
import SuratKematian from '../tabs/surat/kematian/kematian'
import KesehatanJiwa from '../tabs/surat/kesehatan-jiwa/kesehatan-jiwa'
import KeteranganEmergency from '../tabs/surat/keterangan-emergency/keterangan-emergency'
import KeteranganSakit from '../tabs/surat/keterangan-sakit/keterangan-sakit'
import KeteranganSehat from '../tabs/surat/keterangan-sehat/keterangan-sehat'
import PengantarAudiometri from '../tabs/surat/pengantar-audiometri/pengantar-audiometri'
import SuratPerintahMondok from '../tabs/surat/perintah-mondok/perintah-mondok'
import RiwayatSep from '../tabs/surat/riwayat-sep/riwayat-sep'
import RujukInternal from '../tabs/surat/rujuk-internal/rujuk-internal'
import RujukanFktp from '../tabs/surat/rujukan-fktp/rujukan-fktp'
import Skdp from '../tabs/surat/skdp/skdp'
import SkdpOffline from '../tabs/surat/skdp-offline/skdp-offline'
import SkdpOnline from '../tabs/surat/skdp-online/skdp-online'

function SuratPage() {
    const { searchParams } = useReduceQueryParams()
    const activeTab = searchParams.get('tab')

    if (!activeTab) return null

    switch (activeTab) {
        case 'surat-keterangan-sakit':
            return <KeteranganSakit />
        case 'surat-keterangan-sehat':
            return <KeteranganSehat />
        case 'surat-keterangan-emergency':
            return <KeteranganEmergency />
        case 'skdp':
            return <Skdp />
        case 'skdp-offline':
            return <SkdpOffline />
        case 'skdp-online':
            return <SkdpOnline />
        case 'history-skdp-rs':
            return <HistorySkdpRs />
        case 'riwayat-sep':
            return <RiwayatSep />
        case 'rujukan-fktp':
            return <RujukanFktp />
        case 'discharge-planning':
            return <DischargePlanning />
        case 'kesehatan-jiwa':
            return <KesehatanJiwa />
        case 'surat-perintah-mondok':
            return <SuratPerintahMondok />
        case 'surat-rujuk-internal':
            return <RujukInternal />
        case 'surat-pengantar-audiometri':
            return <PengantarAudiometri />
        case 'surat-kematian':
            return <SuratKematian />
    }
}

export default SuratPage
