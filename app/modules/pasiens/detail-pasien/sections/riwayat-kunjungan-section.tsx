import { format } from 'date-fns'
import { FileText, History } from 'lucide-react'
import { useState } from 'react'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '~/components/ui/accordion'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { Field, FieldLabel } from '~/components/ui/field'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

type VisitType = 'RI' | 'RJ'

type InpatientResumeDetail = {
    admittedAt: string
    dischargedAt: string
    room: string
    admissionDiagnosis: string
    dischargeCondition: 'Sembuh' | 'Membaik' | 'Pulang Paksa' | 'Dirujuk'
    courseOfIllness: string
    labAndRadiology?: string[]
    dischargeInstructions: string
}

type MedicalResume = {
    examination: string
    actions: string[]
    diagnosis: string[]
    procedures: string[]
    prescriptions: string[]
    importantNotes?: string
    inpatientDetail?: InpatientResumeDetail
}

type Visit = {
    id: string
    visitedAt: string
    unit: string
    doctor: string
    number: string
    type: VisitType
    isMyDoctor?: boolean
    isConsult?: boolean
    resume: MedicalResume
}

const visits: Visit[] = [
    {
        id: '1',
        visitedAt: '2026-11-30T08:05',
        unit: 'Poli Penyakit Dalam',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RJ-20261130-0014',
        type: 'RJ',
        isMyDoctor: true,
        resume: {
            examination: 'TD 135/85 mmHg, Nadi 80x/mnt, Suhu 36.6°C, GDS 142 mg/dL',
            actions: ['Konsultasi Spesialis Penyakit Dalam', 'Pemeriksaan Gula Darah Sewaktu'],
            diagnosis: ['E11.9 Type 2 diabetes mellitus without complications', 'I10 Essential hypertension'],
            procedures: ['Edukasi diet rendah gula dan garam'],
            prescriptions: ['Metformin 500mg (2x1 sesudah makan)', 'Amlodipine 5mg (1x1 pagi)'],
            importantNotes: 'Kontrol ulang 1 bulan dengan membawa hasil lab HbA1c dan profil lipid.',
        },
    },
    {
        id: '2',
        visitedAt: '2026-10-12T09:15',
        unit: 'Poli Umum',
        doctor: 'dr. Sinta Maharani',
        number: 'RJ-20261012-0089',
        type: 'RJ',
        resume: {
            examination: 'TD 120/80 mmHg, Nadi 88x/mnt, Suhu 37.9°C, Faring hiperemis (+)',
            actions: ['Pemeriksaan fisik umum'],
            diagnosis: ['J02.9 Acute pharyngitis, unspecified'],
            procedures: ['Observasi gejala saluran napas atas'],
            prescriptions: ['Paracetamol 500mg (3x1 bila demam)', 'Vitamin C 500mg (1x1)'],
            importantNotes: 'Perbanyak minum air putih hangat dan istirahat cukup.',
        },
    },
    {
        id: '3',
        visitedAt: '2026-07-18T14:30',
        unit: 'Bangsal Cempaka 3B',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RI-20260718-0005',
        type: 'RI',
        isMyDoctor: true,
        resume: {
            examination: 'KU sedang, Compos Mentis, TD 110/70 mmHg, Trombosit 98.000/µL',
            actions: ['Perawatan rawat inap 3 hari', 'Monitoring darah rutin tiap 24 jam'],
            diagnosis: ['A90 Dengue fever'],
            procedures: ['Pemasangan infus RL 20 tpm'],
            prescriptions: ['Paracetamol 500mg (3x1)', 'Sucralfate syr (3x1 C)'],
            importantNotes: 'Boleh pulang rawat jalan. Segera ke UGD jika muncul mimisan atau gusi berdarah.',
            inpatientDetail: {
                admittedAt: '2026-07-18 14:30',
                dischargedAt: '2026-07-21 11:00',
                room: 'Bangsal Cempaka 3B / Bed 04',
                admissionDiagnosis: 'A90 Suspek Dengue Fever',
                dischargeCondition: 'Membaik',
                courseOfIllness:
                    'Pasien masuk melalui UGD dengan keluhan demam tinggi hari ke 4 disertai nyeri ulu hati. Selama perawatan diberikan rehidrasi cairan intravena dan antipiretik. Trombosit sempat turun hingga 72.000/µL pada hari kedua perawatan, kemudian naik bertahap menjadi 138.000/µL pada hari ketiga tanpa tanda perdarahan aktif.',
                labAndRadiology: [
                    'Darah Lengkap: Hb 13.8 g/dL, Ht 41%, Leukosit 3.400/µL, Trombosit akhir 138.000/µL',
                    'NS1 Antigen Dengue: Positif',
                ],
                dischargeInstructions:
                    'Kontrol ke Poli Penyakit Dalam tanggal 25 Juli 2026. Cukupi kebutuhan cairan minimal 2 liter per hari.',
            },
        },
    },
    {
        id: '4',
        visitedAt: '2026-07-18T11:10',
        unit: 'UGD',
        doctor: 'dr. Reza Mahendra',
        number: 'RJ-20260718-0002',
        type: 'RJ',
        resume: {
            examination: 'Demam hari ke 4, Suhu 38.8°C, Rumple Leede (+), Nyeri epigastrium (+)',
            actions: ['Triase UGD', 'Pengambilan sampel darah lengkap & NS1'],
            diagnosis: ['A90 Suspek Dengue Fever'],
            procedures: ['Resusitasi cairan awal IVFD Ringer Laktat 500cc'],
            prescriptions: ['Paracetamol Infus 1g (ekstra di UGD)'],
            importantNotes: 'Alih rawat inap ke Bangsal Cempaka 3B untuk observasi ketat trombosit.',
        },
    },
    {
        id: '5',
        visitedAt: '2026-06-05T10:20',
        unit: 'Poli Jantung dan Pembuluh Darah',
        doctor: 'dr. Budi Santoso, Sp.JP',
        number: 'RJ-20260605-0031',
        type: 'RJ',
        resume: {
            examination: 'TD 130/80 mmHg, Nadi 74x/mnt reguler, Cor S1 S2 tunggal reguler',
            actions: ['Konsultasi Kardiologi', 'Perekaman EKG 12 Lead'],
            diagnosis: ['I10 Hypertensive heart disease without heart failure'],
            procedures: ['Elektrokardiografi (EKG) istirahat'],
            prescriptions: ['Bisoprolol 2.5mg (1x1 pagi)'],
            importantNotes: 'Hasil EKG sinus rhythm normal. Hindari aktivitas fisik terlalu berat.',
        },
    },
]

