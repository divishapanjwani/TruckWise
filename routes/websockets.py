from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, List

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, listing_id: str):
        await websocket.accept()
        if listing_id not in self.active_connections:
            self.active_connections[listing_id] = []
        self.active_connections[listing_id].append(websocket)

    def disconnect(self, websocket: WebSocket, listing_id: str):
        if listing_id in self.active_connections:
            self.active_connections[listing_id].remove(websocket)

    async def broadcast_capacity(self, listing_id: str, used_weight: float, total_weight: float):
        if listing_id in self.active_connections:
            for connection in self.active_connections[listing_id]:
                await connection.send_json({
                    "event": "capacity_update",
                    "data": {
                        "used_weight_kg": used_weight,
                        "total_weight_kg": total_weight
                    }
                })

manager = ConnectionManager()

@router.websocket("/ws/listing/{listing_id}")
async def websocket_endpoint(websocket: WebSocket, listing_id: str):
    await manager.connect(websocket, listing_id)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket, listing_id)
