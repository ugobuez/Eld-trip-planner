import math
import time
import requests
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import TripInputSerializer
from .hos_calculator import calculate_trip
from .mongo_client import save_trip


NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
OSRM_URL = 'http://router.project-osrm.org/route/v1/driving'
USER_AGENT = 'ELD-TripPlanner/1.0 (ugochukwu@assessment.com)'

# Fallback geocodes for common US cities (used when Nominatim is unavailable)
CITY_FALLBACK = {
    'chicago': (41.8781, -87.6298, 'Chicago, IL, USA'),
    'chicago, il': (41.8781, -87.6298, 'Chicago, IL, USA'),
    'new york': (40.7128, -74.006, 'New York, NY, USA'),
    'new york, ny': (40.7128, -74.006, 'New York, NY, USA'),
    'los angeles': (34.0549, -118.2426, 'Los Angeles, CA, USA'),
    'los angeles, ca': (34.0549, -118.2426, 'Los Angeles, CA, USA'),
    'houston': (29.7604, -95.3698, 'Houston, TX, USA'),
    'houston, tx': (29.7604, -95.3698, 'Houston, TX, USA'),
    'phoenix': (33.4484, -112.074, 'Phoenix, AZ, USA'),
    'phoenix, az': (33.4484, -112.074, 'Phoenix, AZ, USA'),
    'philadelphia': (39.9526, -75.1652, 'Philadelphia, PA, USA'),
    'philadelphia, pa': (39.9526, -75.1652, 'Philadelphia, PA, USA'),
    'san antonio': (29.4241, -98.4936, 'San Antonio, TX, USA'),
    'san antonio, tx': (29.4241, -98.4936, 'San Antonio, TX, USA'),
    'san diego': (32.7157, -117.1611, 'San Diego, CA, USA'),
    'san diego, ca': (32.7157, -117.1611, 'San Diego, CA, USA'),
    'dallas': (32.7767, -96.797, 'Dallas, TX, USA'),
    'dallas, tx': (32.7767, -96.797, 'Dallas, TX, USA'),
    'san jose': (37.3382, -121.8863, 'San Jose, CA, USA'),
    'san jose, ca': (37.3382, -121.8863, 'San Jose, CA, USA'),
    'austin': (30.2672, -97.7431, 'Austin, TX, USA'),
    'austin, tx': (30.2672, -97.7431, 'Austin, TX, USA'),
    'jacksonville': (30.3322, -81.6557, 'Jacksonville, FL, USA'),
    'jacksonville, fl': (30.3322, -81.6557, 'Jacksonville, FL, USA'),
    'fort worth': (32.7555, -97.3308, 'Fort Worth, TX, USA'),
    'fort worth, tx': (32.7555, -97.3308, 'Fort Worth, TX, USA'),
    'columbus': (39.9612, -82.9988, 'Columbus, OH, USA'),
    'columbus, oh': (39.9612, -82.9988, 'Columbus, OH, USA'),
    'charlotte': (35.2271, -80.8431, 'Charlotte, NC, USA'),
    'charlotte, nc': (35.2271, -80.8431, 'Charlotte, NC, USA'),
    'indianapolis': (39.7684, -86.1581, 'Indianapolis, IN, USA'),
    'indianapolis, in': (39.7684, -86.1581, 'Indianapolis, IN, USA'),
    'san francisco': (37.7749, -122.4194, 'San Francisco, CA, USA'),
    'san francisco, ca': (37.7749, -122.4194, 'San Francisco, CA, USA'),
    'seattle': (47.6062, -122.3321, 'Seattle, WA, USA'),
    'seattle, wa': (47.6062, -122.3321, 'Seattle, WA, USA'),
    'denver': (39.7392, -104.9903, 'Denver, CO, USA'),
    'denver, co': (39.7392, -104.9903, 'Denver, CO, USA'),
    'nashville': (36.1627, -86.7816, 'Nashville, TN, USA'),
    'nashville, tn': (36.1627, -86.7816, 'Nashville, TN, USA'),
    'oklahoma city': (35.4676, -97.5164, 'Oklahoma City, OK, USA'),
    'oklahoma city, ok': (35.4676, -97.5164, 'Oklahoma City, OK, USA'),
    'el paso': (31.7619, -106.485, 'El Paso, TX, USA'),
    'el paso, tx': (31.7619, -106.485, 'El Paso, TX, USA'),
    'washington': (38.9072, -77.0369, 'Washington, DC, USA'),
    'washington, dc': (38.9072, -77.0369, 'Washington, DC, USA'),
    'boston': (42.3601, -71.0589, 'Boston, MA, USA'),
    'boston, ma': (42.3601, -71.0589, 'Boston, MA, USA'),
    'las vegas': (36.1699, -115.1398, 'Las Vegas, NV, USA'),
    'las vegas, nv': (36.1699, -115.1398, 'Las Vegas, NV, USA'),
    'memphis': (35.1495, -90.0490, 'Memphis, TN, USA'),
    'memphis, tn': (35.1495, -90.0490, 'Memphis, TN, USA'),
    'louisville': (38.2527, -85.7585, 'Louisville, KY, USA'),
    'louisville, ky': (38.2527, -85.7585, 'Louisville, KY, USA'),
    'baltimore': (39.2904, -76.6122, 'Baltimore, MD, USA'),
    'baltimore, md': (39.2904, -76.6122, 'Baltimore, MD, USA'),
    'milwaukee': (43.0389, -87.9065, 'Milwaukee, WI, USA'),
    'milwaukee, wi': (43.0389, -87.9065, 'Milwaukee, WI, USA'),
    'albuquerque': (35.0844, -106.6504, 'Albuquerque, NM, USA'),
    'albuquerque, nm': (35.0844, -106.6504, 'Albuquerque, NM, USA'),
    'tucson': (32.2226, -110.9747, 'Tucson, AZ, USA'),
    'tucson, az': (32.2226, -110.9747, 'Tucson, AZ, USA'),
    'fresno': (36.7378, -119.7871, 'Fresno, CA, USA'),
    'fresno, ca': (36.7378, -119.7871, 'Fresno, CA, USA'),
    'sacramento': (38.5816, -121.4944, 'Sacramento, CA, USA'),
    'sacramento, ca': (38.5816, -121.4944, 'Sacramento, CA, USA'),
    'atlanta': (33.7490, -84.3880, 'Atlanta, GA, USA'),
    'atlanta, ga': (33.7490, -84.3880, 'Atlanta, GA, USA'),
    'kansas city': (39.0997, -94.5786, 'Kansas City, MO, USA'),
    'kansas city, mo': (39.0997, -94.5786, 'Kansas City, MO, USA'),
    'minneapolis': (44.9778, -93.2650, 'Minneapolis, MN, USA'),
    'minneapolis, mn': (44.9778, -93.2650, 'Minneapolis, MN, USA'),
    'miami': (25.7617, -80.1918, 'Miami, FL, USA'),
    'miami, fl': (25.7617, -80.1918, 'Miami, FL, USA'),
    'portland': (45.5051, -122.6750, 'Portland, OR, USA'),
    'portland, or': (45.5051, -122.6750, 'Portland, OR, USA'),
    'st. louis': (38.6270, -90.1994, 'St. Louis, MO, USA'),
    'st. louis, mo': (38.6270, -90.1994, 'St. Louis, MO, USA'),
    'st louis': (38.6270, -90.1994, 'St. Louis, MO, USA'),
    'st louis, mo': (38.6270, -90.1994, 'St. Louis, MO, USA'),
    'pittsburgh': (40.4406, -79.9959, 'Pittsburgh, PA, USA'),
    'pittsburgh, pa': (40.4406, -79.9959, 'Pittsburgh, PA, USA'),
    'cincinnati': (39.1031, -84.5120, 'Cincinnati, OH, USA'),
    'cincinnati, oh': (39.1031, -84.5120, 'Cincinnati, OH, USA'),
}


