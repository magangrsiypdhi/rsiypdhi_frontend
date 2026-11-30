import { useState, useEffect, type FormEvent } from 'react'
import { Plus, Save, Trash2, X, Layers, BookmarkPlus, FolderOpen } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import {
    entryCardBaseClass,
    entryCardHeaderClass,
    type DiagnosisEntry,
    type IdentitasPasien,
    type KlinisData,
    type MasalahEntry,
    type ObatEntry,
    type PosisiPasien,
    type RawatType,
    type SuratSectionType,
} from '../type/detail-pasien.types'

const VITAL_SIGN_FIELDS = [
    { label: 'Tensi', unit: 'mmHg' },
    { label: 'Nadi', unit: 'x/mnt' },
    { label: 'Suhu', unit: '°C' },
    { label: 'Resp', unit: 'x/mnt' },
    { label: 'SpO2', unit: '%' },
    { label: 'BB', unit: 'kg' },
    { label: 'TB', unit: 'cm' },
    { label: 'Nyeri', unit: '1 sampai 10' },
]

const SUBJEKTIF_FIELDS = [
    'Keluhan Utama',
    'Riwayat Penyakit Sekarang',
    'Riwayat Penyakit Dahulu',
    'Riwayat Penyakit Keluarga',
]

const OBJEKTIF_FIELDS = [
    'Keadaan Umum',
    'Kepala & Leher',
    'Thorax (Cor & Pulmo)',
    'Abdomen',
    'Ekstremitas',
    'Status Lokalis',
]

const ATURAN_OBAT_OPTIONS = ['1x1', '1x2', '1x3', '2x1', '2x2', '2x3', '3x1', '3x2', '3x3', 'PRN']
const KEMASAN_RACIKAN_OPTIONS = ['Puyer / Bungkus', 'Kapsul', 'Salep / Krim', 'Sirup']

type KomposisiRacikanItem = {
    nama: string
    dosis: string
}

type TemplateRacikanItem = {
    id: string
    namaTemplate: string
    kemasan: string
    jumlahBungkus: string
    aturan: string
    catatan: string
    komposisi: KomposisiRacikanItem[]
}

export type CopyPayload = {
    mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure' | 'resep'
    timestamp: number
} | null

type EntryPemeriksaanTabProps = {
    pasienId: string
    perawatan: RawatType
    onProses: boolean
    nmDokter: string
    identitas: IdentitasPasien
    posisi: PosisiPasien
    klinis: KlinisData
    copyPayload: CopyPayload
    riwayatResep: { tanggal: string; keterangan: string; detail: string }[]
    onSaveSuccess: (updatedKlinis: KlinisData, logMessage: string) => void
    onCancel: () => void
    onOpenSurat: (jenis: SuratSectionType) => void
    onNotify: (text: string, variant?: 'success' | 'error') => void
}

