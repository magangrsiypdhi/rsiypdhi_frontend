import { ArrowDownToLine, ClipboardCheck, Plus, Trash2, X } from 'lucide-react'
import { useCallback, type Dispatch, type SetStateAction } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { FormAlergi } from '../../components/form-alergi'
import type { PengkajianKeperawatanState } from './types'

type PengkajianKeperawatanSectionProps = {
    pengkajian: PengkajianKeperawatanState
    setPengkajian: Dispatch<SetStateAction<PengkajianKeperawatanState>>
}

export function PengkajianKeperawatanSection({ pengkajian, setPengkajian }: PengkajianKeperawatanSectionProps) {
    const handleAlergiChange = useCallback(
        (alergi: string) => setPengkajian((prev) => ({ ...prev, alergi })),
        [setPengkajian],
    )

    function handleSimpanRpd() {
        if (!pengkajian.rpdPenyakit.trim()) return
        setPengkajian((prev) => ({
            ...prev,
            rpdList: [
                ...prev.rpdList,
                {
                    id: crypto.randomUUID(),
                    penyakit: prev.rpdPenyakit.trim(),
                    keterangan: prev.rpdKeterangan.trim() || '-',
                },
            ],
            rpdPenyakit: '',
            rpdKeterangan: '',
        }))
    }

    function handleSimpanRpk() {
        if (!pengkajian.rpkPenyakit.trim()) return
        setPengkajian((prev) => ({
            ...prev,
            rpkList: [
                ...prev.rpkList,
                {
                    id: crypto.randomUUID(),
                    penyakit: prev.rpkPenyakit.trim(),
                    keterangan: prev.rpkKeterangan.trim() || '-',
                },
            ],
            rpkPenyakit: '',
            rpkKeterangan: '',
            isAddingRpk: false,
        }))
    }

    function handleTarikSubjektifTerakhir() {
        setPengkajian((prev) => ({
            ...prev,
            keluhanUtama: 'Nyeri ulu hati sejak 3 hari lalu disertai mual.',
            riwayatSekarang: 'Keluhan muncul perlahan, memburuk setelah makan porsi besar atau makanan pedas/asam.',
        }))
    }

    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="flex flex-col gap-3 px-3 py-3 sm:px-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-2.5">
                    <ClipboardCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="space-y-0.5">
                        <CardTitle className="text-sm font-semibold sm:text-base">
                            Pengkajian Keperawatan &amp; Riwayat Alergi
                        </CardTitle>
                    </div>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:w-auto lg:justify-end">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <span className="text-xs font-semibold text-foreground">Metode Anamnesa</span>
                        <RadioGroup
                            value={pengkajian.metodeAnamnesa}
                            onValueChange={(v) =>
                                setPengkajian((prev) => ({
                                    ...prev,
                                    metodeAnamnesa: v as PengkajianKeperawatanState['metodeAnamnesa'],
                                }))
                            }
                            className="flex w-auto flex-wrap items-center gap-3"
                        >
                            {(['Auto Anamnesa', 'Allo Anamnesa'] as const).map((metode) => {
                                const id = metode === 'Auto Anamnesa' ? 'metode-auto-anamnesa' : 'metode-allo-anamnesa'
                                return (
                                    <div key={metode} className="flex items-center gap-1.5">
                                        <RadioGroupItem value={metode} id={id} />
                                        <Label htmlFor={id} className="cursor-pointer text-xs font-normal">
                                            {metode}
                                        </Label>
                                    </div>
                                )
                            })}
                        </RadioGroup>
                        {pengkajian.metodeAnamnesa === 'Allo Anamnesa' && (
                            <Input
                                aria-label="Sumber Allo Anamnesa"
                                value={pengkajian.sumberAnamnesa}
                                onChange={(e) =>
                                    setPengkajian((prev) => ({
                                        ...prev,
                                        sumberAnamnesa: e.target.value,
                                    }))
                                }
                                placeholder="Sumber anamnesa"
                                className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:w-44"
                            />
                        )}
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={handleTarikSubjektifTerakhir}
                        className="h-7 w-full shrink-0 bg-emerald-500 px-2.5 text-xs font-medium text-white hover:bg-emerald-600 hover:text-white sm:w-auto"
                    >
                        Subjektif Terakhir
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="space-y-3.5 p-3 text-xs sm:space-y-4 sm:p-4">
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="keluhan-utama" className="text-xs font-semibold sm:text-[13px]">
                            Keluhan Utama <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            id="keluhan-utama"
                            value={pengkajian.keluhanUtama}
                            onChange={(e) => setPengkajian((prev) => ({ ...prev, keluhanUtama: e.target.value }))}
                            placeholder="Tuliskan keluhan utama pasien..."
                            className="min-h-20 resize-y text-xs placeholder:text-muted-foreground/60 sm:min-h-24 sm:text-sm"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="riwayat-sekarang" className="text-xs font-semibold sm:text-[13px]">
                            Riwayat Penyakit Sekarang <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            id="riwayat-sekarang"
                            value={pengkajian.riwayatSekarang}
                            onChange={(e) => setPengkajian((prev) => ({ ...prev, riwayatSekarang: e.target.value }))}
                            placeholder="Tuliskan kronologi riwayat penyakit sekarang..."
                            className="min-h-20 resize-y text-xs placeholder:text-muted-foreground/60 sm:min-h-24 sm:text-sm"
                        />
                    </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4">
                    {/* Riwayat Penyakit Dahulu */}
                    <div className="space-y-2.5 rounded-lg border p-3 sm:p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Riwayat Penyakit Dahulu
                            </span>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPengkajian((prev) => ({
                                            ...prev,
                                            rpdList: [
                                                {
                                                    id: 'rpd-1',
                                                    penyakit: 'Gastritis Erosif',
                                                    keterangan: 'Riwayat pengobatan rawat jalan 2025',
                                                },
                                            ],
                                        }))
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
                                >
                                    <ArrowDownToLine className="size-3.5" />
                                    Tarik data
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpd: true }))}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                                >
                                    <Plus className="size-3.5" />
                                    Tambah
                                </button>
                            </div>
                        </div>

                        {pengkajian.isAddingRpd && (
                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                                <Input
                                    value={pengkajian.rpdPenyakit}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpdPenyakit: e.target.value }))
                                    }
                                    placeholder="Nama penyakit..."
                                    className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:min-w-36 sm:flex-1"
                                />
                                <Input
                                    value={pengkajian.rpdKeterangan}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpdKeterangan: e.target.value }))
                                    }
                                    placeholder="Keterangan..."
                                    className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:min-w-36 sm:flex-1"
                                />
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={handleSimpanRpd}
                                        className="h-8 flex-1 bg-emerald-700 px-3 text-xs text-white hover:bg-emerald-800 sm:flex-none"
                                    >
                                        Simpan
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-xs"
                                        onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpd: false }))}
                                        aria-label="Tutup form RPD"
                                        className="size-8 shrink-0"
                                    >
                                        <X className="size-3.5" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-8 px-2.5 text-xs font-semibold text-foreground sm:px-3">
                                            Penyakit
                                        </TableHead>
                                        <TableHead className="h-8 px-2.5 text-xs font-semibold text-foreground sm:px-3">
                                            Keterangan
                                        </TableHead>
                                        {pengkajian.rpdList.length > 0 && <TableHead className="h-8 w-8 px-1" />}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pengkajian.rpdList.length > 0 ? (
                                        pengkajian.rpdList.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="px-2.5 py-2 text-xs font-medium sm:px-3">
                                                    {item.penyakit}
                                                </TableCell>
                                                <TableCell className="px-2.5 py-2 text-xs text-muted-foreground sm:px-3">
                                                    {item.keterangan}
                                                </TableCell>
                                                <TableCell className="px-1 py-2">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-xs"
                                                        onClick={() =>
                                                            setPengkajian((prev) => ({
                                                                ...prev,
                                                                rpdList: prev.rpdList.filter((r) => r.id !== item.id),
                                                            }))
                                                        }
                                                        aria-label="Hapus riwayat"
                                                    >
                                                        <Trash2 className="size-3.5 text-muted-foreground" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={2}
                                                className="py-5 text-center text-xs text-muted-foreground"
                                            >
                                                Belum ada riwayat penyakit dahulu
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>

                    {/* Riwayat Penyakit Keluarga */}
                    <div className="space-y-2.5 rounded-lg border p-3 sm:p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Riwayat Penyakit Keluarga
                            </span>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPengkajian((prev) => ({
                                            ...prev,
                                            rpkList: [
                                                {
                                                    id: 'rpk-1',
                                                    penyakit: 'Hipertensi',
                                                    keterangan: 'Ayah kandung',
                                                },
                                            ],
                                        }))
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
                                >
                                    <ArrowDownToLine className="size-3.5" />
                                    Tarik data
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpk: true }))}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                                >
                                    <Plus className="size-3.5" />
                                    Tambah
                                </button>
                            </div>
                        </div>

                        {pengkajian.isAddingRpk && (
                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                                <Input
                                    value={pengkajian.rpkPenyakit}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpkPenyakit: e.target.value }))
                                    }
                                    placeholder="Nama penyakit..."
                                    className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:min-w-36 sm:flex-1"
                                />
                                <Input
                                    value={pengkajian.rpkKeterangan}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpkKeterangan: e.target.value }))
                                    }
                                    placeholder="Keterangan..."
                                    className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:min-w-36 sm:flex-1"
                                />
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={handleSimpanRpk}
                                        className="h-8 flex-1 bg-emerald-700 px-3 text-xs text-white hover:bg-emerald-800 sm:flex-none"
                                    >
                                        Simpan
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-xs"
                                        onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpk: false }))}
                                        aria-label="Tutup form RPK"
                                        className="size-8 shrink-0"
                                    >
                                        <X className="size-3.5" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-8 px-2.5 text-xs font-semibold text-foreground sm:px-3">
                                            Penyakit
                                        </TableHead>
                                        <TableHead className="h-8 px-2.5 text-xs font-semibold text-foreground sm:px-3">
                                            Keterangan
                                        </TableHead>
                                        {pengkajian.rpkList.length > 0 && <TableHead className="h-8 w-8 px-1" />}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pengkajian.rpkList.length > 0 ? (
                                        pengkajian.rpkList.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="px-2.5 py-2 text-xs font-medium sm:px-3">
                                                    {item.penyakit}
                                                </TableCell>
                                                <TableCell className="px-2.5 py-2 text-xs text-muted-foreground sm:px-3">
                                                    {item.keterangan}
                                                </TableCell>
                                                <TableCell className="px-1 py-2">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-xs"
                                                        onClick={() =>
                                                            setPengkajian((prev) => ({
                                                                ...prev,
                                                                rpkList: prev.rpkList.filter((r) => r.id !== item.id),
                                                            }))
                                                        }
                                                        aria-label="Hapus riwayat keluarga"
                                                    >
                                                        <Trash2 className="size-3.5 text-muted-foreground" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={2}
                                                className="py-5 text-center text-xs text-muted-foreground"
                                            >
                                                Belum ada riwayat penyakit keluarga
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4">
                    <div className="rounded-lg border p-3 sm:p-3.5">
                        <FormAlergi
                            value={pengkajian.alergi}
                            onChange={handleAlergiChange}
                        />
                    </div>
                    <div className="space-y-1.5 rounded-lg border p-3 sm:p-3.5">
                        <Label className="text-xs font-semibold sm:text-[13px]">Informasi Lain</Label>
                        <Textarea
                            rows={3}
                            placeholder="Tuliskan informasi lain..."
                            value={pengkajian.informasiLain}
                            onChange={(e) => setPengkajian((prev) => ({ ...prev, informasiLain: e.target.value }))}
                            className="min-h-24 resize-y text-xs placeholder:text-muted-foreground/60 sm:text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4">
                    <div className="space-y-2 rounded-lg border p-3 sm:p-3.5">
                        <span className="block text-xs font-semibold text-foreground sm:text-[13px]">Alat Bantu</span>
                        <div className="flex flex-wrap gap-1.5">
                            {(['Tidak', 'Tongkat', 'Kursi Roda'] as const).map((item) => (
                                <Button
                                    key={item}
                                    type="button"
                                    size="xs"
                                    variant={pengkajian.alatBantu === item ? 'default' : 'outline'}
                                    onClick={() => setPengkajian((prev) => ({ ...prev, alatBantu: item }))}
                                    className="text-xs"
                                >
                                    {item}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2 rounded-lg border p-3 sm:p-3.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Cacat Tubuh &amp; Status Fungsional (ADL)
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                className="h-7 shrink-0 bg-emerald-500 px-3 text-xs font-medium text-white hover:bg-emerald-600 hover:text-white sm:px-2.5 sm:text-[13px]"
                            >
                                Isi ADL
                            </Button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="flex flex-wrap gap-1.5">
                                {(['Tidak', 'Ada'] as const).map((opsi) => (
                                    <Button
                                        key={opsi}
                                        type="button"
                                        size="xs"
                                        variant={pengkajian.cacatAdl === opsi ? 'default' : 'outline'}
                                        onClick={() => setPengkajian((prev) => ({ ...prev, cacatAdl: opsi }))}
                                        className="text-xs"
                                    >
                                        {opsi}
                                    </Button>
                                ))}
                            </div>
                            {pengkajian.cacatAdl === 'Ada' && (
                                <Input
                                    value={pengkajian.cacatAdlKeterangan}
                                    onChange={(event) =>
                                        setPengkajian((prev) => ({
                                            ...prev,
                                            cacatAdlKeterangan: event.target.value,
                                        }))
                                    }
                                    placeholder="Jelaskan cacat tubuh atau kondisi ADL"
                                    aria-label="Keterangan cacat tubuh dan ADL"
                                    className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:w-56"
                                />
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}