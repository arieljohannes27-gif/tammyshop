"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

type SeriesPoint = {
  label: string;
  gmvCents?: number;
  commissionCents?: number;
  driverEarningsCents?: number;
  youKeptCents?: number;
};

type DriverBar = {
  name: string;
  earningsCents: number;
};

function randToRand(cents: number) {
  return formatCurrency(cents);
}

export function NetworkMoneyChart({ data }: { data: SeriesPoint[] }) {
  if (!data.length) {
    return <p className="text-sm text-text-secondary">No paid trips in this window yet.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gmvFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#111111" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#111111" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="driverFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffc72c" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#ffc72c" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e8e8ed" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#6e6e73", fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fill: "#6e6e73", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `R${Math.round(Number(v) / 100)}`}
            width={44}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 14,
              border: "1px solid #e8e8ed",
              boxShadow: "0 8px 30px rgba(17,17,17,0.06)",
            }}
            formatter={(value, name) => [randToRand(Number(value ?? 0)), String(name)]}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="gmvCents"
            name="GMV"
            stroke="#111111"
            fill="url(#gmvFill)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="driverEarningsCents"
            name="Driver take-home"
            stroke="#c9a000"
            fill="url(#driverFill)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="commissionCents"
            name="Platform 10%"
            stroke="#2d9cff"
            fill="transparent"
            strokeWidth={2}
            strokeDasharray="4 4"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DriverDailyEarningsChart({ data }: { data: SeriesPoint[] }) {
  if (!data.length) {
    return <p className="text-sm text-text-secondary">Complete paid trips to see your daily chart.</p>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="keptFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffc72c" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#ffc72c" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e8e8ed" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#6e6e73", fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fill: "#6e6e73", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `R${Math.round(Number(v) / 100)}`}
            width={44}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 14,
              border: "1px solid #e8e8ed",
              boxShadow: "0 8px 30px rgba(17,17,17,0.06)",
            }}
            formatter={(value) => [randToRand(Number(value ?? 0)), "You kept"]}
          />
          <Area
            type="monotone"
            dataKey="youKeptCents"
            name="You kept"
            stroke="#111111"
            fill="url(#keptFill)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopDriversChart({ data }: { data: DriverBar[] }) {
  if (!data.length) {
    return <p className="text-sm text-text-secondary">No driver earnings in this window yet.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="#e8e8ed" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#6e6e73", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `R${Math.round(Number(v) / 100)}`}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={100}
            tick={{ fill: "#6e6e73", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 14,
              border: "1px solid #e8e8ed",
              boxShadow: "0 8px 30px rgba(17,17,17,0.06)",
            }}
            formatter={(value) => [randToRand(Number(value ?? 0)), "Take-home"]}
          />
          <Bar dataKey="earningsCents" name="Take-home" fill="#ffc72c" radius={[0, 10, 10, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
