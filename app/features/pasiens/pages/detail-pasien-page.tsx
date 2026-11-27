import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate, type ClientLoaderFunctionArgs } from 'react-router'
import axios from 'axios'
import { ArrowLeft, Clock, HelpCircle, Plus, FileText, Printer, LogOut } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Field, FieldContent, FieldGroup, FieldTitle } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { ROLE, requireRoles } from '~/lib/guards'

type RawatType = 'RJ' | 'RI'
type TabType = 'dokter' | 'coding'
type PageState = {
    trxId: string
    rawat: RawatType
    tanggal: string
    doctorId: string
    justMyDoctor: boolean
    diagnosisTab: TabType
    procedureTab: TabType
    identitas: any
    posisi: any
    pemeriksaanTerakhir: any
    catatanPasien: string
    riwayatList: any[]
    klinis: any
    frame8Visible: boolean
    frBesar: {
        title: string
        text: string
        showRadGrid?: boolean
    } | null
    modalAlergi: boolean
    inputAlergi: string
    modalCatatan: boolean
    inputCatatan: string
    modalUnload: boolean
}

export async function clientLoader({ request }: ClientLoaderFunctionArgs) {
    return requireRoles(request, [ROLE.Admin, ROLE.Dokter, ROLE.Perawat])
}

