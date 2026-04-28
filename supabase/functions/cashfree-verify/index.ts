import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface VerifyRequest {
  orderId: string
  merchantOrderId?: string
}

async function createOrGetUser(supabase: any, phone: string, merchantOrderId: string) {
  const normalizedPhone = phone.replace(/\s+/g, '')

  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('phone', normalizedPhone)
    .single()

  if (existingProfile) {
    return existingProfile.id
  }

  const { data: newProfile, error } = await supabase
    .from('profiles')
    .insert({
      phone: normalizedPhone,
      display_name: `User_${merchantOrderId.slice(-6)}`,
    })
    .select('id')
    .single()

  if (error) {
    console.error('Error creating profile:', error)
    throw error
  }

  return newProfile.id
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    })
  }

  try {
    const { orderId, merchantOrderId }: VerifyRequest = await req.json()

    const orderIdentifier = orderId || merchantOrderId

    if (!orderIdentifier) {
      return new Response(
        JSON.stringify({ status: 'ERROR', error: 'Missing orderId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const appId = Deno.env.get('CASHFREE_APP_ID')!
    const secretKey = Deno.env.get('CASHFREE_SECRET_KEY')!
    const env = Deno.env.get('CASHFREE_ENVIRONMENT') || 'sandbox'
    const baseUrl = env === 'production' ? 'https://api.cashfree.com/pg/orders' : 'https://sandbox.cashfree.com/pg/orders'

    const response = await fetch(`${baseUrl}/${orderIdentifier}`, {
      method: 'GET',
      headers: {
        'x-client-id': appId,
        'x-client-secret': secretKey,
        'x-api-version': '2023-08-01',
        'accept': 'application/json',
      },
    })

    const data = await response.json()

    let status: 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'PENDING' = 'PENDING'

    if (data.order_status === 'PAID') {
      status = 'COMPLETED'

      const phone = data.customer_details?.customer_phone
      let userId: string | null = null
      
      if (phone && phone !== '9999999999') {
        try {
          userId = await createOrGetUser(supabase, phone, orderIdentifier)
        } catch (err) {
          console.error('User creation error:', err)
        }
      }

      const updateData: any = {
        status: 'active',
        purchased_at: new Date().toISOString(),
        razorpay_payment_id: data.cf_order_id ? String(data.cf_order_id) : orderIdentifier,
      }

      if (userId) {
        updateData.user_id = userId
        updateData.phone = phone
      }

      const { error: subError } = await supabase
        .from('subscriptions')
        .update(updateData)
        .eq('razorpay_order_id', orderIdentifier)

      if (subError) {
        console.error('Subscription update error:', subError)
      }

    } else if (data.order_status === 'ACTIVE') {
      status = 'PENDING'
    } else if (data.order_status === 'EXPIRED' || data.order_status === 'FAILED') {
      status = 'FAILED'

      await supabase.from('subscriptions').update({
        status: 'cancelled',
      }).eq('razorpay_order_id', orderIdentifier)
    }

    return new Response(
      JSON.stringify({ status, state: data.order_status }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ status: 'PENDING', error: error instanceof Error ? error.message : 'Verification error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
