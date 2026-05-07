from decimal import Decimal
import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from twelvedata import TDClient
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Girraphic Sydney Dev Task — Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

td = TDClient(apikey=os.environ.get("TWELVE_DATA_API_KEY"))

symbols = [
    {"symbol": "AAPL", "category": "STOCKS"},
    {"symbol": "EUR/USD", "category": "FOREX"},
    {"symbol": "BTC/USD", "category": "CRYPTO"},
    {"symbol": "SPY", "category": "ETFS"},
    {"symbol": "XAU/USD", "category": "COMMODITY"},
]

def strip_trailing_zeroes(string: str) -> str:
    res = string.rstrip('0')

    if res.endswith(".") :
        res += '0'

    return res

@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/data")
def get_data() -> dict:
    # possible optimisation: move the update code outside of this func
    snapshots = {}
    for symbol in symbols:
        try:
            ts = td.time_series(
                symbol=symbol["symbol"],
                interval="1min",
                outputsize=1,
                timezone="Australia/Sydney"
            ).as_json()[0]

            change = Decimal(ts["open"]) - Decimal(ts["close"])
            direction = "NC"
            if change > 0:
                direction = "UP"
            elif change < 0:
                direction = "DOWN"
            
            snapshots[symbol["symbol"]] = {
                "symbol": symbol["symbol"],
                "category": symbol["category"],
                "open": strip_trailing_zeroes(ts["open"].rstrip('0')),
                "high": strip_trailing_zeroes(ts["high"].rstrip('0')),
                "low": strip_trailing_zeroes(ts["low"].rstrip('0')),
                "close": strip_trailing_zeroes(ts["close"].rstrip('0')),
                "change": strip_trailing_zeroes(change.to_eng_string().rstrip('0')),
                "direction": direction,
                "last_updated": ts["datetime"]
            }
        except Exception as e:
            print(f"Error fetching symbol {symbol["symbol"]}: {e}")
    return {"snapshots": snapshots}

@app.get("/history")
def get_history() -> str:
    lines = ""
    with open("viz_logs.txt", "r") as f:
        lines = f.readlines()
        f.close()
    if len(lines) > 5:
        lines = lines[-5]
    return "".join(lines)

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        # TODO: push snapshot updates to the frontend on an interval or trigger.
        # TODO: handle incoming "Send to Air" messages from the frontend.
        while True:
            message = await websocket.receive_text()
            # limitations of the free API mean we'll be limited to about 160 requests per day
            # for the purpose of this project we'll use the trigger
            # TODO as a proper production app: pay for a better API key and set an interval instead
            if message == "update" :
                print("Update request recieved.")
                await websocket.send_json(get_data())
                await websocket.send_text("Data updated.")
            else :
                with open("viz_logs.txt", "a") as f:
                    f.write(f"SENT : {message}\n")
                    f.close()
                await websocket.send_text("Sent message to renderer.")
    except WebSocketDisconnect:
        return
