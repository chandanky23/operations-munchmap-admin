import { apiClient } from './client'
import type {
  ApiEnvelope,
  FeedbackRow,
  FeedbackSummary,
  Issue,
  IssueDetail,
  IssueRow,
} from '../types'

export const issuesApi = {
  getIssues(params: { status?: string; limit?: number; offset?: number }) {
    const q = new URLSearchParams()
    if (params.status) q.append('status', params.status)
    q.append('limit', String(params.limit ?? 50))
    q.append('offset', String(params.offset ?? 0))
    return apiClient.get<ApiEnvelope<{ items: IssueRow[]; total: number }>>(
      `/api/v1/admin/issues?${q.toString()}`
    )
  },

  getIssue(id: string) {
    return apiClient.get<ApiEnvelope<IssueDetail>>(`/api/v1/admin/issues/${id}`)
  },

  approveRefund(id: string, body: { amount?: number; notes: string; process?: boolean }) {
    return apiClient.post<ApiEnvelope<Issue>>(`/api/v1/admin/issues/${id}/approve-refund`, body)
  },

  reject(id: string, body: { notes: string }) {
    return apiClient.post<ApiEnvelope<Issue>>(`/api/v1/admin/issues/${id}/reject`, body)
  },

  close(id: string, body: { notes: string }) {
    return apiClient.post<ApiEnvelope<Issue>>(`/api/v1/admin/issues/${id}/close`, body)
  },
}

export const fetchIssueEvidenceBlob = async (issueId: string, evidenceId: string): Promise<Blob> => {
  const token = apiClient.getToken()
  const base = import.meta.env.VITE_API_URL || 'http://localhost:3000'
  const res = await fetch(`${base}/api/v1/issues/${issueId}/evidence/${evidenceId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.blob()
}

export const feedbackApi = {
  getSummary() {
    return apiClient.get<ApiEnvelope<FeedbackSummary>>('/api/v1/admin/feedback/summary')
  },

  getFeedback(params: { limit?: number; offset?: number }) {
    const q = new URLSearchParams()
    q.append('limit', String(params.limit ?? 50))
    q.append('offset', String(params.offset ?? 0))
    return apiClient.get<ApiEnvelope<{ items: FeedbackRow[]; total: number }>>(
      `/api/v1/admin/feedback?${q.toString()}`
    )
  },
}
