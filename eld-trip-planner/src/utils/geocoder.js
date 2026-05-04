import axios from 'axios'

const NOMINATIM = 'https://nominatim.openstreetmap.org/search'

export const geocodeLocation = async (query) => {
  const response = await axios.get(NOMINATIM, {
    params: { q: query, format: 'json', limit: 1 },
    headers: { 'User-Agent': 'ELD-TripPlanner/1.0' },
  })
  const results = response.data
  if (!results.length) throw new Error(`Location not found: ${query}`)
  const { lat, lon, display_name } = results[0]
  return { lat: parseFloat(lat), lng: parseFloat(lon), display_name }
}
