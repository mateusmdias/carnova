import { createClient } from '../../../../lib/supabase/server'
import { NextResponse } from 'next/server'

// PATCH /api/subscribers/[id]
export async function PATCH(request, { params }) {
  const supabase = createClient()
  const body = await request.json()

  const { error } = await supabase
    .from('subscribers')
    .update(body)
    .eq('id', params.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

// DELETE /api/subscribers/[id]
export async function DELETE(_, { params }) {
  const supabase = createClient()
  const { error } = await supabase.from('subscribers').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
