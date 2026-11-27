export { cn } from 'cn'

type LogLevel = 'log' | 'info' | 'warn' | 'error' | 'debug'

/**
 * Utility helpers shared across the app.
 */
export const utils = {
    /**
     * Create a logger function.
     *
     * Usage:
     *   utils.logFn()({ some: "data" })
     *   utils.logFn("error")({ some: "data" })
     *
     * Logs are only emitted in development to avoid leaking sensitive
     * request/response data (headers, tokens, etc.) in production.
     */
    logFn(level: LogLevel = 'log') {
        return (data: unknown, ...args: unknown[]) => {
            if (!import.meta.env.DEV) return

            console[level](`[${new Date().toISOString()}]`, data, ...args)
        }
    },
}
