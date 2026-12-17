import * as React from 'react'
import * as RechartsPrimitive from 'recharts'
import { cn } from '@/lib/utils'

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    color?: string
  }
}

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) throw new Error('useChart harus dipakai di dalam <ChartContainer />')
  return context
}

export function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<'div'> & {
  config: ChartConfig
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>['children']
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`

  const cssVars = Object.entries(config)
    .filter(([, item]) => item.color)
    .map(([key, item]) => `  --color-${key}: ${item.color};`)
    .join('\n')

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          'flex w-full min-w-0 justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-text-secondary [&_.recharts-cartesian-grid_line]:stroke-border-default/60 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border-default [&_.recharts-layer]:outline-none [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-bg-card/70 [&_.recharts-surface]:outline-none',
          className,
        )}
        {...props}
      >
        {cssVars && (
          <style
            dangerouslySetInnerHTML={{
              __html: `[data-chart=${chartId}] {\n${cssVars}\n}`,
            }}
          />
        )}
        <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

export const ChartTooltip = RechartsPrimitive.Tooltip

interface TooltipPayloadItem {
  name?: string | number
  dataKey?: string | number
  value?: number | string | null
  color?: string
  payload?: Record<string, unknown>
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  className,
  hideLabel = false,
  indicator = 'dot',
  labelFormatter,
  valueFormatter,
}: {
  active?: boolean
  payload?: TooltipPayloadItem[]
  label?: string | number
  className?: string
  hideLabel?: boolean
  indicator?: 'dot' | 'line' | 'dashed'
  labelFormatter?: (label: string | number) => React.ReactNode
  valueFormatter?: (value: number | string, dataKey: string) => React.ReactNode
}) {
  const { config } = useChart()
  if (!active || !payload?.length) return null

  const judul = label !== undefined && label !== null ? (labelFormatter ? labelFormatter(label) : label) : null

  return (
    <div
      className={cn(
        'grid min-w-[9.5rem] gap-1.5 rounded-lg border border-border-default bg-bg-page px-3 py-2 text-xs text-text-primary shadow-lg',
        className,
      )}
    >
      {!hideLabel && judul !== null && <p className="font-heading text-sm font-bold text-text-primary">{judul}</p>}
      <div className="grid gap-1">
        {payload.map((item, idx) => {
          const key = String(item.dataKey ?? item.name ?? idx)
          const itemConfig = config[key] ?? (item.name !== undefined ? config[String(item.name)] : undefined)
          const warna = item.color ?? itemConfig?.color ?? 'var(--color-primary)'
          const nilai = item.value

          return (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-text-secondary">
                {indicator === 'dot' && (
                  <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: warna }} aria-hidden />
                )}
                {indicator === 'line' && (
                  <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ backgroundColor: warna }} aria-hidden />
                )}
                {indicator === 'dashed' && (
                  <span className="w-3 shrink-0 border-t-2 border-dashed" style={{ borderColor: warna }} aria-hidden />
                )}
                <span>{itemConfig?.label ?? item.name ?? key}</span>
              </span>
              <span className="font-semibold text-text-primary tabular-nums">
                {nilai === null || nilai === undefined ? '–' : valueFormatter ? valueFormatter(nilai, key) : nilai}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const ChartLegend = RechartsPrimitive.Legend

interface LegendPayloadItem {
  value?: string
  dataKey?: string | number
  color?: string
}

export function ChartLegendContent({ payload, className }: { payload?: LegendPayloadItem[]; className?: string }) {
  const { config } = useChart()
  if (!payload?.length) return null

  // Urutkan item legend sesuai urutan definisi di config (mis. Target -> Pendaftar -> Hadir) alih-alih urutan alfabetis Recharts.
  const urutan = Object.keys(config)
  const terurut = [...payload].sort((a, b) => {
    const ka = String(a.dataKey ?? a.value ?? '')
    const kb = String(b.dataKey ?? b.value ?? '')
    const ia = urutan.indexOf(ka)
    const ib = urutan.indexOf(kb)
    return (ia === -1 ? urutan.length : ia) - (ib === -1 ? urutan.length : ib)
  })

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-2 text-xs text-text-secondary',
        className,
      )}
    >
      {terurut.map((item, idx) => {
        const key = String(item.dataKey ?? item.value ?? idx)
        const itemConfig = config[key] ?? (item.value !== undefined ? config[item.value] : undefined)
        const warna = item.color ?? itemConfig?.color ?? 'var(--color-primary)'
        return (
          <div key={key} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: warna }} aria-hidden />
            <span className="font-medium text-text-primary">{itemConfig?.label ?? item.value ?? key}</span>
          </div>
        )
      })}
    </div>
  )
}
