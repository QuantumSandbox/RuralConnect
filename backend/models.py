from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum
from datetime import datetime
import uuid


def gen_id():
    return str(uuid.uuid4())[:8]


class Category(str, Enum):
    PRODUCE = "produce"
    MEDICINE = "medicine"
    GENERAL = "general"
    PERISHABLE = "perishable"


class UrgencyLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class RoadCondition(str, Enum):
    GOOD = "good"
    MODERATE = "moderate"
    POOR = "poor"
    IMPASSABLE = "impassable"


class VehicleType(str, Enum):
    TRUCK = "truck"
    TEMPO = "tempo"
    RICKSHAW = "rickshaw"
    TWO_WHEELER = "two_wheeler"
    VAN = "van"


class RequestStatus(str, Enum):
    PENDING = "pending"
    MATCHED = "matched"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


class DeliveryRequest(BaseModel):
    id: str = Field(default_factory=gen_id)
    item_name: str
    category: Category
    weight_kg: float
    quantity: int = 1
    urgency: UrgencyLevel = UrgencyLevel.MEDIUM
    time_to_spoil_hours: Optional[float] = None
    pickup_location: str
    pickup_lat: float
    pickup_lng: float
    drop_location: str
    drop_lat: float
    drop_lng: float
    requester_name: str
    requester_phone: str
    is_small_producer: bool = False
    vulnerability_factor: float = 0.0
    special_instructions: Optional[str] = None
    status: RequestStatus = RequestStatus.PENDING
    assigned_vehicle_id: Optional[str] = None
    assigned_cpp_id: Optional[str] = None
    priority_score: float = 0.0
    fairness_boost: float = 0.0
    skip_count: int = 0
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    delivered_at: Optional[datetime] = None
    delivered_in_hours: Optional[float] = None
    distance_km: Optional[float] = None
    cost_rs: Optional[float] = None


class Vehicle(BaseModel):
    id: str = Field(default_factory=gen_id)
    name: str
    vehicle_type: VehicleType
    plate_number: str
    driver_name: str
    driver_phone: str
    capacity_kg: float
    capacity_m3: float
    cost_per_km: float
    road_condition_score: float = 0.8
    current_lat: float
    current_lng: float
    is_available: bool = True
    rating: float = 4.5
    today_deliveries: int = 0
    created_at: datetime = Field(default_factory=datetime.now)


class PickupPoint(BaseModel):
    id: str = Field(default_factory=gen_id)
    name: str
    address: str
    lat: float
    lng: float
    operator_name: str
    operator_phone: str
    capacity: int = 50
    current_load: int = 0
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.now)


class AllocationDecision(BaseModel):
    id: str = Field(default_factory=gen_id)
    request_id: str
    vehicle_id: str
    cpp_id: Optional[str] = None
    total_score: float
    scoring_breakdown: dict
    reason: str
    created_at: datetime = Field(default_factory=datetime.now)


class RouteStop(BaseModel):
    stop_id: str
    location_name: str
    lat: float
    lng: float
    stop_type: str  # pickup, hub, drop
    arrival_time: Optional[str] = None
    departure_time: Optional[str] = None


class OptimizedRoute(BaseModel):
    id: str = Field(default_factory=gen_id)
    request_id: str
    vehicle_id: str
    stops: List[RouteStop]
    total_distance_km: float
    estimated_time_hours: float
    estimated_cost: float
    road_quality_score: float
    spoilage_risk: str
    created_at: datetime = Field(default_factory=datetime.now)


class FairnessEntry(BaseModel):
    id: str = Field(default_factory=gen_id)
    community_name: str
    requester_name: str
    total_requests: int
    fulfilled_requests: int
    skipped_count: int
    fairness_score: float
    last_updated: datetime = Field(default_factory=datetime.now)


class HistoryEntry(BaseModel):
    id: str = Field(default_factory=gen_id)
    request: DeliveryRequest
    vehicle_name: Optional[str] = None
    vehicle_plate: Optional[str] = None
    cpp_name: Optional[str] = None
    delivered_at: datetime = Field(default_factory=datetime.now)
    delivered_in_hours: float = 0
    distance_km: float = 0
    cost_rs: float = 0
    on_time: bool = True
