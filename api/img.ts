// Screenshot images for README (embedded, served as JPEG)
import {img as ai_scanner} from './_shots/ai-scanner'
import {img as assistant} from './_shots/assistant'
import {img as calculator} from './_shots/calculator'
import {img as dashboard} from './_shots/dashboard'
import {img as landing} from './_shots/landing'
import {img as locker} from './_shots/locker'
import {img as mobile} from './_shots/mobile'
import {img as my_land} from './_shots/my-land'
import {img as risk} from './_shots/risk'
const shots:Record<string,string>={'ai-scanner':ai_scanner,'assistant':assistant,'calculator':calculator,'dashboard':dashboard,'landing':landing,'locker':locker,'mobile':mobile,'my-land':my_land,'risk':risk}
export default function handler(req:any,res:any){
  const name=String(req.query?.name||'landing')
  const b64=shots[name]
  if(!b64){res.status(404).send('not found');return}
  res.setHeader('Content-Type','image/jpeg')
  res.setHeader('Cache-Control','public, max-age=86400')
  res.status(200).send(Buffer.from(b64,'base64'))
}
