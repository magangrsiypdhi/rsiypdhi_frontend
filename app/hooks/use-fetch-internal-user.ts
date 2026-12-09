import { useQuery } from '@tanstack/react-query'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import { HttpException } from '~/lib/exceptions'
import type { DashboardRsMenu, User } from '~/lib/types'

export function useFetchInternalUser() {
    const {
        data: userData,
        isLoading: isUserDataLoading,
        isError: isUserDataErr,
        error: userErr,
    } = useQuery({
        queryKey: ['internal-user'],
        queryFn: async () => {
            try {
                const response = await apiInternal.get('/webservice/auth/current-user')
                return response.data as User
            } catch (err) {
                const errObject = getErrorOnCatch(err)
                throw new HttpException(errObject.status_code, { message: errObject.message })
            }
        },
    })

    const {
        data: menuData,
        isLoading: isMenuDataLoading,
        isError: isMenuDataErr,
        error: menuErr,
    } = useQuery({
        queryKey: ['dashboard-layout-sidebar'],
        queryFn: async () => {
            try {
                const response = await apiInternal.get('/webservice/dashboard/layout/menu-items?formatter=tree')
                return response.data as DashboardRsMenu[]
            } catch (err) {
                const errObject = getErrorOnCatch(err)
                throw new HttpException(errObject.status_code, { message: errObject.message })
            }
        },
    })

    return {
        internalUser: { userData, isUserDataLoading, isUserDataErr, userErr },
        dashboardLayoutSidebar: { menuData, isMenuDataLoading, isMenuDataErr, menuErr },
    }
}
