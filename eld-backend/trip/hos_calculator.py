"""
HOS (Hours of Service) Trip Calculator — Property-carrying driver, 70hr/8-day cycle.

Rules implemented:
- Max 11 hrs driving per shift
- Max 14-hr on-duty window per shift
- 10 consecutive hours off-duty required before next shift
- 30-min break required after every 8 cumulative driving hours
- 70-hr/8-day rolling cycle limit (input: cycle_used_hours)
- Fueling stop every ~1,000 miles (30 min on-duty not driving)
- 1 hr pickup (on-duty not driving)
- 1 hr dropoff (on-duty not driving)
"""

from datetime import datetime, timedelta, timezone
from math import ceil
from typing import List, Dict, Any

METERS_PER_MILE = 1609.344
MAX_DRIVE_PER_SHIFT = 11.0       # hours
MAX_ONDUTY_WINDOW = 14.0         # hours
REST_REQUIRED = 10.0             # hours off-duty between shifts
BREAK_TRIGGER = 8.0              # cumulative driving before mandatory 30-min break
BREAK_DURATION = 0.5             # 30 minutes
FUEL_INTERVAL_MILES = 1000.0
FUEL_STOP_DURATION = 0.5         # 30 minutes
PICKUP_DURATION = 1.0
DROPOFF_DURATION = 1.0
CYCLE_LIMIT = 70.0


def _fmt_time(dt: datetime) -> str:
    return dt.strftime('%Y-%m-%dT%H:%M:%S')


def _meters_to_miles(m: float) -> float:
    return m / METERS_PER_MILE


