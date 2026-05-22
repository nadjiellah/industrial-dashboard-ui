"use client";

import { useEffect, useState } from "react";

// Define the shape of your incoming data stream record
interface SensorData {
  Timestamp: number;
  Labels: number;
  O_w_BLO_power: number;
  O_w_BHL_voltage: number;
  I_w_BLO_Weg: number;
  // Add other columns here if you plan to render them explicitly
}

export default function RealTimeDashboard() {
  const [latestData, setLatestData] = useState<SensorData | null>(null);
  const [dataHistory, setDataHistory] = useState<SensorData[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    // Connect to the FastAPI streaming endpoint
    const eventSource = new EventSource("http://127.0.0.1:8000/stream");

    eventSource.onopen = () => {
      setIsConnected(true);
      console.log("Connected to real-time data stream pipeline!");
    };

    eventSource.onmessage = (event) => {
      try {
        // Parse the incoming JSON text chunk
        const parsedData: SensorData = JSON.parse(event.data);
        
        // Update states
        setLatestData(parsedData);
        
        // Keep a rolling history of the last 5 records (useful for live tracking/charts)
        setDataHistory((prev) => [parsedData, ...prev].slice(0, 5));
      } catch (error) {
        console.error("Error parsing stream chunk:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("EventSource failed:", error);
      setIsConnected(false);
      eventSource.close();
    };

    // CRITICAL CLEANUP: Closes the stream when the component unmounts to prevent memory leaks
    return () => {
      eventSource.close();
      console.log("Disconnected from stream pipeline.");
    };
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto bg-gray-900 text-white rounded-xl shadow-md space-y-4">
      <div className="flex justify-between items-center border-b border-gray-700 pb-3">
        <h2 className="text-xl font-bold tracking-wide">🚀 Real-Time Sensor Telemetry Pipeline</h2>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isConnected ? 'bg-green-500 text-black animate-pulse' : 'bg-red-500'}`}>
          {isConnected ? "LIVE STREAM ACTIVE" : "DISCONNECTED"}
        </span>
      </div>

      {latestData ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Power Status */}
          <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-xs font-semibold uppercase">BLO Power Status</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {latestData.O_w_BLO_power.toFixed(2)} <span className="text-sm text-gray-400">W</span>
            </p>
          </div>

          {/* Card 2: Voltage Status */}
          <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-xs font-semibold uppercase">BHL Voltage</p>
            <p className="text-2xl font-bold text-blue-400 mt-1">
              {latestData.O_w_BHL_voltage.toFixed(2)} <span className="text-sm text-gray-400">V</span>
            </p>
          </div>

          {/* Card 3: Anomaly Status Indicator */}
          <div className={`p-4 rounded-lg border transition-colors duration-300 ${latestData.Labels === 1 ? 'bg-red-950 border-red-500 text-red-200' : 'bg-gray-800 border-gray-700'}`}>
            <p className="text-gray-400 text-xs font-semibold uppercase">Anomaly Detection (ML Output)</p>
            <p className="text-2xl font-bold mt-1">
              {latestData.Labels === 1 ? "⚠️ ANOMALY DETECTED" : "✅ SYSTEM NORMAL"}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-gray-400 italic">Awaiting connection ticks from streaming engine...</p>
      )}

      {/* History Feed Log */}
      <div className="mt-6 bg-gray-950 p-4 rounded-lg border border-gray-800">
        <h3 className="text-sm font-semibold text-gray-400 mb-2">Rolling Real-Time Pipeline History</h3>
        <div className="font-mono text-xs space-y-1 h-32 overflow-hidden">
          {dataHistory.map((item, index) => (
            <div key={index} className="text-gray-300 flex justify-between border-b border-gray-900 py-1">
              <span>⏰ Unix TS: {item.Timestamp.toFixed(2)}</span>
              <span>⚡ Power: {item.O_w_BLO_power.toFixed(2)}W</span>
              <span>🔌 Volt: {item.O_w_BHL_voltage.toFixed(2)}V</span>
              <span className={item.Labels === 1 ? 'text-red-400 font-bold' : 'text-green-400'}>
                [Label: {item.Labels}]
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}