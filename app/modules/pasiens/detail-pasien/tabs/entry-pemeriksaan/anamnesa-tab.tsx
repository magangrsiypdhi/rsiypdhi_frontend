import { ArrowDownToLine, ClipboardList, Plus, Sparkles, Stethoscope, Trash2 } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { RiwayatItem } from './types'

type AlergiItem = {
    jenis: string
    nama: string
    reaksi: string
}

function parseRiwayat(value: string): RiwayatItem[] {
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

function parseAlergi(value: string): AlergiItem[] {
    return value
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => Boolean(line) && line !== '-' && line.toLowerCase() !== 'tidak ada')
        .map((line) => {
            const parts = line.split(' | ').map((part) => part.trim())
            if (parts.length >= 3) {
                return { jenis: parts[0], nama: parts[1], reaksi: parts[2] }
            }
            if (parts.length === 2) {
                return { jenis: 'Obat', nama: parts[0], reaksi: parts[1] }
            }
            return { jenis: 'Obat', nama: parts[0], reaksi: '' }
        })
}

export default function AnamnesaTab() {
    const state = HARDCODED_PEMERIKSAAN_STATE
    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)
    const alergiItems = parseAlergi(state.alergi)

    const pemeriksaanFisikFields = [
        { id: 'pf-kepala', label: 'Kepala', defaultValue: state.pfKepala },
        { id: 'pf-leher', label: 'Leher', defaultValue: state.pfLeher },
        { id: 'pf-thorax', label: 'Thorax', defaultValue: state.pfThorax },
        { id: 'pf-cor', label: 'Cor (Jantung)', defaultValue: state.pfCor },
        { id: 'pf-pulmo', label: 'Pulmo (Paru)', defaultValue: state.pfPulmo },
        { id: 'pf-abdomen', label: 'Abdomen', defaultValue: state.pfAbdomen },
        { id: 'pf-ekstremitas', label: 'Ekstremitas', defaultValue: state.pfEkstremitas },
        { id: 'pf-lokalis', label: 'Status Lokalis', defaultValue: state.pfStatusLokalis, placeholder: '-' },
        { id: 'pf-mental', label: 'Status Mental', defaultValue: state.pfStatusMental, placeholder: '-' },
        {
            id: 'pf-lain',
            label: isPoliRehab ? 'Hasil yang Didapat' : 'Pemeriksaan Lain',
            defaultValue: state.pfPemLain,
            placeholder: '-',
        },
    ]

    return (
        <div className="space-y-3 p-px text-xs">
            {/* CARD 1: SUBYEKTIF (ANAMNESA & RIWAYAT) - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <ClipboardList className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">Subyektif (Anamnesa)</CardTitle>
                            <CardDescription className="text-[11px]">
                                Keluhan utama, riwayat penyakit, alergi, dan informasi tambahan pasien
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            SOAP · S
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="space-y-3 p-0">
                    {/* Keluhan Utama & RPS */}
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="anamnesa-keluhan-utama" className="text-xs font-medium">
                                Keluhan Utama <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                id="anamnesa-keluhan-utama"
                                rows={3}
                                placeholder="Tuliskan keluhan utama pasien..."
                                defaultValue={state.keluhanUtama}
                                className="min-h-20 resize-y text-xs leading-relaxed"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="anamnesa-rps" className="text-xs font-medium">
                                Riwayat Penyakit Sekarang <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                id="anamnesa-rps"
                                rows={3}
                                placeholder="Tuliskan kronologi riwayat penyakit sekarang..."
                                defaultValue={state.rps}
                                className="min-h-20 resize-y text-xs leading-relaxed"
                            />
                        </div>
                    </div>

                    <Separator />

                    {/* RPD & RPK */}
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        {(['rpd', 'rpk'] as const).map((field) => {
                            const isRpd = field === 'rpd'
                            const items = parseRiwayat(state[field])
                            const title = isRpd ? 'Riwayat Penyakit Dahulu' : 'Riwayat Penyakit Keluarga'

                            return (
                                <section key={field} className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-foreground">{title}</span>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="xs"
                                                disabled
                                                title="Sumber data riwayat belum tersedia"
                                                className="h-6 gap-1 px-1.5 text-[11px] font-medium text-amber-700"
                                            >
                                                <ArrowDownToLine className="size-3" />
                                                <span>Tarik data</span>
                                            </Button>

                                            <Popover>
                                                <PopoverTrigger
                                                    render={
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="xs"
                                                            className="h-6 gap-1 px-2 text-[11px] font-medium text-emerald-700"
                                                        />
                                                    }
                                                >
                                                    <Plus className="size-3" />
                                                    <span>Tambah</span>
                                                </PopoverTrigger>
                                                <PopoverContent align="end" className="w-72 space-y-2 p-2.5">
                                                    <p className="text-[11px] font-semibold text-foreground">
                                                        Tambah {title}
                                                    </p>
                                                    <Input placeholder="Nama penyakit..." className="h-8 text-xs" />
                                                    <Input placeholder="Keterangan..." className="h-8 text-xs" />
                                                    <div className="flex justify-end">
                                                        <Button type="button" size="xs" className="h-7 px-3 text-xs">
                                                            Simpan
                                                        </Button>
                                                    </div>
                                                </PopoverContent>
                                            </Popover>
                                        </div>
                                    </div>

                                    <div className="overflow-hidden rounded-md border">
                                        <Table>
                                            <TableHeader className="bg-muted/40">
                                                <TableRow className="hover:bg-transparent">
                                                    <TableHead className="h-8 px-2.5 text-xs font-semibold">
                                                        Penyakit
                                                    </TableHead>
                                                    <TableHead className="h-8 px-2.5 text-xs font-semibold">
                                                        Keterangan
                                                    </TableHead>
                                                    {items.length > 0 && <TableHead className="h-8 w-8 px-1" />}
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {items.length > 0 ? (
                                                    items.map((item, index) => (
                                                        <TableRow key={`${field}-${index}`}>
                                                            <TableCell className="px-2.5 py-1.5 text-xs font-medium">
                                                                {item.penyakit}
                                                            </TableCell>
                                                            <TableCell className="px-2.5 py-1.5 text-xs text-muted-foreground">
                                                                {item.keterangan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1.5">
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon-xs"
                                                                    aria-label={`Hapus riwayat ${item.penyakit}`}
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
                                                            className="h-16 text-center text-xs text-muted-foreground"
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

                    <Separator />

                    {/* Riwayat Alergi Obat & Makanan + Informasi Lain (Seragam dengan RPD/RPK) */}
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        <section className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-foreground">
                                    Riwayat Alergi Obat &amp; Makanan
                                </span>
                                <Popover>
                                    <PopoverTrigger
                                        render={
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xs"
                                                className="h-6 gap-1 px-2 text-[11px] font-medium text-emerald-700"
                                            />
                                        }
                                    >
                                        <Plus className="size-3" />
                                        <span>Tambah</span>
                                    </PopoverTrigger>
                                    <PopoverContent align="end" className="w-72 space-y-2 p-2.5">
                                        <p className="text-[11px] font-semibold text-foreground">
                                            Tambah Riwayat Alergi
                                        </p>
                                        <Select defaultValue="Obat">
                                            <SelectTrigger className="h-8 w-full text-xs">
                                                <SelectValue placeholder="Pilih jenis alergi" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Obat" className="text-xs">
                                                    Obat
                                                </SelectItem>
                                                <SelectItem value="Makanan" className="text-xs">
                                                    Makanan
                                                </SelectItem>
                                                <SelectItem value="Lainnya" className="text-xs">
                                                    Lainnya
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Input placeholder="Nama obat / makanan..." className="h-8 text-xs" />
                                        <Input placeholder="Reaksi / keterangan..." className="h-8 text-xs" />
                                        <div className="flex justify-end">
                                            <Button type="button" size="xs" className="h-7 px-3 text-xs">
                                                Simpan
                                            </Button>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="overflow-hidden rounded-md border">
                                <Table>
                                    <TableHeader className="bg-muted/40">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="h-8 w-24 px-2.5 text-xs font-semibold">
                                                Jenis
                                            </TableHead>
                                            <TableHead className="h-8 px-2.5 text-xs font-semibold">Alergen</TableHead>
                                            <TableHead className="h-8 px-2.5 text-xs font-semibold">Reaksi</TableHead>
                                            {alergiItems.length > 0 && <TableHead className="h-8 w-8 px-1" />}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {alergiItems.length > 0 ? (
                                            alergiItems.map((item, index) => (
                                                <TableRow key={`alergi-${index}`}>
                                                    <TableCell className="px-2.5 py-1.5">
                                                        <Badge
                                                            variant="outline"
                                                            className="font-mono text-[10px] text-emerald-700"
                                                        >
                                                            {item.jenis}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="px-2.5 py-1.5 text-xs font-medium">
                                                        {item.nama}
                                                    </TableCell>
                                                    <TableCell className="px-2.5 py-1.5 text-xs text-muted-foreground">
                                                        {item.reaksi || '-'}
                                                    </TableCell>
                                                    <TableCell className="px-1 py-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-xs"
                                                            aria-label={`Hapus alergi ${item.nama}`}
                                                        >
                                                            <Trash2 className="size-3.5 text-muted-foreground" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow className="hover:bg-transparent">
                                                <TableCell
                                                    colSpan={3}
                                                    className="h-16 text-center text-xs text-muted-foreground"
                                                >
                                                    Tidak ada riwayat alergi obat &amp; makanan
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </section>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="anamnesa-informasi-lain" className="text-xs font-medium">
                                Informasi Lain
                            </Label>
                            <Textarea
                                id="anamnesa-informasi-lain"
                                rows={3}
                                placeholder="Tuliskan informasi lain..."
                                defaultValue={state.informasiLain}
                                className="min-h-24 flex-1 resize-y text-xs leading-relaxed"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* CARD 2: OBYEKTIF (PEMERIKSAAN FISIK) - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <Stethoscope className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">Obyektif (Pemeriksaan Fisik)</CardTitle>
                            <CardDescription className="text-[11px]">
                                Hasil pemeriksaan fisik sistematis dan status klinis pasien
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="xs" className="h-7 gap-1 px-2.5 text-xs">
                            <Sparkles className="size-3 text-emerald-700" />
                            <span>Isi Normal Standar</span>
                        </Button>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            SOAP · O
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="p-0">
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                        {pemeriksaanFisikFields.map(({ id, label, defaultValue, placeholder }) => (
                            <div key={id} className="flex flex-col gap-1">
                                <Label htmlFor={id} className="text-xs font-medium">
                                    {label}
                                </Label>
                                <Input
                                    id={id}
                                    defaultValue={defaultValue}
                                    placeholder={placeholder}
                                    className="h-8 text-xs"
                                />
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