const legend = [
    { label: 'RI (Kolom Tanggal)', className: 'bg-emerald-500 border-emerald-500' },
    { label: 'RJ (Kolom Tanggal)', className: 'bg-background border-border' },
    { label: 'UGD (Kolom RWT)', className: 'bg-red-500 border-red-500' },
    { label: 'Dokter Aktif (Kolom Unit/Dokter)', className: 'bg-yellow-300 border-yellow-300' },
]

export function RiwayatKunjunganSection() {
    const [onlyMine, setOnlyMine] = useState(false)
    const [selectedInpatientVisit, setSelectedInpatientVisit] = useState<Visit | null>(null)

    const data = onlyMine ? visits.filter((v) => v.isMyDoctor) : visits

    return (
        <>
            <Card className="flex h-full flex-col gap-0 overflow-hidden bg-muted/30 py-0 shadow-none">
                {/* Header */}
                <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2">
                    <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
                        <History className="size-4 shrink-0 font-semibold text-muted-foreground" />
                        <span className="font-semibold">Riwayat Kunjungan</span>
                    </CardTitle>

                    <Field orientation="horizontal" className="w-auto items-center gap-1.5">
                        <Checkbox
                            id="dokter-saya"
                            checked={onlyMine}
                            onCheckedChange={(v) => setOnlyMine(v === true)}
                            className="cursor-pointer"
                        />
                        <FieldLabel
                            htmlFor="dokter-saya"
                            className="w-auto cursor-pointer select-none text-xs font-normal"
                        >
                            Dokter Saya
                        </FieldLabel>
                    </Field>
                </CardHeader>

                {/* Legend */}
                <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-xs">
                    {legend.map((l) => (
                        <span key={l.label} className="flex items-center gap-1">
                            <span className={cn('size-3 rounded-[3px] border', l.className)} />
                            {l.label}
                        </span>
                    ))}
                </div>

                {/* Kepala kolom: Tanggal | RWT | Tempat & Nama Dokter */}
                <div className="grid shrink-0 grid-cols-[88px_46px_1fr_28px] items-center border-y bg-muted/50 text-xs font-medium text-muted-foreground">
                    <span className="border-r px-2 py-1.5">Tanggal</span>
                    <span className="border-r px-1.5 py-1.5 text-center">RWT</span>
                    <span className="px-2 py-1.5">Tempat / Dokter</span>
                    <span />
                </div>

                {/* Daftar */}
                <ScrollArea className="min-h-0 flex-1">
                    {data.length > 0 ? (
                        <Accordion className="w-full">
                            {data.map((v) => {
                                const isRI = v.type === 'RI'
                                const isUGD = v.unit.trim().toUpperCase() === 'UGD'
                                const isMyDoctor = Boolean(v.isMyDoctor)

                                return (
                                    <AccordionItem
                                        key={v.id}
                                        value={v.id}
                                        className="border-b bg-background last:border-b-0"
                                    >
                                        <AccordionTrigger className="p-0 text-left hover:no-underline [&>svg]:mx-1.5 [&>svg]:shrink-0">
                                            <div className="grid w-full grid-cols-[88px_46px_1fr] items-stretch text-xs">
                                                {/* Kolom 1: Tanggal (Hijau jika RI, Putih jika selain RI) */}
                                                <div
                                                    className={cn(
                                                        'flex flex-col justify-center border-r px-2 py-2.5 text-[11px] leading-tight',
                                                        isRI
                                                            ? 'bg-emerald-500 font-medium text-white'
                                                            : 'bg-background text-foreground',
                                                    )}
                                                >
                                                    <span>{format(new Date(v.visitedAt), 'dd-MMM-yyyy')}</span>
                                                    <span
                                                        className={cn(
                                                            'mt-0.5 text-[10px]',
                                                            isRI ? 'text-emerald-50' : 'text-muted-foreground',
                                                        )}
                                                    >
                                                        {format(new Date(v.visitedAt), 'HH:mm')}
                                                    </span>
                                                </div>

                                                {/* Kolom 2: RWT (Merah jika unit UGD, Putih jika selain UGD) */}
                                                <div
                                                    className={cn(
                                                        'flex items-center justify-center border-r px-1.5 py-2.5 text-[11px] font-semibold',
                                                        isUGD
                                                            ? 'bg-red-500 text-white'
                                                            : 'bg-background text-foreground',
                                                    )}
                                                >
                                                    {v.type}
                                                </div>

                                                {/* Kolom 3: Tempat dan Nama Dokter (Kuning jika dokter aktif, Putih jika berbeda) */}
                                                <div
                                                    className={cn(
                                                        'flex flex-col justify-center gap-0.5 px-2 py-2.5',
                                                        isMyDoctor
                                                            ? 'bg-yellow-400 text-yellow-950'
                                                            : 'bg-background text-foreground',
                                                    )}
                                                >
                                                    <span className="font-semibold leading-tight">
                                                        {v.unit}
                                                        {v.isConsult ? ' - KONSUL' : ''}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'text-[11px] leading-tight',
                                                            isMyDoctor ? 'text-yellow-950/90' : 'text-muted-foreground',
                                                        )}
                                                    >
                                                        ({v.doctor})
                                                    </span>
                                                </div>
                                            </div>
                                        </AccordionTrigger>

                                        <AccordionContent className="border-t bg-muted/20 px-3 py-3 text-xs">
                                            <div className="space-y-2.5">
                                                {v.type === 'RI' && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 w-full justify-center gap-1.5 border-emerald-200 bg-emerald-50/70 text-xs font-medium text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
                                                        onClick={() => setSelectedInpatientVisit(v)}
                                                    >
                                                        <FileText className="size-3.5" />
                                                        Lihat Resume Medis Rawat Inap
                                                    </Button>
                                                )}

                                                <div>
                                                    <p className="font-semibold text-foreground">Pemeriksaan</p>
                                                    <p className="mt-0.5 leading-relaxed text-muted-foreground">
                                                        {v.resume.examination}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-foreground">Diagnosa</p>
                                                    <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                        {v.resume.diagnosis.map((item, idx) => (
                                                            <li key={idx}>{item}</li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-foreground">Tindakan</p>
                                                    <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                        {v.resume.actions.map((item, idx) => (
                                                            <li key={idx}>{item}</li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-foreground">Prosedur</p>
                                                    <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                        {v.resume.procedures.map((item, idx) => (
                                                            <li key={idx}>{item}</li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-foreground">Resep Obat</p>
                                                    <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                        {v.resume.prescriptions.map((item, idx) => (
                                                            <li key={idx}>{item}</li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {v.resume.importantNotes && (
                                                    <div className="rounded-md border border-yellow-200 bg-yellow-50/80 p-2 text-yellow-950">
                                                        <p className="font-semibold">Catatan Penting</p>
                                                        <p className="mt-0.5 leading-relaxed">
                                                            {v.resume.importantNotes}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                )
                            })}
                        </Accordion>
                    ) : (
                        <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                            Belum ada kunjungan dari dokter Anda.
                        </p>
                    )}
                </ScrollArea>
            </Card>

            {/* Modal Resume Medis Rawat Inap */}
            <Dialog
                open={selectedInpatientVisit !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedInpatientVisit(null)
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                    {selectedInpatientVisit && (
                        <>
                            <DialogHeader className="border-b pb-3 text-left">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">Rawat Inap</Badge>
                                    <span className="font-mono text-xs text-muted-foreground">
                                        {selectedInpatientVisit.number}
                                    </span>
                                </div>
                                <DialogTitle className="pt-1 text-base">Resume Medis Rawat Inap</DialogTitle>
                                <DialogDescription className="text-xs">
                                    {selectedInpatientVisit.unit} • DPJP: {selectedInpatientVisit.doctor}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 py-2 text-xs">
                                {selectedInpatientVisit.resume.inpatientDetail && (
                                    <div className="grid grid-cols-2 gap-3 rounded-md border bg-muted/30 p-3 sm:grid-cols-3">
                                        <div>
                                            <p className="text-muted-foreground">Tanggal Masuk</p>
                                            <p className="font-medium text-foreground">
                                                {selectedInpatientVisit.resume.inpatientDetail.admittedAt}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Tanggal Keluar</p>
                                            <p className="font-medium text-foreground">
                                                {selectedInpatientVisit.resume.inpatientDetail.dischargedAt}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Keadaan Pulang</p>
                                            <p className="font-medium text-emerald-700">
                                                {selectedInpatientVisit.resume.inpatientDetail.dischargeCondition}
                                            </p>
                                        </div>
                                        <div className="col-span-2 sm:col-span-3">
                                            <p className="text-muted-foreground">Ruang / Kamar</p>
                                            <p className="font-medium text-foreground">
                                                {selectedInpatientVisit.resume.inpatientDetail.room}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {selectedInpatientVisit.resume.inpatientDetail && (
                                    <div>
                                        <p className="font-semibold text-foreground">Ringkasan Perjalanan Penyakit</p>
                                        <p className="mt-1 leading-relaxed text-muted-foreground">
                                            {selectedInpatientVisit.resume.inpatientDetail.courseOfIllness}
                                        </p>
                                    </div>
                                )}

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <p className="font-semibold text-foreground">Diagnosa Masuk</p>
                                        <p className="mt-1 text-muted-foreground">
                                            {selectedInpatientVisit.resume.inpatientDetail?.admissionDiagnosis ??
                                                'Belum tercatat'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">Diagnosa Akhir</p>
                                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                            {selectedInpatientVisit.resume.diagnosis.map((item, idx) => (
                                                <li key={idx}>{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div>
                                    <p className="font-semibold text-foreground">Pemeriksaan Fisik</p>
                                    <p className="mt-1 leading-relaxed text-muted-foreground">
                                        {selectedInpatientVisit.resume.examination}
                                    </p>
                                </div>

                                {selectedInpatientVisit.resume.inpatientDetail?.labAndRadiology && (
                                    <div>
                                        <p className="font-semibold text-foreground">
                                            Hasil Penunjang (Lab / Radiologi)
                                        </p>
                                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                            {selectedInpatientVisit.resume.inpatientDetail.labAndRadiology.map(
                                                (item, idx) => (
                                                    <li key={idx}>{item}</li>
                                                ),
                                            )}
                                        </ul>
                                    </div>
                                )}

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <p className="font-semibold text-foreground">Tindakan & Prosedur</p>
                                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                            {[
                                                ...selectedInpatientVisit.resume.actions,
                                                ...selectedInpatientVisit.resume.procedures,
                                            ].map((item, idx) => (
                                                <li key={idx}>{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">Terapi / Obat Pulang</p>
                                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                                            {selectedInpatientVisit.resume.prescriptions.map((item, idx) => (
                                                <li key={idx}>{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {(selectedInpatientVisit.resume.inpatientDetail?.dischargeInstructions ||
                                    selectedInpatientVisit.resume.importantNotes) && (
                                    <div className="rounded-md border border-yellow-200 bg-yellow-50/80 p-3 text-yellow-950">
                                        <p className="font-semibold">Instruksi Pulang & Catatan Penting</p>
                                        <p className="mt-1 leading-relaxed">
                                            {selectedInpatientVisit.resume.inpatientDetail?.dischargeInstructions ??
                                                selectedInpatientVisit.resume.importantNotes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