export default function EntryPemeriksaanTab({
    pasienId,
    perawatan,
    onProses,
    nmDokter,
    identitas,
    posisi,
    klinis,
    copyPayload,
    riwayatResep,
    onSaveSuccess,
    onCancel,
    onOpenSurat,
    onNotify,
}: EntryPemeriksaanTabProps) {
    const [activeSection, setActiveSection] = useState<string>('anamnesa')
    const [entryTanggal, setEntryTanggal] = useState(() => new Date().toISOString().slice(0, 10))
    const [entryJam, setEntryJam] = useState(() => new Date().toTimeString().slice(0, 5))

    const [subjektifValues, setSubjektifValues] = useState<Record<string, string>>({})
    const [objektifValues, setObjektifValues] = useState<Record<string, string>>({})
    const [vitalValues, setVitalValues] = useState<Record<string, string>>({})

    const [masalah, setMasalah] = useState('')
    const [sasaran, setSasaran] = useState('')
    const [daftarMasalah, setDaftarMasalah] = useState<MasalahEntry[]>([])
    const [sasaranUtama, setSasaranUtama] = useState('')

    const [kasus, setKasus] = useState<'baru' | 'lama'>('baru')
    const [prioritas, setPrioritas] = useState<'primary' | 'secondary' | 'dd'>('primary')
    const [diagnosa, setDiagnosa] = useState('')
    const [daftarDiagnosa, setDaftarDiagnosa] = useState<DiagnosisEntry[]>([])
    const [prosedur, setProsedur] = useState('')
    const [daftarProsedur, setDaftarProsedur] = useState<string[]>([])

    const [namaObat, setNamaObat] = useState('')
    const [jumlahObat, setJumlahObat] = useState('10')
    const [aturanObat, setAturanObat] = useState('3x1')
    const [catatanObat, setCatatanObat] = useState('')
    const [daftarObat, setDaftarObat] = useState<ObatEntry[]>([])

    // State Dialog & Template Racikan
    const [modalRacikanOpen, setModalRacikanOpen] = useState(false)
    const [namaRacikan, setNamaRacikan] = useState('')
    const [kemasanRacikan, setKemasanRacikan] = useState('Puyer / Bungkus')
    const [jumlahRacikan, setJumlahRacikan] = useState('10')
    const [aturanRacikan, setAturanRacikan] = useState('3x1')
    const [catatanRacikan, setCatatanRacikan] = useState('')
    const [obatKomposisiInput, setObatKomposisiInput] = useState('')
    const [dosisKomposisiInput, setDosisKomposisiInput] = useState('')
    const [komposisiRacikan, setKomposisiRacikan] = useState<KomposisiRacikanItem[]>([])
    const [simpanSebagaiTemplate, setSimpanSebagaiTemplate] = useState(false)
    const [templateRacikanList, setTemplateRacikanList] = useState<TemplateRacikanItem[]>([])

    const [preventif, setPreventif] = useState('')
    const [promotif, setPromotif] = useState('')
    const [rehabilitatif, setRehabilitatif] = useState('')
    const [kuratifCatatan, setKuratifCatatan] = useState('')
    const [kuratifResep, setKuratifResep] = useState('')
    const [penunjangText, setPenunjangText] = useState('')

    const [peran, setPeran] = useState<'dokter' | 'perawat'>('dokter')
    const [tindakan, setTindakan] = useState('')
    const [daftarTindakan, setDaftarTindakan] = useState<string[]>([])

    const [catatanPentingEntry, setCatatanPentingEntry] = useState('')
    const [statusPasien, setStatusPasien] = useState<'akut' | 'kronis'>('akut')

    const [menuTab, setMenuTab] = useState<'penunjang' | 'menu-lain'>('penunjang')
    const [selectedHistoriIdx, setSelectedHistoriIdx] = useState(0)

    const [sendToCppt, setSendToCppt] = useState(true)
    const [catatRiwayat, setCatatRiwayat] = useState(false)

    useEffect(() => {
        if (!copyPayload) return
        const { mode } = copyPayload

        if (mode === 'subjektif') {
            if (!klinis.pemeriksaan?.PEMERIKSAAN) {
                onNotify('Belum ada data subjektif sebelumnya.', 'error')
                return
            }
            setSubjektifValues((prev) => ({
                ...prev,
                'Keluhan Utama': klinis.pemeriksaan?.PEMERIKSAAN || '',
            }))
            setActiveSection('anamnesa')
        } else if (mode === 'fisik') {
            if (!klinis.pemeriksaan?.PEMERIKSAAN) {
                onNotify('Belum ada data pemeriksaan fisik sebelumnya.', 'error')
                return
            }
            setObjektifValues((prev) => ({
                ...prev,
                'Keadaan Umum': klinis.pemeriksaan?.PEMERIKSAAN || '',
            }))
            setActiveSection('vital')
        } else if (mode === 'diagnosa') {
            if (!klinis.diagnosa.length) {
                onNotify('Belum ada data diagnosa sebelumnya.', 'error')
                return
            }
            setDaftarDiagnosa(
                klinis.diagnosa.map((d, i) => ({
                    ps: i === 0 ? 'P' : 'S',
                    diagnosis: d,
                })),
            )
            setActiveSection('diagnosa')
        } else if (mode === 'procedure') {
            if (!klinis.prosedurDokter.length) {
                onNotify('Belum ada data prosedur sebelumnya.', 'error')
                return
            }
            setDaftarProsedur(klinis.prosedurDokter.map((p) => (p.ICD9 ? `${p.ICD9} ${p.NAMA}` : p.NAMA)))
            setActiveSection('diagnosa')
        } else if (mode === 'resep') {
            if (!klinis.resep) {
                onNotify('Belum ada data resep sebelumnya.', 'error')
                return
            }
            setKuratifResep(klinis.resep)
            setActiveSection('resep')
        }

        onNotify('Data berhasil disalin ke form pemeriksaan.')
    }, [copyPayload, klinis, onNotify])

    const tambahMasalah = () => {
        if (!masalah.trim()) return
        setDaftarMasalah([...daftarMasalah, { masalah: masalah.trim(), sasaran: sasaran.trim() }])
        setMasalah('')
        setSasaran('')
    }

    const hapusMasalah = (indexToRemove: number) => {
        setDaftarMasalah(daftarMasalah.filter((_, idx) => idx !== indexToRemove))
    }

    const tambahDiagnosa = () => {
        if (!diagnosa.trim()) return
        const ps = prioritas === 'primary' ? 'P' : prioritas === 'secondary' ? 'S' : 'DD'
        if (ps === 'P' && daftarDiagnosa.some((d) => d.ps === 'P')) {
            onNotify('Diagnosa Primary sudah ada. Gunakan Secondary atau hapus Primary lama.', 'error')
            return
        }
        setDaftarDiagnosa([...daftarDiagnosa, { ps, diagnosis: diagnosa.trim() }])
        setDiagnosa('')
    }

    const hapusDiagnosa = (indexToRemove: number) => {
        setDaftarDiagnosa(daftarDiagnosa.filter((_, index) => index !== indexToRemove))
    }

    const tambahProsedur = () => {
        if (!prosedur.trim()) return
        setDaftarProsedur([...daftarProsedur, prosedur.trim()])
        setProsedur('')
    }

    const hapusProsedur = (indexToRemove: number) => {
        setDaftarProsedur(daftarProsedur.filter((_, index) => index !== indexToRemove))
    }

    const tambahObatNonRacikan = () => {
        if (!namaObat.trim()) return
        setDaftarObat([
            ...daftarObat,
            {
                nama: namaObat.trim(),
                jumlah: jumlahObat || '1',
                aturan: aturanObat || '1x1',
                catatan: catatanObat.trim(),
            },
        ])
        setNamaObat('')
        setCatatanObat('')
    }

    const bukaDialogRacikan = () => {
        setNamaRacikan(namaObat.trim())
        setJumlahRacikan(jumlahObat || '10')
        setAturanRacikan(aturanObat || '3x1')
        setCatatanRacikan(catatanObat.trim())
        setObatKomposisiInput('')
        setDosisKomposisiInput('')
        setKomposisiRacikan([])
        setSimpanSebagaiTemplate(false)
        setModalRacikanOpen(true)
    }

    const tambahKomposisiRacikan = () => {
        if (!obatKomposisiInput.trim()) return
        setKomposisiRacikan((prev) => [
            ...prev,
            {
                nama: obatKomposisiInput.trim(),
                dosis: dosisKomposisiInput.trim() || '1 tab',
            },
        ])
        setObatKomposisiInput('')
        setDosisKomposisiInput('')
    }

    const hapusKomposisiRacikan = (indexToRemove: number) => {
        setKomposisiRacikan((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    }

    const terapkanTemplateRacikan = (tpl: TemplateRacikanItem) => {
        setNamaRacikan(tpl.namaTemplate)
        setKemasanRacikan(tpl.kemasan)
        setJumlahRacikan(tpl.jumlahBungkus)
        setAturanRacikan(tpl.aturan)
        setCatatanRacikan(tpl.catatan)
        setKomposisiRacikan([...tpl.komposisi])
        onNotify(`Template "${tpl.namaTemplate}" dimuat.`)
    }

    const hapusTemplateRacikan = (id: string) => {
        setTemplateRacikanList((prev) => prev.filter((item) => item.id !== id))
    }

    const simpanRacikanKeResep = () => {
        if (komposisiRacikan.length === 0) {
            onNotify('Tambahkan minimal 1 obat ke dalam komposisi racikan.', 'error')
            return
        }

        const labelRacikan = namaRacikan.trim() || `Racikan ${kemasanRacikan}`
        const detailKomposisi = komposisiRacikan.map((k) => `${k.nama} (${k.dosis})`).join(' + ')
        const catatanGabungan = [
            `[${kemasanRacikan}] ${detailKomposisi}`,
            catatanRacikan.trim(),
        ]
            .filter(Boolean)
            .join(' • ')

        setDaftarObat((prev) => [
            ...prev,
            {
                nama: `[RACIKAN] ${labelRacikan}`,
                jumlah: jumlahRacikan || '10',
                aturan: aturanRacikan || '3x1',
                catatan: catatanGabungan,
            },
        ])

        if (simpanSebagaiTemplate) {
            const newTemplate: TemplateRacikanItem = {
                id: `tpl-${Date.now()}`,
                namaTemplate: labelRacikan,
                kemasan: kemasanRacikan,
                jumlahBungkus: jumlahRacikan || '10',
                aturan: aturanRacikan || '3x1',
                catatan: catatanRacikan.trim(),
                komposisi: [...komposisiRacikan],
            }
            setTemplateRacikanList((prev) => [newTemplate, ...prev])
            onNotify(`Racikan ditambahkan dan disimpan sebagai template "${labelRacikan}".`)
        } else {
            onNotify(`Racikan "${labelRacikan}" ditambahkan ke resep.`)
        }

        setNamaObat('')
        setCatatanObat('')
        setModalRacikanOpen(false)
    }

    const hapusObat = (indexToRemove: number) => {
        setDaftarObat(daftarObat.filter((_, index) => index !== indexToRemove))
    }

    const tambahTindakan = () => {
        if (!tindakan.trim()) return
        setDaftarTindakan([...daftarTindakan, `[${peran.toUpperCase()}] ${tindakan.trim()}`])
        setTindakan('')
    }

    const hapusTindakan = (indexToRemove: number) => {
        setDaftarTindakan(daftarTindakan.filter((_, index) => index !== indexToRemove))
    }

    const handleSimpanEntryForm = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const rpsText = (subjektifValues['Riwayat Penyakit Sekarang'] || '').trim()
        if (rpsText.length < 10) {
            onNotify('Riwayat Penyakit Sekarang wajib diisi minimal 10 karakter.', 'error')
            setActiveSection('anamnesa')
            return
        }
        if (onProses && perawatan === 'RJ' && daftarDiagnosa.length === 0) {
            onNotify('Diagnosa Pasien wajib diisi sebelum menyelesaikan pemeriksaan.', 'error')
            setActiveSection('diagnosa')
            return
        }

        const keluhanUtama = subjektifValues['Keluhan Utama'] || '-'
        const vitalRingkas = [
            vitalValues['Tensi'] ? `TD: ${vitalValues['Tensi']} mmHg` : '',
            vitalValues['Nadi'] ? `Nadi: ${vitalValues['Nadi']} x/mnt` : '',
            vitalValues['Suhu'] ? `Suhu: ${vitalValues['Suhu']} °C` : '',
            vitalValues['Resp'] ? `RR: ${vitalValues['Resp']} x/mnt` : '',
            vitalValues['SpO2'] ? `SpO2: ${vitalValues['SpO2']}%` : '',
        ]
            .filter(Boolean)
            .join(' | ')

        const fisikRingkas = Object.entries(objektifValues)
            .filter(([, val]) => Boolean(val?.trim()))
            .map(([key, val]) => `${key}: ${val}`)
            .join(', ')

        const asesmenRingkas =
            daftarDiagnosa.map((d) => `[${d.ps}] ${d.diagnosis}`).join('; ') || 'Belum ada diagnosis'

        const gabunganSoap =
            `S: ${keluhanUtama} (${rpsText})\n` +
            `O: ${vitalRingkas}${fisikRingkas ? ` | ${fisikRingkas}` : ''}\n` +
            `A: ${asesmenRingkas} (Status: ${statusPasien.toUpperCase()})\n` +
            `P: ${kuratifCatatan}${kuratifResep ? ` | ${kuratifResep}` : ''}`

        const ringkasanResep = daftarObat
            .map((o) => `R/ ${o.nama} No. ${o.jumlah}\n   S ${o.aturan}${o.catatan ? ` (${o.catatan})` : ''}`)
            .join('\n\n')

        const updatedTindakan = [
            ...klinis.tindakan,
            ...daftarTindakan.map((t, idx) => ({
                TINDAKAN_NAME: t,
                TINDAKAN: `TND-${idx + 1}`,
                PETUGAS_NAME: posisi.DOKTER || nmDokter,
                NOTE: `Input ${entryTanggal} ${entryJam}`,
                DATE_TIME: `${entryTanggal} ${entryJam}`,
            })),
        ]

        const updatedProsedur = daftarProsedur.map((p) => {
            const parts = p.split(' ')
            return parts.length > 1 ? { ICD9: parts[0], NAMA: parts.slice(1).join(' ') } : { ICD9: '', NAMA: p }
        })

        const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')

        const nextKlinis: KlinisData = {
            ...klinis,
            pemeriksaan: {
                ...klinis.pemeriksaan,
                NAME: posisi.DOKTER || nmDokter,
                PEMERIKSAAN: gabunganSoap,
            },
            diagnosa: daftarDiagnosa.map((d) => `${d.diagnosis} (${d.ps})`),
            prosedurDokter: updatedProsedur,
            tindakan: updatedTindakan,
            resep: ringkasanResep || klinis.resep,
            hasResep: Boolean(ringkasanResep) || klinis.hasResep,
        }

        onSaveSuccess(nextKlinis, `Task 5 (Selesai Layanan Poli) @ ${nowStr}`)
    }

    const navSections = [
        {
            id: 'anamnesa',
            title: 'Anamnesa & Fisik',
            summary: Object.values(subjektifValues).some(Boolean) ? 'Terisi' : 'Kosong',
            hasData: Object.values(subjektifValues).some(Boolean) || Object.values(objektifValues).some(Boolean),
        },
        {
            id: 'vital',
            title: 'Vital Sign',
            summary: `${Object.values(vitalValues).filter(Boolean).length} parameter`,
            hasData: Object.values(vitalValues).some(Boolean),
        },
        {
            id: 'masalah',
            title: 'Permasalahan Medis',
            summary: `${daftarMasalah.length} item`,
            hasData: daftarMasalah.length > 0 || Boolean(sasaranUtama),
        },
        {
            id: 'diagnosa',
            title: 'Diagnosa & Prosedur',
            summary: `${daftarDiagnosa.length} dx • ${daftarProsedur.length} proc`,
            hasData: daftarDiagnosa.length > 0 || daftarProsedur.length > 0,
        },
        {
            id: 'resep',
            title: 'Resep Obat',
            summary: `${daftarObat.length} obat`,
            hasData: daftarObat.length > 0,
        },
        {
            id: 'tatalaksana',
            title: 'Tata Laksana',
            summary: preventif || promotif || rehabilitatif || kuratifCatatan ? 'Terisi' : 'Kosong',
            hasData: Boolean(preventif || promotif || rehabilitatif || kuratifCatatan),
        },
        {
            id: 'tindakan',
            title: 'Tindakan Billing',
            summary: `${daftarTindakan.length} tindakan`,
            hasData: daftarTindakan.length > 0,
        },
        {
            id: 'catatan',
            title: 'Catatan Penting & Status',
            summary: statusPasien.toUpperCase(),
            hasData: Boolean(catatanPentingEntry),
        },
        {
            id: 'penunjang',
            title: 'Penunjang & Histori',
            summary: menuTab === 'penunjang' ? 'Penunjang' : 'Histori',
            hasData: Boolean(penunjangText),
        },
    ]

    return (
        <>
            <form
                onSubmit={handleSimpanEntryForm}
                className="flex-1 min-h-0 grid grid-cols-1 gap-3 overflow-y-auto md:grid-cols-[280px_1fr] xl:overflow-hidden select-none"
            >
                {/* SIDEBAR NAVIGASI FORM */}
                <div className="flex flex-col gap-2 min-h-0">
                    <Card className={`${entryCardBaseClass} shrink-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <Badge
                                variant="outline"
                                className="h-5 px-1.5 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E] shrink-0"
                            >
                                {perawatan === 'RI' ? 'RAWAT INAP' : 'RAWAT JALAN'}
                            </Badge>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-2 px-3 py-2">
                            <div className="flex items-center gap-1.5">
                                <Label className="text-[11px] font-medium text-[#475569] shrink-0">Tgl</Label>
                                <Input
                                    type="date"
                                    value={entryTanggal}
                                    onChange={(e) => setEntryTanggal(e.target.value)}
                                    className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[17px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                />
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Label className="text-[11px] font-medium text-[#475569] shrink-0">Jam</Label>
                                <Input
                                    type="time"
                                    value={entryJam}
                                    onChange={(e) => setEntryJam(e.target.value)}
                                    className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className={`${entryCardBaseClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
                        <div className="flex-1 overflow-y-auto">
                            <Table>
                                <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                                    <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                        <TableHead className="h-7 px-3 text-[11px] font-bold text-[#0F172A]">
                                            Bagian Pengisian
                                        </TableHead>
                                        <TableHead className="h-7 px-3 text-right text-[11px] font-bold text-[#0F172A]">
                                            Ringkasan
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {navSections.map((row) => {
                                        const isSelected = activeSection === row.id
                                        return (
                                            <TableRow
                                                key={row.id}
                                                onClick={() => setActiveSection(row.id)}
                                                className={`h-9 cursor-pointer border-[#DCE6E3] transition-colors ${
                                                    isSelected
                                                        ? 'bg-[#CCFBF1]/80 font-semibold text-[#0F766E]'
                                                        : 'hover:bg-[#F0F5F4] text-[#0F172A]'
                                                }`}
                                            >
                                                <TableCell className="px-3 py-1.5 text-[11px]">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`h-2 w-2 rounded-full ${
                                                                row.hasData ? 'bg-[#0F766E]' : 'bg-[#CBD5E1]'
                                                            }`}
                                                        />
                                                        {row.title}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="px-3 py-1.5 text-right text-[10px] text-[#475569]">
                                                    {row.summary}
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="border-t border-[#DCE6E3] bg-[#F8FAFC] p-2.5 flex flex-col gap-2 shrink-0">
                            <div className="flex flex-col gap-1.5">
                                <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal text-[#0F172A]">
                                    <Checkbox
                                        checked={sendToCppt}
                                        onCheckedChange={(checked) => setSendToCppt(checked === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Send to CPPT
                                </Label>
                                <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal leading-tight text-[#0F172A]">
                                    <Checkbox
                                        checked={catatRiwayat}
                                        onCheckedChange={(checked) => setCatatRiwayat(checked === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Catat di Riwayat Medis Penting (PRMRJ)
                                </Label>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={onCancel}
                                    className="h-8 border-[#DCE6E3] bg-white text-[11px] font-medium text-[#475569] hover:bg-[#DCE6E3]/60"
                                >
                                    Tutup Form
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    className="h-8 bg-[#0F766E] hover:bg-[#115E59] text-white text-[11px] font-semibold"
                                >
                                    <Save className="mr-1.5 h-3.5 w-3.5" />
                                    Simpan
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* KONTEN FORM AKTIF */}
                <div className="flex flex-col min-h-0 overflow-y-auto">
                    {activeSection === 'anamnesa' && (
                        <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Anamnesa &amp; Pemeriksaan Fisik
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-3">
                                <div className="space-y-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                        Subjektif
                                    </span>
                                    <div className="grid grid-cols-1 gap-2">
                                        {SUBJEKTIF_FIELDS.map((label) => (
                                            <div key={label} className="grid grid-cols-[120px_1fr] items-start gap-2">
                                                <Label className="pt-1.5 text-[11px] text-[#475569]">{label}</Label>
                                                <Textarea
                                                    rows={2}
                                                    value={subjektifValues[label] ?? ''}
                                                    onChange={(e) =>
                                                        setSubjektifValues((prev) => ({
                                                            ...prev,
                                                            [label]: e.target.value,
                                                        }))
                                                    }
                                                    className="resize-none border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-1.5 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="h-px bg-[#DCE6E3]" />

                                <div className="space-y-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                        Obyektif • Pemeriksaan Fisik
                                    </span>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {OBJEKTIF_FIELDS.map((label) => (
                                            <div key={label} className="grid grid-cols-[110px_1fr] items-center gap-2">
                                                <Label className="truncate text-[11px] text-[#475569]">{label}</Label>
                                                <Input
                                                    value={objektifValues[label] ?? ''}
                                                    onChange={(e) =>
                                                        setObjektifValues((prev) => ({
                                                            ...prev,
                                                            [label]: e.target.value,
                                                        }))
                                                    }
                                                    className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {activeSection === 'vital' && (
                        <Card className={entryCardBaseClass}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">Vital Sign</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3">
                                {VITAL_SIGN_FIELDS.map((field) => (
                                    <div key={field.label} className="flex flex-col gap-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-medium text-[#475569]">{field.label}</span>
                                            <span className="text-[10px] text-[#475569]/75">{field.unit}</span>
                                        </div>
                                        <Input
                                            value={vitalValues[field.label] ?? ''}
                                            onChange={(e) =>
                                                setVitalValues((prev) => ({
                                                    ...prev,
                                                    [field.label]: e.target.value,
                                                }))
                                            }
                                            placeholder="0"
                                            className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {activeSection === 'masalah' && (
                        <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Permasalahan Medis &amp; Indikasi Rawat Inap
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-3 flex-1">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Masalah medis"
                                        value={masalah}
                                        onChange={(e) => setMasalah(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                    <Input
                                        placeholder="Sasaran"
                                        value={sasaran}
                                        onChange={(e) => setSasaran(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={tambahMasalah}
                                        className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                    >
                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                    <Table>
                                        <TableHeader className="bg-[#EEF4F2]">
                                            <TableRow className="h-7 border-[#DCE6E3]">
                                                <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                    Nama Masalah
                                                </TableHead>
                                                <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                    Sasaran
                                                </TableHead>
                                                <TableHead className="h-7 w-8 px-1" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarMasalah.length ? (
                                                daftarMasalah.map((item, index) => (
                                                    <TableRow
                                                        key={`${item.masalah}-${index}`}
                                                        className="h-7 border-[#DCE6E3]"
                                                    >
                                                        <TableCell className="px-2.5 py-1 text-[11px] font-medium text-[#0F172A]">
                                                            {item.masalah}
                                                        </TableCell>
                                                        <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                            {item.sasaran || '-'}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-1 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => hapusMasalah(index)}
                                                                className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                            </button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={3}
                                                        className="py-3 text-center text-[11px] text-[#475569]"
                                                    >
                                                        Belum ada permasalahan medis
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>

                                <div className="space-y-1.5 mt-auto">
                                    <span className="text-[11px] font-medium text-[#475569]">Sasaran Utama</span>
                                    <Textarea
                                        rows={3}
                                        value={sasaranUtama}
                                        onChange={(e) => setSasaranUtama(e.target.value)}
                                        className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {activeSection === 'diagnosa' && (
                        <div className="flex flex-col gap-3">
                            <Card className={entryCardBaseClass}>
                                <CardHeader className={entryCardHeaderClass}>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">Diagnosa Dokter</CardTitle>
                                    <CardAction className="flex items-center gap-1.5">
                                        <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                            {(['baru', 'lama'] as const).map((item) => (
                                                <button
                                                    key={item}
                                                    type="button"
                                                    onClick={() => setKasus(item)}
                                                    className={`rounded px-2 py-0.5 text-[10px] font-medium capitalize ${
                                                        kasus === item ? 'bg-[#0F766E] text-white' : 'text-[#475569]'
                                                    }`}
                                                >
                                                    {item}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                            {(
                                                [
                                                    { id: 'primary', label: 'Primary' },
                                                    { id: 'secondary', label: 'Secondary' },
                                                    { id: 'dd', label: 'DD' },
                                                ] as const
                                            ).map((item) => (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => setPrioritas(item.id)}
                                                    className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                                                        prioritas === item.id ? 'bg-[#0F766E] text-white' : 'text-[#475569]'
                                                    }`}
                                                >
                                                    {item.label}
                                                </button>
                                            ))}
                                        </div>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2 p-3">
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Cari kode ICD 10 atau nama diagnosis..."
                                            value={diagnosa}
                                            onChange={(e) => setDiagnosa(e.target.value)}
                                            className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={tambahDiagnosa}
                                            className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                        >
                                            <Plus className="mr-1 h-3.5 w-3.5" />
                                            Tambah
                                        </Button>
                                    </div>
                                    <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                        <Table>
                                            <TableHeader className="bg-[#EEF4F2]">
                                                <TableRow className="h-7 border-[#DCE6E3]">
                                                    <TableHead className="h-7 w-14 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                        Tipe
                                                    </TableHead>
                                                    <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                        Diagnosis
                                                    </TableHead>
                                                    <TableHead className="h-7 w-8 px-1" />
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {daftarDiagnosa.length ? (
                                                    daftarDiagnosa.map((item, index) => (
                                                        <TableRow
                                                            key={`${item.diagnosis}-${index}`}
                                                            className="h-7 border-[#DCE6E3]"
                                                        >
                                                            <TableCell className="px-2.5 py-1">
                                                                <span className="inline-flex rounded bg-[#CCFBF1] px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                                                                    {item.ps}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                                {item.diagnosis}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => hapusDiagnosa(index)}
                                                                    className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                                >
                                                                    <X className="h-3.5 w-3.5" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={3}
                                                            className="py-3 text-center text-[11px] text-[#475569]"
                                                        >
                                                            Belum ada diagnosis
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className={entryCardBaseClass}>
                                <CardHeader className={entryCardHeaderClass}>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">Prosedur (ICD 9 CM)</CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2 p-3">
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Kode / nama prosedur..."
                                            value={prosedur}
                                            onChange={(e) => setProsedur(e.target.value)}
                                            className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={tambahProsedur}
                                            className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                        >
                                            <Plus className="mr-1 h-3.5 w-3.5" />
                                            Tambah
                                        </Button>
                                    </div>
                                    <div className="min-h-[36px] rounded-md border border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px]">
                                        {daftarProsedur.length ? (
                                            <div className="flex flex-wrap gap-1.5">
                                                {daftarProsedur.map((item, index) => (
                                                    <Badge
                                                        key={`${item}-${index}`}
                                                        variant="secondary"
                                                        className="h-5 gap-1 bg-white border border-[#DCE6E3] text-[#0F172A] px-2 text-[10px]"
                                                    >
                                                        <span>{item}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => hapusProsedur(index)}
                                                            className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[#475569] hover:text-[#DC2626]"
                                                        >
                                                            <X className="h-2.5 w-2.5" />
                                                        </button>
                                                    </Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-[#475569]">Belum ada prosedur</span>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {activeSection === 'resep' && (
                        <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">Resep Obat</CardTitle>
                                {templateRacikanList.length > 0 && (
                                    <CardAction>
                                        <Badge
                                            variant="outline"
                                            className="h-5 px-2 text-[10px] border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]"
                                        >
                                            {templateRacikanList.length} Template Racikan
                                        </Badge>
                                    </CardAction>
                                )}
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3 flex-1">
                                <div className="grid grid-cols-[1fr_64px_96px] gap-2">
                                    <Input
                                        placeholder="Nama obat & dosis..."
                                        value={namaObat}
                                        onChange={(e) => setNamaObat(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                    <Input
                                        placeholder="Jml"
                                        value={jumlahObat}
                                        onChange={(e) => setJumlahObat(e.target.value)}
                                        className="h-7 text-center text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                    <Select value={aturanObat} onValueChange={(value) => setAturanObat(value ?? '')}>
                                        <SelectTrigger className="!h-7 w-full border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] shadow-none">
                                            <SelectValue placeholder="Aturan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ATURAN_OBAT_OPTIONS.map((opsi) => (
                                                <SelectItem key={opsi} value={opsi} className="text-[11px]">
                                                    {opsi}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Catatan pemakaian (opsional)..."
                                        value={catatanObat}
                                        onChange={(e) => setCatatanObat(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={tambahObatNonRacikan}
                                        className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                    >
                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                        Obat
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={bukaDialogRacikan}
                                        className="h-7 shrink-0 border-[#0F766E]/35 bg-[#0F766E] px-2.5 text-[10px] font-medium text-white hover:bg-[#115E59] hover:text-white"
                                    >
                                        <Layers className="mr-1 h-3.5 w-3.5" />
                                        Racikan
                                    </Button>
                                </div>

                                {templateRacikanList.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-[#DCE6E3] bg-[#F8FAFC] px-2.5 py-1.5">
                                        <span className="text-[10px] font-semibold text-[#475569] flex items-center gap-1 mr-1">
                                            <FolderOpen className="h-3 w-3 text-[#0F766E]" />
                                            Template Cepat:
                                        </span>
                                        {templateRacikanList.map((tpl) => (
                                            <button
                                                key={tpl.id}
                                                type="button"
                                                onClick={() => {
                                                    bukaDialogRacikan()
                                                    terapkanTemplateRacikan(tpl)
                                                }}
                                                className="inline-flex items-center gap-1 rounded-full border border-[#0F766E]/30 bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#0F766E] hover:bg-[#CCFBF1]/60 transition-colors"
                                            >
                                                <span>{tpl.namaTemplate}</span>
                                                <span className="text-[#475569]">({tpl.komposisi.length} obat)</span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <div className="rounded-md border border-[#DCE6E3] overflow-hidden flex-1">
                                    <Table>
                                        <TableHeader className="bg-[#EEF4F2]">
                                            <TableRow className="h-7 border-[#DCE6E3]">
                                                <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                    Nama
                                                </TableHead>
                                                <TableHead className="h-7 w-12 px-1 text-center text-[11px] font-semibold text-[#0F172A]">
                                                    Jml
                                                </TableHead>
                                                <TableHead className="h-7 w-16 px-1 text-center text-[11px] font-semibold text-[#0F172A]">
                                                    Aturan
                                                </TableHead>
                                                <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                    Catatan / Komposisi
                                                </TableHead>
                                                <TableHead className="h-7 w-8 px-1" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarObat.length ? (
                                                daftarObat.map((item, index) => (
                                                    <TableRow
                                                        key={`${item.nama}-${index}`}
                                                        className="h-7 border-[#DCE6E3]"
                                                    >
                                                        <TableCell className="px-2.5 py-1 text-[11px] font-medium text-[#0F172A]">
                                                            {item.nama}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-1 text-center text-[11px] text-[#0F172A]">
                                                            {item.jumlah}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-1 text-center text-[11px] font-medium text-[#0F766E]">
                                                            {item.aturan}
                                                        </TableCell>
                                                        <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                            {item.catatan || '-'}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-1 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => hapusObat(index)}
                                                                className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                            </button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={5}
                                                        className="py-4 text-center text-[11px] text-[#475569]"
                                                    >
                                                        Belum ada item resep obat
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {activeSection === 'tatalaksana' && (
                        <Card className={entryCardBaseClass}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">Tata Laksana</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                    <Label className="text-[11px] text-[#475569]">Preventif</Label>
                                    <Input
                                        value={preventif}
                                        onChange={(e) => setPreventif(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                </div>
                                <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                    <Label className="text-[11px] text-[#475569]">Promotif</Label>
                                    <Input
                                        value={promotif}
                                        onChange={(e) => setPromotif(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                </div>
                                <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                    <Label className="text-[11px] text-[#475569]">Rehabilitatif</Label>
                                    <Input
                                        value={rehabilitatif}
                                        onChange={(e) => setRehabilitatif(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                </div>
                                <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                    <Label className="text-[11px] text-[#475569]">Kuratif</Label>
                                    <Input
                                        value={kuratifCatatan}
                                        onChange={(e) => setKuratifCatatan(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                </div>
                                <div className="grid grid-cols-[90px_1fr] items-start gap-2">
                                    <span />
                                    <Textarea
                                        rows={3}
                                        value={kuratifResep}
                                        onChange={(e) => setKuratifResep(e.target.value)}
                                        className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none"
                                    />
                                </div>
                                <div className="grid grid-cols-[90px_1fr] items-start gap-2">
                                    <Label className="pt-1.5 text-[11px] text-[#475569]">Penunjang</Label>
                                    <Textarea
                                        rows={2}
                                        value={penunjangText}
                                        onChange={(e) => setPenunjangText(e.target.value)}
                                        className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {activeSection === 'tindakan' && (
                        <Card className={entryCardBaseClass}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">Tindakan Billing</CardTitle>
                                <CardAction>
                                    <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                        {(['dokter', 'perawat'] as const).map((item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => setPeran(item)}
                                                className={`rounded px-2.5 py-0.5 text-[10px] font-medium capitalize ${
                                                    peran === item ? 'bg-[#0F766E] text-white' : 'text-[#475569]'
                                                }`}
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </CardAction>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Nama tindakan..."
                                        value={tindakan}
                                        onChange={(e) => setTindakan(e.target.value)}
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={tambahTindakan}
                                        className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                    >
                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                        Tambah
                                    </Button>
                                </div>
                                <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                    <Table>
                                        <TableBody>
                                            {daftarTindakan.length ? (
                                                daftarTindakan.map((item, index) => (
                                                    <TableRow key={`${item}-${index}`} className="h-7 border-[#DCE6E3]">
                                                        <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                            {item}
                                                        </TableCell>
                                                        <TableCell className="w-8 px-1 py-1 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => hapusTindakan(index)}
                                                                className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                            </button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={2}
                                                        className="px-2.5 py-3 text-center text-[11px] text-[#475569]"
                                                    >
                                                        Belum ada tindakan
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {activeSection === 'catatan' && (
                        <div className="flex flex-col gap-3">
                            <Card className="border-[#DC2626]/30 bg-[#DC2626]/5">
                                <CardHeader className="border-b border-[#DC2626]/20 px-3 py-2">
                                    <CardTitle className="text-xs font-bold text-[#B91C1C]">Catatan Penting</CardTitle>
                                </CardHeader>
                                <CardContent className="p-3">
                                    <Textarea
                                        rows={4}
                                        value={catatanPentingEntry}
                                        onChange={(e) => setCatatanPentingEntry(e.target.value)}
                                        placeholder="Tulis peringatan klinis atau alergi khusus..."
                                        className="resize-none border-[#DC2626]/25 bg-white p-2 text-[11px] text-[#0F172A] shadow-none"
                                    />
                                </CardContent>
                            </Card>

                            <Card className={entryCardBaseClass}>
                                <CardContent className="flex items-center justify-between p-3">
                                    <span className="text-xs font-bold text-[#0F172A]">Status Pasien</span>
                                    <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                        {(['akut', 'kronis'] as const).map((item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => setStatusPasien(item)}
                                                className={`rounded px-4 py-1 text-[10px] font-medium capitalize ${
                                                    statusPasien === item ? 'bg-[#0F766E] text-white' : 'text-[#475569]'
                                                }`}
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {activeSection === 'penunjang' && (
                        <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div className="grid w-full grid-cols-2 rounded-md bg-[#DCE6E3]/70 p-0.5">
                                    {(
                                        [
                                            { id: 'penunjang', label: 'Penunjang' },
                                            { id: 'menu-lain', label: 'Menu Lain & Histori' },
                                        ] as const
                                    ).map((tab) => (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setMenuTab(tab.id)}
                                            className={`rounded py-1 text-[11px] font-medium ${
                                                menuTab === tab.id ? 'bg-[#0F766E] text-white' : 'text-[#475569]'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-3 flex-1">
                                {menuTab === 'penunjang' ? (
                                    <Textarea
                                        value={penunjangText}
                                        onChange={(e) => setPenunjangText(e.target.value)}
                                        placeholder="Tulis hasil atau permintaan pemeriksaan penunjang..."
                                        className="min-h-[180px] resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2.5 text-[11px] text-[#0F172A] shadow-none flex-1"
                                    />
                                ) : (
                                    <>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <p className="text-[11px] font-medium text-[#475569]">Surat Keterangan</p>
                                                <div className="grid grid-cols-2 gap-1.5">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => onOpenSurat('sakit')}
                                                        className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                    >
                                                        Sakit
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => onOpenSurat('sehat')}
                                                        className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                    >
                                                        Sehat
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[11px] font-medium text-[#475569]">Konsultasi</p>
                                                <div className="grid grid-cols-2 gap-1.5">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => onOpenSurat('rujukan')}
                                                        className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                    >
                                                        Rujukan
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                    >
                                                        Konsul
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2 flex-1">
                                            <p className="text-[11px] font-medium text-[#475569]">Histori Resep</p>
                                            <div className="max-h-36 overflow-y-auto rounded-md border border-[#DCE6E3]">
                                                <Table>
                                                    <TableHeader className="sticky top-0 bg-[#EEF4F2]">
                                                        <TableRow className="h-7 border-[#DCE6E3]">
                                                            <TableHead className="h-7 w-24 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Tgl Periksa
                                                            </TableHead>
                                                            <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Keterangan
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {riwayatResep.length ? (
                                                            riwayatResep.map((item, idx) => (
                                                                <TableRow
                                                                    key={`${item.tanggal}-${idx}`}
                                                                    onClick={() => setSelectedHistoriIdx(idx)}
                                                                    className={`h-7 cursor-pointer border-[#DCE6E3] ${
                                                                        selectedHistoriIdx === idx
                                                                            ? 'bg-[#CCFBF1]/60 font-semibold text-[#0F766E]'
                                                                            : 'text-[#475569]'
                                                                    }`}
                                                                >
                                                                    <TableCell className="px-2.5 py-1 text-[11px]">
                                                                        {item.tanggal}
                                                                    </TableCell>
                                                                    <TableCell className="truncate px-2.5 py-1 text-[11px]">
                                                                        {item.keterangan}
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell
                                                                    colSpan={2}
                                                                    className="py-3 text-center text-[11px] text-[#475569]"
                                                                >
                                                                    Belum ada histori resep
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                            <div className="min-h-[60px] overflow-y-auto rounded-md border border-[#DCE6E3] bg-[#F0F5F4] p-2.5 text-[11px] text-[#0F172A] whitespace-pre-line flex-1">
                                                {riwayatResep[selectedHistoriIdx]?.detail || 'Tidak ada detail resep'}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </form>

            {/* DIALOG PENYUSUN RACIKAN & TEMPLATE RACIKAN */}
            <Dialog open={modalRacikanOpen} onOpenChange={setModalRacikanOpen}>
                <DialogContent className="max-w-2xl p-0 overflow-hidden gap-0 bg-[#F9FBFA] border-[#9FB3AE]">
                    <DialogHeader className="bg-[#0F766E] text-white px-5 py-3.5">
                        <DialogTitle className="text-sm font-bold flex items-center gap-2 text-white">
                            <Layers className="h-4 w-4 text-[#FDE68A]" />
                            Penyusun Obat Racikan &amp; Template
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#CCFBF1]">
                            Tambahkan beberapa komposisi obat ke dalam satu racikan dan simpan sebagai template untuk pemakaian berikutnya.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-4 space-y-3 max-h-[75vh] overflow-y-auto">
                        {/* DAFTAR TEMPLATE RACIKAN TERSIMPAN */}
                        {templateRacikanList.length > 0 && (
                            <div className="space-y-1.5 rounded-lg border border-[#DCE6E3] bg-white p-2.5">
                                <Label className="text-[11px] font-bold text-[#0F766E] flex items-center gap-1.5">
                                    <FolderOpen className="h-3.5 w-3.5" />
                                    Gunakan Template Racikan Tersimpan
                                </Label>
                                <div className="flex flex-wrap gap-1.5">
                                    {templateRacikanList.map((tpl) => (
                                        <div
                                            key={tpl.id}
                                            className="inline-flex items-center gap-1 rounded-md border border-[#0F766E]/30 bg-[#F0F5F4] pl-2.5 pr-1 py-1 text-[11px]"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => terapkanTemplateRacikan(tpl)}
                                                className="font-semibold text-[#0F766E] hover:underline"
                                            >
                                                {tpl.namaTemplate} ({tpl.komposisi.length} obat)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => hapusTemplateRacikan(tpl.id)}
                                                className="rounded p-0.5 text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                title="Hapus template"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* IDENTITAS & SIGNATURA RACIKAN */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                            <div className="sm:col-span-2 space-y-1">
                                <Label className="text-[11px] font-semibold text-[#0F172A]">Nama Racikan / Template</Label>
                                <Input
                                    value={namaRacikan}
                                    onChange={(e) => setNamaRacikan(e.target.value)}
                                    placeholder="Mis. Puyer Batuk Pilek Anak"
                                    className="h-8 text-xs bg-white border-[#DCE6E3]"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[11px] font-semibold text-[#0F172A]">Kemasan</Label>
                                <Select value={kemasanRacikan} onValueChange={(v) => setKemasanRacikan(v ?? 'Puyer / Bungkus')}>
                                    <SelectTrigger className="!h-8 w-full text-xs bg-white border-[#DCE6E3]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {KEMASAN_RACIKAN_OPTIONS.map((opt) => (
                                            <SelectItem key={opt} value={opt} className="text-xs">
                                                {opt}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                                <div className="space-y-1">
                                    <Label className="text-[11px] font-semibold text-[#0F172A]">Jml</Label>
                                    <Input
                                        value={jumlahRacikan}
                                        onChange={(e) => setJumlahRacikan(e.target.value)}
                                        placeholder="10"
                                        className="h-8 text-center text-xs bg-white border-[#DCE6E3]"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px] font-semibold text-[#0F172A]">Aturan</Label>
                                    <Select value={aturanRacikan} onValueChange={(v) => setAturanRacikan(v ?? '3x1')}>
                                        <SelectTrigger className="!h-8 w-full text-xs bg-white border-[#DCE6E3] px-2">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ATURAN_OBAT_OPTIONS.map((opsi) => (
                                                <SelectItem key={opsi} value={opsi} className="text-xs">
                                                    {opsi}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        {/* FORM TAMBAH BANYAK OBAT KE KOMPOSISI RACIKAN */}
                        <div className="space-y-2 rounded-lg border border-[#DCE6E3] bg-white p-3">
                            <Label className="text-[11px] font-bold text-[#0F172A]">
                                Komposisi Obat dalam Racikan ({komposisiRacikan.length} item)
                            </Label>
                            <div className="grid grid-cols-[1fr_130px_auto] gap-2">
                                <Input
                                    value={obatKomposisiInput}
                                    onChange={(e) => setObatKomposisiInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault()
                                            tambahKomposisiRacikan()
                                        }
                                    }}
                                    placeholder="Nama obat penyusun (mis. Paracetamol 500mg)"
                                    className="h-8 text-xs bg-[#F0F5F4] border-[#DCE6E3] focus-visible:bg-white"
                                />
                                <Input
                                    value={dosisKomposisiInput}
                                    onChange={(e) => setDosisKomposisiInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault()
                                            tambahKomposisiRacikan()
                                        }
                                    }}
                                    placeholder="Dosis / Jml (mis. 5 tab)"
                                    className="h-8 text-xs bg-[#F0F5F4] border-[#DCE6E3] focus-visible:bg-white"
                                />
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={tambahKomposisiRacikan}
                                    className="h-8 bg-[#0F766E] hover:bg-[#115E59] text-white text-xs px-3"
                                >
                                    <Plus className="h-3.5 w-3.5 mr-1" />
                                    Tambah Obat
                                </Button>
                            </div>

                            <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-[#EEF4F2]">
                                        <TableRow className="h-7 border-[#DCE6E3]">
                                            <TableHead className="h-7 w-10 px-2 text-center text-[11px] font-semibold">
                                                No
                                            </TableHead>
                                            <TableHead className="h-7 px-2.5 text-[11px] font-semibold">
                                                Nama Obat Komposisi
                                            </TableHead>
                                            <TableHead className="h-7 w-32 px-2.5 text-[11px] font-semibold">
                                                Dosis / Jumlah
                                            </TableHead>
                                            <TableHead className="h-7 w-9 px-1" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {komposisiRacikan.length > 0 ? (
                                            komposisiRacikan.map((item, idx) => (
                                                <TableRow key={`${item.nama}-${idx}`} className="h-7 border-[#DCE6E3]">
                                                    <TableCell className="px-2 py-1 text-center text-[11px] text-[#475569]">
                                                        {idx + 1}
                                                    </TableCell>
                                                    <TableCell className="px-2.5 py-1 text-[11px] font-medium text-[#0F172A]">
                                                        {item.nama}
                                                    </TableCell>
                                                    <TableCell className="px-2.5 py-1 text-[11px] text-[#0F766E] font-medium">
                                                        {item.dosis}
                                                    </TableCell>
                                                    <TableCell className="px-1 py-1 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => hapusKomposisiRacikan(idx)}
                                                            className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="py-4 text-center text-[11px] text-[#475569]">
                                                    Belum ada obat dalam komposisi racikan. Tambahkan satu per satu di atas.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        {/* CATATAN & OPSI SIMPAN SEBAGAI TEMPLATE */}
                        <div className="space-y-2">
                            <Input
                                value={catatanRacikan}
                                onChange={(e) => setCatatanRacikan(e.target.value)}
                                placeholder="Catatan racikan tambahan (mis. diminum sesudah makan, habiskan)..."
                                className="h-8 text-xs bg-white border-[#DCE6E3]"
                            />
                            <Label className="flex cursor-pointer items-center gap-2 rounded-md border border-[#0F766E]/25 bg-[#CCFBF1]/40 px-3 py-2 text-xs font-medium text-[#0F172A]">
                                <Checkbox
                                    checked={simpanSebagaiTemplate}
                                    onCheckedChange={(checked) => setSimpanSebagaiTemplate(checked === true)}
                                />
                                <BookmarkPlus className="h-4 w-4 text-[#0F766E]" />
                                Simpan komposisi ini sebagai Template Racikan
                            </Label>
                        </div>
                    </div>

                    <DialogFooter className="px-4 py-3 border-t border-[#DCE6E3] bg-[#EEF4F2] flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setModalRacikanOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={simpanRacikanKeResep}
                            className="bg-[#0F766E] hover:bg-[#115E59] text-white"
                        >
                            <Save className="h-3.5 w-3.5 mr-1.5" />
                            Masukkan ke Resep
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}