// Supabase Edge Function: send-couple-push
// Ücretsiz Supabase Free Tier + Expo Push / Firebase Spark FCMv1 üzerinden
// partnerin kilit ekranına yüksek öncelikli (ikimiz-urgent) bildirim gönderir.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface PushRequestBody {
  coupleId: string;
  senderRole: 'partner_a' | 'partner_b';
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const payload = (await req.json()) as PushRequestBody;
    const { coupleId, senderRole, title, body, data } = payload;

    if (!coupleId || !title || !body) {
      return new Response(JSON.stringify({ error: 'coupleId, title and body are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const { data: senderProfile } = await adminClient
      .from('profiles')
      .select('id')
      .eq('couple_id', coupleId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!senderProfile) {
      return new Response(JSON.stringify({ error: 'Caller is not a member of this couple' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const targetRole = senderRole === 'partner_a' ? 'partner_b' : 'partner_a';
    const { data: partnerProfile } = await adminClient
      .from('profiles')
      .select('fcm_token, name')
      .eq('couple_id', coupleId)
      .eq('role', targetRole)
      .maybeSingle();

    const token = partnerProfile?.fcm_token;
    if (!token || (!token.startsWith('ExponentPushToken[') && !token.startsWith('ExpoPushToken['))) {
      return new Response(
        JSON.stringify({ sent: false, reason: 'Partner push token unavailable or not registered' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const expoResponse = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: token,
        title,
        body,
        sound: 'default',
        priority: 'high',
        ttl: 3600,
        channelId: 'ikimiz-urgent',
        data: data ?? {},
      }),
    });

    const expoResult = await expoResponse.json();
    const ticket = Array.isArray(expoResult?.data) ? expoResult.data[0] : expoResult?.data;
    const errorMsg =
      expoResult?.errors?.[0]?.message ??
      (ticket?.status === 'error' ? ticket?.details?.error ?? ticket?.message : undefined);

    if (!expoResponse.ok || errorMsg) {
      return new Response(
        JSON.stringify({ sent: false, reason: errorMsg ?? `HTTP ${expoResponse.status}`, expoResult }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify({ sent: true, expoResult }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
