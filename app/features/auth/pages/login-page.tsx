import { useGoogleReCaptcha } from '@google-recaptcha/react'
import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { toast } from '~/components/ui/toast'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import { useEffect, useState } from 'react'

function formatAppVersion(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0')

    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}.${pad(date.getHours())}`
}

export default function LoginPage() {
    const navigate = useNavigate()
    const { executeV3, instance } = useGoogleReCaptcha()
    const [toManyReqAttempt, setToManyReqAttempt] = useState(false)
    const [reqAttemptRetry, setReqAttemptRetry] = useState(0)
    const [isLocked, setIsLocked] = useState(false)
    const appVersion = formatAppVersion(new Date())

    const form = useForm({
        defaultValues: {
            username: '',
            password: '',
        },
        onSubmit: async ({ value }) => {
            try {
                let recaptchaToken: string | undefined
                if (instance && executeV3) {
                    recaptchaToken = await executeV3('login')
                }

                await apiInternal.get('/sanctum/csrf-cookie')
                await apiInternal.post('/api/auth/login', {
                    username: value.username.trim(),
                    password: value.password,
                    ...(recaptchaToken ? { recaptcha_token: recaptchaToken } : {}),
                })

                navigate('/dashboard')
            } catch (error) {
                const getErrorData = getErrorOnCatch(error)
                if (getErrorData.status_code === 429) {
                    setToManyReqAttempt(true)
                    const retryAfter = Number(getErrorData.message.match(/\d+/)?.[0])
                    setReqAttemptRetry(Number.isFinite(retryAfter) ? retryAfter : 59)
                }

                if (getErrorData.status_code === 423) {
                    setIsLocked(true)
                }

                toast.add({
                    type: 'error',
                    description: getErrorData.message,
                })
            }
        },
    })

    useEffect(() => {
        if (!toManyReqAttempt) return

        const interval = setInterval(() => {
            setReqAttemptRetry((prev) => {
                if (prev <= 1) {
                    setToManyReqAttempt(false)
                    clearInterval(interval)
                    return 0
                }

                return prev - 1
            })
        }, 1000)

        return () => clearInterval(interval)
    }, [toManyReqAttempt])

    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
            <div className="w-full max-w-sm md:max-w-4xl">
                <Card className="overflow-hidden p-0">
                    <CardContent className="grid p-0 md:grid-cols-2">
                        <form
                            className="p-6 md:p-8"
                            onSubmit={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                void form.handleSubmit()
                            }}
                        >
                            <FieldGroup>
                                <div className="flex flex-col items-center gap-2 text-center">
                                    <h1 className="text-2xl font-bold">RSIY PDHI</h1>
                                    <p className="text-balance text-muted-foreground">
                                        Login untuk akses resource RSIY PDHI
                                    </p>
                                </div>

                                <form.Field name="username">
                                    {(field) => (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>Username</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="text"
                                                placeholder="username"
                                                autoComplete="username"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) => field.handleChange(event.target.value)}
                                                required
                                            />
                                        </Field>
                                    )}
                                </form.Field>

                                <form.Field name="password">
                                    {(field) => (
                                        <Field>
                                            <div className="flex items-center">
                                                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                                            </div>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                placeholder="••••••••"
                                                type="password"
                                                autoComplete="current-password"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) => field.handleChange(event.target.value)}
                                                required
                                            />
                                            <FieldDescription>Masukkan password anda</FieldDescription>
                                        </Field>
                                    )}
                                </form.Field>

                                {toManyReqAttempt && (
                                    <div className="flex items-center space-x-1 text-red-500">
                                        <p className="text-sm">Too many request attempts</p>
                                        <span className="text-sm">{reqAttemptRetry}</span>
                                    </div>
                                )}

                                {isLocked && (
                                    <p className="text-sm text-red-500">
                                        Akun anda terkunci karena terlalu banyak percobaan login. Hubungi admin untuk
                                        membuka kunci.
                                    </p>
                                )}

                                <FieldSeparator />

                                <Field>
                                    <form.Subscribe selector={(state) => state.isSubmitting}>
                                        {(isSubmitting) => (
                                            <Button
                                                type="submit"
                                                className="w-full"
                                                disabled={isSubmitting || toManyReqAttempt || isLocked}
                                            >
                                                {isSubmitting ? 'Memproses...' : 'Login'}
                                            </Button>
                                        )}
                                    </form.Subscribe>
                                </Field>

                                <FieldDescription className="text-center">
                                    Ingin mengubah password? <Link to="/ubah-password">Ubah password</Link>
                                </FieldDescription>
                            </FieldGroup>
                        </form>

                        <div className="relative hidden overflow-hidden bg-muted md:block">
                            <img
                                src="/placeholder.svg"
                                alt="RSIY PDHI"
                                className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/10" />
                            <div className="absolute inset-x-0 top-0 flex justify-end p-6">
                                <span
                                    className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur-sm"
                                    suppressHydrationWarning
                                >
                                    Versi {appVersion}
                                </span>
                            </div>
                            <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                                <p className="text-sm leading-snug">
                                    Assalamu&apos;alaikum. Semoga Allah Subhanahu wa Ta&apos;ala senantiasa memberikan
                                    kesehatan, kesembuhan, dan keberkahan bagi kita semua.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
