import axios from 'axios'

const OSRM = 'http://router.project-osrm.org/route/v1/driving'

export const getRoute = async (waypoints) => {
  // waypoints: [{lat, lng}, ...]
  const coordStr = waypoints.map(({ lat, lng }) => `${lng},${lat}`).join(';')
  const response = await axios.get(`${OSRM}/${coordStr}`, {
    params: { overview: 'full', geometries: 'geojson', steps: 'false' },
  })
  const data = response.data
  if (data.code !== 'Ok') throw new Error(`OSRM error: ${data.message}`)
  const route = data.routes[0]
  const polyline = route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
  return {
    distanceMeters: route.distance,
    durationSeconds: route.duration,
    polyline,
  }
}
