export interface Cookie {
  id: string | number
  name: string
  flavor: string
  price: number
  quantityAvailable: number
  imageUrl: string
  createdAt: Date | string
  updatedAt: Date | string
}

export interface CreateCookieRequest {
  name: string
  flavor: string
  price: number
  quantityAvailable: number
  imageUrl: string
}

export interface UpdateCookieRequest extends Partial<CreateCookieRequest> {
  id: string
}

export type CookieFlavor = 
  | 'Chocolate'
  | 'Vanilla'
  | 'Strawberry'
  | 'Butter'
  | 'Sugar'
  | 'Oatmeal'
  | 'Peanut Butter'
  | 'Snickerdoodle'
  | 'Double Chocolate'
  | 'Red Velvet'

export type SortOption = 'name' | 'price' | 'quantity' | 'createdAt'
export type SortDirection = 'asc' | 'desc'
