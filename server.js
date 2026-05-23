import { createClient } from '../../../../lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/subscribers — list all subscribers for this shop
export async function GET() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('subscribers')
    .select(`
      *,
      plan:plans(id, name, price),
      vehicles(*),
      benefit_usage(*),
      payments(*)
    `)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST /api/subscribers — create a new subscriber
export async function POST(request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: shop } = await supabase.from('shops').select('id').eq('user_id', user.id).single()

  const body = await request.json()
  const { name, email, phone, planId, status, vehicles } = body

  // Get plan price for first payment
  const { data: plan } = await supabase.from('plans').select('price').eq('id', planId).single()

  const renewsAt = new Date()
  renewsAt.setMonth(renewsAt.getMonth() + 1)

  const { data: subscriber, error } = await supabase
    .from('subscribers')
    .insert({
      shop_id: shop.id,
      plan_id: planId,
      member_num: '',          // trigger will auto-fill
      name, email, phone,
      status: status || 'active',
      renews_at: renewsAt.toISOString(),
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Insert vehicles
  if (vehicles?.length) {
    await supabase.from('vehicles').insert(
      vehicles.map((v, i) => ({ ...v, subscriber_id: subscriber.id, is_primary: i === 0 }))
    )
  }

  // Record first payment
  if (plan?.price) {
    await supabase.from('payments').insert({
      shop_id: shop.id,
      subscriber_id: subscriber.id,
      amount: plan.price,
      status: 'paid',
      method: 'Card •••• 4242',
      note: 'Initial subscription',
    })
  }

  return NextResponse.json(subscriber, { status: 201 })
}