def _fallback_geocode(location: str) -> dict | None:
    key = location.strip().lower()
    if key in CITY_FALLBACK:
        lat, lng, name = CITY_FALLBACK[key]
        return {'lat': lat, 'lng': lng, 'display_name': name}
    return None


def _haversine_km(lat1, lng1, lat2, lng2):
    """Approximate distance between two lat/lng points in km."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def geocode(location: str) -> dict:
    """Geocode via Nominatim; fall back to built-in city dictionary."""
    # Try fallback first to avoid network dependency
    fb = _fallback_geocode(location)
    if fb:
        return fb

    params = {'q': location, 'format': 'json', 'limit': 1}
    headers = {'User-Agent': USER_AGENT}
    try:
        resp = requests.get(NOMINATIM_URL, params=params, headers=headers, timeout=10)
        resp.raise_for_status()
        results = resp.json()
        if results:
            r = results[0]
            return {'lat': float(r['lat']), 'lng': float(r['lon']), 'display_name': r.get('display_name', location)}
    except Exception:
        pass

    raise ValueError(
        f'Location not found: "{location}". Try a format like "Chicago, IL" or "Los Angeles, CA".'
    )


def _build_simple_polyline(points):
    """Build a simple straight-line polyline through a list of {lat, lng} dicts."""
    result = []
    if len(points) < 2:
        return [[p['lat'], p['lng']] for p in points]
    # Interpolate 20 points between each waypoint pair for a smoother line
    for i in range(len(points) - 1):
        a, b = points[i], points[i + 1]
        for t in range(20):
            frac = t / 20
            result.append([a['lat'] + (b['lat'] - a['lat']) * frac, a['lng'] + (b['lng'] - a['lng']) * frac])
    result.append([points[-1]['lat'], points[-1]['lng']])
    return result


def get_osrm_route(coords: list) -> dict:
    """
    Get driving route from OSRM.
    Falls back to haversine distance estimate if OSRM is unreachable.
    coords: list of (lng, lat) tuples
    """
    try:
        coord_str = ';'.join(f'{lng},{lat}' for lng, lat in coords)
        url = f'{OSRM_URL}/{coord_str}'
        params = {'overview': 'full', 'geometries': 'geojson', 'steps': 'false'}
        resp = requests.get(url, params=params, timeout=15)
        resp.raise_for_status()
        data = resp.json()
        if data.get('code') == 'Ok':
            route = data['routes'][0]
            geojson_coords = route['geometry']['coordinates']
            polyline = [[lat, lng] for lng, lat in geojson_coords]
            return {
                'distance_meters': route['distance'],
                'duration_seconds': route['duration'],
                'polyline': polyline,
            }
    except Exception:
        pass

    # Fallback: compute haversine distances and build simple polyline
    total_km = 0
    points = [{'lat': lat, 'lng': lng} for lng, lat in coords]
    for i in range(len(coords) - 1):
        lng1, lat1 = coords[i]
        lng2, lat2 = coords[i + 1]
        total_km += _haversine_km(lat1, lng1, lat2, lng2)

    total_meters = total_km * 1000
    # Assume 60 mph average
    duration_seconds = (total_km / 96.56) * 3600  # 96.56 km/h = 60 mph

    return {
        'distance_meters': total_meters,
        'duration_seconds': duration_seconds,
        'polyline': _build_simple_polyline(points),
    }


class TripCalculateView(APIView):
    def post(self, request):
        serializer = TripInputSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        # --- Geocode all 3 locations ---
        try:
            current_geo = geocode(data['current_location'])
            time.sleep(0.5)
            pickup_geo = geocode(data['pickup_location'])
            time.sleep(0.5)
            dropoff_geo = geocode(data['dropoff_location'])
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_422_UNPROCESSABLE_ENTITY)

        # --- Get OSRM route (current -> pickup -> dropoff) ---
        osrm = get_osrm_route([
            (current_geo['lng'], current_geo['lat']),
            (pickup_geo['lng'], pickup_geo['lat']),
            (dropoff_geo['lng'], dropoff_geo['lat']),
        ])

        # --- HOS calculation ---
        result = calculate_trip(
            total_distance_meters=osrm['distance_meters'],
            total_drive_seconds=osrm['duration_seconds'],
            pickup_lat=pickup_geo['lat'],
            pickup_lng=pickup_geo['lng'],
            dropoff_lat=dropoff_geo['lat'],
            dropoff_lng=dropoff_geo['lng'],
            current_lat=current_geo['lat'],
            current_lng=current_geo['lng'],
            cycle_used_hours=data['cycle_used_hours'],
            route_polyline=osrm['polyline'],
            current_location_name=current_geo['display_name'],
            pickup_location_name=pickup_geo['display_name'],
            dropoff_location_name=dropoff_geo['display_name'],
        )

        # --- Persist to MongoDB (best-effort) ---
        inputs = {
            'current_location': data['current_location'],
            'pickup_location': data['pickup_location'],
            'dropoff_location': data['dropoff_location'],
            'cycle_used_hours': data['cycle_used_hours'],
        }
        result['trip_id'] = save_trip(inputs, result)

        return Response(result, status=status.HTTP_200_OK)


class HealthView(APIView):
    def get(self, request):
        return Response({'status': 'ok'}, status=status.HTTP_200_OK)
