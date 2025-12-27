// workers/freecash-old.js

export default {
  async fetch(request, env, ctx) {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Apenas POST
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    try {
      // Parse body
      const body = await request.json();
      const { event_name, ttclid, user_agent, page_url, referrer_url } = body;

      // Validações
      if (!ttclid) {
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'ttclid obrigatório' 
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      if (!env.TIKTOK_ACCESS_TOKEN_FREECASH_OLD) {
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'Token não configurado' 
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // IP real do usuário (MELHOR que Vercel!)
      const ip_address = request.headers.get('cf-connecting-ip') || '0.0.0.0';

      // Payload TikTok
      const payload = {
        pixel_code: env.TIKTOK_PIXEL_ID_FREECASH_OLD || 'D4DO8HRC77UCI3HO4RHG',
        event: event_name || 'CompleteRegistration',
        timestamp: Math.floor(Date.now() / 1000),
        context: {
          ad: { callback: ttclid },
          page: { 
            url: page_url || '', 
            referrer: referrer_url || '' 
          },
          user: { 
            external_id: '', 
            phone_number: '', 
            email: '' 
          },
          user_agent: user_agent || '',
          ip: ip_address
        },
        properties: {
          content_type: 'product',
          content_id: 'freecash-tiktok-rewards',
          value: 1.00,
          currency: 'USD'
        }
      };

      // Chama TikTok API
      const response = await fetch('https://business-api.tiktok.com/open_api/v1.3/pixel/track/', {
        method: 'POST',
        headers: {
          'Access-Token': env.TIKTOK_ACCESS_TOKEN_FREECASH_OLD,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Conversão registrada',
        tiktok_response: data
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (error) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: error.message 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
