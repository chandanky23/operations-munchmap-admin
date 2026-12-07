export type IssueType = 'NOT_RECEIVED' | 'ITEM_PROBLEM' | 'QUALITY'
export type IssueStatus =
  | 'OPEN'
  | 'RESTAURANT_RESPONDED'
  | 'NO_RESPONSE'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'REJECTED'
  | 'CLOSED'
  | 'WITHDRAWN'
export type IssueItemReason =
  | 'MISSING'
  | 'WRONG_ITEM'
  | 'QUALITY'
  | 'NOT_AS_DESCRIBED'
  | 'PACKAGING'
  | 'OTHER'

export interface IssueItem {
  id: string
  item_index: number
  item_name: string
  quantity: number
  unit_price: string
  reason: IssueItemReason
  accepted_quantity?: number | null
}

export interface Issue {
  id: string
  order_id: string
  shop_id: string
  customer_id: string
  type: IssueType
  status: IssueStatus
  customer_comment: string | null
  respond_by: string | null
  restaurant_response: 'CONFIRMED' | 'PARTIAL' | 'DISPUTED' | null
  restaurant_comment: string | null
  restaurant_responded_at: string | null
  refund_amount: string | null
  resolution_notes: string | null
  resolved_at: string | null
  created_at: string
  items: IssueItem[]
}

export interface IssueRow extends Issue {
  order_number?: string
  shop_name?: string
  customer_name: string
}

export interface IssueEvent {
  id: string
  actor_type: 'CUSTOMER' | 'RESTAURANT' | 'ADMIN' | 'SYSTEM'
  action: string
  payload: Record<string, unknown> | null
  created_at: string
}

export interface IssueEvidence {
  id: string
  mime: string
  size_bytes: number
  uploaded_by_type: string
  created_at: string
}

/** What the admin should know before deciding (flags only, the admin decides) */
export interface IssueRisk {
  flags: string[]
  receipt_questions_sent: number
  receipt_answer: { status: 'RECEIVED' | 'NOT_RECEIVED'; by_self: boolean; at: string } | null
  minutes_after_acknowledgement: number | null
  minutes_after_order_time: number | null
  claims_last_90_days: number
  refunded_last_90_days: number
}

export interface IssueDetail extends IssueRow {
  case_ref?: string | null
  risk?: IssueRisk | null
  accepted_amount?: string | null
  evidence?: IssueEvidence[]
  events: IssueEvent[]
  order: {
    id: string
    number: string
    status: string
    total_amount: string | number
    expected_delivery_time: string | null
    order_placed_by_type: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    order_items: any[]
  } | null
}

export interface FeedbackRow {
  id: string
  order_id: string
  order_number: string
  shop_name: string
  customer_name: string
  overall: number | null
  food: number | null
  step_ratings: Record<string, number> | null
  item_ratings: { item_index: number; item_name: string; rating: number; tags: string[] }[] | null
  comment: string | null
  created_at: string
}

export interface FeedbackSummary {
  count: number
  overall: number | null
  food: number | null
  prompts: { shown: number; skipped: number }
  steps: Record<string, { average: number | null; count: number }>
}

export interface ApiEnvelope<T> {
  success: boolean
  data: T
}
