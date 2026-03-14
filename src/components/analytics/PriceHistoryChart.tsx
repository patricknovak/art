"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface ChartData {
  year: number;
  average: number;
  median: number;
  highest: number;
  sales: number;
}

function formatPrice(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value}`;
}

export function PriceHistoryChart({ data }: { data: ChartData[] }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="year"
            stroke="var(--muted-foreground)"
            fontSize={12}
          />
          <YAxis
            tickFormatter={formatPrice}
            stroke="var(--muted-foreground)"
            fontSize={12}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              fontSize: "13px",
            }}
            formatter={(value, name) => [
              formatPrice(Number(value)),
              String(name).charAt(0).toUpperCase() + String(name).slice(1),
            ]}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="average"
            stroke="#8B4513"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Average"
          />
          <Line
            type="monotone"
            dataKey="median"
            stroke="#D4A574"
            strokeWidth={2}
            dot={{ r: 3 }}
            name="Median"
          />
          <Line
            type="monotone"
            dataKey="highest"
            stroke="#6B3410"
            strokeWidth={1}
            strokeDasharray="5 5"
            dot={{ r: 3 }}
            name="Highest"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
