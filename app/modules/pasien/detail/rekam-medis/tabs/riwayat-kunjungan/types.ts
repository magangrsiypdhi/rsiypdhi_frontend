export type VisitType = 'RI' | 'RJ' | 'UGD'

export type Visit = {
    id: string
    visitedAt: string
    unit: string
    doctor: string
    number: string
    type: VisitType
    isMyDoctor?: boolean
}
