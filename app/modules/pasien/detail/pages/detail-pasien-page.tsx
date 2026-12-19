import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import type { Route } from './+types/detail-pasien-page'

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
    return params
}

function DetailPasienPage({ params }: Route.ComponentProps) {
    const { pasien_id } = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        navigate(`/dashboard/pasien/${params.pasien_id}/rekam_medis`)
    }, [])

    return null
}

export default DetailPasienPage
