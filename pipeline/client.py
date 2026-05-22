import asyncio
import json  # Added standard json module import
import httpx

async def consume_stream():
    url = "http://127.0.0.1:8000/stream"
    print("Connecting to the FastAPI Data Stream Pipeline...")
    
    async with httpx.AsyncClient() as client:
        # Connect with an infinite timeout for continuous streaming
        async with client.stream("GET", url, timeout=None) as response:
            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    # Extract the JSON body from the SSE format
                    json_data = line[6:]
                    
                    # FIXED: Use standard json.loads() instead of httpx.json.loads()
                    data = json.loads(json_data)
                    
                    # Print a snapshot of a few streamed columns
                    # print(f"[{data['Timestamp']:.4f}] Label: {data['Labels']} | "
                    #       f"BLO_Power: {data['O_w_BLO_power']:.2f} | "
                    #       f"BHL_Voltage: {data['O_w_BHL_voltage']:.2f}")
                    
                    print(data)

if __name__ == "__main__":
    asyncio.run(consume_stream())