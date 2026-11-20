"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabaseClient";
import AQITable from "../../../components/AQITable";

type Reading = {
  aqi: number;
  date: string;
  stations: {
    station_name: string;
    lat: number;
    lon: number;
  };
};

export default function Home() {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      const since = new Date();
      since.setDate(since.getDate() - 7);

      const { data, error } = await supabase
        .from("aq_readings")
        .select("aqi, date, stations!inner(station_name, lat, lon)")
        .gte("date", since.toISOString())
        .order("date", { ascending: false })
        .limit(5000) // raise if you need more; default cap is 1000
        .returns<Reading[]>();

      if (error) {
        console.error("Supabase error:", error);
        setError(error.message);
      } else {
        setReadings(data ?? []);
      }
      setLoading(false);
    }

    fetchData();
  }, []);

  if (loading) return <p className="p-4">Loading AQI data...</p>;
  if (error) return <p className="p-4 text-red-600">Failed to load data: {error}</p>;

  return <AQITable readings={readings} />;
}