import axios from 'axios'
import { utils } from './utils'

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
        utils.logFn()({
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
        utils.logFn()({ ApiResponseIntercept: response.data })
        return response.data
    },
    function (error) {
        // Any status codes that falls outside the range of 2xx cause this function to trigger
        // Do something with response error
        utils.logFn()({ ApiErrorIntercept: error })
        return Promise.reject(error)
    },
)

export type ApiErrorResponse = {
    ok: false
    status_code: number
    message: string
    errors?: Record<string, string[]>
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
