import type { SkdpOfflineItem } from './columns'

export function fetchData(): SkdpOfflineItem[] {
    return [
        {
            id: 'skdp-offline-1',
            tanggalKontrol: '2026-12-10',
            jamKontrol: '08:45:00',
            noSurat: '1042',
            kodeSurat: 'OFF1',
            klinik: 'KLINIK PENYAKIT DALAM',
            dokter: 'dr. ANDRI RAIS, Sp.PD',
            terapi: 'AMLODIPINE 5MG TAB Jumlah: 30, 1x1 pagi, METFORMIN HCL 500MG TAB Jumlah: 60, 2x1',
            anjuran: 'Kontrol rutin tekanan darah dan gula darah puasa, jaga pola makan rendah garam.',
            diagnosa: '- Hipertensi esensial - Diabetes melitus tipe 2 tanpa komplikasi',
            statusLabel: 'Tercatat',
        },
        {
            id: 'skdp-offline-2',
            tanggalKontrol: '2026-12-14',
            jamKontrol: '10:15:00',
            noSurat: '1058',
            kodeSurat: 'OFF2',
            klinik: 'KLINIK SARAF',
            dokter: 'dr. Airin Angelina, Sp. S',
            terapi: 'GABAPENTIN 100MG CAPS Jumlah: 20, 1x1 malam, MELOXICAM 15MG TAB Jumlah: 10, 1x1',
            anjuran: 'Lakukan latihan peregangan ringan sesuai arahan dan kontrol bila keluhan nyeri memberat.',
            diagnosa: '- Capsulitis adhesiva shoulder - Nyeri neuropatik ringan',
            statusLabel: 'Tercatat',
        },
    ]
}
