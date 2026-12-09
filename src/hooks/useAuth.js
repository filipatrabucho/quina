import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { isInsideDiscordActivity, initDiscordActivity } from '../lib/discordActivity.js'
import { track } from '../lib/analytics.js'

export const GUEST_NAME_KEY = 'quina-nome-convidado'

// Conta nova pelo Discord ou pela Google: regista o "sign_up" no Analytics
// (uma vez por conta), para se saber de onde vêm os registos (UTM da visita).
const SIGNUP_KEY = 'tg-signup-'
export function trackOAuthSignup(user, now = Date.now()) {
  if (!user || user.is_anonymous) return false
  const provider = user.app_metadata?.provider
  if (provider !== 'discord' && provider !== 'google') return false
  if (now - Date.parse(user.created_at) > 10 * 60 * 1000) return false
  try {
    if (localStorage.getItem(SIGNUP_KEY + user.id)) return false
    localStorage.setItem(SIGNUP_KEY + user.id, '1')
  } catch {
    return false
  }
  track('sign_up', { method: provider })
  return true
}

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [discordActivity, setDiscordActivity] = useState(null)

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (event === 'SIGNED_IN') trackOAuthSignup(session?.user)
    })

    async function boot() {
      if (isInsideDiscordActivity()) {
        try {
          const activity = await initDiscordActivity()
          setDiscordActivity(activity)
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Falha ao autenticar dentro do Discord:', err)
        }
      }
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
      setLoading(false)
    }
    boot()

    return () => sub.subscription.unsubscribe()
  }, [])

  // `returnTo`: caminho interno para onde voltar depois do Discord.
  const signInWithProvider = (provider, returnTo) => {
    const path = typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : window.location.pathname + window.location.search
    supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin + path,
        // Google: deixa escolher a conta (quem tem várias contas Gmail).
        ...(provider === 'google' ? { queryParams: { prompt: 'select_account' } } : {}),
      },
    })
  }
  const signInWithDiscord = (returnTo) => signInWithProvider('discord', returnTo)
  const signInWithGoogle = (returnTo) => signInWithProvider('google', returnTo)

  // Jogar sem conta Discord: sessão anónima do Supabase com um nome à
  // escolha. O nome vai logo no signInAnonymously para que o primeiro
  // evento de login já o traga (e um convite pendente entre com ele).
  const signInAsGuest = async (name) => {
    const fullName = name.trim().slice(0, 24)
    if (!fullName) throw new Error('Escolhe um nome para jogar.')
    localStorage.setItem(GUEST_NAME_KEY, fullName)
    const { error } = await supabase.auth.signInAnonymously({
      options: { data: { full_name: fullName } },
    })
    if (error) throw error
  }

  const signOut = () => supabase.auth.signOut()

  return { user, loading, signInWithDiscord, signInWithGoogle, signInAsGuest, signOut, discordActivity }
}
