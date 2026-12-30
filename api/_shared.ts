export const hits = new Map<string, number[]>()
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now(); const arr = (hits.get(key) || []).filter(t => now - t < windowMs)
  if (arr.length >= max) return false; arr.push(now); hits.set(key, arr); return true
}
export async function requireUser(req: any) {
  const token = String(req.headers.authorization || '').replace('Bearer ', '')
  if (!token) return null
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  const r = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } })
  if (!r.ok) return null; return r.json()
}
export async function gemini(parts: any[]) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('AI সেবা এখনো চালু হয়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।')
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash'
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts }] })
  })
  if (!r.ok) { console.error('Gemini error', r.status, (await r.text()).slice(0,500)); throw new Error('AI সেবা থেকে উত্তর পাওয়া যায়নি।') }
  const j: any = await r.json()
  return j.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || ''
}
