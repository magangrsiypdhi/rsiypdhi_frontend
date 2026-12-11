import { ArrowDownToLine, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { FormAlergi } from '../../components/form-alergi'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState, RiwayatItem } from './types'

function _parseRiwayat(value: string): RiwayatItem[] {
    return value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
            const separatorIndex = line.indexOf(' | ')
            return separatorIndex === -1
                ? { penyakit: line, keterangan: '' }
                : {
                      penyakit: line.slice(0, separatorIndex),
                      keterangan: line.slice(separatorIndex + 3),
                  }
        })
}

function _serializeRiwayat(items: RiwayatItem[]): string {
    return items.map(({ penyakit, keterangan }) => (keterangan ? `${penyakit} | ${keterangan}` : penyakit)).join('\n')
}

export default function AnamnesaTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const [addingHistoryFor, setAddingHistoryFor] = useState<'rpd' | 'rpk' | null>(null)
    const [historyDraft, setHistoryDraft] = useState({ penyakit: '', keterangan: '' })

    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleResetPemeriksaanFisik = () => {
        setState((prev) => ({
            ...prev,
            pfKepala: 'CA(-/-) SI(-/-)',
            pfLeher: 'Lnn ttb. JVP tidak meningkat',
            pfThorax: 'Simetris (+), Jejas (-)',
            pfCor: 's1s2 Reg, Bising (-)',
            pfPulmo: 'SDV (+/+) Rh(-/-) Whz(-/-)',
            pfAbdomen: 'supel (+) BU (+) N, NT (-), Hepar dan splin tidak teraba, Jejas (-), Ascites (-)',
            pfEkstremitas: 'akral hangat (+) nadi kuat (+) CRT<2',
        }))
    }

    const handleSimpanRiwayat = (field: 'rpd' | 'rpk') => {
        const penyakit = historyDraft.penyakit.trim()
        if (!penyakit) return

        onUpdate(
            field,
            _serializeRiwayat([
                ..._parseRiwayat(state[field]),
                { penyakit, keterangan: historyDraft.keterangan.trim() },
            ]),
        )
        setHistoryDraft({ penyakit: '', keterangan: '' })
        setAddingHistoryFor(null)
    }

    const handleHapusRiwayat = (field: 'rpd' | 'rpk', indexToRemove: number) => {
        onUpdate(field, _serializeRiwayat(_parseRiwayat(state[field]).filter((_, index) => index !== indexToRemove)))
    }

    return (
        <div className="space-y-5">
            <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">
                            Keluhan Utama <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            rows={3}
                            placeholder="Tuliskan keluhan utama pasien..."
                            value={state.keluhanUtama}
                            onChange={(e) => onUpdate('keluhanUtama', e.target.value)}
                            className="min-h-24 resize-y bg-background text-sm"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">
                            Riwayat Penyakit Sekarang <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            rows={3}
                            placeholder="Tuliskan kronologi riwayat penyakit sekarang..."
                            value={state.rps}
                            onChange={(e) => onUpdate('rps', e.target.value)}
                            className="min-h-24 resize-y bg-background text-sm"
                        />
                    </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {(['rpd', 'rpk'] as const).map((field) => {
                        const isRpd = field === 'rpd'
                        const items = _parseRiwayat(state[field])
                        const title = isRpd ? 'Riwayat Penyakit Dahulu' : 'Riwayat Penyakit Keluarga'

                        return (
                            <section key={field} className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-medium text-foreground">{title}</h3>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            disabled
                                            title="Sumber data riwayat belum tersedia"
                                            className="inline-flex items-center gap-1 text-xs text-muted-foreground disabled:cursor-not-allowed disabled:opacity-100"
                                        >
                                            <ArrowDownToLine className="size-3.5" />
                                            Tarik data
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setHistoryDraft({ penyakit: '', keterangan: '' })
                                                setAddingHistoryFor(field)
                                            }}
                                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-teal-800 hover:underline"
                                        >
                                            <Plus className="size-3.5" />
                                            Tambah
                                        </button>
                                    </div>
                                </div>

                                {addingHistoryFor === field && (
                                    <div className="grid grid-cols-1 gap-2 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto_auto]">
                                        <Input
                                            autoFocus
                                            value={historyDraft.penyakit}
                                            onChange={(e) =>
                                                setHistoryDraft((draft) => ({
                                                    ...draft,
                                                    penyakit: e.target.value,
                                                }))
                                            }
                                            placeholder="Nama penyakit..."
                                            className="h-9 min-w-36 bg-background text-sm"
                                        />
                                        <Input
                                            value={historyDraft.keterangan}
                                            onChange={(e) =>
                                                setHistoryDraft((draft) => ({
                                                    ...draft,
                                                    keterangan: e.target.value,
                                                }))
                                            }
                                            placeholder="Keterangan..."
                                            className="h-9 min-w-36 bg-background text-sm"
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            disabled={!historyDraft.penyakit.trim()}
                                            onClick={() => handleSimpanRiwayat(field)}
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            onClick={() => setAddingHistoryFor(null)}
                                            aria-label={`Tutup form ${isRpd ? 'RPD' : 'RPK'}`}
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    </div>
                                )}

                                <div className="overflow-hidden rounded-md border">
                                    <Table>
                                        <TableHeader className="bg-muted/30">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-9 px-3 text-xs font-normal text-muted-foreground">
                                                    Penyakit
                                                </TableHead>
                                                <TableHead className="h-9 px-3 text-xs font-normal text-muted-foreground">
                                                    Keterangan
                                                </TableHead>
                                                {items.length > 0 && <TableHead className="h-9 w-8 px-1" />}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {items.length > 0 ? (
                                                items.map((item, index) => (
                                                    <TableRow key={`${field}-${index}`}>
                                                        <TableCell className="px-3 py-2 text-sm font-medium">
                                                            {item.penyakit}
                                                        </TableCell>
                                                        <TableCell className="px-3 py-2 text-sm text-muted-foreground">
                                                            {item.keterangan || '-'}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-2">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                onClick={() => handleHapusRiwayat(field, index)}
                                                                aria-label={`Hapus riwayat ${item.penyakit}`}
                                                            >
                                                                <Trash2 className="size-3.5 text-muted-foreground text-red-500" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow className="hover:bg-transparent">
                                                    <TableCell
                                                        colSpan={2}
                                                        className="h-16 text-center text-sm text-muted-foreground"
                                                    >
                                                        Belum ada riwayat penyakit {isRpd ? 'dahulu' : 'keluarga'}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </section>
                        )
                    })}
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <FormAlergi value={state.alergi} onChange={(value) => onUpdate('alergi', value)} />
                    <section className="space-y-1.5">
                        <Label className="text-sm font-medium">Informasi Lain</Label>
                        <Textarea
                            rows={3}
                            placeholder="Tuliskan informasi lain..."
                            value={state.informasiLain}
                            onChange={(e) => onUpdate('informasiLain', e.target.value)}
                            className="min-h-24 resize-y bg-background text-sm"
                        />
                    </section>
                </div>
            </div>

            <Separator />

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-foreground">Pemeriksaan fisik</h3>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleResetPemeriksaanFisik}
                        className="h-9 text-sm"
                    >
                        Isi nilai normal
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Kepala</Label>
                        <Input
                            value={state.pfKepala}
                            onChange={(e) => onUpdate('pfKepala', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Leher</Label>
                        <Input
                            value={state.pfLeher}
                            onChange={(e) => onUpdate('pfLeher', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Thorax</Label>
                        <Input
                            value={state.pfThorax}
                            onChange={(e) => onUpdate('pfThorax', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Cor (Jantung)</Label>
                        <Input
                            value={state.pfCor}
                            onChange={(e) => onUpdate('pfCor', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Pulmo (Paru)</Label>
                        <Input
                            value={state.pfPulmo}
                            onChange={(e) => onUpdate('pfPulmo', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Abdomen</Label>
                        <Input
                            value={state.pfAbdomen}
                            onChange={(e) => onUpdate('pfAbdomen', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Ekstremitas</Label>
                        <Input
                            value={state.pfEkstremitas}
                            onChange={(e) => onUpdate('pfEkstremitas', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Status lokalis</Label>
                        <Input
                            placeholder="-"
                            value={state.pfStatusLokalis}
                            onChange={(e) => onUpdate('pfStatusLokalis', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">Status mental</Label>
                        <Input
                            placeholder="-"
                            value={state.pfStatusMental}
                            onChange={(e) => onUpdate('pfStatusMental', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">
                            {isPoliRehab ? 'Hasil yang didapat' : 'Pemeriksaan lain'}
                        </Label>
                        <Input
                            placeholder="-"
                            value={state.pfPemLain}
                            onChange={(e) => onUpdate('pfPemLain', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
