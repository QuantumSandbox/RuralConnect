from models import *
from datetime import datetime
import math

# In-memory database
requests_db: dict[str, DeliveryRequest] = {}
vehicles_db: dict[str, Vehicle] = {}
pickups_db: dict[str, PickupPoint] = {}
allocations_db: dict[str, AllocationDecision] = {}
routes_db: dict[str, OptimizedRoute] = {}
fairness_db: dict[str, FairnessEntry] = {}
history_db: dict[str, HistoryEntry] = {}

# Scoring weights
W_SPOILAGE = 0.30
W_URGENCY = 0.25
W_VULNERABILITY = 0.20
W_FAIRNESS = 0.15
W_DISTANCE = 0.10


def calculate_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
    c = 2 * math.asin(math.sqrt(a))
    return R * c


def calculate_priority_score(req: DeliveryRequest) -> float:
    spoilage_score = 0
    if req.time_to_spoil_hours and req.time_to_spoil_hours > 0:
        spoilage_score = min(100, (48 / req.time_to_spoil_hours) * 30)

    urgency_map = {"low": 15, "medium": 40, "high": 70, "critical": 100}
    urgency_score = urgency_map.get(req.urgency, 40)

    vulnerability_score = req.vulnerability_factor * 100
    if req.is_small_producer:
        vulnerability_score = max(vulnerability_score, 60)

    fairness_score = min(100, req.skip_count * 20 + req.fairness_boost)

    total = (
        W_SPOILAGE * spoilage_score
        + W_URGENCY * urgency_score
        + W_VULNERABILITY * vulnerability_score
        + W_FAIRNESS * fairness_score
        + W_DISTANCE * 50
    )
    return round(total, 2)


def find_nearest_vehicle(req: DeliveryRequest) -> tuple[Vehicle | None, float]:
    best_vehicle = None
    best_distance = float('inf')
    for v in vehicles_db.values():
        if not v.is_available:
            continue
        if v.capacity_kg < req.weight_kg:
            continue
        dist = calculate_distance(req.pickup_lat, req.pickup_lng, v.current_lat, v.current_lng)
        if dist < best_distance:
            best_distance = dist
            best_vehicle = v
    return best_vehicle, best_distance


def find_nearest_cpp(req: DeliveryRequest) -> PickupPoint | None:
    best_cpp = None
    best_distance = float('inf')
    for cpp in pickups_db.values():
        if not cpp.is_active:
            continue
        if cpp.current_load >= cpp.capacity:
            continue
        dist = calculate_distance(req.pickup_lat, req.pickup_lng, cpp.lat, cpp.lng)
        if dist < best_distance:
            best_distance = dist
            best_cpp = cpp
    return best_cpp


def create_allocation(req: DeliveryRequest) -> AllocationDecision | None:
    vehicle, dist = find_nearest_vehicle(req)
    if not vehicle:
        return None

    cpp = find_nearest_cpp(req)

    spoilage_pts = 0
    if req.time_to_spoil_hours and req.time_to_spoil_hours > 0:
        spoilage_pts = round(min(100, (48 / req.time_to_spoil_hours) * 30), 1)

    urgency_pts = {"low": 15, "medium": 40, "high": 70, "critical": 100}.get(req.urgency, 40)
    vuln_pts = round(req.vulnerability_factor * 100, 1)
    if req.is_small_producer:
        vuln_pts = max(vuln_pts, 60)
    fairness_pts = round(min(100, req.skip_count * 20 + req.fairness_boost), 1)
    distance_penalty = round(max(0, 50 - dist * 2), 1)

    breakdown = {
        "perishability": spoilage_pts,
        "urgency": urgency_pts,
        "vulnerability": vuln_pts,
        "fairness_boost": fairness_pts,
        "distance_penalty": distance_penalty,
        "road_condition": round(vehicle.road_condition_score * 50, 1),
    }

    total = round(sum(breakdown.values()), 2)

    reason_parts = []
    if spoilage_pts > 50:
        reason_parts.append(f"high spoilage risk ({req.time_to_spoil_hours}h left)")
    if req.urgency in ["high", "critical"]:
        reason_parts.append(f"marked {req.urgency} urgency")
    if req.is_small_producer:
        reason_parts.append("small producer (vulnerability boost)")
    if req.skip_count > 0:
        reason_parts.append(f"skipped {req.skip_count} times (fairness aging)")
    if not reason_parts:
        reason_parts.append("best available match based on score")

    reason = f"Assigned to {vehicle.name}: {'; '.join(reason_parts)}"

    allocation = AllocationDecision(
        request_id=req.id,
        vehicle_id=vehicle.id,
        cpp_id=cpp.id if cpp else None,
        total_score=total,
        scoring_breakdown=breakdown,
        reason=reason,
    )

    allocations_db[allocation.id] = allocation
    req.assigned_vehicle_id = vehicle.id
    req.assigned_cpp_id = cpp.id if cpp else None
    req.priority_score = total
    req.status = "matched"
    requests_db[req.id] = req
    vehicle.is_available = False
    vehicles_db[vehicle.id] = vehicle

    return allocation


def optimize_route(req: DeliveryRequest, vehicle: Vehicle) -> OptimizedRoute:
    stops = []

    cpp = pickups_db.get(req.assigned_cpp_id) if req.assigned_cpp_id else None

    stops.append(RouteStop(
        stop_id="pickup",
        location_name=req.pickup_location,
        lat=req.pickup_lat,
        lng=req.pickup_lng,
        stop_type="pickup",
    ))

    if cpp:
        stops.append(RouteStop(
            stop_id="hub",
            location_name=cpp.name,
            lat=cpp.lat,
            lng=cpp.lng,
            stop_type="hub",
        ))

    stops.append(RouteStop(
        stop_id="drop",
        location_name=req.drop_location,
        lat=req.drop_lat,
        lng=req.drop_lng,
        stop_type="drop",
    ))

    total_dist = 0
    for i in range(len(stops) - 1):
        total_dist += calculate_distance(stops[i].lat, stops[i].lng, stops[i + 1].lat, stops[i + 1].lng)

    avg_speed = 25
    time_hours = total_dist / avg_speed
    cost = total_dist * vehicle.cost_per_km

    road_score = vehicle.road_condition_score
    spoilage_risk = "low"
    if req.time_to_spoil_hours:
        if time_hours > req.time_to_spoil_hours * 0.8:
            spoilage_risk = "critical"
        elif time_hours > req.time_to_spoil_hours * 0.5:
            spoilage_risk = "medium"
        elif time_hours > req.time_to_spoil_hours * 0.3:
            spoilage_risk = "high"

    route = OptimizedRoute(
        request_id=req.id,
        vehicle_id=vehicle.id,
        stops=stops,
        total_distance_km=round(total_dist, 2),
        estimated_time_hours=round(time_hours, 2),
        estimated_cost=round(cost, 2),
        road_quality_score=round(road_score * 100),
        spoilage_risk=spoilage_risk,
    )

    routes_db[route.id] = route
    return route
