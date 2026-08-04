import asyncio
from typing import List, Dict
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

# Import our custom modules
from fastapi_backend.database import engine, get_db
from fastapi_backend import models
from fastapi_backend import schemas
from fastapi_backend.simulation import generate_space_environment, process_telecommand, state

# Initialize database tables
models.Base.metadata.create_all(bind=engine)

# 1. Initialize the FastAPI app and its background tasks
app = FastAPI()

@app.on_event("startup")
async def startup_event():
    # This kicks off the 2-second simulation loop when the server starts
    asyncio.create_task(generate_space_environment())

# 2. CORS Configuration (Replaces @CrossOrigin)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows React on localhost:3000 to connect
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Telemetry Controller Routes
@app.get("/api/telemetry/latest")
def get_latest_telemetry_packet():
    return state.current

@app.post("/api/telemetry/hardware-upload")
def receive_hardware_packet(hardware_data: dict):
    state.current.update(hardware_data)
    state.is_active = False
    return "Physical stream overriding simulation."

@app.post("/api/telemetry/command")
def dispatch_command(payload: Dict[str, str]):
    # Matches your payload.getOrDefault("command", "HELP") logic
    command = payload.get("command", "HELP")
    return process_telecommand(command)

# 4. Mission Controller Routes (Standard CRUD Pattern)
@app.get("/missions", response_model=List[schemas.MissionDTO])
def get_all_missions(db: Session = Depends(get_db)):
    missions = db.query(models.Mission).all()
    
    # Mimicking the logic from MissionMapper.java to attach the team name
    for m in missions:
        if m.team_id:
            team = db.query(models.Team).filter(models.Team.id == m.team_id).first()
            if team:
                m.team_name = team.name 
                
    return missions

@app.get("/missions/{id}", response_model=schemas.MissionDTO)
def get_mission_by_id(id: int, db: Session = Depends(get_db)):
    # Replaces: missionRepo.findById(id)
    mission = db.query(models.Mission).filter(models.Mission.id == id).first()
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    return mission

# 5. User Controller Routes
@app.post("/users/login", response_model=schemas.UserDTO)
def authenticate_user(login_request: schemas.LoginRequest, db: Session = Depends(get_db)):
    # 1. Find the user by their username
    user = db.query(models.User).filter(models.User.name == login_request.username).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User profile not discovered in system directory.")
        
    # 2. Simple password verification match check
    if user.password != login_request.password:
        raise HTTPException(status_code=401, detail="Invalid credentials. Password mismatch.")
        
    # Return user details including their designated authorization role
    return user

# 6. Subsystem Controller Routes
@app.get("/missions/{id}/subsystems", response_model=List[schemas.SubsystemStatusDTO])
def get_subsystems(id: int, db: Session = Depends(get_db)):
    # Replaces: subsystemRepo.findByMissionId(id)
    return db.query(models.SubsystemStatus).filter(models.SubsystemStatus.mission_id == id).all()

@app.put("/missions/{id}/subsystems/toggle")
def toggle_subsystem(id: int, name: schemas.SubsystemType, status: schemas.StatusType, db: Session = Depends(get_db)):
    # 1. Check if the mission exists
    mission = db.query(models.Mission).filter(models.Mission.id == id).first()
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    
    # 2. Check if a status row already exists for this specific subsystem
    status_record = db.query(models.SubsystemStatus).filter(
        models.SubsystemStatus.mission_id == id,
        models.SubsystemStatus.subsystem == name
    ).first()
    
    if status_record:
        # If it exists, update it
        status_record.status = status
        status_record.uptime_seconds = 0
        status_record.notes = "Updated via Admin Master Panel Control."
    else:
        # If it doesn't exist, create a clean new record
        new_record = models.SubsystemStatus(
            mission_id=id,
            subsystem=name,
            status=status,
            uptime_seconds=0,
            notes="Updated via Admin Master Panel Control."
        )
        db.add(new_record)
    
    # 3. Save to PostgreSQL
    db.commit()
    return {"message": f"Subsystem {name.value} successfully set to {status.value}"}


# 7. Mission Logs Controller Routes
@app.get("/missions/{id}/logs", response_model=List[schemas.MissionLogDTO])
def get_mission_logs(id: int, db: Session = Depends(get_db)):
    # Replaces: logRepo.findByMissionIdOrderByTimestampDesc(id)
    return db.query(models.MissionLog)\
             .filter(models.MissionLog.mission_id == id)\
             .order_by(models.MissionLog.timestamp.desc())\
             .all()

# 8. Team Controller Routes
@app.get("/teams", response_model=List[schemas.TeamDTO])
def get_all_teams(db: Session = Depends(get_db)):
    # Replaces: teamRepo.findAll()
    return db.query(models.Team).all()