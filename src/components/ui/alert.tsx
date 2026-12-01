import { CheckCircle2, Info, TriangleAlert, XCircle } from 'lucide-react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const alertVariants = cva('flex animate-muncul-lembut gap-3 rounded-lg border p-4 text-sm', {
  variants: {
    gaya: {
      success: 'border-success bg-success-bg text-success',
      warning: 'border-warning bg-warning-bg text-warning',
      error: 'border-error bg-error-bg text-error',
      info: 'border-info bg-info-bg text-info',
    },
  },
})
const ikon = { success: CheckCircle2, warning: TriangleAlert, error: XCircle, info: Info }

export function Alert({
  gaya,
  judul,
  children,
  className,
}: {
  gaya: 'success' | 'warning' | 'error' | 'info'
  judul: string
  children?: React.ReactNode
  className?: string
}) {
  const Ikon = ikon[gaya]
  return (
    <div role={gaya === 'error' ? 'alert' : 'status'} className={cn(alertVariants({ gaya }), className)}>
      <Ikon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">{judul}</p>
        {children && <div className="mt-1 text-text-primary">{children}</div>}
      </div>
    </div>
  )
}
