export interface Employer {
  id: string
  name: string
  admin_email: string
  email_domain: string
  is_active: boolean
  created_at: string
}

export interface EmployerListResponse {
  items: Employer[]
  itemsTotal: number
}
