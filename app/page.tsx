"use client";

import { IndustrialDashboard } from "@/components/industrial-dashboard";
import RealTimeDashboard from "@/components/RealTimeDashboard";

export default function Page() {
  return (
    <div>
      <IndustrialDashboard />
      
      <RealTimeDashboard />
    </div>
  );
}
