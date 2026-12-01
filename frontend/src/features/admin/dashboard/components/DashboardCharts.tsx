import type { ReactNode } from 'react'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { AdminDashboardData, DashboardStatusCount } from '../types/dashboard.types'

interface Props {
  dashboard: AdminDashboardData
}

// Status colors work on both light and dark backgrounds
const statusColors: Record<string, string> = {
  confirmed: '#3B82F6',
  processing: '#8B5CF6',
  completed: '#10B981',
  cancelled: '#EF4444',
  new: '#3B82F6',
  reviewing: '#8B5CF6',
  quoted: '#F59E0B',
  converted: '#10B981',
  draft: '#64748B',
  sent: '#3B82F6',
  accepted: '#10B981',
  rejected: '#EF4444',
  expired: '#F59E0B',
  superseded: '#94A3B8',
  available: '#10B981',
  reserved: '#3B82F6',
  dispatched: '#8B5CF6',
  maintenance: '#F59E0B',
  returned: '#64748B',
}

const tooltipStyle = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--line)',
  borderRadius: 8,
  color: 'var(--fg)',
  fontSize: 12,
}

const tick = { fontSize: 11, fill: 'var(--fg-muted)' }

function formatStatus(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (character) => character.toUpperCase())
}

function formatMonth(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)

  if (!year || !monthNumber) {
    return month
  }

  return new Date(year, monthNumber - 1, 1).toLocaleDateString('en-NP', {
    month: 'short',
    year: '2-digit',
  })
}

function summarize(data: { name: string; value: number }[]) {
  return data.map((item) => `${item.name}: ${item.value}`).join(', ')
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-line bg-card p-5 shadow-sm">
      <div className="mb-5">
        <h3 className="font-semibold text-fg">{title}</h3>
        <p className="mt-1 text-xs text-fg-muted">{description}</p>
      </div>

      {children}
    </section>
  )
}

function ChartEmpty({ message, height }: { message: string; height: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-lg bg-surface-alt text-sm text-fg-muted"
      style={{ height }}
    >
      {message}
    </div>
  )
}

function StatusBarChart({ data }: { data: DashboardStatusCount[] }) {
  const chartData = data.map((item) => ({
    name: formatStatus(item.status),
    count: item.count,
    fill: statusColors[item.status] ?? '#64748B',
  }))

  if (chartData.length === 0) {
    return <ChartEmpty message="No data available yet." height={260} />
  }

  return (
    <div
      role="img"
      aria-label={summarize(chartData.map((item) => ({ name: item.name, value: item.count })))}
    >
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />

          <XAxis dataKey="name" tick={tick} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />

          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--hover)' }} />

          <Bar dataKey="count" name="Count" radius={[5, 5, 0, 0]}>
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function DashboardCharts({ dashboard }: Props) {
  const monthlyOrders = dashboard.monthly_orders.map((item) => ({
    ...item,
    displayMonth: formatMonth(item.month),
  }))

  const orderStatusData = dashboard.order_statuses.map((item) => ({
    name: formatStatus(item.status),
    value: item.count,
    fill: statusColors[item.status] ?? '#64748B',
  }))

  const totalOrders = orderStatusData.reduce((sum, item) => sum + item.value, 0)

  return (
    <section aria-labelledby="analytics-heading" className="space-y-4">
      <div>
        <h2 id="analytics-heading" className="text-lg font-bold text-fg">
          Business analytics
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          Orders, sales pipeline and machine stock distribution
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Monthly order trend" description="Orders created over the last six months">
          {monthlyOrders.length === 0 ? (
            <ChartEmpty message="No orders in this period." height={280} />
          ) : (
            <div
              role="img"
              aria-label={summarize(
                monthlyOrders.map((item) => ({ name: item.displayMonth, value: item.count }))
              )}
            >
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyOrders} margin={{ top: 10, right: 15, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />

                  <XAxis dataKey="displayMonth" tick={tick} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />

                  <Tooltip contentStyle={tooltipStyle} />

                  <Line
                    type="monotone"
                    dataKey="count"
                    name="Orders"
                    stroke="var(--accent)"
                    strokeWidth={3}
                    dot={{ r: 4, fill: 'var(--accent)', strokeWidth: 0 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Order status distribution"
          description={`Current order counts by status${totalOrders > 0 ? `, ${totalOrders.toLocaleString()} in total` : ''}`}
        >
          {orderStatusData.length === 0 ? (
            <ChartEmpty message="No orders available yet." height={280} />
          ) : (
            <div role="img" aria-label={summarize(orderStatusData)}>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={2}
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {orderStatusData.map((item) => (
                      <Cell key={item.name} fill={item.fill} />
                    ))}
                  </Pie>

                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend
                    iconType="circle"
                    formatter={(value) => <span style={{ color: 'var(--fg-muted)', fontSize: 12 }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Enquiry pipeline" description="Customer enquiries grouped by their current status">
          <StatusBarChart data={dashboard.enquiry_statuses} />
        </ChartCard>

        <ChartCard title="Quotation performance" description="Quotations grouped by their current status">
          <StatusBarChart data={dashboard.quotation_statuses} />
        </ChartCard>

        <div className="xl:col-span-2">
          <ChartCard
            title="Inventory status"
            description="Physical machines grouped by their current stock status"
          >
            <StatusBarChart data={dashboard.inventory_statuses} />
          </ChartCard>
        </div>
      </div>
    </section>
  )
}