// Trabalho de hora a hora do Marketing AI (função agendada do Netlify):
//  1. preenche os nomes dos Campeões quando o período do ranking acaba;
//  2. gera as imagens em falta ou desatualizadas dos posts que vão sair;
//  3. vai buscar a proposta do Claude quando estiver pronta;
//  4. a partir do dia 15 (MARKETING_AI_DAY), pede a proposta do mês seguinte.
// Precisa de SUPABASE_SERVICE_ROLE_KEY; os passos 3 e 4 só correm com
// ANTHROPIC_API_KEY.
import { db, supabaseEnv, renderStaleImages } from '../lib/marketing-db.mjs'
import { aiEnabled, collectProposals, submitProposal, nextMonth, lisbonDay, monthKey } from '../lib/marketing-ai.mjs'

export const config = { schedule: '0 * * * *' }

export async function runHourly(d, { now = Date.now(), ai = aiEnabled(), anthropic } = {}) {
  const out = {}
  const step = async (name, fn) => {
    try { out[name] = await fn() } catch (e) { out[name] = { error: e.message } }
  }
  await step('campeoes', () => d.rpc('marketing_fill_due_champions'))
  if (ai) {
    await step('recolher', () => collectProposals(d, { anthropic, now }))
    const day = Number(process.env.MARKETING_AI_DAY || 15)
    if (lisbonDay(now) >= day) {
      await step('pedir', async () => {
        const { year, month } = nextMonth(now)
        const period = `${monthKey(year, month)}-01`
        const rows = await d.get(`marketing_batches?select=status&period_month=eq.${period}`)
        if (rows.some((r) => r.status !== 'failed')) return 'já pedida'
        if (rows.length >= 3) return 'falhou 3 vezes: pede no painel'
        const b = await submitProposal(d, { year, month, anthropic, now })
        return { batch: b.id }
      })
    }
  }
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
