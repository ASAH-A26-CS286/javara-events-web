import { useId } from 'react'
import { cn } from '@/lib/utils'

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  bantuan?: string
  galat?: string
}

// Input + label + helper text + pesan galat; state Default/Focus/Error/Disabled mengikuti komponen Input di Figma.
export function Field({ label, bantuan, galat, className, ...props }: FieldProps) {
  const id = useId()
  const pesanId = `${id}-pesan`
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!galat}
        aria-describedby={pesanId}
        className={cn(
          'h-11 w-full rounded-md border bg-bg-page px-3 text-sm placeholder:text-text-secondary disabled:bg-bg-card disabled:text-text-secondary',
          galat
            ? 'border-error ring-1 ring-error'
            : 'border-border-input focus:border-primary focus:ring-1 focus:ring-primary',
          className,
        )}
        {...props}
      />
      <p id={pesanId} className={cn('text-xs', galat ? 'text-error' : 'text-text-secondary')}>
        {galat ?? bantuan}
      </p>
    </div>
  )
}

export function CheckboxField({
  label,
  bantuan,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; bantuan?: string }) {
  const id = useId()
  return (
    <div className="flex gap-3">
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 rounded-sm border-border-input accent-primary"
        {...props}
      />
      <label htmlFor={id} className="text-sm">
        {label}
        {bantuan && <span className="mt-0.5 block text-xs text-text-secondary">{bantuan}</span>}
      </label>
    </div>
  )
}

const dasar =
  'w-full rounded-md border bg-bg-page px-3 text-sm placeholder:text-text-secondary disabled:bg-bg-card disabled:text-text-secondary'
const gayaGalat = (galat?: string) =>
  galat ? 'border-error ring-1 ring-error' : 'border-border-input focus:border-primary focus:ring-1 focus:ring-primary'

function Bungkus({
  id,
  label,
  bantuan,
  galat,
  children,
}: {
  id: string
  label: string
  bantuan?: string
  galat?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      <p id={`${id}-pesan`} className={cn('text-xs', galat ? 'text-error' : 'text-text-secondary')}>
        {galat ?? bantuan}
      </p>
    </div>
  )
}

export function SelectField({
  label,
  bantuan,
  galat,
  className,
  children,
  ...props
}: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> & {
  label: string
  bantuan?: string
  galat?: string
  children: React.ReactNode
}) {
  const id = useId()
  return (
    <Bungkus id={id} label={label} bantuan={bantuan} galat={galat}>
      <select
        id={id}
        aria-invalid={!!galat}
        aria-describedby={`${id}-pesan`}
        className={cn(dasar, 'h-11', gayaGalat(galat), className)}
        {...props}
      >
        {children}
      </select>
    </Bungkus>
  )
}

export function TextareaField({
  label,
  bantuan,
  galat,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; bantuan?: string; galat?: string }) {
  const id = useId()
  return (
    <Bungkus id={id} label={label} bantuan={bantuan} galat={galat}>
      <textarea
        id={id}
        aria-invalid={!!galat}
        aria-describedby={`${id}-pesan`}
        className={cn(dasar, 'min-h-24 py-2', gayaGalat(galat), className)}
        {...props}
      />
    </Bungkus>
  )
}
