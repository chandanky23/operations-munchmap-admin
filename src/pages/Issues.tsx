import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { issuesApi } from '../api'
import { AlertCircle, RefreshCw, MessageSquareWarning } from 'lucide-react'
import { humanize, formatDateTime, formatEur, ISSUE_STATUS_BADGE, issueStatusLabel } from '../utils/issueLabels'

const FILTERS: { key: string; label: string; status?: string }[] = [
  { key: 'open', label: 'All open', status: 'OPEN,RESTAURANT_RESPONDED,NO_RESPONSE' },
  { key: 'pending', label: 'Refund pending', status: 'REFUND_PENDING' },
  { key: 'done', label: 'Done', status: 'REFUNDED,REJECTED,CLOSED,WITHDRAWN' },
  { key: 'all', label: 'All' },
]

const PAGE_SIZE = 50

export const Issues = () => {
  const [filterKey, setFilterKey] = useState('open')
  const [offset, setOffset] = useState(0)
  const navigate = useNavigate()
  const filter = FILTERS.find((f) => f.key === filterKey)!

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['issues', filterKey, offset],
    queryFn: () => issuesApi.getIssues({ status: filter.status, limit: PAGE_SIZE, offset }),
    refetchInterval: 60000,
  })

  const items = data?.data?.items || []
  const total = data?.data?.total || 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <MessageSquareWarning className="w-6 h-6 text-indigo-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Order Issues</h1>
          </div>
          <p className="text-gray-600">Problems reported by customers about their orders</p>
        </div>
        <button
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium text-gray-700"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <span className="text-gray-700 font-medium">Filter by Status:</span>
          <select
            value={filterKey}
            onChange={(e) => {
              setFilterKey(e.target.value)
              setOffset(0)
            }}
            className="w-full sm:w-auto min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
          >
            {FILTERS.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">Error loading issues</p>
            <p className="text-sm text-red-700 mt-1">
              {error instanceof Error ? error.message : 'Unknown error occurred'}
            </p>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="text-center py-16 text-gray-600 inline-flex w-full justify-center items-center gap-3">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span className="text-lg font-medium">Loading issues...</span>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {items.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
              <p className="text-lg font-medium text-gray-900 mb-1">No issues found</p>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Restaurant</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Refund amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((i) => (
                    <tr
                      key={i.id}
                      onClick={() => navigate(`/issues/${i.id}`)}
                      className="hover:bg-indigo-50 cursor-pointer"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(i.created_at)}</td>
                      <td className="px-4 py-3 font-mono">{i.order_number ?? i.order_id.slice(0, 8)}</td>
                      <td className="px-4 py-3">{i.shop_name ?? '–'}</td>
                      <td className="px-4 py-3">{i.customer_name}</td>
                      <td className="px-4 py-3">{humanize(i.type)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium ${ISSUE_STATUS_BADGE[i.status]}`}>
                          {issueStatusLabel(i.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">{formatEur(i.refund_amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              {total === 0 ? 0 : offset + 1}–{Math.min(offset + PAGE_SIZE, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                disabled={offset === 0}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setOffset(offset + PAGE_SIZE)}
                disabled={offset + PAGE_SIZE >= total}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
