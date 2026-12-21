import axios from 'axios'
import { logFn } from './utils'

export const apiInternal = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    timeout: undefined,
    withCredentials: true,
    withXSRFToken: true,
    headers: { 'Content-Type': 'application/json' },
})

// Add a request interceptor
apiInternal.interceptors.request.use(
    function (config) {
        // Do something before request is sent
        logFn()({
            ApiRequest: `${config.method?.toUpperCase()}`,
            BaseURL: config.url,
            Endpoint: config.url,
            Method: config.method?.toUpperCase(),
            Headers: config.headers,
            RequestData: config.data,
        })
        return config
    },
    function (error) {
        // Do something with request error
        return Promise.reject(error)
    },
)

// Add a response interceptor
apiInternal.interceptors.response.use(
    function (response) {
        // Any status code that lie within the range of 2xx cause this function to trigger
        // Do something with response data

        // logFn()({ ApiResponseIntercept: response.data })
        return response.data
    },
    function (error) {
        // Any status codes that falls outside the range of 2xx cause this function to trigger
        // Do something with response error

        // logFn()({ ApiErrorIntercept: error })
        return Promise.reject(error)
    },
)

export type ApiErrorResponse = {
    ok: false
    status_code: number
    message: string
    errors?: Record<string, string[]>
}

export type PaginationMeta = {
    total: number
    page: number
    per_page: number
    last_page: number
}

export type ApiSuccessResponse<T> = {
    ok: boolean
    status_code: number
    message: string
    data: T
    meta: PaginationMeta
}

export function getErrorOnCatch(error: unknown): ApiErrorResponse {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
        if (error.response?.data) return error.response.data

        return {
            ok: false,
            status_code: 0,
            message: error.request ? 'Unable to connect to the server' : error.message,
        }
    }

    return {
        ok: false,
        status_code: 500,
        message: error instanceof Error ? error.message : 'An unexpected error occurred',
    }
}
