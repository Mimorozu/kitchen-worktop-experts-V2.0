// api/reviews.js
/* global process */
// Server-side proxy to the Google Places API. Keeps the API key on the server
// and caches the result, so visitors don't trigger a Google request each time.
//
// Env vars (Vercel): GOOGLE_PLACES_API_KEY, GOOGLE_PLACE_ID

const CACHE_MS = 60 * 60 * 1000
let cache = { at: 0, data: null }

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const key = process.env.GOOGLE_PLACES_API_KEY
  const placeId = process.env.GOOGLE_PLACE_ID
  if (!key || !placeId) {
    return res.status(404).json({ error: 'Reviews not configured' })
  }

  if (cache.data && Date.now() - cache.at < CACHE_MS) {
    res.setHeader('Cache-Control', 'public, max-age=3600')
    return res.status(200).json(cache.data)
  }

  try {
    const upstream = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      headers: {
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'displayName,rating,userRatingCount,reviews',
      },
    })
    if (!upstream.ok) {
      console.error('Places API error', upstream.status)
      return res.status(502).json({ error: 'Reviews unavailable' })
    }
    const place = await upstream.json()
    const data = {
      rating: place.rating ?? null,
      count: place.userRatingCount ?? 0,
      reviews: (place.reviews || [])
        .filter((r) => r.rating >= 4 && r.text?.text)
        .slice(0, 5)
        .map((r) => ({
          author: r.authorAttribution?.displayName || 'Google user',
          photo: r.authorAttribution?.photoUri || null,
          rating: r.rating,
          text: r.text.text,
          when: r.relativePublishTimeDescription || '',
        })),
    }
    cache = { at: Date.now(), data }
    res.setHeader('Cache-Control', 'public, max-age=3600')
    return res.status(200).json(data)
  } catch (error) {
    console.error('Places request failed:', error)
    return res.status(502).json({ error: 'Reviews unavailable' })
  }
}
