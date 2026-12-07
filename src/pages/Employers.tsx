import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { employersApi } from '../api'
import { AlertCircle, Building2, RefreshCw } from 'lucide-react'
import { formatDateTime } from '../utils/issueLabels'

export const Employers = () => {
  const queryClient = useQueryClient()
  const list = useQuery({ queryKey: ['employers'], queryFn: () => employersApi.getEmployers() })
  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => employersApi.setActive(id, isActive),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employers'] }),
  })

  const items = list.data?.items || []
  const error = list.error || toggle.error

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Building2 className="w-6 h-6 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Employers</h1>
        </div>
        <button
          onClick={() => list.refetch()}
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
            <p className="text-sm font-medium text-red-800">Something went wrong</p>
            <p className="text-sm text-red-700 mt-1">{error instanceof Error ? error.message : 'Unknown error occurred'}</p>
          </div>
        </div>
      )}

      {list.isLoading ? (
        <p className="text-gray-500">Loading…</p>
      ) : items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500">No companies have registered yet.</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-200">
          {items.map((e) => (
            <div key={e.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 break-words">{e.name}</p>
                <p className="text-sm text-gray-600 break-all">{e.admin_email}</p>
                <p className="text-xs text-gray-500">Registered {formatDateTime(e.created_at)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    e.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {e.is_active ? 'Active' : 'Inactive'}
                </span>
                <button
                  disabled={toggle.isPending}
                  onClick={() => {
                    if (window.confirm(`${e.is_active ? 'Deactivate' : 'Activate'} ${e.name}?`)) {
                      toggle.mutate({ id: e.id, isActive: !e.is_active })
                    }
                  }}
                  className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  {e.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
