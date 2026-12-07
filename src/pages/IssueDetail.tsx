import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { issuesApi, fetchIssueEvidenceBlob } from '../api'
import type { IssueRisk } from '../types/issue'
import { ArrowLeft, AlertTriangle, CheckCircle, XCircle, MessageSquareWarning, X, ImageOff } from 'lucide-react'
import { humanize, formatDateTime, formatEur, ISSUE_STATUS_BADGE, issueStatusLabel } from '../utils/issueLabels'

type Action = 'approve_pay' | 'approve_only' | 'reject' | 'close'

export const IssueDetail = () => {
  const { issueId } = useParams<{ issueId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [action, setAction] = useState<Action | null>(null)
  const [amount, setAmount] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [result, setResult] = useState<{ action: Action; status: string } | null>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['issue', issueId],
    queryFn: () => issuesApi.getIssue(issueId!),
    enabled: !!issueId,
    refetchInterval: 60000,
  })
  const issue = data?.data

  const mutation = useMutation({
    mutationFn: (a: Action) => {
      const n = notes.trim()
      if (a === 'approve_pay' || a === 'approve_only') {
        return issuesApi.approveRefund(issueId!, {
          amount: Number(amountValue),
          notes: n,
          process: a === 'approve_pay',
        })
      }
      if (a === 'reject') return issuesApi.reject(issueId!, { notes: n })
      return issuesApi.close(issueId!, { notes: n })
    },
    onSuccess: (res, a) => {
      queryClient.invalidateQueries({ queryKey: ['issue', issueId] })
      queryClient.invalidateQueries({ queryKey: ['issues'] })
      queryClient.invalidateQueries({ queryKey: ['refunds'] })
      const st = (res?.data as { status?: string } | undefined)?.status
      setResult({
        action: a,
        status: st ?? (a === 'reject' ? 'REJECTED' : a === 'close' ? 'CLOSED' : a === 'approve_pay' ? 'REFUNDED' : 'REFUND_PENDING'),
      })
      setAction(null)
      setNotes('')
    },
  })

  const maxRefund = Number(issue?.refund_amount ?? 0)
  const defaultAmount =
    issue?.restaurant_response === 'PARTIAL' && issue.accepted_amount ? issue.accepted_amount : issue?.refund_amount ?? ''
  const amountValue = amount ?? defaultAmount
  const reasonOk = notes.trim().length >= 3

  if (isLoading) {
    return <div className="text-center py-16 text-lg text-gray-600">Loading issue...</div>
  }
  if (error || !issue) {
    return (
      <div className="max-w-5xl mx-auto bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-red-800">Error loading issue</p>
          <p className="text-sm text-red-700 mt-1">
            {error instanceof Error ? error.message : 'Issue not found'}
          </p>
        </div>
      </div>
    )
  }

  const canAct = ['OPEN', 'RESTAURANT_RESPONDED', 'NO_RESPONSE'].includes(issue.status)
  const openApprove = (a: 'approve_pay' | 'approve_only') => {
    const n = Number(amountValue)
    if (!Number.isFinite(n) || n < 0.01 || n > maxRefund + 1e-9) {
      setValidationError(`Amount must be between €0.01 and ${formatEur(maxRefund)}.`)
      return
    }
    setValidationError(null)
    mutation.reset()
    setAction(a)
  }

  const openOther = (a: Action) => {
    mutation.reset()
    setAction(a)
  }

  const response = () => {
    if (issue.restaurant_response) {
      return (
        <>
          <p className="font-medium text-gray-900">{humanize(issue.restaurant_response)}</p>
          {issue.restaurant_comment && <p className="text-gray-700 mt-1">{issue.restaurant_comment}</p>}
          <p className="text-xs text-gray-500 mt-1">{formatDateTime(issue.restaurant_responded_at)}</p>
        </>
      )
    }
    return (
      <p className="text-gray-600 italic">
        {issue.status === 'NO_RESPONSE' ? 'No response in time' : 'No response yet'}
        {issue.respond_by && issue.status !== 'NO_RESPONSE' ? ` (respond by ${formatDateTime(issue.respond_by)})` : ''}
      </p>
    )
  }

  return (
    <div className="max-w-5xl mx-auto py-2 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/issues')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Back to issues"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div className="p-2 bg-indigo-100 rounded-lg">
          <MessageSquareWarning className="w-6 h-6 text-indigo-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Issue Details</h1>
        <span className={`inline-flex px-3 py-1 rounded-md text-sm font-medium ${ISSUE_STATUS_BADGE[issue.status]}`}>
          {issueStatusLabel(issue.status)}
        </span>
        {issue.case_ref && (
          <span className="inline-flex px-3 py-1 rounded-md text-sm font-mono font-medium bg-gray-100 text-gray-700">
            {issue.case_ref}
          </span>
        )}
      </div>

      {result && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800 flex items-center gap-2 flex-wrap">
          <CheckCircle className="w-5 h-5" />
          <span>
            Done. Issue status: <span className="font-semibold">{issueStatusLabel(result.status)}</span>
            {(result.action === 'approve_pay' || result.action === 'approve_only') && (
              <>
                {' – '}
                {result.action === 'approve_pay'
                  ? 'the refund was sent to Stripe. Follow it in '
                  : 'the refund now waits to be processed in '}
                <Link to="/refunds" className="font-semibold underline">Refunds</Link>
              </>
            )}
          </span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Order">
            <div className="grid sm:grid-cols-2 gap-4">
              <Info label="Order number" value={issue.order?.number ?? issue.order_number ?? issue.order_id} />
              <Info label="Restaurant" value={issue.shop_name ?? issue.shop_id} />
              <Info label="Customer" value={issue.customer_name} />
              <Info label="Issue type" value={humanize(issue.type)} />
              <Info label="Reported" value={formatDateTime(issue.created_at)} />
              {issue.order && (
                <>
                  <Info label="Order status" value={humanize(issue.order.status)} />
                  <Info label="Order total" value={formatEur(issue.order.total_amount)} />
                  <Info label="Expected delivery" value={formatDateTime(issue.order.expected_delivery_time)} />
                  <Info label="Placed as" value={issue.order.order_placed_by_type === 'GROUP' ? 'Group order' : 'Solo order'} />
                </>
              )}
            </div>
          </Card>

          <Card title="Reported items">
            {issue.items.length === 0 ? (
              <p className="text-sm text-gray-600">No specific items (whole order).</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {issue.items.map((it) => (
                  <li key={it.id} className="py-2 flex justify-between gap-4 text-sm">
                    <span className="text-gray-900">
                      {it.quantity} x {it.item_name}
                      <span className="text-gray-500"> – {humanize(it.reason)}</span>
                      {it.accepted_quantity !== null && it.accepted_quantity !== undefined && (
                        <span className="text-gray-500"> (restaurant accepts {it.accepted_quantity})</span>
                      )}
                    </span>
                    <span className="text-gray-700 whitespace-nowrap">{formatEur(it.unit_price)} each</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Customer comment">
            <p className="text-sm text-gray-700">{issue.customer_comment || <span className="italic text-gray-500">No comment</span>}</p>
          </Card>

          {issue.evidence && issue.evidence.length > 0 && (
            <Card title={`Photos (${issue.evidence.length})`}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {issue.evidence.map((ev) => (
                  <EvidenceThumb key={ev.id} issueId={issue.id} evidence={ev} />
                ))}
              </div>
            </Card>
          )}

          <Card title="Restaurant's answer">
            <div className="text-sm">{response()}</div>
          </Card>

          {issue.resolution_notes && (
            <Card title="Resolution notes">
              <p className="text-sm text-gray-700">{issue.resolution_notes}</p>
              <p className="text-xs text-gray-500 mt-1">{formatDateTime(issue.resolved_at)}</p>
            </Card>
          )}

          <Card title="Timeline">
            {issue.events.length === 0 ? (
              <p className="text-sm text-gray-600">No events.</p>
            ) : (
              <ul className="space-y-3">
                {issue.events.map((e) => {
                  const note = e.payload && typeof e.payload === 'object'
                    ? (e.payload as Record<string, unknown>).notes
                    : null
                  return (
                    <li key={e.id} className="text-sm">
                      <span className="font-medium text-gray-900">{humanize(e.action)}</span>
                      <span className="text-gray-500"> – {humanize(e.actor_type)}, {formatDateTime(e.created_at)}</span>
                      {typeof note === 'string' && note && <p className="text-gray-700 mt-0.5">{note}</p>}
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          {issue.risk && <RiskCard risk={issue.risk} />}

          <Card title="Refund">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
                <p className="text-xs text-gray-500 font-medium mb-1">Customer claims</p>
                <p className="text-xl font-bold text-gray-900">{formatEur(issue.refund_amount)}</p>
              </div>
              <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-3">
                <p className="text-xs text-indigo-700 font-medium mb-1">Restaurant accepts</p>
                <p className="text-xl font-bold text-indigo-900">
                  {formatEur(issue.accepted_amount ?? issue.refund_amount)}
                </p>
              </div>
            </div>
          </Card>

          {canAct && (
            <Card title="Admin Actions">
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Refund amount (EUR)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={maxRefund}
                    value={amountValue}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    May only be lowered, max {formatEur(maxRefund)}.
                    {issue.restaurant_response === 'PARTIAL' && ' Prefilled with the amount the restaurant accepts.'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Required for every decision (min. 3 characters)"
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                {validationError && <p className="text-sm text-red-700">{validationError}</p>}
                <button
                  onClick={() => openApprove('approve_pay')}
                  disabled={!reasonOk}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Approve &amp; pay
                </button>
                <button
                  onClick={() => openApprove('approve_only')}
                  disabled={!reasonOk}
                  className="w-full bg-white border border-emerald-600 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-2.5 px-4 rounded-lg transition-colors"
                >
                  Approve only (pay later in Refunds)
                </button>
                <p className="text-xs text-gray-600">
                  The restaurant pays back what it received for the refunded amount; MunchMap gives back its 10% commission.
                </p>
                <button
                  onClick={() => openOther('reject')}
                  disabled={!reasonOk}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <XCircle className="w-5 h-5" />
                  Reject
                </button>
                <button
                  onClick={() => openOther('close')}
                  disabled={!reasonOk}
                  className="w-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  Close without refund
                </button>
              </div>
            </Card>
          )}
        </div>
      </div>

      {action && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => !mutation.isPending && setAction(null)}
        >
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-semibold text-gray-900">
              {action === 'approve_pay' ? 'Approve & pay' : action === 'approve_only' ? 'Approve refund' : action === 'reject' ? 'Reject issue' : 'Close issue'}
            </h3>
            <p className="text-gray-700 text-sm">
              {action === 'approve_pay'
                ? `Refund ${formatEur(amountValue)} to the customer now? It is sent to Stripe immediately.`
                : action === 'approve_only'
                ? `Approve a refund of ${formatEur(amountValue)}? It will then wait in Refunds to be processed.`
                : action === 'reject'
                  ? 'Reject this issue? No refund will be created.'
                  : 'Close this issue without a refund?'}
            </p>
            <p className="text-sm text-gray-600">Reason: {notes.trim()}</p>
            <div className="flex gap-3">
              <button
                onClick={() => mutation.mutate(action)}
                disabled={mutation.isPending || !reasonOk}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-lg"
              >
                {mutation.isPending ? 'Working...' : 'Confirm'}
              </button>
              <button
                onClick={() => setAction(null)}
                disabled={mutation.isPending}
                className="flex-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-800 font-semibold py-3 px-4 rounded-lg"
              >
                Cancel
              </button>
            </div>
            {mutation.isError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                <p className="font-medium">Error:</p>
                <p className="mt-1">{mutation.error instanceof Error ? mutation.error.message : 'Unknown error'}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const FLAG_TEXT: Record<string, string> = {
  late_claim: 'Late claim (more than half of the complaint window had passed)',
  ignored_receipt_questions: 'Ignored the "did you receive it?" questions',
  confirmed_by_someone_else: 'Someone else in the group confirmed this person received it',
  frequent_claims: '3 or more claims in the last 90 days',
}

/** Signals for the decision: they only flag, they never decide. */
const RiskCard = ({ risk }: { risk: IssueRisk }) => (
  <Card title="Before you decide">
    {risk.flags.length ? (
      <ul className="space-y-2 mb-4">
        {risk.flags.map((f) => (
          <li key={f} className="text-sm rounded-md bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2">
            {FLAG_TEXT[f] ?? f}
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-gray-600 mb-4">Nothing unusual.</p>
    )}
    <div className="grid grid-cols-2 gap-3 text-sm">
      <Info label="Receipt questions sent" value={String(risk.receipt_questions_sent)} />
      <Info
        label="Their answer"
        value={risk.receipt_answer ? `${risk.receipt_answer.status === 'RECEIVED' ? 'Received' : 'Not received'} (${risk.receipt_answer.by_self ? 'themselves' : 'by someone else'})` : 'No answer'}
      />
      <Info label="Claimed after acknowledgement" value={risk.minutes_after_acknowledgement == null ? '–' : `${risk.minutes_after_acknowledgement} min`} />
      <Info label="Claimed after order time" value={risk.minutes_after_order_time == null ? '–' : `${risk.minutes_after_order_time} min`} />
      <Info label="Claims (90 days)" value={String(risk.claims_last_90_days)} />
      <Info label="Refunded (90 days)" value={String(risk.refunded_last_90_days)} />
    </div>
  </Card>
)

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
    </div>
    <div className="p-6">{children}</div>
  </div>
)

const Info = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs text-gray-500 mb-1 font-medium">{label}</p>
    <p className="text-sm font-medium text-gray-900 break-all">{value}</p>
  </div>
)


const EvidenceThumb = ({ issueId, evidence }: { issueId: string; evidence: { id: string } }) => {
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let revoked = false
    let objectUrl: string | null = null
    fetchIssueEvidenceBlob(issueId, evidence.id)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob)
        if (revoked) URL.revokeObjectURL(objectUrl)
        else setUrl(objectUrl)
      })
      .catch(() => setFailed(true))
    return () => {
      revoked = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [issueId, evidence.id])

  return (
    <>
      <button
        type="button"
        onClick={() => url && setOpen(true)}
        className="aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center hover:border-indigo-300 hover:shadow-md transition-all"
        aria-label="Open photo"
      >
        {url ? (
          <img src={url} alt="Evidence" className="w-full h-full object-cover" />
        ) : failed ? (
          <ImageOff className="w-6 h-6 text-gray-400" />
        ) : (
          <span className="text-xs text-gray-400">Loading...</span>
        )}
      </button>
      {open && url && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-white rounded-full"
            onClick={() => setOpen(false)}
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-800" />
          </button>
          <img src={url} alt="Evidence" className="max-h-full max-w-full rounded-lg shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  )
}
