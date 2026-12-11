import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

type LazySectionProps = {
    id: string
    scrollRootRef?: RefObject<HTMLDivElement | null>
    forceMount?: boolean
    minHeight?: number
    className?: string
    children: ReactNode
}

export function LazySection({
    id,
    scrollRootRef,
    forceMount = false,
    minHeight = 320,
    className,
    children,
}: LazySectionProps) {
    const [isMounted, setIsMounted] = useState(forceMount)
    const sectionRef = useRef<HTMLElement>(null)

    useEffect(() => {
        if (forceMount) {
            setIsMounted(true)
            return
        }

        if (isMounted) return
        const el = sectionRef.current
        if (!el) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsMounted(true)
                    observer.disconnect()
                }
            },
            {
                root: scrollRootRef?.current ?? null,
                rootMargin: '250px 0px',
            },
        )

        observer.observe(el)
        return () => observer.disconnect()
    }, [forceMount, isMounted, scrollRootRef])

    return (
        <section
            ref={sectionRef}
            id={id}
            style={{ minHeight: isMounted ? undefined : minHeight }}
            className={className}
        >
            {isMounted ? (
                children
            ) : (
                <div
                    style={{ height: minHeight }}
                    className="animate-pulse rounded-lg border bg-muted/20 p-4"
                />
            )}
        </section>
    )
}