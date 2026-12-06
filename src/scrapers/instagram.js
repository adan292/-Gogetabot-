// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function igDownload(url) {
  if (!url || typeof url !== 'string' || !url.includes('instagram.com')) {
    throw new Error('URL inválida. Debe ser un link de Instagram.')
  }
  return lux('/api/ig', { url: url.trim() })
}

export async function igReelDownload(url) {
  return igDownload(url)
}

export async function igStalk(input) {
  const username = String(input || '')
    .replace(/https?:\/\/(www\.)?instagram\.com\//, '')
    .replace(/\/$/, '')
    .replace('@', '')
    .split('?')[0]
    .trim()
  if (!username) throw new Error('Usuario inválido.')
  const d = await lux('/api/tools/stalk/ig', { username })
  return {
    username: d.username || username,
    fullName: d.name || d.username || username,
    bio: d.bio || '',
    followers: d.followers ?? '?',
    following: d.following ?? '?',
    posts: d.posts ?? '?',
    isPrivate: Boolean(d.private),
    isVerified: Boolean(d.verified),
    avatar: d.avatar || '',
    url: d.url || `https://www.instagram.com/${d.username || username}/`
  }
}
