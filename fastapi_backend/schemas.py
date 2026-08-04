from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel
from datetime import datetime, date
from typing import Optional

# Import the Enums we defined earlier in models.py
from fastapi_backend.models import UserRole, SubsystemType, StatusType, LogLevel

# 1. The Magic Base Class
# This configuration tells Pydantic to automatically convert snake_case to camelCase 
# when sending JSON, and allows it to read SQLAlchemy database models directly.
class CamelBase(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True  # This completely replaces your Java MissionMapper!
    )

# 2. Define the Schemas (Replacing your Java DTOs)

# Replaces LoginRequest.java
class LoginRequest(CamelBase):
    username: str
    password: str

# Replaces UserDTO.java
class UserDTO(CamelBase):
    id: int
    name: str
    email: str
    role: UserRole
    created_at: datetime

# Replaces TeamDTO.java
class TeamDTO(CamelBase):
    id: int
    name: str
    created_at: datetime

# Replaces MissionDTO.java
class MissionDTO(CamelBase):
    id: int
    name: str
    launch_date: date
    flight_phase: str
    created_at: datetime
    team_id: Optional[int] = None
    team_name: Optional[str] = None

# Replaces TelemetryDTO.java
class TelemetryDTO(CamelBase):
    id: int
    mission_id: Optional[int] = None
    timestamp: datetime
    pitch: Optional[float] = None
    roll: Optional[float] = None
    yaw: Optional[float] = None
    battery_voltage: Optional[float] = None
    battery_current: Optional[float] = None
    battery_percentage: Optional[int] = None
    panel_temp: Optional[float] = None
    system_temp: Optional[float] = None
    mission_time: Optional[str] = None
    solar_current: Optional[float] = None

# Replaces SubsystemStatusDTO.java
class SubsystemStatusDTO(CamelBase):
    id: int
    mission_id: int
    timestamp: datetime
    subsystem: SubsystemType
    status: StatusType
    uptime_seconds: int
    notes: Optional[str] = None

# Replaces MissionLogDTO.java
class MissionLogDTO(CamelBase):
    id: int
    mission_id: int
    timestamp: datetime
    level: LogLevel
    message: str

# Replaces ReportDTO.java
class ReportDTO(CamelBase):
    id: int
    mission_id: int
    team_id: int
    title: str
    content: str
    presentation_url: Optional[str] = None
    submitted_at: datetime