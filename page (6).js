import { createClient } from '../../../../lib/supabase/server'
import { NextResponse } from 'next/server'

// POST /api/checkin — log a benefit use
export async function POST(request) {
  const supabase = createClient()
  const { subscriberId, benefitId, vehicleId, usedBy, notes } = await request.json()

  const { data, error } = await supabase
    .from('benefit_usage')
    .insert({ subscriber_id: subscriberId, benefit_id: benefitId, vehicle_id: vehicleId, used_by: usedBy, notes })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
