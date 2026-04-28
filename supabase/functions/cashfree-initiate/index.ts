import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface InitiateRequest {
  amount: number
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    })
  }

  try {
    const { amount }: InitiateRequest = await req.json()

    if (!amount) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required parameter: amount' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const callbackBaseUrl = Deno.env.get('CALLBACK_BASE_URL')!
    const merchantOrderId = `ORD${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { error: dbError } = await supabase
      .from('subscriptions')
      .insert({
        razorpay_order_id: merchantOrderId,
        amount: amount,
        status: 'pending'
      })

    if (dbError) {
      console.error('Failed to create pending subscription:', dbError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to initialize order in database' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const appId = Deno.env.get('CASHFREE_APP_ID')!
    const secretKey = Deno.env.get('CASHFREE_SECRET_KEY')!
    const env = Deno.env.get('CASHFREE_ENVIRONMENT') || 'sandbox'
    const baseUrl = env === 'production' ? 'https://api.cashfree.com/pg/orders' : 'https://sandbox.cashfree.com/pg/orders'

    const payload = {
      order_amount: amount,
      order_currency: "INR",
      order_id: merchantOrderId,
      customer_details: {
          customer_id: `cust_${merchantOrderId}`,
          customer_phone: "9999999999" // Dummy value, Cashfree checkout will capture real one
      },
      order_meta: {
          return_url: `${callbackBaseUrl}/callback?orderId={order_id}`
      }
    }

    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': appId,
        'x-client-secret': secretKey,
        'x-api-version': '2023-08-01',
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()

    if (!response.ok || !data.payment_session_id) {
      return new Response(
        JSON.stringify({ success: false, error: data.message || 'Payment initiation failed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        paymentSessionId: data.payment_session_id,
        orderId: data.order_id,
        merchantOrderId,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Internal error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