def calculate_trip(
    total_distance_meters: float,
    total_drive_seconds: float,
    pickup_lat: float,
    pickup_lng: float,
    dropoff_lat: float,
    dropoff_lng: float,
    current_lat: float,
    current_lng: float,
    cycle_used_hours: float,
    route_polyline: List[List[float]],
    current_location_name: str,
    pickup_location_name: str,
    dropoff_location_name: str,
) -> Dict[str, Any]:
    """
    Build a complete ELD trip plan.
    Returns: { stops, daily_logs, summary, route_polyline, cycle_warning }
    """
    total_miles = _meters_to_miles(total_distance_meters)
    total_drive_hours = total_drive_seconds / 3600.0

    # Approximate mph from OSRM
    avg_mph = total_miles / total_drive_hours if total_drive_hours > 0 else 55.0

    # Start time: midnight today UTC (clean starting point)
    trip_start = datetime.now(tz=timezone.utc).replace(
        hour=0, minute=0, second=0, microsecond=0
    )

    stops: List[Dict[str, Any]] = []
    segments_by_day: Dict[str, List[Dict]] = {}  # date_str -> segments

    def add_segment(day_dt: datetime, status: str, start: datetime, end: datetime):
        date_str = start.strftime('%Y-%m-%d')
        if date_str not in segments_by_day:
            segments_by_day[date_str] = []
        segments_by_day[date_str].append({
            'status': status,
            'start_time': _fmt_time(start),
            'end_time': _fmt_time(end),
        })

    def add_stop(stop_type: str, location: str, lat: float, lng: float,
                 arrival: datetime, duration_hrs: float):
        stops.append({
            'type': stop_type,
            'location': location,
            'lat': lat,
            'lng': lng,
            'arrival_time': _fmt_time(arrival),
            'duration': duration_hrs,
        })

    # ------------------------------------------------------------------ #
    # Trip state machine
    # ------------------------------------------------------------------ #
    current_time = trip_start
    miles_remaining = total_miles
    miles_since_fuel = 0.0
    cumulative_drive_today = 0.0       # for 11-hr limit
    onduty_window_start: datetime = current_time
    cumulative_drive_since_break = 0.0 # for 8-hr break rule
    cycle_hours = cycle_used_hours     # running 70-hr counter
    cycle_warning = False

    # Add start marker
    add_stop('start', current_location_name, current_lat, current_lng, current_time, 0)

    # Pickup (at pickup location, distance not yet consumed)
    add_stop('pickup', pickup_location_name, pickup_lat, pickup_lng, current_time, PICKUP_DURATION)
    add_segment(current_time, 'on_duty_not_driving', current_time,
                current_time + timedelta(hours=PICKUP_DURATION))
    current_time += timedelta(hours=PICKUP_DURATION)
    cycle_hours += PICKUP_DURATION

    def check_cycle_warning():
        nonlocal cycle_warning
        if cycle_hours >= CYCLE_LIMIT * 0.9:
            cycle_warning = True

    check_cycle_warning()

    # Ratio of miles covered (roughly, pickup is at start)
    # We track fuel stops along the whole route
    while miles_remaining > 0:
        # Check cycle limit
        if cycle_hours >= CYCLE_LIMIT:
            cycle_warning = True
            break  # can't drive further legally

        # How far can we drive in this shift before hitting 11-hr drive limit?
        drive_hours_available = MAX_DRIVE_PER_SHIFT - cumulative_drive_today

        # How much of the 14-hr window is left for driving (accounting for onduty time)?
        onduty_elapsed = (current_time - onduty_window_start).total_seconds() / 3600.0
        window_drive_available = max(0, MAX_ONDUTY_WINDOW - onduty_elapsed)
        drive_hours_available = min(drive_hours_available, window_drive_available)

        # Check if 30-min break is needed before driving more
        if cumulative_drive_since_break >= BREAK_TRIGGER:
            # Take 30-min break
            break_end = current_time + timedelta(hours=BREAK_DURATION)
            add_stop('break', 'Roadside Break', current_lat, current_lng, current_time, BREAK_DURATION)
            add_segment(current_time, 'off_duty', current_time, break_end)
            current_time = break_end
            cumulative_drive_since_break = 0.0
            # This counts against the 14-hr window but not driving hours
            onduty_elapsed = (current_time - onduty_window_start).total_seconds() / 3600.0
            window_drive_available = max(0, MAX_ONDUTY_WINDOW - onduty_elapsed)
            drive_hours_available = min(MAX_DRIVE_PER_SHIFT - cumulative_drive_today, window_drive_available)

        if drive_hours_available <= 0:
            # Need a rest period
            rest_start = current_time
            rest_end = current_time + timedelta(hours=REST_REQUIRED)
            add_stop('rest', 'Rest Stop', current_lat, current_lng, rest_start, REST_REQUIRED)
            add_segment(rest_start, 'off_duty', rest_start, rest_end)
            current_time = rest_end
            cumulative_drive_today = 0.0
            onduty_window_start = current_time
            cumulative_drive_since_break = 0.0
            cycle_hours += REST_REQUIRED  # off-duty still consumes calendar time but not cycle hours
            # Actually off-duty doesn't count toward 70-hr; fix:
            # (remove that line — off-duty does NOT count toward 70-hr on-duty limit)
            cycle_hours -= REST_REQUIRED  # revert
            check_cycle_warning()
            continue

        # How far until next fuel stop?
        miles_to_fuel = FUEL_INTERVAL_MILES - miles_since_fuel
        # How many miles can we drive in available drive time?
        miles_driveable = drive_hours_available * avg_mph

        # How far until break threshold?
        hours_to_break = BREAK_TRIGGER - cumulative_drive_since_break
        miles_to_break = hours_to_break * avg_mph

        # Determine next milestone
        drive_segment_miles = min(miles_remaining, miles_driveable, miles_to_fuel, miles_to_break)
        if drive_segment_miles <= 0:
            drive_segment_miles = min(miles_remaining, 0.1)

        drive_segment_hours = drive_segment_miles / avg_mph

        # Drive the segment
        seg_start = current_time
        seg_end = current_time + timedelta(hours=drive_segment_hours)
        add_segment(seg_start, 'driving', seg_start, seg_end)
        current_time = seg_end
        miles_remaining -= drive_segment_miles
        miles_since_fuel += drive_segment_miles
        cumulative_drive_today += drive_segment_hours
        cumulative_drive_since_break += drive_segment_hours
        cycle_hours += drive_segment_hours
        # Advance current position proportionally on route (approximate)
        current_lat = pickup_lat + (dropoff_lat - pickup_lat) * (
            1 - miles_remaining / total_miles
        )
        current_lng = pickup_lng + (dropoff_lng - pickup_lng) * (
            1 - miles_remaining / total_miles
        )
        check_cycle_warning()

        # Fuel stop check
        if miles_since_fuel >= FUEL_INTERVAL_MILES - 0.1 and miles_remaining > 0:
            fuel_end = current_time + timedelta(hours=FUEL_STOP_DURATION)
            add_stop('fuel', 'Fuel Stop', current_lat, current_lng, current_time, FUEL_STOP_DURATION)
            add_segment(current_time, 'on_duty_not_driving', current_time, fuel_end)
            current_time = fuel_end
            miles_since_fuel = 0.0
            cycle_hours += FUEL_STOP_DURATION
            check_cycle_warning()

    # Dropoff
    add_stop('dropoff', dropoff_location_name, dropoff_lat, dropoff_lng, current_time, DROPOFF_DURATION)
    add_segment(current_time, 'on_duty_not_driving', current_time,
                current_time + timedelta(hours=DROPOFF_DURATION))
    current_time += timedelta(hours=DROPOFF_DURATION)
    cycle_hours += DROPOFF_DURATION

    # ------------------------------------------------------------------ #
    # Build daily_logs from segments
    # ------------------------------------------------------------------ #
    # Fill gaps in each day with off_duty
    all_dates = sorted(segments_by_day.keys())
    if not all_dates:
        all_dates = [trip_start.strftime('%Y-%m-%d')]

    daily_logs = []
    for date_str in all_dates:
        day_start = datetime.fromisoformat(f'{date_str}T00:00:00').replace(tzinfo=timezone.utc)
        day_end = day_start + timedelta(hours=24)
        raw_segs = sorted(segments_by_day.get(date_str, []), key=lambda s: s['start_time'])

        filled: List[Dict] = []
        cursor = day_start

        for seg in raw_segs:
            s = datetime.fromisoformat(seg['start_time']).replace(tzinfo=timezone.utc)
            e = datetime.fromisoformat(seg['end_time']).replace(tzinfo=timezone.utc)
            # Clamp to day boundaries
            s = max(s, day_start)
            e = min(e, day_end)
            if s > cursor:
                filled.append({'status': 'off_duty',
                               'start_time': _fmt_time(cursor),
                               'end_time': _fmt_time(s)})
            if e > s:
                filled.append({'status': seg['status'],
                               'start_time': _fmt_time(s),
                               'end_time': _fmt_time(e)})
            cursor = e

        # Fill tail
        if cursor < day_end:
            filled.append({'status': 'off_duty',
                           'start_time': _fmt_time(cursor),
                           'end_time': _fmt_time(day_end)})

        # Merge adjacent same-status segments
        merged = []
        for seg in filled:
            if merged and merged[-1]['status'] == seg['status'] and merged[-1]['end_time'] == seg['start_time']:
                merged[-1]['end_time'] = seg['end_time']
            else:
                merged.append(dict(seg))

        daily_logs.append({'date': date_str, 'segments': merged})

    # ------------------------------------------------------------------ #
    # Summary
    # ------------------------------------------------------------------ #
    total_days = len(daily_logs)
    stop_counts = {}
    for s in stops:
        stop_counts[s['type']] = stop_counts.get(s['type'], 0) + 1

    summary = {
        'total_miles': round(total_miles, 1),
        'total_days': total_days,
        'total_stops': len(stops),
        'stop_breakdown': stop_counts,
        'cycle_remaining': round(max(0, CYCLE_LIMIT - cycle_hours), 2),
    }

    return {
        'route_polyline': route_polyline,
        'stops': stops,
        'daily_logs': daily_logs,
        'summary': summary,
        'cycle_warning': cycle_warning,
    }
