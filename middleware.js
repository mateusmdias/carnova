import { createClient } from '../../../../lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/payments — all payments for this shop
export async function GET() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('payments')
    .select('*, subscriber:subscribers(id, name, member_num)')
    .order('paid_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST /api/payments — submit a new payment
export async function POST(request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: shop } = await supabase.from('shops').select('id').eq('user_id', user.id).single()

  const { subscriberId, amount, method, note, isManual } = await request.json()

  const { data, error } = await supabase
    .from('payments')
    .insert({
      shop_id: shop.id,
      subscriber_id: subscriberId,
      amount,
      method,
      note,
      is_manual: isManual || false,
      status: 'paid',
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Update subscriber renews_at
  const renewsAt = new Date()
  renewsAt.setMonth(renewsAt.getMonth() + 1)
  await supabase.from('subscribers').update({ renews_at: renewsAt.toISOString() }).eq('id', subscriberId)

  return NextResponse.json(data, { status: 201 })
}
