import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { onFanLogin } from '@/lib/modules/atelier/onFanLogin'

const ConfirmParams = z.object({
  token_hash: z.string().min(1),
  type: z.enum(['email', 'magiclink']),
})

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  const parsed = ConfirmParams.safeParse({
    token_hash: searchParams.get('token_hash'),
    type: searchParams.get('type'),
  })
  if (!parsed.success) {
    return NextResponse.redirect(`${origin}/?error=missing_token`)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.verifyOtp({
    type: parsed.data.type,
    token_hash: parsed.data.token_hash,
  })

  if (error || !data.session) {
    return NextResponse.redirect(`${origin}/?error=expired_link`)
  }

  const destination = await onFanLogin(supabase, data.session.user)

  return NextResponse.redirect(`${origin}${destination}`)
}
