import { useNavigate } from 'react-router'
import { useEffect } from 'react'

function ListPasienIndexPage() {
    const navigate = useNavigate()

    useEffect(() => {
        navigate('/dashboard/pasien/list')
    }, [])
    return null
}

export default ListPasienIndexPage
