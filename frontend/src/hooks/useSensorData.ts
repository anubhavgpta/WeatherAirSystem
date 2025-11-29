import { useEffect, useState } from "react";
import axios from "axios";

interface SensorReading {
  time: number;
  temp: number;
  co2: number;
  dust: number;
}

interface History {
  temperature: number[];
  co2_ppm: number[];
  dust_density: number[];
}

export function useSensorData() {
  const [data, setData] = useState<SensorReading[]>([]);
  const [currentData, setCurrentData] = useState({
    temperature: 0,
    co2_ppm: 0,
    dust_density: 0,
    timestamp: new Date(),
  });

  const [history, setHistory] = useState<History>({
    temperature: [],
    co2_ppm: [],
    dust_density: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get<SensorReading[]>("http://127.0.0.1:8000/data");
        const sensorData = res.data;

        setData(sensorData);

        if (sensorData.length > 0) {
          const latest = sensorData[sensorData.length - 1];
          setCurrentData({
            temperature: latest.temp,
            co2_ppm: latest.co2,
            dust_density: latest.dust,
            timestamp: new Date(latest.time * 1000),
          });

          setHistory({
            temperature: sensorData.map((d) => d.temp),
            co2_ppm: sensorData.map((d) => d.co2),
            dust_density: sensorData.map((d) => d.dust),
          });
        }
      } catch (err) {
        console.error("Error fetching sensor data:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000); // every 2s
    return () => clearInterval(interval);
  }, []);

  return { currentData, history };
}
