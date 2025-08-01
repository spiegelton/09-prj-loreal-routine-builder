// ===========================================================================
// CLOUDFLARE WORKER FOR L'ORÉAL ROUTINE BUILDER
// This worker handles OpenAI API requests securely without exposing API keys
// ===========================================================================

// To deploy this worker:
// 1. Create a new Cloudflare Worker at https://workers.cloudflare.com/
// 2. Copy this code into the worker
// 3. Set your OpenAI API key as an environment variable named 'OPENAI_API_KEY'
// 4. Update the CLOUDFLARE_WORKER_URL in secrets.js with your worker URL

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// CORS headers for browser requests
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request, env) {
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: CORS_HEADERS,
      });
    }

    // Only allow POST requests
    if (request.method !== 'POST') {
      return new Response('Method not allowed', {
        status: 405,
        headers: CORS_HEADERS,
      });
    }

    try {
      // Parse the request body
      const body = await request.json();
      
      if (!body.messages || !Array.isArray(body.messages)) {
        throw new Error('Invalid request: messages array is required');
      }

      // Prepare the OpenAI API request
      const openaiRequest = {
        model: 'gpt-4o',
        messages: body.messages,
        max_tokens: 500,
        temperature: 0.7,
        stream: false,
      };

      // Make request to OpenAI API
      const openaiResponse = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify(openaiRequest),
      });

      if (!openaiResponse.ok) {
        const errorText = await openaiResponse.text();
        throw new Error(`OpenAI API error: ${openaiResponse.status} - ${errorText}`);
      }

      const openaiData = await openaiResponse.json();
      
      // Extract the response content
      const response = openaiData.choices?.[0]?.message?.content || 'I apologize, but I could not generate a response.';

      // Return the response to the client
      return new Response(JSON.stringify({ 
        response,
        success: true,
        timestamp: new Date().toISOString(),
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...CORS_HEADERS,
        },
      });

    } catch (error) {
      console.error('Worker error:', error);
      
      return new Response(JSON.stringify({
        error: 'Failed to process chat request',
        message: error.message,
        success: false,
        timestamp: new Date().toISOString(),
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...CORS_HEADERS,
        },
      });
    }
  },
};

/* 
DEPLOYMENT INSTRUCTIONS:

1. Go to https://workers.cloudflare.com/ and create a new worker
2. Replace the default code with this script
3. In the worker settings, add an environment variable:
   - Variable name: OPENAI_API_KEY
   - Value: your actual OpenAI API key
4. Deploy the worker and copy the worker URL
5. Update secrets.js with your worker URL:
   CLOUDFLARE_WORKER_URL: 'https://your-worker-name.your-subdomain.workers.dev/chat'

SECURITY NOTES:
- Never expose your OpenAI API key in client-side code
- The worker runs on Cloudflare's edge network for fast responses
- CORS is configured to allow requests from any origin (adjust as needed)
- Rate limiting can be added for production use
- Consider adding authentication for enhanced security
*/
