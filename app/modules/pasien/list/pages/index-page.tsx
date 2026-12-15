import { useEffect } from 'react'
import { useNavigate } from 'react-router'

function ListPasienIndexPage() {
    const navigate = useNavigate()

    useEffect(() => {
        navigate('/dashboard/pasien/list')
    }, [])
    return null
}

export default ListPasienIndexPage
