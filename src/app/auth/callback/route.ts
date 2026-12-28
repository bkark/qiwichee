import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { onFanLogin } from '@/lib/modules/atelier/onFanLogin'

const CallbackParams = z.object({
  code: z.string().min(1),
})

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  const parsed = CallbackParams.safeParse({ code: searchParams.get('code') })
  if (!parsed.success) {
    return NextResponse.redirect(`${origin}/?error=missing_code`)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(parsed.data.code)

  if (error || !data.session) {
    return NextResponse.redirect(`${origin}/?error=expired_link`)
  }

  const destination = await onFanLogin(supabase, data.session.user)

  return NextResponse.redirect(`${origin}${destination}`)
}
