// Trabalho de hora a hora do Marketing AI (função agendada do Netlify):
//  1. preenche os nomes dos Campeões quando o período do ranking acaba;
//  2. gera uma imagem provisória (template) para os posts que ainda não têm
//     o design do Claude Design. As imagens do Claude Design não se tocam.
// Precisa de SUPABASE_SERVICE_ROLE_KEY.
import { db, supabaseEnv, renderStaleImages } from '../lib/marketing-db.mjs'

export const config = { schedule: '0 * * * *' }

export async function runHourly(d) {
  const out = {}
  const step = async (name, fn) => {
    try { out[name] = await fn() } catch (e) { out[name] = { error: e.message } }
  }
  await step('campeoes', () => d.rpc('marketing_fill_due_champions'))
  await step('imagens', () => renderStaleImages(d))
  return out
}

export default async () => {
  let d
  try { d = db(supabaseEnv()) } catch (e) {
    console.log('marketing-diario:', e.message)
    return new Response(e.message, { status: 200 })
  }
  const r = await runHourly(d)
  console.log('marketing-diario:', JSON.stringify(r))
  return new Response(JSON.stringify(r), { status: 200, headers: { 'Content-Type': 'application/json' } })
}
