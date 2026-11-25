export { cn } from 'cn'

function logFn() {
    const loggerActive = import.meta.env.VITE_LOGGER_ACTIVE
    if (loggerActive === 'true') {
        return (obj: any) => console.log(obj)
    } else {
        return () => undefined
    }
}

export const utils = {
    logFn,
}
