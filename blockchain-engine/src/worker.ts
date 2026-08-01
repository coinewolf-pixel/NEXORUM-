// Cloudflare Workers Entry Point
import { ApiHandler } from './api';

const apiHandler = new ApiHandler();

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    const query = Object.fromEntries(url.searchParams);

    let body: any = null;
    if (method !== 'GET' && method !== 'HEAD') {
      try {
        const text = await request.text();
        if (text) body = JSON.parse(text);
      } catch (error) {
        // Ignore parsing errors
      }
    }

    const response = await apiHandler.handle({
      method,
      path,
      body,
      query
    });

    return new Response(JSON.stringify(response.body), {
      status: response.status,
      headers: {
        ...response.headers,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  },
  
  async scheduled(event: any): Promise<void> {
    // Handle scheduled events if needed
    console.log('Scheduled event triggered');
  }
};
