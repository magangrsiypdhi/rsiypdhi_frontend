import { ArrowDownToLine, Hand, Plus, Save, Trash2, X } from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import { Button } from '~/components/ui/button'
import {
    Dialog,
    DialogClose,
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

type JenisAlergi = 'Obat' | 'Makanan' | 'Lingkungan' | 'Lainnya'

type AlergiItem = {
    info: string
    reaksi: string
    keterangan: string
}

function parseAlergi(value: string): AlergiItem[] {
    return value
        .split('\n')
        .map((line) => line.trim().replace(/(?:\s*\|\s*)+$/, ''))
        .filter(Boolean)
        .map((line) => {
            const [info, reaksi = '', ...keterangan] = line.split(' | ')
            return { info, reaksi, keterangan: keterangan.join(' | ') }
        })
}

function serializeAlergi(items: AlergiItem[]): string {
    return items
        .map(({ info, reaksi, keterangan }) => {
            const columns = [info.trim(), reaksi.trim(), keterangan.trim()]
            while (columns.length > 1 && !columns[columns.length - 1]) columns.pop()
            return columns.join(' | ')
        })
        .join('\n')
}

interface FormAlergiProps {
    value: string
    onChange: (value: string) => void
}

export const FormAlergi = memo(function FormAlergi({ value, onChange }: FormAlergiProps) {
    const [isAddingAlergi, setIsAddingAlergi] = useState(false)
    const [alergiDraft, setAlergiDraft] = useState<{
        jenis: JenisAlergi
        pemicu: string
        reaksi: string
        keterangan: string
    }>({ jenis: 'Obat', pemicu: '', reaksi: '', keterangan: '' })

    const items = useMemo(() => parseAlergi(value), [value])

    const resetDraft = () => {
        setAlergiDraft({ jenis: 'Obat', pemicu: '', reaksi: '', keterangan: '' })
    }

    const handleSimpanAlergi = () => {
        const pemicu = alergiDraft.pemicu.trim()
        const reaksi = alergiDraft.reaksi.trim()
        if (!pemicu || !reaksi) return

        onChange(
            serializeAlergi([
                ...items,
                {
                    info: `${alergiDraft.jenis}: ${pemicu}`,
                    reaksi,
                    keterangan: alergiDraft.keterangan.trim(),
                },
            ]),
        )
        resetDraft()
        setIsAddingAlergi(false)
    }

    const handleHapusAlergi = (indexToRemove: number) => {
        onChange(serializeAlergi(items.filter((_, index) => index !== indexToRemove)))
    }

    return (
        <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                    Riwayat Alergi Obat &amp; Makanan
                </span>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        disabled
                        title="Sumber data alergi belum tersedia"
                        className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 disabled:cursor-not-allowed disabled:opacity-100"
                    >
                        <ArrowDownToLine className="size-3.5" />
                        Tarik data
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            resetDraft()
                            setIsAddingAlergi(true)
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                    >
                        <Plus className="size-3.5" />
                        Tambah
                    </button>
                </div>
            </div>

            {isAddingAlergi && (
                <Dialog
                    open={isAddingAlergi}
                    onOpenChange={(open) => {
                        setIsAddingAlergi(open)
                        if (!open) resetDraft()
                    }}
                >
                    <DialogContent
                        showCloseButton={false}
                        overlayClassName="bg-white/60 backdrop-blur-[1px]"
                        className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-xl bg-slate-50 p-0 sm:max-w-md"
                    >
                        <DialogHeader className="relative shrink-0 flex-row items-center gap-3 bg-slate-900 px-3.5 py-3 pr-10 text-left text-white sm:px-4">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                                <Hand className="size-4 text-orange-300" />
                            </div>
                            <div className="min-w-0 space-y-0.5">
                                <DialogTitle className="text-sm font-semibold text-white sm:text-base">
                                    Tambah Alergi Pasien
                                </DialogTitle>
                                <DialogDescription className="text-[11px] text-slate-300 sm:text-xs">
                                    Pencatatan riwayat pemicu &amp; alergi obat/non-obat
                                </DialogDescription>
                            </div>
                            <DialogClose
                                aria-label="Tutup dialog"
                                className="absolute right-3 top-3 rounded-sm p-1 text-slate-300 transition-colors hover:text-white"
                            >
                                <X className="size-4" />
                            </DialogClose>
                        </DialogHeader>

                        <div className="flex-1 space-y-3 overflow-y-auto p-3.5 sm:p-4">
                            <section className="space-y-3 rounded-lg border bg-white p-3 shadow-sm">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">
                                        Jenis Alergi <span className="text-red-500">*</span>
                                    </Label>
                                    <Select
                                        value={alergiDraft.jenis}
                                        onValueChange={(val) => {
                                            if (
                                                val === 'Obat' ||
                                                val === 'Makanan' ||
                                                val === 'Lingkungan' ||
                                                val === 'Lainnya'
                                            ) {
                                                setAlergiDraft((draft) => ({
                                                    ...draft,
                                                    jenis: val,
                                                    pemicu: '',
                                                }))
                                            }
                                        }}
                                    >
                                        <SelectTrigger className="h-8 w-full bg-white text-xs sm:h-9 sm:text-sm">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Obat">Obat</SelectItem>
                                            <SelectItem value="Makanan">Makanan</SelectItem>
                                            <SelectItem value="Lingkungan">Lingkungan</SelectItem>
                                            <SelectItem value="Lainnya">Lainnya</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold text-blue-700">
                                        {alergiDraft.jenis === 'Obat'
                                            ? 'Pilih Obat / Vaksin'
                                            : alergiDraft.jenis === 'Makanan'
                                              ? 'Pilih Makanan'
                                              : alergiDraft.jenis === 'Lingkungan'
                                                ? 'Pilih Pemicu Lingkungan'
                                                : 'Nama Pemicu Alergi'}
                                    </Label>
                                    <Input
                                        value={alergiDraft.pemicu}
                                        onChange={(e) =>
                                            setAlergiDraft((draft) => ({
                                                ...draft,
                                                pemicu: e.target.value,
                                            }))
                                        }
                                        placeholder={
                                            alergiDraft.jenis === 'Obat'
                                                ? 'Pilih Obat / Injeksi / Vaksin...'
                                                : alergiDraft.jenis === 'Makanan'
                                                  ? 'Tuliskan nama makanan...'
                                                  : alergiDraft.jenis === 'Lingkungan'
                                                    ? 'Tuliskan pemicu lingkungan...'
                                                    : 'Tuliskan pemicu lainnya...'
                                        }
                                        className="h-8 bg-white text-xs sm:h-9 sm:text-sm placeholder:text-muted-10"
                                    />
                                    <p className="text-[11px] text-muted-foreground">Masukkan nama pemicu alergi.</p>
                                </div>
                            </section>

                            <section className="space-y-1.5 rounded-lg border bg-white p-3 shadow-sm">
                                <Label className="text-xs font-semibold">
                                    Reaksi Alergi / Catatan Efek Klinis <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    rows={3}
                                    value={alergiDraft.reaksi}
                                    onChange={(e) =>
                                        setAlergiDraft((draft) => ({
                                            ...draft,
                                            reaksi: e.target.value,
                                        }))
                                    }
                                    placeholder="Mis. Timbul ruam kemerahan dan gatal"
                                    className="min-h-16 resize-y bg-white text-xs sm:text-sm placeholder:text-muted-10"
                                />
                            </section>

                            <section className="space-y-1.5 rounded-lg border bg-white p-3 shadow-sm">
                                <Label className="text-xs font-semibold">Keterangan Tambahan</Label>
                                <Textarea
                                    rows={3}
                                    value={alergiDraft.keterangan}
                                    onChange={(e) =>
                                        setAlergiDraft((draft) => ({
                                            ...draft,
                                            keterangan: e.target.value,
                                        }))
                                    }
                                    placeholder="Keterangan tambahan..."
                                    className="min-h-16 resize-y bg-white text-xs sm:text-sm placeholder:text-muted-10"
                                />
                            </section>
                        </div>

                        <DialogFooter className="shrink-0 flex-col-reverse gap-2 border-t bg-white px-3.5 py-3 sm:flex-row sm:justify-end sm:px-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddingAlergi(false)}
                                className="h-8 w-full text-xs sm:h-9 sm:w-auto"
                            >
                                Batal
                            </Button>
                            <Button
                                type="button"
                                disabled={!alergiDraft.pemicu.trim() || !alergiDraft.reaksi.trim()}
                                onClick={handleSimpanAlergi}
                                className="h-8 w-full gap-1.5 bg-blue-600 text-xs text-white hover:bg-blue-700 sm:h-9 sm:w-auto"
                            >
                                <Save className="size-3.5" />
                                Simpan Alergi
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            <div className="overflow-hidden rounded-lg border border-emerald-200/70 bg-background">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-emerald-50/60">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="h-8 px-2.5 text-xs font-semibold text-emerald-800 sm:h-9 sm:px-3">
                                    Alergi / Info
                                </TableHead>
                                <TableHead className="h-8 px-2.5 text-xs font-semibold text-emerald-800 sm:h-9 sm:px-3">
                                    Reaksi Alergi
                                </TableHead>
                                <TableHead className="h-8 px-2.5 text-xs font-semibold text-emerald-800 sm:h-9 sm:px-3">
                                    Keterangan
                                </TableHead>
                                {items.length > 0 && <TableHead className="h-8 w-8 px-1 sm:h-9" />}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.length > 0 ? (
                                items.map((item, index) => (
                                    <TableRow key={`alergi-${index}`}>
                                        <TableCell className="max-w-44 break-words px-2.5 py-2 text-xs font-medium sm:px-3 sm:text-sm">
                                            {item.info}
                                        </TableCell>
                                        <TableCell className="max-w-48 break-words px-2.5 py-2 text-xs sm:px-3 sm:text-sm">
                                            {item.reaksi || '-'}
                                        </TableCell>
                                        <TableCell className="max-w-48 break-words px-2.5 py-2 text-xs text-muted-foreground sm:px-3 sm:text-sm">
                                            {item.keterangan || '-'}
                                        </TableCell>
                                        <TableCell className="px-1 py-2">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-xs"
                                                onClick={() => handleHapusAlergi(index)}
                                                aria-label={`Hapus alergi ${item.info}`}
                                            >
                                                <Trash2 className="size-3.5 text-muted-foreground text-red-500" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell
                                        colSpan={3}
                                        className="h-16 px-3 text-center text-xs text-muted-foreground sm:h-17.5"
                                    >
                                        Belum ada catatan alergi atau informasi lain
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    )
})
