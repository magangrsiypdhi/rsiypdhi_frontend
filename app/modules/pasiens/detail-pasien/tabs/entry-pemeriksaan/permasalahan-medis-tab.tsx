import { ClipboardCheck, Plus, Target, Trash2 } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'

export default function PermasalahanMedisTab() {
    const state = HARDCODED_PEMERIKSAAN_STATE

    return (
        <div className="space-y-3 p-px text-xs">
            {/* CARD 1: DAFTAR PERMASALAHAN MEDIS & SASARAN - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <ClipboardCheck className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">Permasalahan Medis &amp; Sasaran</CardTitle>
                            <CardDescription className="text-[11px]">
                                Identifikasi masalah klinis utama pasien beserta target sasaran terapi
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            {state.masalahList.length} Masalah
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="space-y-3 p-0">
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
                        <div className="flex flex-col gap-1 md:col-span-5">
                            <Label htmlFor="pm-nama-masalah" className="text-xs font-medium">
                                Nama Permasalahan Medis
                            </Label>
                            <Input
                                id="pm-nama-masalah"
                                placeholder="Contoh: Nyeri akut epigastrium..."
                                className="h-8 text-xs"
                            />
                        </div>

                        <div className="flex flex-col gap-1 md:col-span-5">
                            <Label htmlFor="pm-sasaran-terapi" className="text-xs font-medium">
                                Sasaran Terapi (Opsional)
                            </Label>
                            <Input
                                id="pm-sasaran-terapi"
                                placeholder="Otomatis terisi jika dikosongkan..."
                                className="h-8 text-xs"
                            />
                        </div>

                        <div className="flex items-end md:col-span-2">
                            <Button
                                type="button"
                                size="xs"
                                className="h-8 w-full gap-1 bg-emerald-700 text-xs font-medium text-white hover:bg-emerald-800"
                            >
                                <Plus className="size-3.5" />
                                <span>Tambah</span>
                            </Button>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-md border">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="h-8 px-2.5 text-xs font-semibold">
                                        Permasalahan Medis
                                    </TableHead>
                                    <TableHead className="h-8 px-2.5 text-xs font-semibold">Sasaran</TableHead>
                                    {state.masalahList.length > 0 && (
                                        <TableHead className="h-8 w-12 px-2 text-center text-xs font-semibold">
                                            Aksi
                                        </TableHead>
                                    )}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {state.masalahList.length > 0 ? (
                                    state.masalahList.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="px-2.5 py-1.5 text-xs font-medium">
                                                {item.masalah}
                                            </TableCell>
                                            <TableCell className="px-2.5 py-1.5 text-xs text-muted-foreground">
                                                {item.sasaran}
                                            </TableCell>
                                            <TableCell className="px-2 py-1.5 text-center">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    aria-label={`Hapus permasalahan ${item.masalah}`}
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 className="size-3.5" />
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
                                            Belum ada permasalahan medis ditambahkan.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* CARD 2: TOLAK UKUR / SASARAN KESELURUHAN - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <Target className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">Tolak Ukur / Sasaran Keseluruhan</CardTitle>
                            <CardDescription className="text-[11px]">
                                Ringkasan target perbaikan klinis dan indikator keberhasilan perawatan
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            Target Klinis
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="p-0">
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="pm-tolak-ukur" className="text-xs font-medium">
                            Catatan Tolak Ukur
                        </Label>
                        <Textarea
                            id="pm-tolak-ukur"
                            rows={3}
                            defaultValue={state.tolakUkur}
                            placeholder="Ringkasan target perbaikan klinis pasien..."
                            className="min-h-20 resize-y text-xs leading-relaxed"
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
