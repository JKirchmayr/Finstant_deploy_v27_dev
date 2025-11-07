import { api } from '@/lib/api'
import axios from 'axios'
import qs from 'query-string'

// --- 0. Get User Sessions (Sidebar-Session History) ---
export const getUserSessions = async () => {
  try {
    const data = await axios.get(`/api/history`)
    return data.data
  } catch (error) {
    console.error('Error fetching user sessions:', error)
    throw new Error('Failed to fetch user sessions')
  }
}

// --- 1. Get Session Messages ---
export const getSessionMessages = async (sessionId: string, userId: string) => {
  try {
    const res = await api.get(`/session/${sessionId}`, {
      headers: { 'user-id': userId },
    })
    return res.data
  } catch (error) {
    console.error('Error fetching session messages:', error)
    throw new Error('Failed to fetch session messages')
  }
}

// --- 2. Get Session List Details ---
export const getSessionListDetails = async (listId: string, sessionId: string, userId: string) => {
  try {
    const res = await api.get(`/session-lists/${listId}/events`, {
      headers: { 'session-id': sessionId, 'user-id': userId },
    })
    // console.log({ res })
    return res.data
  } catch (error) {
    console.error('Error fetching session list details:', error)
    throw new Error('Failed to fetch session list details')
  }
}

// --- 3. Get Session Profile Details ---
export const getSessionProfileDetails = async (
  profileId: string,
  sessionId: string,
  userId: string
) => {
  try {
    const res = await api.get(`/session-profiles/${profileId}`, {
      headers: { 'session-id': sessionId, 'user-id': userId },
    })
    return res.data
  } catch (error) {
    console.error('Error fetching session profile details:', error)
    throw new Error('Failed to fetch session profile details')
  }
}

// --- 4. Delete Session List Items ---
export const deleteSessionListItems = async (
  sessionId: string,
  webset_id: string,
  item_ids: string[],
  userId: string
) => {
  try {
    const res = await api.delete(`/session-lists/items`, {
      headers: { 'user-id': userId },
      data: {
        session_id: sessionId,
        webset_id,
        webset_item_ids: item_ids,
      },
    })
    return res.data
  } catch (error) {
    console.error('Error deleting session list items:', error)
    throw new Error('Failed to delete session list items')
  }
}

// --- 4. Exa Webset Stop  ---
export const stopWebset = async (sessionId: string, userId: string, webset_id: string) => {
  console.log({ userId })
  try {
    const res = await api.post(
      `/exa-webset-stop`,
      {
        session_id: sessionId,
        webset_id,
      },
      {
        headers: { 'user-id': userId },
      }
    )
    return res.data
  } catch (error) {
    console.error('Error deleting session list items:', error)
    throw new Error('Failed to delete session list items')
  }
}
