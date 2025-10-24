import { apiFetch } from '@/lib/api'
import { Cookie, CreateCookieRequest, UpdateCookieRequest } from '@/types/cookie'

export async function listCookies(): Promise<Cookie[]> {
  try {
    const response = await apiFetch<Cookie[]>('/cookies')
    return response.map(cookie => ({
      ...cookie,
      id: cookie.id.toString(),
      createdAt: new Date(cookie.createdAt),
      updatedAt: new Date(cookie.updatedAt)
    }))
  } catch (err) {
    console.error('List cookies error:', err)
    // Fallback: return empty array so hook can insert mock
    return []
  }
}

export async function createCookie(request: CreateCookieRequest): Promise<Cookie> {
  try {
    // Convert frontend format to backend format
    const backendRequest = {
      name: request.name,
      flavor: request.flavor,
      price: request.price,
      quantity: request.quantityAvailable,
      stock: request.quantityAvailable,
    }
    
    const response = await apiFetch<Cookie, typeof backendRequest>('/cookies', {
      method: 'POST',
      body: backendRequest,
    })
    return {
      ...response,
      id: response.id.toString(),
      quantityAvailable: response.quantityAvailable || 0,
      createdAt: new Date(response.createdAt),
      updatedAt: new Date(response.updatedAt)
    }
  } catch (err) {
    console.error('Create cookie error:', err)
    return {
      id: Date.now().toString(),
      name: request.name,
      flavor: request.flavor,
      price: request.price,
      quantityAvailable: request.quantityAvailable,
      imageUrl: request.imageUrl,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  }
}

export async function updateCookieById(request: UpdateCookieRequest): Promise<Cookie> {
  try {
    const response = await apiFetch<Cookie, UpdateCookieRequest>(`/cookies/${request.id}`, {
      method: 'PUT',
      body: request,
    })
    return {
      ...response,
      id: response.id.toString(),
      createdAt: new Date(response.createdAt),
      updatedAt: new Date(response.updatedAt)
    }
  } catch (err) {
    console.error('Update cookie error:', err)
    return {
      id: request.id,
      name: request.name ?? 'Updated Cookie',
      flavor: request.flavor ?? 'Chocolate',
      price: request.price ?? 0,
      quantityAvailable: request.quantityAvailable ?? 0,
      imageUrl: request.imageUrl ?? '',
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  }
}

export async function deleteCookieById(id: string): Promise<void> {
  try {
    await apiFetch<void>(`/cookies/${id}`, { method: 'DELETE' })
  } catch (err) {
    console.error('Delete cookie error:', err)
    // Ignore on fallback
  }
}
