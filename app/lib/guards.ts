import { redirect } from 'react-router'
import { apiInternal, getErrorOnCatch, type ApiErrorResponse } from './axios'

export const ROLE = {
    Admin: 'admin',
    Dokter: 'dokter',
    Perawat: 'perawat',
} as const

export type RoleSlug = (typeof ROLE)[keyof typeof ROLE]

export type User = {
    id: string
    username: string
    user_id: string
    user_name: string
    group_id: string
    login_status: string
    lock_status: string
    user_rule: string
    last_login: string
    roles: UserRole[]
}

export type UserRole = {
    id: string
    name: string
    slug: string
    description: string
    created_at: string
    updated_at: string
}

type GetCurrentUser = {
    data: User | null
    error: ApiErrorResponse | null
}

export async function getCurrentUser(cookie?: string | null, origin?: string | null): Promise<GetCurrentUser> {
    try {
        const headers: Record<string, string> = {}

        // On the server there is no browser to send the session cookie or the
        // Origin header automatically. Sanctum only starts the session for
        // stateful frontend requests, so both have to be forwarded manually.
        if (typeof document === 'undefined') {
            if (cookie) {
                headers.Cookie = cookie
            }

            const frontendOrigin = origin || import.meta.env.VITE_FRONTEND_URL

            if (frontendOrigin) {
                headers.Origin = frontendOrigin
                headers.Referer = `${frontendOrigin.replace(/\/$/, '')}/`
            }
        }

        const response = await apiInternal.get('/api/auth/current-user', { headers })
        return { data: response.data, error: null }
    } catch (err) {
        return { data: null, error: getErrorOnCatch(err) }
    }
}

/**
 * Check whether the user has at least one of the allowed role slugs.
 */
export function hasRole(user: User | null | undefined, allowedRoles: readonly string[]): boolean {
    if (!user?.roles?.length) {
        return false
    }

    return user.roles.some((role) => allowedRoles.includes(role.slug))
}

/**
 * Resolve the default dashboard page for a user's role.
 */
export function getRoleHome(user: User | null | undefined): string {
    if (hasRole(user, [ROLE.Dokter])) {
        return '/dashboard/pasien/list?lyt=true'
    }

    if (hasRole(user, [ROLE.Perawat])) {
        return '/dashboard/pasien/135157/assesment-awal'
    }

    return '/dashboard'
}

/**
 * Require an authenticated user with one of the allowed roles.
 *
 * Redirects to the login page when the session is invalid, and to the user's
 * role home page when the session is valid but the role is not allowed.
 */
export async function requireRoles(request: Request, allowedRoles: readonly string[]): Promise<User> {
    const cookie = request.headers.get('Cookie')
    const origin = new URL(request.url).origin
    const { data: user, error } = await getCurrentUser(cookie, origin)

    if (error?.status_code === 401 || !user) {
        throw redirect('/login')
    }

    if (!hasRole(user, allowedRoles)) {
        throw redirect(getRoleHome(user))
    }

    return user
}
