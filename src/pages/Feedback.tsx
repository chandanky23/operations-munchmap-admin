import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { feedbackApi } from '../api'
import { AlertCircle, RefreshCw, Star } from 'lucide-react'
import { formatDateTime } from '../utils/issueLabels'

const STEP_LABELS: Record<string, string> = {
  group_creation: 'Group creation',
  joining: 'Joining',
  restaurant_time: 'Restaurant & time',
  cart_checkout: 'Cart & checkout',
  payment: 'Payment',
  visit: 'The visit',
}
const STEP_KEYS = Object.keys(STEP_LABELS)
const PAGE_SIZE = 50

const avg = (n: number | null | undefined) => (n === null || n === undefined ? '–' : n.toFixed(2))

export const Feedback = () => {
  const [offset, setOffset] = useState(0)

  const summary = useQuery({
    queryKey: ['feedback-summary'],
    queryFn: () => feedbackApi.getSummary(),
  })
  const list = useQuery({
    queryKey: ['feedback', offset],
    queryFn: () => feedbackApi.getFeedback({ limit: PAGE_SIZE, offset }),
  })

  const s = summary.data?.data
  const items = list.data?.data?.items || []
  const total = list.data?.data?.total || 0
  const error = summary.error || list.error

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Star className="w-6 h-6 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Feedback</h1>
        </div>
        <button
          onClick={() => {
            summary.refetch()
            list.refetch()
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm font-medium text-gray-700"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">Error loading feedback</p>
            <p className="text-sm text-red-700 mt-1">
              {error instanceof Error ? error.message : 'Unknown error occurred'}
            </p>
          </div>
        </div>
      )}

      <p className="text-sm text-gray-600">
        “How was the food?” popup: shown {s?.prompts?.shown ?? 0} times, skipped {s?.prompts?.skipped ?? 0}.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
          <p className="text-sm font-medium text-indigo-700">Food</p>
          <p className="text-2xl font-bold text-indigo-900 mt-1">{avg(s?.food)}</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
          <p className="text-sm font-medium text-indigo-700">Overall</p>
          <p className="text-2xl font-bold text-indigo-900 mt-1">{avg(s?.overall)}</p>
          <p className="text-xs text-indigo-700">{s?.count ?? 0} ratings</p>
        </div>
        {STEP_KEYS.map((k) => (
          <div key={k} className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-700">{STEP_LABELS[k]}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{avg(s?.steps?.[k]?.average)}</p>
            <p className="text-xs text-gray-500">{s?.steps?.[k]?.count ?? 0} ratings</p>
          </div>
        ))}
      </div>

      {list.isLoading ? (
        <div className="text-center py-16 text-lg text-gray-600">Loading feedback...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
          <p className="text-lg font-medium text-gray-900">No feedback yet</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Restaurant</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Food</th>
                <th className="px-4 py-3">Overall</th>
                <th className="px-4 py-3">Steps</th>
                <th className="px-4 py-3">Dishes</th>
                <th className="px-4 py-3">Comment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 align-top">
              {items.map((f) => (
                <tr key={f.id}>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(f.created_at)}</td>
                  <td className="px-4 py-3 font-mono">{f.order_number}</td>
                  <td className="px-4 py-3">{f.shop_name}</td>
                  <td className="px-4 py-3">{f.customer_name}</td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{f.food ? `${f.food}/5` : '–'}</td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{f.overall ? `${f.overall}/5` : '–'}</td>
                  <td className="px-4 py-3 text-xs text-gray-700">
                    {f.step_ratings && Object.keys(f.step_ratings).length > 0
                      ? Object.entries(f.step_ratings).map(([k, v]) => (
                          <div key={k}>{STEP_LABELS[k] ?? k}: {v}/5</div>
                        ))
                      : '–'}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700">
                    {f.item_ratings && f.item_ratings.length > 0
                      ? f.item_ratings.map((r, idx) => (
                          <div key={idx}>
                            {r.item_name}: {r.rating}/5{r.tags?.length ? ` (${r.tags.join(', ')})` : ''}
                          </div>
                        ))
                      : '–'}
                  </td>
                  <td className="px-4 py-3 text-gray-700 min-w-[200px]">{f.comment || '–'}</td>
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
    </div>
  )
}
