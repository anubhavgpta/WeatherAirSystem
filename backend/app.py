from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import serial
import time
import threading
import pandas as pd
import os

# -------------------- CONFIG --------------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

COM_PORT = "COM7"        # <<< CHANGE THIS if your port number changes
BAUD_RATE = 115200
CSV_FILE = "sensor_data.csv"

data_list = []
stop_flag = False
ser = None

print(f"[INFO] CSV path: {os.path.abspath(CSV_FILE)}")

# Create CSV if missing
if not os.path.exists(CSV_FILE):
    pd.DataFrame(columns=["time", "temp", "co2", "dust"]).to_csv(CSV_FILE, index=False)
    print("[INFO] Created new CSV file with headers.")


# -------------------- SERIAL READER --------------------
def read_serial():
    """Continuously read serial data and save to CSV."""
    global ser, stop_flag

    print(f"[INFO] Starting serial reader on {COM_PORT} @ {BAUD_RATE}...")
    while not stop_flag:
        if not ser or not ser.is_open:
            time.sleep(1)
            continue

        try:
            raw = ser.readline().decode(errors="ignore").strip()
            if not raw:
                continue

            print(f"[RAW] {raw}")  # Debug line

            # Expect "temp,co2,dust"
            parts = [p.strip() for p in raw.split(",")]
            if len(parts) != 3:
                print(f"[WARN] Invalid line skipped: {raw}")
                continue

            temp, co2, dust = map(float, parts)
            entry = {
                "time": time.strftime("%Y-%m-%d %H:%M:%S"),
                "temp": temp,
                "co2": co2,
                "dust": dust,
            }

            data_list.append(entry)
            pd.DataFrame([entry]).to_csv(CSV_FILE, mode="a", header=False, index=False)
            print(f"[INFO] Logged: {entry}")

        except Exception as e:
            print(f"[ERROR] Serial read failed: {e}")
            time.sleep(0.5)


# -------------------- FASTAPI EVENTS --------------------
@app.on_event("startup")
def startup_event():
    """Open serial port and start background thread."""
    global ser
    try:
        ser = serial.Serial(COM_PORT, BAUD_RATE, timeout=1)
        ser.reset_input_buffer()
        print(f"[INFO] Connected to {COM_PORT}")
    except serial.SerialException as e:
        print(f"[ERROR] Failed to open {COM_PORT}: {e}")
        return

    threading.Thread(target=read_serial, daemon=True).start()
    print("[INFO] Serial reader thread started.")


@app.on_event("shutdown")
def shutdown_event():
    """Graceful shutdown of serial."""
    global stop_flag
    stop_flag = True
    if ser and ser.is_open:
        ser.close()
        print("[INFO] Serial port closed.")


# -------------------- ROUTES --------------------
@app.get("/data")
def get_data():
    """Return latest 50 readings."""
    return data_list[-50:]


@app.get("/export")
def export_csv():
    """Return full CSV contents."""
    if os.path.exists(CSV_FILE):
        with open(CSV_FILE, "r") as f:
            return f.read()
    return "No data available."


# -------------------- MAIN ENTRY --------------------
if __name__ == "__main__":
    import uvicorn
    print("[INFO] Launching FastAPI backend...")
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=False)
