import { useGoogleReCaptcha } from '@google-recaptcha/react'
import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from 'react-router'
import { Button } from '~/components/ui/button'
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
} from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { toast } from '~/components/ui/toast'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import { useEffect, useState } from 'react'

export default function LoginPage() {
    const navigate = useNavigate()
    const { executeV3, instance } = useGoogleReCaptcha()
    const [toManyReqAttempt, setToManyReqAttempt] = useState(false)
    const [reqAttemptRetry, setReqAttemptRetry] = useState(0)

    const form = useForm({
        defaultValues: {
            email: '',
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
                    email: value.email.trim(),
                    password: value.password,
                    ...(recaptchaToken ? { recaptcha_token: recaptchaToken } : {}),
                })

                navigate('/')
            } catch (error) {
                const getErrorData = getErrorOnCatch(error)
                if (getErrorData.status_code === 429) {
                    setToManyReqAttempt(true)
                    setReqAttemptRetry(Number(getErrorData?.errors?.email[0]) ?? 59)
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
        <div className="flex min-h-screen w-full items-center justify-center">
            <form
                className="w-full max-w-xl rounded-md bg-white p-8"
                onSubmit={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    void form.handleSubmit()
                }}
            >
                <FieldGroup>
                    <FieldSet>
                        <FieldLegend>RSIY PDHI</FieldLegend>
                        <FieldDescription>Login untuk akses resource RSIY PDHI</FieldDescription>
                        <FieldGroup>
                            <form.Field name="email">
                                {(field) => (
                                    <Field>
                                        <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            type="email"
                                            placeholder="nama@example.com"
                                            autoComplete="email"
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
                                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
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

                                        <div className="flex items-center justify-between">
                                            <FieldDescription>Masukkan password anda</FieldDescription>
                                            <Link to="/lupa-password">
                                                <span className="text-sm text-blue-500 hover:underline">
                                                    Lupa password?
                                                </span>
                                            </Link>
                                        </div>
                                    </Field>
                                )}
                            </form.Field>
                        </FieldGroup>
                    </FieldSet>

                    {toManyReqAttempt && (
                        <FieldGroup>
                            <div className="flex items-center space-x-1 text-red-500">
                                <p className="text-sm">To many request attempt</p>
                                <span className="text-sm">{reqAttemptRetry}</span>
                            </div>
                        </FieldGroup>
                    )}

                    <FieldSeparator />
                    <Field orientation="horizontal">
                        <form.Subscribe selector={(state) => state.isSubmitting}>
                            {(isSubmitting) => (
                                <Button type="submit" className="w-full" disabled={isSubmitting || toManyReqAttempt}>
                                    {isSubmitting ? 'Memproses...' : 'Login'}
                                </Button>
                            )}
                        </form.Subscribe>
                    </Field>
                </FieldGroup>
            </form>
        </div>
    )
}
