// Cloudflare Worker per il proxy con modifica User-Agent
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  const targetUrl = url.searchParams.get('url')

  // Se non viene fornito un URL target, restituisci una pagina di errore
  if (!targetUrl) {
    return new Response('Parametro URL mancante', { status: 400 })
  }

  try {
    // Effettua la richiesta al sito target con User-Agent modificato
    const modifiedRequest = new Request(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'it-IT,it;q=0.8,en-US;q=0.5,en;q=0.3',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    })

    const response = await fetch(modifiedRequest)
    
    // Ritorna la risposta con gli header CORS appropriati
    const modifiedResponse = new Response(response.body, response)
    modifiedResponse.headers.set('Access-Control-Allow-Origin', '*')
    modifiedResponse.headers.set('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS')
    modifiedResponse.headers.set('Access-Control-Allow-Headers', 'Content-Type')
    
    return modifiedResponse
  } catch (error) {
    return new Response(`Errore durante il fetch: ${error.message}`, { status: 500 })
  }
}

// Gestione delle richieste OPTIONS per CORS
addEventListener('fetch', event => {
  if (event.request.method === 'OPTIONS') {
    event.respondWith(handleOptions(event.request))
  }
})

function handleOptions(request) {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  })
}
