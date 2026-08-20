from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import *
from engine import *
from datetime import datetime, timedelta
import uuid
import random

app = FastAPI(title="RuralConnect API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def seed_data():
    # ---- vehicles: 12 covering all types ----
    vehicles_db["v1"] = Vehicle(
        id="v1", name="Tata Ace", vehicle_type="tempo", plate_number="OR08A 1234",
        driver_name="Suresh Patra", driver_phone="9876543210",
        capacity_kg=750, capacity_m3=4.5, cost_per_km=12,
        road_condition_score=0.85, current_lat=18.8135, current_lng=82.7271, rating=4.8, today_deliveries=3
    )
    vehicles_db["v2"] = Vehicle(
        id="v2", name="E-Rickshaw", vehicle_type="rickshaw", plate_number="OD12B 5678",
        driver_name="Priya Sahu", driver_phone="9876543211",
        capacity_kg=200, capacity_m3=1.5, cost_per_km=6,
        road_condition_score=0.70, current_lat=18.8200, current_lng=82.7300, rating=4.6, today_deliveries=5
    )
    vehicles_db["v3"] = Vehicle(
        id="v3", name="Mini Truck", vehicle_type="truck", plate_number="OD07C 9012",
        driver_name="Ravi Das", driver_phone="9876543212",
        capacity_kg=1500, capacity_m3=8, cost_per_km=18,
        road_condition_score=0.90, current_lat=18.8050, current_lng=82.7150, rating=4.9, today_deliveries=2
    )
    vehicles_db["v4"] = Vehicle(
        id="v4", name="Honda Activa", vehicle_type="two_wheeler", plate_number="OD15D 3456",
        driver_name="Anita Behera", driver_phone="9876543213",
        capacity_kg=12, capacity_m3=0.05, cost_per_km=3,
        road_condition_score=0.60, current_lat=18.8300, current_lng=82.7400, rating=4.3, today_deliveries=7
    )
    vehicles_db["v5"] = Vehicle(
        id="v5", name="Tempo Traveller", vehicle_type="tempo", plate_number="OR09E 7890",
        driver_name="Manoj Kumar", driver_phone="9876543214",
        capacity_kg=500, capacity_m3=3, cost_per_km=10,
        road_condition_score=0.75, current_lat=18.7950, current_lng=82.7100, rating=4.5, today_deliveries=1
    )
    vehicles_db["v6"] = Vehicle(
        id="v6", name="Bolero Pickup", vehicle_type="truck", plate_number="OR10F 1122",
        driver_name="Sunil Mahapatra", driver_phone="9876543215",
        capacity_kg=1200, capacity_m3=6.5, cost_per_km=16,
        road_condition_score=0.88, current_lat=18.8420, current_lng=82.6900, rating=4.7, today_deliveries=4, is_available=False
    )
    vehicles_db["v7"] = Vehicle(
        id="v7", name="Bajaj Auto", vehicle_type="rickshaw", plate_number="OD13G 3344",
        driver_name="Kamala Devi", driver_phone="9876543216",
        capacity_kg=180, capacity_m3=1.2, cost_per_km=5,
        road_condition_score=0.65, current_lat=18.8150, current_lng=82.7500, rating=4.4, today_deliveries=6
    )
    vehicles_db["v8"] = Vehicle(
        id="v8", name="TVS XL", vehicle_type="two_wheeler", plate_number="OD16H 5566",
        driver_name="Rahul Nayak", driver_phone="9876543217",
        capacity_kg=15, capacity_m3=0.08, cost_per_km=4,
        road_condition_score=0.62, current_lat=18.8250, current_lng=82.7050, rating=4.2, today_deliveries=8
    )
    vehicles_db["v9"] = Vehicle(
        id="v9", name="Maruti Eeco Van", vehicle_type="van", plate_number="OD11J 7788",
        driver_name="Sneha Reddy", driver_phone="9876543218",
        capacity_kg=600, capacity_m3=5, cost_per_km=14,
        road_condition_score=0.82, current_lat=18.8180, current_lng=82.7180, rating=4.8, today_deliveries=3
    )
    vehicles_db["v10"] = Vehicle(
        id="v10", name="Ashok Leyland Dost", vehicle_type="truck", plate_number="OD05K 9900",
        driver_name="Bikash Pradhan", driver_phone="9876543219",
        capacity_kg=1800, capacity_m3=9, cost_per_km=20,
        road_condition_score=0.92, current_lat=18.8400, current_lng=82.5800, rating=4.9, today_deliveries=2
    )
    vehicles_db["v11"] = Vehicle(
        id="v11", name="Piaggio Ape", vehicle_type="tempo", plate_number="OR09L 2233",
        driver_name="Gopal Soren", driver_phone="9876543220",
        capacity_kg=650, capacity_m3=3.8, cost_per_km=11,
        road_condition_score=0.78, current_lat=18.8000, current_lng=82.7350, rating=4.6, today_deliveries=3
    )
    vehicles_db["v12"] = Vehicle(
        id="v12", name="Electric Cargo Van", vehicle_type="van", plate_number="OD02M 4455",
        driver_name="Anjali Mohanty", driver_phone="9876543221",
        capacity_kg=550, capacity_m3=4.8, cost_per_km=9,
        road_condition_score=0.80, current_lat=18.8320, current_lng=82.6950, rating=4.7, today_deliveries=4, is_available=False
    )

    pickups_db["p1"] = PickupPoint(
        id="p1", name="Doddapadar Community Hub",
        address="Doddapadar, Koraput", lat=18.8100, lng=82.7200,
        operator_name="Lakshmi Devi", operator_phone="9876500001",
        capacity=50, current_load=12
    )
    pickups_db["p2"] = PickupPoint(
        id="p2", name="Jeypore Town Center",
        address="Jeypore Main Road", lat=18.8560, lng=82.5720,
        operator_name="Ramesh Sahoo", operator_phone="9876500002",
        capacity=80, current_load=35
    )
    pickups_db["p3"] = PickupPoint(
        id="p3", name="Semiliguda Store Point",
        address="Semiliguda Bazaar", lat=18.7800, lng=82.7800,
        operator_name="Sita Patel", operator_phone="9876500003",
        capacity=30, current_load=8
    )
    pickups_db["p4"] = PickupPoint(
        id="p4", name="Laxmipur Panchayat Hub",
        address="Laxmipur Village", lat=18.8700, lng=82.6500,
        operator_name="Ganesh Warli", operator_phone="9876500004",
        capacity=40, current_load=20
    )

    now = datetime.now()

    reqs = [
        # ---- pending (7) ----
        DeliveryRequest(
            id="r1", item_name="Tomato Batch", category="produce", weight_kg=15,
            urgency=UrgencyLevel.HIGH, time_to_spoil_hours=18,
            pickup_location="Koraput Farm", pickup_lat=18.8135, pickup_lng=82.7271,
            drop_location="Jeypore Market", drop_lat=18.8560, drop_lng=82.5720,
            requester_name="Rajesh Kumar", requester_phone="9876510001",
            is_small_producer=True, vulnerability_factor=0.8, skip_count=3,
            created_at=now - timedelta(hours=2), updated_at=now - timedelta(hours=2)
        ),
        DeliveryRequest(
            id="r2", item_name="Insulin Vials", category="medicine", weight_kg=0.5,
            urgency=UrgencyLevel.CRITICAL, time_to_spoil_hours=72,
            pickup_location="Koraput PHC", pickup_lat=18.8200, pickup_lng=82.7300,
            drop_location="Semiliguda Clinic", drop_lat=18.7800, drop_lng=82.7800,
            requester_name="Dr. Anita Sahu", requester_phone="9876510002",
            is_small_producer=False, vulnerability_factor=0.5, skip_count=0,
            created_at=now - timedelta(hours=5), updated_at=now - timedelta(hours=5)
        ),
        DeliveryRequest(
            id="r3", item_name="Rice Bags (10)", category="general", weight_kg=100,
            urgency=UrgencyLevel.LOW, time_to_spoil_hours=None,
            pickup_location="Jeypore Warehouse", pickup_lat=18.8560, pickup_lng=82.5720,
            drop_location="Laxmipur Village", drop_lat=18.8700, drop_lng=82.6500,
            requester_name="Ganesh Warli", requester_phone="9876510003",
            is_small_producer=True, vulnerability_factor=0.9, skip_count=5,
            created_at=now - timedelta(hours=8), updated_at=now - timedelta(hours=8)
        ),
        DeliveryRequest(
            id="r4", item_name="Fresh Fish (5kg)", category="perishable", weight_kg=5,
            urgency=UrgencyLevel.CRITICAL, time_to_spoil_hours=8,
            pickup_location="Jeypore Lake", pickup_lat=18.8560, pickup_lng=82.5720,
            drop_location="Koraput Town", drop_lat=18.8135, drop_lng=82.7271,
            requester_name="Subhash Meher", requester_phone="9876510004",
            is_small_producer=True, vulnerability_factor=0.7, skip_count=2,
            created_at=now - timedelta(hours=1), updated_at=now - timedelta(hours=1)
        ),
        DeliveryRequest(
            id="r5", item_name="Paracetamol Stock", category="medicine", weight_kg=2,
            urgency=UrgencyLevel.HIGH, time_to_spoil_hours=500,
            pickup_location="District Hospital", pickup_lat=18.8050, pickup_lng=82.7150,
            drop_location="Semiliguda PHC", drop_lat=18.7800, drop_lng=82.7800,
            requester_name="Nurse Kamala", requester_phone="9876510005",
            is_small_producer=False, vulnerability_factor=0.4, skip_count=1,
            created_at=now - timedelta(hours=3), updated_at=now - timedelta(hours=3)
        ),
        DeliveryRequest(
            id="r6", item_name="Mango Crate", category="produce", weight_kg=25,
            urgency=UrgencyLevel.MEDIUM, time_to_spoil_hours=36,
            pickup_location="Laxmipur Orchard", pickup_lat=18.8700, pickup_lng=82.6500,
            drop_location="Jeypore Market", drop_lat=18.8560, drop_lng=82.5720,
            requester_name="Sita Patel", requester_phone="9876510006",
            is_small_producer=True, vulnerability_factor=0.85, skip_count=4,
            created_at=now - timedelta(hours=6), updated_at=now - timedelta(hours=6)
        ),
        DeliveryRequest(
            id="r7", item_name="Blankets (20)", category="general", weight_kg=40,
            urgency=UrgencyLevel.MEDIUM, time_to_spoil_hours=None,
            pickup_location="Relief Warehouse", pickup_lat=18.8200, pickup_lng=82.7300,
            drop_location="Doddapadar Village", drop_lat=18.8100, drop_lng=82.7200,
            requester_name="Lakshmi Devi", requester_phone="9876510007",
            is_small_producer=False, vulnerability_factor=0.6, skip_count=0,
            created_at=now - timedelta(hours=4), updated_at=now - timedelta(hours=4)
        ),
        # ---- in_transit (5) ----
        DeliveryRequest(
            id="r8", item_name="Cotton Bale (80kg)", category="general", weight_kg=80,
            urgency=UrgencyLevel.MEDIUM, time_to_spoil_hours=None,
            pickup_location="Kotpad Mandi", pickup_lat=18.9000, pickup_lng=82.6000,
            drop_location="Koraput Mill", drop_lat=18.8135, drop_lng=82.7271,
            requester_name="Balaram Sahoo", requester_phone="9876510008",
            is_small_producer=True, vulnerability_factor=0.75, skip_count=1,
            status=RequestStatus.IN_TRANSIT, assigned_vehicle_id="v6", assigned_cpp_id="p2",
            distance_km=22.4, cost_rs=358, created_at=now - timedelta(hours=10), updated_at=now - timedelta(hours=1)
        ),
        DeliveryRequest(
            id="r9", item_name="Antibiotics Kit", category="medicine", weight_kg=3,
            urgency=UrgencyLevel.CRITICAL, time_to_spoil_hours=96,
            pickup_location="District Hospital", pickup_lat=18.8050, pickup_lng=82.7150,
            drop_location="Laxmipur PHC", drop_lat=18.8700, drop_lng=82.6500,
            requester_name="Dr. Sunita Das", requester_phone="9876510009",
            is_small_producer=False, vulnerability_factor=0.9, skip_count=0,
            status=RequestStatus.IN_TRANSIT, assigned_vehicle_id="v12", assigned_cpp_id="p4",
            distance_km=14.2, cost_rs=128, created_at=now - timedelta(hours=7), updated_at=now - timedelta(minutes=45)
        ),
        DeliveryRequest(
            id="r10", item_name="Green Chillies (12kg)", category="produce", weight_kg=12,
            urgency=UrgencyLevel.HIGH, time_to_spoil_hours=12,
            pickup_location="Nandapur Farm", pickup_lat=18.7800, pickup_lng=82.8200,
            drop_location="Jeypore Mandi", drop_lat=18.8560, drop_lng=82.5720,
            requester_name="Mohan Jani", requester_phone="9876510010",
            is_small_producer=True, vulnerability_factor=0.8, skip_count=2,
            status=RequestStatus.IN_TRANSIT, assigned_vehicle_id="v2", assigned_cpp_id="p3",
            distance_km=28.1, cost_rs=168, created_at=now - timedelta(hours=3), updated_at=now - timedelta(minutes=30)
        ),
        DeliveryRequest(
            id="r11", item_name="School Books (30kg)", category="general", weight_kg=30,
            urgency=UrgencyLevel.LOW, time_to_spoil_hours=None,
            pickup_location="Jeypore Depot", pickup_lat=18.8560, pickup_lng=82.5720,
            drop_location="Doddapadar School", drop_lat=18.8100, drop_lng=82.7200,
            requester_name="Headmaster Patra", requester_phone="9876510011",
            is_small_producer=False, vulnerability_factor=0.5, skip_count=0,
            status=RequestStatus.IN_TRANSIT, assigned_vehicle_id="v9", assigned_cpp_id="p1",
            distance_km=16.8, cost_rs=235, created_at=now - timedelta(hours=9), updated_at=now - timedelta(hours=2)
        ),
        DeliveryRequest(
            id="r12", item_name="Baby Food Pack", category="medicine", weight_kg=5,
            urgency=UrgencyLevel.HIGH, time_to_spoil_hours=120,
            pickup_location="Jeypore Pharmacy", pickup_lat=18.8560, pickup_lng=82.5720,
            drop_location="Semiliguda AWC", drop_lat=18.7800, drop_lng=82.7800,
            requester_name="Asha Worker Rina", requester_phone="9876510012",
            is_small_producer=False, vulnerability_factor=0.85, skip_count=1,
            status=RequestStatus.IN_TRANSIT, assigned_vehicle_id="v7", assigned_cpp_id="p3",
            distance_km=19.5, cost_rs=98, created_at=now - timedelta(hours=5), updated_at=now - timedelta(minutes=20)
        ),
        # ---- delivered (6) ----
        DeliveryRequest(
            id="r13", item_name="Onion Sacks (40kg)", category="produce", weight_kg=40,
            urgency=UrgencyLevel.MEDIUM, time_to_spoil_hours=72,
            pickup_location="Borrigum Farm", pickup_lat=18.9000, pickup_lng=82.6500,
            drop_location="Koraput Market", drop_lat=18.8135, drop_lng=82.7271,
            requester_name="Hari Majhi", requester_phone="9876510013",
            is_small_producer=True, vulnerability_factor=0.7, skip_count=1,
            status=RequestStatus.DELIVERED, assigned_vehicle_id="v1", assigned_cpp_id="p1",
            distance_km=18.2, cost_rs=218, delivered_in_hours=2.5, delivered_at=now - timedelta(hours=12),
            created_at=now - timedelta(hours=18), updated_at=now - timedelta(hours=12)
        ),
        DeliveryRequest(
            id="r14", item_name="ORS Packets (1k units)", category="medicine", weight_kg=8,
            urgency=UrgencyLevel.CRITICAL, time_to_spoil_hours=500,
            pickup_location="Koraput PHC", pickup_lat=18.8200, pickup_lng=82.7300,
            drop_location="Nandapur Clinic", drop_lat=18.7800, drop_lng=82.8200,
            requester_name="Dr. Ramesh Tandi", requester_phone="9876510014",
            is_small_producer=False, vulnerability_factor=0.6, skip_count=0,
            status=RequestStatus.DELIVERED, assigned_vehicle_id="v5", assigned_cpp_id="p3",
            distance_km=11.4, cost_rs=114, delivered_in_hours=1.2, delivered_at=now - timedelta(hours=8),
            created_at=now - timedelta(hours=11), updated_at=now - timedelta(hours=8)
        ),
        DeliveryRequest(
            id="r15", item_name="Fertilizer Bags (60kg)", category="general", weight_kg=60,
            urgency=UrgencyLevel.LOW, time_to_spoil_hours=None,
            pickup_location="Jeypore Co-op", pickup_lat=18.8560, pickup_lng=82.5720,
            drop_location="Laxmipur Farm", drop_lat=18.8700, drop_lng=82.6500,
            requester_name="Sukant Pradhan", requester_phone="9876510015",
            is_small_producer=True, vulnerability_factor=0.8, skip_count=2,
            status=RequestStatus.DELIVERED, assigned_vehicle_id="v3", assigned_cpp_id="p4",
            distance_km=9.8, cost_rs=176, delivered_in_hours=1.0, delivered_at=now - timedelta(hours=20),
            created_at=now - timedelta(hours=24), updated_at=now - timedelta(hours=20)
        ),
        DeliveryRequest(
            id="r16", item_name="Bananas (20kg)", category="perishable", weight_kg=20,
            urgency=UrgencyLevel.HIGH, time_to_spoil_hours=24,
            pickup_location="Laxmipur Orchard", pickup_lat=18.8700, pickup_lng=82.6500,
            drop_location="Semiliguda Market", drop_lat=18.7800, drop_lng=82.7800,
            requester_name="Geeta Sabar", requester_phone="9876510016",
            is_small_producer=True, vulnerability_factor=0.9, skip_count=3,
            status=RequestStatus.DELIVERED, assigned_vehicle_id="v11", assigned_cpp_id="p3",
            distance_km=21.5, cost_rs=236, delivered_in_hours=2.8, delivered_at=now - timedelta(hours=5),
            created_at=now - timedelta(hours=10), updated_at=now - timedelta(hours=5)
        ),
        DeliveryRequest(
            id="r17", item_name="Textbooks (15kg)", category="general", weight_kg=15,
            urgency=UrgencyLevel.MEDIUM, time_to_spoil_hours=None,
            pickup_location="Koraput Book Depot", pickup_lat=18.8135, pickup_lng=82.7271,
            drop_location="Laxmipur School", drop_lat=18.8700, drop_lng=82.6500,
            requester_name="Teacher Sunita", requester_phone="9876510017",
            is_small_producer=False, vulnerability_factor=0.4, skip_count=0,
            status=RequestStatus.DELIVERED, assigned_vehicle_id="v9", assigned_cpp_id="p1",
            distance_km=13.6, cost_rs=190, delivered_in_hours=1.5, delivered_at=now - timedelta(hours=28),
            created_at=now - timedelta(hours=32), updated_at=now - timedelta(hours=28)
        ),
        DeliveryRequest(
            id="r18", item_name="Vaccines Cold Box", category="medicine", weight_kg=4,
            urgency=UrgencyLevel.CRITICAL, time_to_spoil_hours=48,
            pickup_location="District Cold Storage", pickup_lat=18.8050, pickup_lng=82.7150,
            drop_location="Doddapadar PHC", drop_lat=18.8100, drop_lng=82.7200,
            requester_name="ANM Sarita", requester_phone="9876510018",
            is_small_producer=False, vulnerability_factor=0.95, skip_count=0,
            status=RequestStatus.DELIVERED, assigned_vehicle_id="v10", assigned_cpp_id="p1",
            distance_km=7.2, cost_rs=144, delivered_in_hours=0.8, delivered_at=now - timedelta(hours=3),
            created_at=now - timedelta(hours=6), updated_at=now - timedelta(hours=3)
        ),
    ]

    for r in reqs:
        r.priority_score = calculate_priority_score(r)
        if r.status == RequestStatus.DELIVERED and not r.distance_km:
            # estimate distance if missing
            r.distance_km = round(calculate_distance(r.pickup_lat, r.pickup_lng, r.drop_lat, r.drop_lng), 1)
        requests_db[r.id] = r

    # build history from delivered
    for r in reqs:
        if r.status == RequestStatus.DELIVERED:
            v = vehicles_db.get(r.assigned_vehicle_id)
            cpp = pickups_db.get(r.assigned_cpp_id) if r.assigned_cpp_id else None
            on_time = True
            if r.time_to_spoil_hours and r.delivered_in_hours:
                on_time = r.delivered_in_hours < r.time_to_spoil_hours
            hist = HistoryEntry(
                id=f"h_{r.id}",
                request=r,
                vehicle_name=v.name if v else None,
                vehicle_plate=v.plate_number if v else None,
                cpp_name=cpp.name if cpp else None,
                delivered_at=r.delivered_at or now,
                delivered_in_hours=r.delivered_in_hours or 0,
                distance_km=r.distance_km or 0,
                cost_rs=r.cost_rs or 0,
                on_time=on_time
            )
            history_db[hist.id] = hist

    fairness_db["f1"] = FairnessEntry(
        id="f1", community_name="Koraput", requester_name="Rajesh Kumar",
        total_requests=12, fulfilled_requests=7, skipped_count=3,
        fairness_score=58.3
    )
    fairness_db["f2"] = FairnessEntry(
        id="f2", community_name="Laxmipur", requester_name="Ganesh Warli",
        total_requests=8, fulfilled_requests=3, skipped_count=5,
        fairness_score=37.5
    )
    fairness_db["f3"] = FairnessEntry(
        id="f3", community_name="Semiliguda", requester_name="Dr. Anita Sahu",
        total_requests=15, fulfilled_requests=14, skipped_count=0,
        fairness_score=93.3
    )
    fairness_db["f4"] = FairnessEntry(
        id="f4", community_name="Jeypore", requester_name="Subhash Meher",
        total_requests=10, fulfilled_requests=8, skipped_count=2,
        fairness_score=80.0
    )


seed_data()


@app.get("/")
def root():
    return {"message": "RuralConnect API", "version": "1.0.0"}


@app.get("/api/dashboard")
def get_dashboard():
    active_routes = sum(1 for r in requests_db.values() if r.status in ["matched", "in_transit"])
    in_transit = sum(1 for r in requests_db.values() if r.status == "in_transit")
    pending = sum(1 for r in requests_db.values() if r.status == "pending")
    delivered = sum(1 for r in requests_db.values() if r.status == "delivered")
    avg_fairness = 0
    if fairness_db:
        avg_fairness = round(sum(f.fairness_score for f in fairness_db.values()) / len(fairness_db.values()), 1)

    return {
        "active_routes": active_routes,
        "in_transit": in_transit,
        "pending_requests": pending,
        "delivered": delivered,
        "avg_delivery_time": 2.3,
        "fairness_score": avg_fairness,
        "total_vehicles": len(vehicles_db),
        "available_vehicles": sum(1 for v in vehicles_db.values() if v.is_available),
        "total_pickup_points": len(pickups_db),
    }


@app.get("/api/requests")
def list_requests(status: str = None, category: str = None):
    reqs = list(requests_db.values())
    if status:
        reqs = [r for r in reqs if r.status == status]
    if category:
        reqs = [r for r in reqs if r.category == category]
    reqs.sort(key=lambda x: x.priority_score, reverse=True)
    return reqs


@app.get("/api/requests/{request_id}")
def get_request(request_id: str):
    if request_id not in requests_db:
        raise HTTPException(status_code=404, detail="Request not found")
    return requests_db[request_id]


@app.post("/api/requests")
def create_request(req: DeliveryRequest):
    req.id = gen_id()
    req.priority_score = calculate_priority_score(req)
    req.created_at = datetime.now()
    req.updated_at = datetime.now()
    requests_db[req.id] = req
    return req


@app.put("/api/requests/{request_id}")
def update_request(request_id: str, req: DeliveryRequest):
    if request_id not in requests_db:
        raise HTTPException(status_code=404, detail="Request not found")
    req.id = request_id
    req.updated_at = datetime.now()
    requests_db[request_id] = req
    return req


@app.delete("/api/requests/{request_id}")
def delete_request(request_id: str):
    if request_id not in requests_db:
        raise HTTPException(status_code=404, detail="Request not found")
    # also clean history if present
    hid = f"h_{request_id}"
    if hid in history_db:
        del history_db[hid]
    del requests_db[request_id]
    return {"message": "Deleted"}


@app.post("/api/requests/{request_id}/assign")
def auto_assign(request_id: str):
    if request_id not in requests_db:
        raise HTTPException(status_code=404, detail="Request not found")
    req = requests_db[request_id]
    if req.status != RequestStatus.PENDING:
        raise HTTPException(status_code=400, detail=f"Request already {req.status}")
    allocation = create_allocation(req)
    if not allocation:
        raise HTTPException(status_code=400, detail="No available vehicle found")
    return allocation


@app.post("/api/requests/{request_id}/status")
def update_status(request_id: str, payload: dict):
    if request_id not in requests_db:
        raise HTTPException(status_code=404, detail="Request not found")
    new_status = payload.get("status")
    if new_status not in ["matched", "in_transit", "delivered", "cancelled", "pending"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    req = requests_db[request_id]
    req.status = new_status
    req.updated_at = datetime.now()
    if new_status == "delivered":
        req.delivered_at = datetime.now()
        # estimate duration from creation
        delta = req.delivered_at - req.created_at
        req.delivered_in_hours = round(delta.total_seconds() / 3600, 1)
        if not req.distance_km:
            req.distance_km = round(calculate_distance(req.pickup_lat, req.pickup_lng, req.drop_lat, req.drop_lng), 1)
        v = vehicles_db.get(req.assigned_vehicle_id) if req.assigned_vehicle_id else None
        if v and not req.cost_rs:
            req.cost_rs = round((req.distance_km or 10) * v.cost_per_km, 0)
        # upsert history
        cpp = pickups_db.get(req.assigned_cpp_id) if req.assigned_cpp_id else None
        on_time = True
        if req.time_to_spoil_hours and req.delivered_in_hours:
            on_time = req.delivered_in_hours < req.time_to_spoil_hours
        hid = f"h_{req.id}"
        history_db[hid] = HistoryEntry(
            id=hid,
            request=req,
            vehicle_name=v.name if v else None,
            vehicle_plate=v.plate_number if v else None,
            cpp_name=cpp.name if cpp else None,
            delivered_at=req.delivered_at,
            delivered_in_hours=req.delivered_in_hours,
            distance_km=req.distance_km or 0,
            cost_rs=req.cost_rs or 0,
            on_time=on_time,
        )
        # free vehicle
        if v:
            v.is_available = True
    elif new_status == "in_transit":
        req.delivered_at = None
        hid = f"h_{req.id}"
        if hid in history_db:
            del history_db[hid]
    requests_db[request_id] = req
    return req


@app.get("/api/vehicles")
def list_vehicles(available: bool = None):
    vs = list(vehicles_db.values())
    if available is not None:
        vs = [v for v in vs if v.is_available == available]
    return vs


@app.get("/api/vehicles/{vehicle_id}")
def get_vehicle(vehicle_id: str):
    if vehicle_id not in vehicles_db:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicles_db[vehicle_id]


@app.post("/api/vehicles")
def create_vehicle(vehicle: Vehicle):
    vehicle.id = gen_id()
    vehicles_db[vehicle.id] = vehicle
    return vehicle


@app.get("/api/pickup-points")
def list_pickup_points():
    return list(pickups_db.values())


@app.get("/api/pickup-points/{cpp_id}")
def get_pickup_point(cpp_id: str):
    if cpp_id not in pickups_db:
        raise HTTPException(status_code=404, detail="Pickup point not found")
    return pickups_db[cpp_id]


@app.post("/api/pickup-points")
def create_pickup_point(cpp: PickupPoint):
    cpp.id = gen_id()
    pickups_db[cpp.id] = cpp
    return cpp


@app.get("/api/routes")
def list_routes():
    return list(routes_db.values())


@app.post("/api/routes/optimize/{request_id}")
def optimize_route_for_request(request_id: str):
    if request_id not in requests_db:
        raise HTTPException(status_code=404, detail="Request not found")
    req = requests_db[request_id]
    if not req.assigned_vehicle_id:
        raise HTTPException(status_code=400, detail="Request not assigned to a vehicle")
    vehicle = vehicles_db.get(req.assigned_vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    route = optimize_route(req, vehicle)
    return route


@app.get("/api/fairness")
def list_fairness():
    return list(fairness_db.values())


@app.get("/api/fairness/{fairness_id}")
def get_fairness(fairness_id: str):
    if fairness_id not in fairness_db:
        raise HTTPException(status_code=404, detail="Fairness entry not found")
    return fairness_db[fairness_id]


@app.get("/api/allocations")
def list_allocations():
    return list(allocations_db.values())


@app.get("/api/allocations/{allocation_id}")
def get_allocation(allocation_id: str):
    if allocation_id not in allocations_db:
        raise HTTPException(status_code=404, detail="Allocation not found")
    return allocations_db[allocation_id]


@app.get("/api/history")
def list_history(category: str = None, search: str = None):
    items = list(history_db.values())
    items.sort(key=lambda x: x.delivered_at, reverse=True)
    if category:
        items = [h for h in items if h.request.category == category]
    if search:
        s = search.lower()
        items = [h for h in items if s in h.request.item_name.lower() or s in h.request.requester_name.lower() or s in (h.vehicle_name or "").lower()]
    return items


@app.get("/api/history/{history_id}")
def get_history_item(history_id: str):
    if history_id not in history_db:
        raise HTTPException(status_code=404, detail="History entry not found")
    return history_db[history_id]


@app.get("/api/stats")
def get_stats():
    cats = {}
    for r in requests_db.values():
        cats[r.category] = cats.get(r.category, 0) + 1
    urgencies = {}
    for r in requests_db.values():
        urgencies[r.urgency] = urgencies.get(r.urgency, 0) + 1
    statuses = {}
    for r in requests_db.values():
        statuses[r.status] = statuses.get(r.status, 0) + 1
    return {"categories": cats, "urgencies": urgencies, "statuses": statuses}
