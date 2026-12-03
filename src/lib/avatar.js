/** Profile photo (demo adapter): the demo auth stores no avatar field, so the
    photo data URL lives under this key. StudentLayout reads it as a fallback
    when user_metadata.avatar_url is absent. */
export const AVATAR_KEY = 'skillproof_demo_avatar_url'
export const AVATAR_CHANGED_EVENT = 'skillproof-avatar-changed'
export function getStoredAvatar() {
  try { return localStorage.getItem(AVATAR_KEY) || null } catch { return null }
}
export function getAvatarUrl(user) {
  return user?.user_metadata?.avatar_url || getStoredAvatar()
}
export function setStoredAvatar(dataUrl) {
  try {
    if (dataUrl) localStorage.setItem(AVATAR_KEY, dataUrl)
    else localStorage.removeItem(AVATAR_KEY)
  } catch { /* storage full / unavailable — preview still shows */ }
  window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT))
}
