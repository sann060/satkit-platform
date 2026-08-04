import enum
from datetime import datetime
from fastapi_backend.database import Base
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String, BigInteger, Float, DateTime, Date, Text, Integer, Enum, ForeignKey

# 1. Define all the Enums used in your database
class UserRole(enum.Enum):
    admin = "admin"
    instructor = "instructor"
    student = "student"

class SubsystemType(enum.Enum):
    EPS = "EPS"
    CDHS = "CDHS"
    ADCS = "ADCS"
    COMMS = "COMMS"
    PAYLOAD = "PAYLOAD"

class StatusType(enum.Enum):
    NOMINAL = "NOMINAL"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"
    OFFLINE = "OFFLINE"

class LogLevel(enum.Enum):
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"


# 2. Define the 7 Tables

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(150))
    password: Mapped[str] = mapped_column(String(255))
    role: Mapped[UserRole] = mapped_column(Enum(UserRole))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class Team(Base):
    __tablename__ = "teams"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class Mission(Base):
    __tablename__ = "missions"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(150))
    launch_date: Mapped[datetime] = mapped_column(Date)
    flight_phase: Mapped[str] = mapped_column(String(50))
    team_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("teams.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class Telemetry(Base):
    __tablename__ = "telemetry"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    mission_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("missions.id"))
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    battery_voltage: Mapped[float] = mapped_column(Float)
    battery_current: Mapped[float] = mapped_column(Float)
    panel_temp: Mapped[float] = mapped_column(Float)
    system_temp: Mapped[float] = mapped_column(Float)
    solar_current: Mapped[float] = mapped_column(Float)
    battery_percentage: Mapped[int] = mapped_column(Integer)
    pitch: Mapped[float] = mapped_column(Float)
    roll: Mapped[float] = mapped_column(Float)
    yaw: Mapped[float] = mapped_column(Float)

class SubsystemStatus(Base):
    __tablename__ = "subsystem_status"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    mission_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("missions.id"))
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    subsystem: Mapped[SubsystemType] = mapped_column(Enum(SubsystemType))
    status: Mapped[StatusType] = mapped_column(Enum(StatusType))
    uptime_seconds: Mapped[int] = mapped_column(BigInteger)
    notes: Mapped[str] = mapped_column(Text)

class MissionLog(Base):
    __tablename__ = "mission_logs"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    mission_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("missions.id"))
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    level: Mapped[LogLevel] = mapped_column(Enum(LogLevel))
    message: Mapped[str] = mapped_column(String(2000))

class Report(Base):
    __tablename__ = "reports"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    mission_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("missions.id"))
    team_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("teams.id"))
    title: Mapped[str] = mapped_column(String(200))
    content: Mapped[str] = mapped_column(Text)
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    presentation_url: Mapped[str] = mapped_column(String(500))