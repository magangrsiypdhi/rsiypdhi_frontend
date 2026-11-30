import { useState } from 'react'
import { FileText, Printer } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import {
    entryCardBaseClass,
    entryCardHeaderClass,
    type FrBesarModalData,
    type IdentitasPasien,
    type KlinisData,
    type PosisiPasien,
    type SuratSectionType,
} from '../type/detail-pasien.types'

type SuratMedisTabProps = {
    activeSection: SuratSectionType
    onSelectSection: (section: SuratSectionType) => void
    identitas: IdentitasPasien
    posisi: PosisiPasien
    klinis: KlinisData
    nmDokter: string
    onOpenPreview: (data: FrBesarModalData) => void
}

export default function SuratMedisTab({
    activeSection,
    onSelectSection,
    identitas,
    posisi,
    klinis,
    nmDokter,
    onOpenPreview,
}: SuratMedisTabProps) {
    const todayStr = new Date().toISOString().slice(0, 10)

    const [suratSakitForm, setSuratSakitForm] = useState({
        lamaHari: '1',
        tglMulai: todayStr,
        tglSelesai: todayStr,
        pekerjaan: '',
        keterangan: '',
    })

    const [suratSehatForm, setSuratSehatForm] = useState({
        keperluan: '',
        butaWarna: 'Tidak Buta Warna',
        catatan: '',
    })

    const [suratRujukanForm, setSuratRujukanForm] = useState({
        tujuan: '',
        alasan: '',
    })

    const handleCetakSurat = () => {
        const dokterNama = posisi.DOKTER || nmDokter || '-'
        const isiSurat =
            activeSection === 'sakit'
                ? `SURAT KETERANGAN SAKIT\nNo. RM: ${identitas.NO_RM || '-'}\nNama: ${identitas.NAME || '-'} (${identitas.UMUR || '-'})\nPekerjaan: ${suratSakitForm.pekerjaan || '-'}\n\nDiberikan istirahat selama ${suratSakitForm.lamaHari || '0'} hari terhitung mulai tanggal ${suratSakitForm.tglMulai} s.d. ${suratSakitForm.tglSelesai}.\nKeterangan: ${suratSakitForm.keterangan || '-'}\n\nDokter Pemeriksa,\n${dokterNama}`
                : activeSection === 'sehat'
                  ? `SURAT KETERANGAN SEHAT\nNo. RM: ${identitas.NO_RM || '-'}\nNama: ${identitas.NAME || '-'} (${identitas.UMUR || '-'})\nKeperluan: ${suratSehatForm.keperluan || '-'}\n\nDinyatakan dalam kondisi SEHAT JASMANI (${suratSehatForm.butaWarna}).\nCatatan: ${suratSehatForm.catatan || '-'}\n\nDokter Pemeriksa,\n${dokterNama}`
                  : `SURAT RUJUKAN / KONTROL\nNo. RM: ${identitas.NO_RM || '-'}\nNama: ${identitas.NAME || '-'} (${identitas.UMUR || '-'})\nTujuan: ${suratRujukanForm.tujuan || '-'}\n\nAlasan Rujukan: ${suratRujukanForm.alasan || '-'}\nDiagnosis: ${klinis.diagnosa[0] || '-'}\n\nDokter Pengirim,\n${dokterNama}`

        onOpenPreview({
            title: 'PRATINJAU CETAK SURAT MEDIS',
            text: isiSurat,
        })
    }

    return (
        <div className="flex-1 min-h-0 grid grid-cols-1 gap-3 overflow-y-auto md:grid-cols-[260px_1fr] xl:overflow-hidden">
            {/* TABLE LIST JENIS SURAT */}
            <Card className={`${entryCardBaseClass} flex flex-col overflow-hidden min-h-[160px] md:min-h-0`}>
                <CardHeader className={entryCardHeaderClass}>
                    <CardTitle className="text-xs font-bold text-[#0F172A]">Jenis Surat</CardTitle>
                </CardHeader>
                <div className="flex-1 overflow-y-auto">
                    <Table>
                        <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                            <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                <TableHead className="h-7 px-3 text-[11px] font-bold text-[#0F172A]">
                                    Nama Dokumen
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[
                                { id: 'sakit', title: 'Surat Keterangan Sakit' },
                                { id: 'sehat', title: 'Surat Keterangan Sehat' },
                                { id: 'rujukan', title: 'Surat Rujukan / Kontrol' },
                            ].map((item) => {
                                const isSelected = activeSection === item.id
                                return (
                                    <TableRow
                                        key={item.id}
                                        onClick={() => onSelectSection(item.id as SuratSectionType)}
                                        className={`h-9 cursor-pointer border-[#DCE6E3] transition-colors ${
                                            isSelected
                                                ? 'bg-[#CCFBF1]/80 font-semibold text-[#0F766E]'
                                                : 'hover:bg-[#F0F5F4] text-[#0F172A]'
                                        }`}
                                    >
                                        <TableCell className="px-3 py-1.5 text-[11px]">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-3.5 w-3.5 text-[#0F766E]" />
                                                {item.title}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            {/* FORM SURAT */}
            <Card className={`${entryCardBaseClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
                <CardHeader className={entryCardHeaderClass}>
                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                        {activeSection === 'sakit'
                            ? 'Form Surat Keterangan Sakit'
                            : activeSection === 'sehat'
                              ? 'Form Surat Keterangan Sehat'
                              : 'Form Surat Rujukan / Kontrol'}
                    </CardTitle>
                    <Button
                        type="button"
                        size="xs"
                        className="h-7 bg-[#0F766E] hover:bg-[#115E59] text-white text-xs"
                        onClick={handleCetakSurat}
                    >
                        <Printer className="h-3.5 w-3.5 mr-1.5" />
                        Cetak Surat
                    </Button>
                </CardHeader>
                <CardContent className="p-4 space-y-3 overflow-y-auto text-xs">
                    {activeSection === 'sakit' && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-[#475569]">Lama Istirahat (Hari)</Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        value={suratSakitForm.lamaHari}
                                        onChange={(e) => setSuratSakitForm((p) => ({ ...p, lamaHari: e.target.value }))}
                                        className="h-8 bg-white border-[#DCE6E3] text-xs"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-[#475569]">Tanggal Mulai</Label>
                                    <Input
                                        type="date"
                                        value={suratSakitForm.tglMulai}
                                        onChange={(e) => setSuratSakitForm((p) => ({ ...p, tglMulai: e.target.value }))}
                                        className="h-8 bg-white border-[#DCE6E3] text-xs"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-[#475569]">Tanggal Selesai</Label>
                                    <Input
                                        type="date"
                                        value={suratSakitForm.tglSelesai}
                                        onChange={(e) =>
                                            setSuratSakitForm((p) => ({ ...p, tglSelesai: e.target.value }))
                                        }
                                        className="h-8 bg-white border-[#DCE6E3] text-xs"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[11px] text-[#475569]">Pekerjaan / Instansi</Label>
                                <Input
                                    value={suratSakitForm.pekerjaan}
                                    onChange={(e) => setSuratSakitForm((p) => ({ ...p, pekerjaan: e.target.value }))}
                                    placeholder="Masukkan pekerjaan atau instansi pasien..."
                                    className="h-8 bg-white border-[#DCE6E3] text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[11px] text-[#475569]">Keterangan Klinis</Label>
                                <Textarea
                                    rows={3}
                                    value={suratSakitForm.keterangan}
                                    onChange={(e) => setSuratSakitForm((p) => ({ ...p, keterangan: e.target.value }))}
                                    placeholder="Masukkan keterangan istirahat sakit..."
                                    className="bg-white border-[#DCE6E3] text-xs resize-none"
                                />
                            </div>
                        </>
                    )}

                    {activeSection === 'sehat' && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-[#475569]">Keperluan Surat</Label>
                                    <Input
                                        value={suratSehatForm.keperluan}
                                        onChange={(e) =>
                                            setSuratSehatForm((p) => ({ ...p, keperluan: e.target.value }))
                                        }
                                        placeholder="Mis. Melamar pekerjaan, pendidikan..."
                                        className="h-8 bg-white border-[#DCE6E3] text-xs"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-[#475569]">Pemeriksaan Buta Warna</Label>
                                    <Select
                                        value={suratSehatForm.butaWarna}
                                        onValueChange={(val) =>
                                            setSuratSehatForm((p) => ({
                                                ...p,
                                                butaWarna: val ?? 'Tidak Buta Warna',
                                            }))
                                        }
                                    >
                                        <SelectTrigger className="h-8 bg-white border-[#DCE6E3] text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Tidak Buta Warna">Tidak Buta Warna</SelectItem>
                                            <SelectItem value="Buta Warna Parsial">Buta Warna Parsial</SelectItem>
                                            <SelectItem value="Buta Warna Total">Buta Warna Total</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[11px] text-[#475569]">Catatan Pemeriksaan</Label>
                                <Textarea
                                    rows={3}
                                    value={suratSehatForm.catatan}
                                    onChange={(e) => setSuratSehatForm((p) => ({ ...p, catatan: e.target.value }))}
                                    placeholder="Masukkan hasil pemeriksaan fisik..."
                                    className="bg-white border-[#DCE6E3] text-xs resize-none"
                                />
                            </div>
                        </>
                    )}

                    {activeSection === 'rujukan' && (
                        <>
                            <div className="space-y-1">
                                <Label className="text-[11px] text-[#475569]">Poli / RS Tujuan Rujukan</Label>
                                <Input
                                    value={suratRujukanForm.tujuan}
                                    onChange={(e) => setSuratRujukanForm((p) => ({ ...p, tujuan: e.target.value }))}
                                    placeholder="Masukkan poli spesialis atau rumah sakit tujuan..."
                                    className="h-8 bg-white border-[#DCE6E3] text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[11px] text-[#475569]">Alasan Rujukan / Indikasi</Label>
                                <Textarea
                                    rows={3}
                                    value={suratRujukanForm.alasan}
                                    onChange={(e) => setSuratRujukanForm((p) => ({ ...p, alasan: e.target.value }))}
                                    placeholder="Masukkan alasan rujukan atau rencana tindak lanjut..."
                                    className="bg-white border-[#DCE6E3] text-xs resize-none"
                                />
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
