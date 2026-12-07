export const humanize = (value: string) => {
  const s = value.toLowerCase().replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '–'

export const formatEur = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === '' ? '–' : `€${Number(v).toFixed(2)}`

export const ISSUE_STATUS_BADGE: Record<string, string> = {
  OPEN: 'bg-amber-100 text-amber-800',
  RESTAURANT_RESPONDED: 'bg-blue-100 text-blue-800',
  NO_RESPONSE: 'bg-red-100 text-red-800',
  REFUND_PENDING: 'bg-indigo-100 text-indigo-800',
  REFUNDED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-gray-100 text-gray-800',
  CLOSED: 'bg-gray-100 text-gray-800',
  WITHDRAWN: 'bg-slate-100 text-slate-700',
}

export const issueStatusLabel = (status: string) =>
  status === 'WITHDRAWN' ? 'Resolved by customer' : humanize(status)
