import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'

function DetailPasienPage() {
    const { rmId } = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        navigate(`/dashboard/pasien/${rmId}/rekam-medis`)
    }, [])

    return null
}

export default DetailPasienPage
