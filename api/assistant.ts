import { gemini, rateLimit, requireUser } from './_shared.js'

const RELIGION = ['ধর্ম','ইসলাম','নামাজ','ফতোয়া','হালাল','হারাম','মসজিদ','মন্দির','হিন্দু','খ্রিস্টান','বৌদ্ধ','কুরআন','হাদিস','রোজা','religion','islam','fatwa','halal','haram','mosque','temple','quran','hadith','ramadan','prayer']
const LAND = ['নামজারি','খতিয়ান','দাগ','মৌজা','খাজনা','দলিল','জমি','mutation','khatian','dag','mouza','deed','land']
const RULING = ['হালাল','হারাম','ফতোয়া','halal','haram','fatwa','জায়েজ','নাজায়েজ']

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const q = String(req.body?.question || '').slice(0, 1000)
  if (!q.trim()) return res.status(400).json({ error: 'প্রশ্ন লিখুন।' })
  const low = q.toLowerCase()
  const isReligion = RELIGION.some(w => low.includes(w)) || /\bgod\b/.test(low)
  const isLand = LAND.some(w => low.includes(w)) && !RULING.some(w => low.includes(w))
  if (isReligion && !isLand) {
    return res.json({ answer: 'দুঃখিত, আমি BHUMI360-এর জমি-বিষয়ক সহকারী — ধর্ম-সংক্রান্ত প্রশ্নের উত্তর আমি দিই না। জমি, খতিয়ান, দাগ, নামজারি বা খাজনা নিয়ে প্রশ্ন করলে সাহায্য করতে পারব।' })
  }
  const user = await requireUser(req)
  if (!user) return res.status(401).json({ error: 'AI সহকারী ব্যবহার করতে লগইন করুন।' })
  if (!rateLimit('assistant:' + user.id, 40, 3600_000)) return res.status(429).json({ error: 'এক ঘণ্টায় অনেক প্রশ্ন হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।' })
  try {
    const text = await gemini([{ text: `তুমি BHUMI360-এর বাংলা জমি-বিষয়ক সহকারী। সহজ বাংলায় সাধারণ তথ্য দাও, আইনি পরামর্শ নয়। কখনো মালিকানা যাচাই, দলিল প্রত্যয়ন, জালিয়াতি প্রমাণ বা বিরোধমুক্ত থাকার দাবি করবে না। BHUMI360 সরকারি প্ল্যাটফর্ম নয়। ফি বা সময়সীমা বানিয়ে বলবে না। ধর্ম-সংক্রান্ত প্রশ্নে ভদ্রভাবে এড়িয়ে জমির প্রশ্ন করতে বলবে। জানা তথ্য: নামজারি https://mutation.land.gov.bd/ , ভূমি পোর্টাল https://land.gov.bd/ , DLRMS https://dlrms.land.gov.bd/ , খাজনা http://portal.ldtax.gov.bd/ , হটলাইন ১৬১২২।\n\nপ্রশ্ন: ${q}` }])
    return res.json({ answer: text + '\n\nসূত্র: land.gov.bd · mutation.land.gov.bd · dlrms.land.gov.bd · হটলাইন ১৬১২২' })
  } catch (e: any) { return res.status(503).json({ error: e.message }) }
}
