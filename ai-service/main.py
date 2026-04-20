from fastapi import FastAPI

app = FastAPI()

history = []

@app.post("/process")
async def process(data: dict):
    global history

    if "lat" not in data or "lng" not in data:
        if len(history) >= 2:
            lat = history[-1]["lat"] + (history[-1]["lat"] - history[-2]["lat"])
            lng = history[-1]["lng"] + (history[-1]["lng"] - history[-2]["lng"])
            result = {"lat": lat, "lng": lng, "type": "predicted"}
        else:
            return {"error": "Not enough data"}
    else:
        result = {"lat": data["lat"], "lng": data["lng"], "type": "verified"}

    history.append(result)
    return result