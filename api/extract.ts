import { gemini, rateLimit, requireUser } from './_shared.js'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const user = await requireUser(req)
  if (!user) return res.status(401).json({ error: 'স্ক্যান করতে লগইন করুন।' })
  if (!rateLimit('extract:' + user.id, 30, 3600_000)) return res.status(429).json({ error: 'এক ঘণ্টায় অনেক স্ক্যান হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।' })
  const image = String(req.body?.image || '')
  const m = image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/)
  if (!m) return res.status(400).json({ error: 'ছবি পাওয়া যায়নি। JPG, PNG বা WebP ছবি দিন।' })
  if (m[2].length > 7_000_000) return res.status(413).json({ error: 'ছবিটি অনেক বড়। ৫ MB-এর কম আকারের ছবি দিন।' })
  try {
    const text = await gemini([
      { text: 'এটি বাংলাদেশের জমির নথি (দলিল/খতিয়ান/নামজারি/খাজনা)। শুধু স্পষ্টভাবে দেখা যায় এমন তথ্য পড়ো: মালিকের নাম, খতিয়ান নম্বর, দাগ নম্বর, পরিমাণ (শতাংশে থাকলে), নথির তারিখ। পড়া না গেলে ফাঁকা রাখো, কখনো অনুমান করবে না। শুধু JSON দাও: {"ownerName":"","khatianNumber":"","dagNumber":"","areaDecimal":"","documentDate":"","notes":""} notes বাংলায়।' },
      { inline_data: { mime_type: m[1], data: m[2] } }
    ])
    const json = text.match(/\{[\s\S]*\}/)?.[0] || '{}'
    const e = JSON.parse(json)
    const cap = (v: any, n: number) => String(v || '').slice(0, n)
    return res.json({ extracted: { ownerName: cap(e.ownerName, 200), khatianNumber: cap(e.khatianNumber, 100), dagNumber: cap(e.dagNumber, 100), areaDecimal: cap(e.areaDecimal, 50), documentDate: cap(e.documentDate, 50), notes: cap(e.notes, 1000) } })
  } catch (e: any) { return res.status(503).json({ error: e.message }) }
}
