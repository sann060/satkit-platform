import math
import random
import asyncio
from datetime import datetime

class TelemetryState:
    def __init__(self):
        self.is_active = True
        self.time_ticker = 0.0
        self.total_packets = 142
        # This matches the full object your TelemetryController returned in Java
        self.current = {
    "pitch": 0.0, "roll": 0.0, "yaw": 0.0,
    "batteryVoltage": 0.0, "batteryCurrent": 0.0, "batteryPercentage": 0,
    "panelTemp": 0.0, "systemTemp": 0.0, "missionTime": "",
    "solarCurrent": 0.0, "packetsReceived": 0, "imuX": 0.0,
    "imuY": 0.0, "imuZ": 0.0, "reactionWheelSpeed": 0.0,
    "signalStrength": 0.0, "humidity": 0.0, "light": 0.0
    }

state = TelemetryState()

# This replaces your @Scheduled(fixedRate = 2000) function
async def generate_space_environment():
    while True:
        if state.is_active:
            state.time_ticker += 0.05
            
            if random.choice([True, False]):
                state.total_packets += random.randint(0, 2)
            state.current["packets_received"] = state.total_packets

            # Math translation from your Java kinematics
            state.current["pitch"] = math.sin(state.time_ticker) * 25.0
            state.current["roll"] = math.cos(state.time_ticker) * 15.0
            state.current["yaw"] = (state.current["yaw"] + 1.5) % 360.0

            state.current["battery_voltage"] = 3.7 + (math.sin(state.time_ticker * 2) * 0.25)
            state.current["battery_current"] = 0.25 + max(0, math.cos(state.time_ticker) * 0.35)
            state.current["panel_temp"] = 25.0 + (math.sin(state.time_ticker) * 10.0)
            state.current["system_temp"] = 32.4 + (math.sin(state.time_ticker * 0.5) * 2.0)
            state.current["battery_percentage"] = int(88.0 + (math.sin(state.time_ticker * 0.2) * 11.0))
            
            now_str = datetime.now().strftime("%H:%M:%S")
            state.current["mission_time"] = now_str

            state.current["imu_x"] = 0.02 + (math.sin(state.time_ticker * 3) * 0.05)
            state.current["imu_y"] = -0.01 + (math.cos(state.time_ticker * 2) * 0.04)
            state.current["imu_z"] = 0.98 + (math.sin(state.time_ticker) * 0.02)
            state.current["reaction_wheel_speed"] = 1200.0 + (math.sin(state.time_ticker) * 150.0)

            state.current["signal_strength"] = -68.0 + (math.sin(state.time_ticker * 0.5) * 7.0)
            state.current["humidity"] = 42.0 + (math.cos(state.time_ticker * 0.8) * 3.5)
            raw_lux = 500.0 + (math.sin(state.time_ticker * 0.4) * 450.0)
            state.current["light"] = max(5.0, raw_lux)
            
        await asyncio.sleep(2) # Pauses for 2 seconds, mimicking your fixedRate

# This replaces your processTelecommand method
def process_telecommand(raw_command: str) -> dict:
    clean_input = raw_command.strip()
    base_cmd = clean_input.upper()
    timestamp = datetime.now().strftime("%H:%M:%S")
    
    response = {"timestamp": timestamp, "success": True}

    if base_cmd == "HELP":
        response["message"] = f"[{timestamp}] AVAILABLE GROUND TELECOMMANDS: [DOWNLOAD_TM, UPDATE_BEACON, RESET_WDT, QUEUE_SCIENCE, COLLECT_SAMPLE, REBOOT_OBC]"
    elif base_cmd == "RESET_WDT":
        response["message"] = f"[{timestamp}] OBC: WATCHDOG TIMER RESET SUCCESSFUL // COUNTER REGISTERS CLEAR [0x00]"
    elif base_cmd == "DOWNLOAD_TM":
        response["message"] = f"[{timestamp}] TRX: SUB-ORBITAL LINK CONFIRMED. DOWNLOADING TELEMETRY PACKETS 0x001 THROUGH 0x14F..."
    elif base_cmd.startswith("UPDATE_BEACON"):
        param = clean_input[13:].strip() if len(clean_input) > 13 else "1m"
        response["message"] = f"[{timestamp}] TRX: BEACON SCHEDULE RECONFIGURED. PERIOD: {param} | DATA STRING: \"SAT-KIT-MVP\""
    elif base_cmd.startswith("QUEUE_SCIENCE"):
        time_param = clean_input[13:].strip() if len(clean_input) > 13 else "00:00"
        response["message"] = f"[{timestamp}] OBC: AUTONOMOUS FLIGHT TASK ASSIGNED. MISSION TIMELINE LOGGED FOR STAMP [{time_param}]"
    elif base_cmd == "COLLECT_SAMPLE":
        response["message"] = f"[{timestamp}] PAYLOAD: MAGNETOSPHERE PARTICLE INSTRUMENT ACTIVATED // BUFFER LOADING NOMINAL"
    elif base_cmd == "REBOOT_OBC":
        response["message"] = f"[{timestamp}] CRITICAL: ON-BOARD PROCESSING CORE SHUTTING DOWN FOR REBOOT. GROUND TERMINAL LINK SEVERED."
        response["success"] = False
    else:
        response["message"] = f"[{timestamp}] ERROR: UNRECOGNIZED UPLINK MACRO. TYPE 'HELP' FOR SYSTEM TELECOMMANDS."
        response["success"] = False

    return response