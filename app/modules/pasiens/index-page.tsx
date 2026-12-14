import { Navigate, redirect } from 'react-router'

export function clientLoader() {
    return redirect('/dashboard/pasien/list')
}

export default function IndexPage() {
    return <Navigate to="/dashboard/pasien/list" replace />
}