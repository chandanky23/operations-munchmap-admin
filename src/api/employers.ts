import { apiClient } from './client'
import type { EmployerListResponse, Employer } from '../types'

export const employersApi = {
  /** All companies (admins see every company) */
  async getEmployers(): Promise<EmployerListResponse> {
    return apiClient.get<EmployerListResponse>('/api/v1/employers?page=0&page_size=100')
  },

  /** Switch a company on or off */
  async setActive(employerId: string, isActive: boolean): Promise<Employer> {
    return apiClient.patch<Employer>(`/api/v1/employers/${employerId}/active-status`, { is_active: isActive })
  },
}