export default function DetailPasienPage() {
    const params = useParams()
    const pasienId = params.pasienId || params.rmId || ''
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    const TRX_ID = searchParams.get('trx_id') || ''
    const Perawatan = (searchParams.get('perawatan') as RawatType) || 'RJ'
    const DR_ID = searchParams.get('dr_id') || ''
    const NM_DOKTER = searchParams.get('nm_dokter') || ''
    const ONPROSES = searchParams.get('on_proses') === 'true'

    const [state, setState] = useState<PageState>({
        trxId: TRX_ID,
        rawat: Perawatan,
        tanggal: '',
        doctorId: DR_ID,
        justMyDoctor: true,
        diagnosisTab: 'dokter',
        procedureTab: 'dokter',
        identitas: null,
        posisi: null,
        pemeriksaanTerakhir: null,
        catatanPasien: '',
        riwayatList: [],
        klinis: null,
        frame8Visible: false,
        frBesar: null,
        modalAlergi: false,
        inputAlergi: '',
        modalCatatan: false,
        inputCatatan: '',
        modalUnload: false,
    })

    const {
        trxId: TrxID,
        rawat: Rawat,
        tanggal: TGLP,
        doctorId: sDrPemeriksa,
        justMyDoctor,
        diagnosisTab,
        procedureTab,
        identitas,
        posisi,
        pemeriksaanTerakhir,
        catatanPasien,
        riwayatList,
        klinis,
        frame8Visible,
        frBesar,
        modalAlergi,
        inputAlergi,
        modalCatatan,
        inputCatatan,
        modalUnload,
    } = state

    const updateState = (patch: Partial<PageState>) => setState((prev) => ({ ...prev, ...patch }))

    const loadRiwayat = useCallback(
        async (filterDokter: boolean) => {
            if (!pasienId) return
            const res = await axios.get(`/api/rme/riwayat/${pasienId}`, {
                params: { dr_id: filterDokter ? DR_ID : '' },
            })
            const rows = res.data || []
            updateState({ riwayatList: rows })
            if (rows.length > 0) {
                setState((prev) => ({
                    ...prev,
                    trxId: prev.trxId || rows[0].TRX_ID,
                    rawat: prev.rawat || rows[0].RAWAT,
                }))
            }
        },
        [pasienId, DR_ID],
    )

    const loadDetailKunjungan = useCallback(async (selectedId: string, selectedRawat: 'RJ' | 'RI') => {
        if (!selectedId) return
        const res = await axios.get(`/api/rme/kunjungan/${selectedId}`, {
            params: { rawat: selectedRawat },
        })
        updateState({ klinis: res.data })
    }, [])

    useEffect(() => {
        if (!pasienId) return
        axios
            .get('/api/rme/init', {
                params: {
                    pasien_id: pasienId,
                    trx_id: TRX_ID,
                    perawatan: Perawatan,
                    dr_id: DR_ID,
                    on_proses: ONPROSES,
                },
            })
            .then((res) => {
                updateState({ identitas: res.data.identitas })
                updateState({ posisi: res.data.posisi })
                updateState({ catatanPasien: res.data.catatanPasien || '' })
                const last = res.data.pemeriksaanTerakhir
                if (last) {
                    updateState({ pemeriksaanTerakhir: last })
                    updateState({ trxId: last.TrxID })
                    updateState({ rawat: last.Rawat })
                    updateState({ tanggal: last.DateTime })
                    if (last.Rawat === 'RI') updateState({ frame8Visible: true })
                }
            })
    }, [pasienId, TRX_ID, Perawatan, DR_ID, ONPROSES])

    useEffect(() => {
        loadRiwayat(justMyDoctor)
    }, [loadRiwayat, justMyDoctor])

    useEffect(() => {
        if (TrxID) {
            loadDetailKunjungan(TrxID, Rawat)
        }
    }, [TrxID, Rawat, loadDetailKunjungan])

    const handleRowClick = (row: any) => {
        updateState({ trxId: row.TRX_ID })
        updateState({ tanggal: row.TANGGAL })
        updateState({ rawat: row.RAWAT })
        updateState({ doctorId: row.DR_ID || '' })
        updateState({ frame8Visible: row.RAWAT === 'RI' })
    }

    const handleCommand1 = async (copyResep = false) => {
        const activeTrxId = TRX_ID || TrxID
        if (!activeTrxId) return

        const res = await axios.post('/api/rme/entry-start', {
            trx_id: activeTrxId,
            source_trx_id: TrxID,
        })
        navigate(`/rme/${pasienId}/entry?trx_id=${activeTrxId}&copy_resep=${copyResep}&is_baru=${res.data.isBaru}`)
    }

    const handleCopyMode = async (mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure') => {
        try {
            const res = await axios.post('/api/rme/copy', {
                trx_id: TRX_ID,
                source_trx_id: TrxID,
                mode,
                perawatan: Perawatan,
                dr_id: DR_ID,
            })
            alert(res.data.message)
            loadDetailKunjungan(TRX_ID, Perawatan)
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menyalin data')
        }
    }

    const handleSimpanAlergi = async () => {
        await axios.patch(`/api/rme/pasien/${pasienId}/alergi`, {
            alergi: inputAlergi,
        })
        setState((prev) => ({ ...prev, identitas: { ...prev.identitas, ALERGI: inputAlergi } }))
        updateState({ modalAlergi: false })
    }

    const handleSimpanCatatanDokter = async () => {
        await axios.patch(`/api/rme/pasien/${pasienId}/catatan-dokter`, {
            catatan: inputCatatan,
            dr_id: DR_ID,
        })
        updateState({ catatanPasien: inputCatatan })
        updateState({ modalCatatan: false })
    }

    const handleCommand16Icare = async () => {
        try {
            const res = await axios.post('/api/rme/bpjs/icare', {
                dr_id: DR_ID,
                no_asuransi: identitas?.ASURANSI_POLIS || '',
            })
            if (res.data.url) window.open(res.data.url, '_blank', 'noopener,noreferrer')
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal memanggil i-Care')
        }
    }

    const handleCommand19JadwalOp = async () => {
        try {
            const res = await axios.post('/api/rme/jadwal-op/token', {
                pasien_id: pasienId,
                trx_id: TRX_ID,
            })
            if (res.data.url) window.open(res.data.url, '_blank', 'noopener,noreferrer')
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal membuka jadwal operasi')
        }
    }

    const handleCmdClose = () => {
        if (ONPROSES) {
            updateState({ modalUnload: true })
        } else {
            navigate(-1)
        }
    }

    const handleConfirmUnload = async (action: 'yes' | 'no') => {
        try {
            await axios.post('/api/rme/unload', {
                trx_id: TRX_ID,
                perawatan: Perawatan,
                action,
            })
            updateState({ modalUnload: false })
            navigate(-1)
        } catch (err: any) {
            if (err.response?.data?.status === 'MISSING_DIAGNOSA') {
                alert(err.response.data.message)
                updateState({ modalUnload: false })
                handleCommand1(false)
            }
        }
    }

    const formatPemeriksaanText = () => {
        if (!klinis) return ''
        if (klinis.pemeriksaan) {
            const p = klinis.pemeriksaan
            return (
                `DOKTER: ${p.NAME || ''}\n\n${p.PEMERIKSAAN || ''}\n` +
                `Anjuran Rehabilitasi: ${p.REHAB_ANJURAN || ''}\n` +
                `Evaluasi: ${p.REHAB_EVALUASI || ''}\n` +
                `Suspek Penyakit Akibat Kerja: ${p.REHAB_SUSPEK_PENYAKIT_KERJA || ''}\n` +
                `Frekuensi per Siklus: ${p.REHAB_FREKUENSI_TINDAKAN_SIKLUS || ''}\n` +
                `Tindakan Rehabilitasi: ${p.REHAB_TINDAKAN || ''}`
            )
        }
        if (klinis.dokterFallback) return `DOKTER: ${klinis.dokterFallback}`
        return 'Tidak ada pemeriksaan atau dokter tidak mengentry'
    }

    const formatTindakanText = () => {
        if (!klinis?.tindakan?.length) return 'Tidak Ada Tindakan'
        return klinis.tindakan
            .map(
                (t: any, i: number) =>
                    `${i + 1}. ${t.TINDAKAN_NAME}(${t.TINDAKAN})\nPetugas : ${t.PETUGAS_NAME}\nKet : ${t.NOTE || ''}\nWaktu : ${t.DATE_TIME}`,
            )
            .join('\n\n')
    }

    const formatLabText = () => {
        if (!klinis?.lab?.length) return 'Tidak ada pemeriksaan Laboratorium'
        return klinis.lab
            .map(
                (l: any, i: number) =>
                    `${i + 1}. ${l.NAME} (${l.LAB_CODE})\nHASIL :\n${(l.NOTE || '').split(',').join('\n')}\nDokter : ${l.DOKTER_NAME || ''}\nWaktu : ${l.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatRadText = () => {
        if (!klinis?.rad?.length) return 'Tidak ada pemeriksaan Radiologi'
        return klinis.rad
            .map(
                (r: any, i: number) =>
                    `${i + 1}. ${r.NAME} (${r.RADIO_ID})\nHASIL :\n${r.NOTE || ''}\nDokter : ${r.DOKTER_NAME || ''}\nRadiografer : ${r.PERAWAT_NAME || ''}\nWaktu : ${r.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatPenunjangText = () => {
        if (!klinis?.penunjangLain?.length) return 'Tidak Ada Penunjang Lain.'
        return klinis.penunjangLain
            .map(
                (p: any, i: number) =>
                    `${i + 1}. ${p.TINDAKAN}\nKESIMPULAN :\n${p.KESIMPULAN || ''}\nDokter Pengirim : ${p.DR_PENGIRIM || ''}\nDokter Periksa : ${p.DR_PERIKSA || ''}\nWaktu : ${p.TGL_PERIKSA}`,
            )
            .join('\n\n')
    }

    const tRS = klinis?.tarif?.tarifRs || 0
    const tCB = klinis?.tarif?.tarifCbg || 0
    const cbgBadgeClass =
        tRS > tCB
            ? 'bg-destructive text-destructive-foreground hover:bg-destructive'
            : tRS < tCB
              ? 'bg-emerald-600 text-white hover:bg-emerald-600'
              : 'bg-background text-foreground border border-border'

    // Override field-sizing-content bawaan shadcn/ui agar Textarea elastis mengikuti tinggi container
    const shadcnElasticTextareaClass =
        'field-sizing-fixed flex-1 min-h-[110px] lg:min-h-0 h-full w-full resize-none overflow-y-auto break-words whitespace-pre-wrap text-xs bg-background shadow-none'

    const identitasRows = [
        ['Tgl Lahir', identitas?.TGL_LAHIR || '-'],
        ['Umur', identitas?.UMUR || '-'],
        ['Asuransi', identitas?.asuransi || '-'],
        ['No Asuransi', identitas?.ASURANSI_POLIS || '-'],
    ]

    return (
        <div className="min-h-screen lg:h-screen w-full lg:overflow-hidden bg-background p-2.5 flex flex-col gap-2">
            {/* HEADER NAVIGASI */}
            <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h1 className="text-base lg:text-lg font-semibold tracking-tight">Rekam Medis Pasien</h1>
                    <Badge variant="secondary">
                        {Perawatan === 'RJ' ? 'Rawat Jalan' : Perawatan === 'RI' ? 'Rawat Inap' : 'Rekam Medis'}
                    </Badge>
                    {TRX_ID && (
                        <Badge variant="outline" className="font-mono text-xs">
                            TRX: {TRX_ID}
                        </Badge>
                    )}
                    <span className="text-xs text-muted-foreground truncate">
                        No. RM {identitas?.NO_RM || pasienId} · {identitas?.NAME || 'Memuat data pasien...'}
                    </span>
                </div>

                <Button type="button" variant="outline" size="sm" onClick={handleCmdClose}>
                    <ArrowLeft data-icon="inline-start" className="h-4 w-4 mr-1" />
                    Kembali
                </Button>
            </header>

            {/* GRID UTAMA ELASTIS */}
            <div className="flex-1 min-h-0 grid gap-2 lg:grid-cols-[minmax(17rem,21%)_minmax(0,1fr)]">
                {/* SIDEBAR PASIEN */}
                <aside className="flex flex-col gap-2 min-h-0">
                    <Card className="gap-0 overflow-hidden bg-primary/5 py-0 shrink-0">
                        <CardHeader className="gap-1.5 bg-primary p-3 text-primary-foreground">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold tracking-wider">
                                    {Perawatan === 'RJ'
                                        ? 'RAWAT JALAN'
                                        : Perawatan === 'RI'
                                          ? 'RAWAT INAP'
                                          : 'REKAM MEDIS'}
                                </p>
                                <div className="flex items-center gap-1">
                                    <Badge
                                        variant="outline"
                                        className="border-primary-foreground/40 text-primary-foreground font-mono text-[11px]"
                                    >
                                        {Perawatan === 'RI'
                                            ? `Kamar ${posisi?.KAMAR_ID || '-'}`
                                            : `Antrian ${posisi?.ANTRIAN || '-'}`}
                                    </Badge>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="secondary"
                                        className="h-6 w-6"
                                        title="Riwayat Waktu"
                                    >
                                        <Clock className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 text-xs pt-0.5">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="opacity-75">{Perawatan === 'RI' ? 'DPJP' : 'Dokter'}</p>
                                    <p className="text-right font-semibold truncate">
                                        {Perawatan === 'RI' ? posisi?.DPJP || '-' : posisi?.DOKTER || NM_DOKTER || '-'}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <p className="opacity-75">{Perawatan === 'RI' ? 'Ruang' : 'Klinik'}</p>
                                    <p className="text-right font-semibold truncate">
                                        {Perawatan === 'RI' ? posisi?.KAMAR_ID || '-' : posisi?.POLI || '-'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="text-sm leading-snug font-semibold truncate">
                                        {identitas?.NAME || 'Memuat Nama...'}
                                    </p>
                                    <p className="text-xs opacity-80">No. RM {identitas?.NO_RM || pasienId}</p>
                                </div>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="secondary"
                                    className="h-6 w-6 shrink-0"
                                    title="Detail Klaim / SEP"
                                    onClick={() =>
                                        window.open(`/api/rme/klaim-sep/${TrxID}`, '_blank', 'noopener,noreferrer')
                                    }
                                >
                                    <HelpCircle className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </CardHeader>

                        <CardContent className="p-3">
                            <FieldGroup className="gap-1.5">
                                {identitasRows.map(([label, value]) => (
                                    <Field
                                        key={label}
                                        orientation="horizontal"
                                        className="*:data-[slot=field-label]:w-24 text-xs"
                                    >
                                        <FieldTitle className="text-muted-foreground text-xs">{label}</FieldTitle>
                                        <FieldContent className="items-end">
                                            <p className="text-xs font-medium truncate">{value}</p>
                                        </FieldContent>
                                    </Field>
                                ))}
                            </FieldGroup>

                            <Separator className="my-2.5" />

                            <div className="flex gap-1.5 items-stretch">
                                <Field className="flex-1 min-w-0 gap-1 rounded-lg border border-destructive/50 bg-destructive/100 p-2 max-h-16 overflow-y-auto">
                                    <FieldTitle className="text-[11px] font-semibold text-white/80">
                                        Catatan :
                                    </FieldTitle>
                                    <FieldContent>
                                        <p className="text-white leading-tight break-words">
                                            {identitas?.ALERGI || 'Tidak ada catatan alergi.'}
                                        </p>
                                    </FieldContent>
                                </Field>

                                <div className="flex flex-col gap-1 shrink-0">
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 px-2"
                                        title="Ubah Catatan Alergi"
                                        onClick={() => {
                                            updateState({ inputAlergi: identitas?.ALERGI || '' })
                                            updateState({ modalAlergi: true })
                                        }}
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="destructive"
                                        className="h-7 px-2 text-[10px] font-bold"
                                        title="Ubah Catatan Penting Dokter"
                                        onClick={() => {
                                            updateState({ inputCatatan: catatanPasien })
                                            updateState({ modalCatatan: true })
                                        }}
                                    >
                                        CTT
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* PEMERIKSAAN TERAKHIR */}
                    <Card
                        onClick={() => {
                            if (pemeriksaanTerakhir) {
                                updateState({ trxId: pemeriksaanTerakhir.TrxID })
                                updateState({ rawat: pemeriksaanTerakhir.Rawat })
                            }
                        }}
                        className="gap-0 bg-primary/5 py-0 shrink-0 cursor-pointer hover:bg-primary/10 transition-colors"
                    >
                        <CardHeader className="border-b px-3 py-2 flex flex-row items-center justify-between gap-2 bg-yellow-300">
                            <CardTitle className="text-xs">Pemeriksaan Terakhir</CardTitle>
                            <CardDescription className="text-[11px]">
                                {pemeriksaanTerakhir?.DateTime || 'Belum ada'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-3 py-2 text-xs">
                            <p className="font-medium truncate">
                                {pemeriksaanTerakhir
                                    ? `${pemeriksaanTerakhir.Rawat}: ${pemeriksaanTerakhir.TEMPAT}`
                                    : '-'}
                            </p>
                            <p className="text-muted-foreground truncate">{pemeriksaanTerakhir?.nmDokter || '-'}</p>
                        </CardContent>
                    </Card>

                    {/* RIWAYAT PEMERIKSAAN */}
                    <Card className="flex-1 min-h-[200px] lg:min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                        <CardHeader className="border-b px-3 py-2 shrink-0 flex flex-row items-center justify-between gap-2 bg-yellow-300">
                            <CardTitle className="text-xs">Riwayat Pemeriksaan</CardTitle>
                            <CardDescription className="text-[11px]">{riwayatList.length} kunjungan</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 flex flex-col gap-2 p-2.5">
                            <div className="flex items-center gap-1.5 shrink-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className="flex-1 min-w-0 text-xs truncate bg-orange-500 text-white hover:bg-orange-600 border-orange-500"
                                    onClick={() => {
                                        updateState({ justMyDoctor: false })
                                        loadRiwayat(false)
                                    }}
                                >
                                    Tampilkan Riwayat Pemeriksaan Lain
                                </Button>
                                <label
                                    className="flex items-center gap-1.5 text-xs text-muted-foreground bg-background px-2 py-1 rounded border cursor-pointer shrink-0"
                                    title="Filter hanya dokter saya"
                                >
                                    <Checkbox
                                        checked={justMyDoctor}
                                        onCheckedChange={(val) => {
                                            const checked = Boolean(val)
                                            updateState({ justMyDoctor: checked })
                                            loadRiwayat(checked)
                                        }}
                                    />
                                    <span>Dokter Saya</span>
                                </label>
                            </div>

                            <div className="flex-1 min-h-0 overflow-y-auto rounded-md border bg-background">
                                <Table>
                                    <TableHeader className="bg-muted/50 sticky top-0 z-10">
                                        <TableRow>
                                            <TableHead className="h-7 px-2 text-xs">Tanggal</TableHead>
                                            <TableHead className="h-7 px-1.5 text-xs text-center">RWT</TableHead>
                                            <TableHead className="h-7 px-2 text-xs">Keterangan</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {riwayatList.map((row) => {
                                            const isSelected = row.TRX_ID === TrxID
                                            const isRI = row.RAWAT === 'RI'
                                            const isUGD = row.TEMPAT === 'UGD'
                                            const isSameDr = row.DOKTER === NM_DOKTER || row.DR_ID === DR_ID

                                            return (
                                                <TableRow
                                                    key={row.TRX_ID}
                                                    onClick={() => handleRowClick(row)}
                                                    className={`cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-primary/15 font-semibold ring-1 ring-inset ring-primary'
                                                            : ''
                                                    }`}
                                                >
                                                    <TableCell
                                                        className={`px-2 py-1.5 text-xs whitespace-nowrap ${
                                                            isRI ? 'bg-emerald-500/15' : ''
                                                        }`}
                                                    >
                                                        {row.TANGGAL}
                                                    </TableCell>
                                                    <TableCell className="px-1.5 py-1.5 text-center">
                                                        <Badge
                                                            variant={isUGD ? 'destructive' : 'secondary'}
                                                            className="text-[10px] px-1.5 py-0"
                                                        >
                                                            {row.RAWAT}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell
                                                        className={`px-2 py-1.5 text-xs whitespace-normal ${
                                                            isSameDr ? 'bg-amber-500/15' : ''
                                                        }`}
                                                    >
                                                        {row.TEMPAT} ({row.DOKTER}){row.KONSUL ? ' - KONSUL' : ''}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </aside>

                {/* AREA KLINIS ELASTIS 3 KOLOM + FOOTER */}
                <main className="flex-1 min-h-0 flex flex-col gap-2 min-w-0 relative">
                    <div className="flex-1 min-h-0 grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                        {/* KOLOM 1: PEMERIKSAAN (SOAP) & TINDAKAN */}
                        <div className="flex flex-col gap-2 min-h-0 min-w-0">
                            <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                <CardHeader className="border-b px-3 py-2 shrink-0 flex flex-row items-center justify-between gap-2">
                                    <CardTitle className="text-xs truncate">Pemeriksaan</CardTitle>
                                    <CardAction>
                                        <Badge variant="secondary" className="text-[11px]">
                                            {TGLP || 'Tanggal kosong'}
                                        </Badge>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col gap-2">
                                    <Textarea
                                        readOnly
                                        onDoubleClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'PEMERIKSAAN',
                                                    text: formatPemeriksaanText(),
                                                },
                                            })
                                        }
                                        value={formatPemeriksaanText()}
                                        className={`${shadcnElasticTextareaClass} font-mono`}
                                    />
                                    <div className="grid grid-cols-2 gap-1.5 shrink-0">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="text-xs truncate"
                                            onClick={() => handleCopyMode('subjektif')}
                                        >
                                            Gunakan Subjektif
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="text-xs truncate"
                                            onClick={() => handleCopyMode('fisik')}
                                        >
                                            Gunakan Objektif
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                <CardHeader className="border-b px-3 py-2 shrink-0">
                                    <CardTitle className="text-xs truncate">Tindakan</CardTitle>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                    <Textarea
                                        readOnly
                                        onDoubleClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'TINDAKAN',
                                                    text: formatTindakanText(),
                                                },
                                            })
                                        }
                                        value={formatTindakanText()}
                                        className={shadcnElasticTextareaClass}
                                    />
                                </CardContent>
                            </Card>
                        </div>

                        {/* KOLOM 2: DIAGNOSIS + PROCEDURE & LABORATORIUM + RADIOLOGI */}
                        <div className="flex flex-col gap-2 min-h-0 min-w-0">
                            <div className="flex-1 min-h-0 flex flex-col gap-2">
                                {/* DIAGNOSIS */}
                                <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                    <CardHeader className="border-b px-3 py-2 shrink-0 flex flex-row items-center justify-between gap-1">
                                        <CardTitle className="text-xs truncate">Diagnosis</CardTitle>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <ButtonGroup>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={diagnosisTab === 'dokter' ? 'secondary' : 'ghost'}
                                                    className="text-[11px] px-2"
                                                    onClick={() => updateState({ diagnosisTab: 'dokter' })}
                                                >
                                                    Diagnosa Dokter
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={diagnosisTab === 'coding' ? 'secondary' : 'ghost'}
                                                    className="text-[11px] px-2"
                                                    onClick={() => updateState({ diagnosisTab: 'coding' })}
                                                >
                                                    Diagnosa Coding
                                                </Button>
                                            </ButtonGroup>
                                            {TRX_ID !== '' && sDrPemeriksa === DR_ID && (
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="text-[11px] px-2"
                                                    onClick={() => handleCopyMode('diagnosa')}
                                                >
                                                    Gunakan Diagnosa
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                        <Textarea
                                            readOnly
                                            onDoubleClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'DIAGNOSA',
                                                        text: (
                                                            (diagnosisTab === 'dokter'
                                                                ? klinis?.diagnosa
                                                                : klinis?.diagnosaCoding) || []
                                                        )
                                                            .map((d: string, i: number) => `${i + 1}. ${d}`)
                                                            .join('\n'),
                                                    },
                                                })
                                            }
                                            value={
                                                diagnosisTab === 'dokter'
                                                    ? klinis?.diagnosa?.length
                                                        ? klinis.diagnosa
                                                              .map((d: string, i: number) => `${i + 1}. ${d}`)
                                                              .join('\n')
                                                        : 'Tidak ada diagnosa atau dokter tidak mengentry'
                                                    : klinis?.diagnosaCoding?.length
                                                      ? klinis.diagnosaCoding
                                                            .map((d: string, i: number) => `${i + 1}. ${d}`)
                                                            .join('\n')
                                                      : 'Tidak ada diagnosa atau dokter tidak mengentry'
                                            }
                                            className={shadcnElasticTextareaClass}
                                        />
                                    </CardContent>
                                </Card>

                                {/* PROCEDURE */}
                                <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                    <CardHeader className="border-b px-3 py-2 shrink-0 flex flex-row items-center justify-between gap-1">
                                        <CardTitle className="text-xs truncate">Procedure</CardTitle>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <ButtonGroup>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={procedureTab === 'dokter' ? 'secondary' : 'ghost'}
                                                    className="text-[11px] px-2"
                                                    onClick={() => updateState({ procedureTab: 'dokter' })}
                                                >
                                                    Procedure Dokter
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={procedureTab === 'coding' ? 'secondary' : 'ghost'}
                                                    className="text-[11px] px-2"
                                                    onClick={() => updateState({ procedureTab: 'coding' })}
                                                >
                                                    Procedure Coding
                                                </Button>
                                            </ButtonGroup>
                                            {TRX_ID !== '' && sDrPemeriksa === DR_ID && (
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="text-[11px] px-2"
                                                    disabled={!klinis?.prosedurDokter?.length}
                                                    onClick={() => handleCopyMode('procedure')}
                                                >
                                                    Gunakan Procedure
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                        <Textarea
                                            readOnly
                                            onDoubleClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'PROSEDUR',
                                                        text: (
                                                            (procedureTab === 'dokter'
                                                                ? klinis?.prosedurDokter
                                                                : klinis?.prosedurCoding) || []
                                                        )
                                                            .map(
                                                                (p: any, i: number) =>
                                                                    `${i + 1}. ${p.NAMA} (${p.ICD9 || ''})`,
                                                            )
                                                            .join('\n'),
                                                    },
                                                })
                                            }
                                            value={(
                                                (procedureTab === 'dokter'
                                                    ? klinis?.prosedurDokter
                                                    : klinis?.prosedurCoding) || []
                                            )
                                                .map((p: any, i: number) => `${i + 1}. ${p.NAMA} (${p.ICD9 || ''})`)
                                                .join('\n')}
                                            className={shadcnElasticTextareaClass}
                                        />
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="flex-1 min-h-0 flex flex-col gap-2">
                                {/* LABORATORIUM */}
                                <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                    <CardHeader className="border-b px-3 py-2 shrink-0 flex flex-row items-center justify-between gap-1">
                                        <CardTitle className="text-xs truncate">Laboratorium</CardTitle>
                                        <CardAction>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                onClick={async () => {
                                                    const res = await axios.get(`/api/rme/laporan/lab/${TrxID}`)
                                                    updateState({
                                                        frBesar: {
                                                            title: 'CETAK HASIL LAB',
                                                            text: JSON.stringify(res.data, null, 2),
                                                        },
                                                    })
                                                }}
                                            >
                                                <Printer className="h-3 w-3 mr-1" /> Cetak
                                            </Button>
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                        <Textarea
                                            readOnly
                                            onDoubleClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'HASIL LABORATORIUM',
                                                        text: formatLabText(),
                                                    },
                                                })
                                            }
                                            value={formatLabText()}
                                            className={shadcnElasticTextareaClass}
                                        />
                                    </CardContent>
                                </Card>

                                {/* RADIOLOGI */}
                                <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                    <CardHeader className="border-b px-3 py-2 shrink-0 flex flex-row items-center justify-between gap-1">
                                        <CardTitle className="text-xs truncate">Radiologi</CardTitle>
                                        <CardAction>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                onClick={async () => {
                                                    const res = await axios.get(`/api/rme/laporan/rad/${TrxID}`)
                                                    updateState({
                                                        frBesar: {
                                                            title: 'CETAK HASIL RADIOLOGI',
                                                            text: JSON.stringify(res.data, null, 2),
                                                        },
                                                    })
                                                }}
                                            >
                                                <Printer className="h-3 w-3 mr-1" /> Cetak
                                            </Button>
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                        <Textarea
                                            readOnly
                                            onDoubleClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'HASIL RADIOLOGI',
                                                        text: formatRadText(),
                                                        showRadGrid: true,
                                                    },
                                                })
                                            }
                                            value={formatRadText()}
                                            className={shadcnElasticTextareaClass}
                                        />
                                    </CardContent>
                                </Card>
                            </div>
                        </div>

                        {/* KOLOM 3: CATATAN PENTING + RESEP & PENUNJANG LAIN */}
                        <div className="flex flex-col gap-2 min-h-0 min-w-0 md:col-span-2 lg:col-span-1">
                            <div className="flex-1 min-h-0 flex flex-col gap-2">
                                {/* CATATAN PENTING */}
                                <Card className="flex-1 min-h-0 gap-0 bg-primary/5 ring-destructive/40 py-0 flex flex-col overflow-hidden">
                                    <CardHeader className="border-b px-3 py-2 shrink-0">
                                        <CardTitle className="text-xs text-destructive truncate">
                                            Catatan Penting
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                        <Textarea
                                            readOnly
                                            onDoubleClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'CATATAN PENTING',
                                                        text: catatanPasien,
                                                    },
                                                })
                                            }
                                            value={catatanPasien}
                                            className={shadcnElasticTextareaClass}
                                        />
                                    </CardContent>
                                </Card>

                                {/* RESEP */}
                                <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                    <CardHeader className="border-b px-3 py-2 shrink-0 flex flex-row items-center justify-between gap-1">
                                        <CardTitle className="text-xs truncate">Resep</CardTitle>
                                        {TRX_ID !== '' && (
                                            <CardAction>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    disabled={!klinis?.hasResep}
                                                    onClick={() => handleCommand1(true)}
                                                >
                                                    Gunakan Resep
                                                </Button>
                                            </CardAction>
                                        )}
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                        <Textarea
                                            readOnly
                                            onDoubleClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'RESEP YANG DIBERIKAN',
                                                        text: klinis?.resep || '',
                                                    },
                                                })
                                            }
                                            value={klinis?.resep || ''}
                                            className={`${shadcnElasticTextareaClass} font-mono`}
                                        />
                                    </CardContent>
                                </Card>
                            </div>

                            {/* PENUNJANG LAIN */}
                            <Card className="flex-1 min-h-0 gap-0 bg-primary/5 py-0 flex flex-col overflow-hidden">
                                <CardHeader className="border-b px-3 py-2 shrink-0">
                                    <CardTitle className="text-xs truncate">Penunjang Lain</CardTitle>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-2.5 flex flex-col">
                                    <Textarea
                                        readOnly
                                        value={formatPenunjangText()}
                                        className={shadcnElasticTextareaClass}
                                    />
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* FOOTER BAR ELASTIS */}
                    <Card className="h-[58px] shrink-0 gap-0 bg-primary/5 py-0 flex flex-row items-center px-2 gap-2 overflow-hidden">
                        <div className="flex flex-col gap-1 w-60 shrink-0">
                            <Input readOnly value={TrxID} className="h-5 text-[10px] px-1.5 font-mono bg-background" />
                            <div className="grid grid-cols-2 gap-1">
                                <Button
                                    type="button"
                                    size="xs"
                                    disabled={!TrxID}
                                    className="h-6 text-[10px] px-1.5 font-semibold truncate"
                                    onClick={() => handleCommand1(false)}
                                >
                                    {ONPROSES ? 'Entry Pemeriksaan' : 'Edit Pemeriksaan'}
                                </Button>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-6 text-[10px] px-1.5 truncate"
                                    onClick={() =>
                                        window.open(`/api/rme/file-digital/${identitas?.NO_RM || ''}`, '_blank')
                                    }
                                >
                                    <FileText className="h-3 w-3 mr-1 shrink-0" /> Lihat File Scan
                                </Button>
                            </div>
                        </div>

                        <div className="border rounded-md px-2 py-1 flex items-center gap-1.5 h-[46px] bg-background shrink-0">
                            <div className="space-y-0.5 text-[10px]">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-medium text-muted-foreground">Tarif RS :</span>
                                    <span className="font-mono font-bold">{Number(tRS).toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-medium text-muted-foreground">Tarif InaCBG&apos;s :</span>
                                    <Badge className={`h-4 px-1.5 text-[10px] font-mono ${cbgBadgeClass}`}>
                                        {Number(tCB).toLocaleString('id-ID')}
                                    </Badge>
                                </div>
                            </div>
                            <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                className="h-full text-[10px] px-2"
                                onClick={() => window.open(`/api/rme/detail-tarif/${TrxID}`, '_blank')}
                            >
                                Detail
                            </Button>
                        </div>

                        <div className="flex-1 min-w-0 h-[46px] grid grid-cols-7 gap-1">
                            <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                className="h-full text-[10px] px-1 leading-tight whitespace-normal"
                                onClick={() => window.open(`/api/rme/riwayat-penunjang/${pasienId}`, '_blank')}
                            >
                                Riwayat Penunjang
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                className="h-full text-[10px] px-1 font-semibold"
                                onClick={handleCommand16Icare}
                            >
                                ICare
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                className="h-full text-[10px] px-1 leading-tight whitespace-normal"
                                onClick={async () => {
                                    const res = await axios.get(`/api/rme/laporan/mcu/${TrxID}`)
                                    updateState({
                                        frBesar: {
                                            title: 'HASIL MCU',
                                            text: JSON.stringify(res.data, null, 2),
                                        },
                                    })
                                }}
                            >
                                HASIL MCU
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                className="h-full text-[10px] px-1 font-semibold"
                                onClick={() => navigate(`/rme/${pasienId}/cppt?trx_id=${TrxID}`)}
                            >
                                CPPT
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                disabled={!klinis?.hasOperasi}
                                className="h-full text-[10px] px-1 leading-tight whitespace-normal"
                                onClick={() => window.open(`/api/rme/file-operasi/${TrxID}`, '_blank')}
                            >
                                Hasil Tindakan Operasi
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                className="h-full text-[10px] px-1 leading-tight whitespace-normal"
                                onClick={handleCommand19JadwalOp}
                            >
                                Jadwal OP
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                variant="destructive"
                                onClick={handleCmdClose}
                                className="h-full text-[10px] px-1 font-semibold"
                            >
                                <LogOut className="h-3 w-3 mr-1 shrink-0" /> Tutup
                            </Button>
                        </div>
                    </Card>

                    {/* OVERLAY RESUME RAWAT INAP */}
                    {frame8Visible && (
                        <div className="fixed lg:absolute inset-2 lg:inset-0 bg-background rounded-lg border-2 border-primary z-30 flex flex-col p-3 shadow-xl">
                            <div className="flex items-center justify-between border-b pb-2 mb-2">
                                <span className="font-semibold text-sm text-primary">
                                    RESUME MEDIS RAWAT INAP ({TrxID})
                                </span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => updateState({ frame8Visible: false })}
                                >
                                    Tutup
                                </Button>
                            </div>
                            <iframe
                                title="Resume Medis Rawat Inap"
                                src={`/api/rme/laporan/resume-ranap/${TrxID}`}
                                className="flex-1 w-full border rounded-md"
                            />
                        </div>
                    )}
                </main>
            </div>

            {/* MODAL 1: ZOOM TEKS & LINK PACS RADIOLOGI */}
            <Dialog open={Boolean(frBesar)} onOpenChange={() => updateState({ frBesar: null })}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{frBesar?.title}</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        readOnly
                        value={frBesar?.text || ''}
                        className="field-sizing-fixed h-[45vh] font-mono text-xs resize-none overflow-y-auto break-words whitespace-pre-wrap"
                    />
                    {frBesar?.showRadGrid && klinis?.rad?.length > 0 && (
                        <div className="border rounded-md divide-y text-xs max-h-36 overflow-y-auto">
                            {klinis.rad.map((r: any) => (
                                <div
                                    key={`${r.RADIO_ID}_${r.SEQ_NO}`}
                                    onDoubleClick={() => {
                                        const url = `${klinis.teleRadBaseUrl}index.php/Pemeriksaan/tampilPemeriksaan/${pasienId}/${TrxID}/${r.SEQ_NO}/${identitas?.NO_RM}`
                                        window.open(url, '_blank', 'noopener,noreferrer')
                                    }}
                                    className="p-2 hover:bg-muted cursor-pointer flex justify-between"
                                    title="Klik ganda untuk membuka citra radiologi"
                                >
                                    <span className="font-mono">{r.RADIO_ID}</span>
                                    <span>{r.NAME}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* MODAL 2: CATATAN ALERGI */}
            <Dialog open={modalAlergi} onOpenChange={(open) => updateState({ modalAlergi: open })}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Catatan Alergi</DialogTitle>
                    </DialogHeader>
                    <Input value={inputAlergi} onChange={(e) => updateState({ inputAlergi: e.target.value })} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => updateState({ modalAlergi: false })}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleSimpanAlergi}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL 3: CATATAN DOKTER */}
            <Dialog open={modalCatatan} onOpenChange={(open) => updateState({ modalCatatan: open })}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Catatan Dokter</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        value={inputCatatan}
                        onChange={(e) => updateState({ inputCatatan: e.target.value })}
                        className="field-sizing-fixed h-32 resize-none overflow-y-auto break-words"
                    />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => updateState({ modalCatatan: false })}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleSimpanCatatanDokter}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL 4: VALIDASI FORM_UNLOAD */}
            <Dialog open={modalUnload} onOpenChange={(open) => updateState({ modalUnload: open })}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Konfirmasi Keluar</DialogTitle>
                        <DialogDescription>
                            Tekan YES untuk menandai Sebagai Pasien yang Sudah Selesai Diperiksa, atau No untuk Menandai
                            Pasien yang BELUM SELESAI DIPERIKSA.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-2 pt-2">
                        <Button
                            type="button"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => handleConfirmUnload('yes')}
                        >
                            Yes (Sudah Selesai Diperiksa)
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => handleConfirmUnload('no')}>
                            No (Belum Selesai Diperiksa)
                        </Button>
                        <Button type="button" variant="outline" onClick={() => updateState({ modalUnload: false })}>
                            Cancel
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
