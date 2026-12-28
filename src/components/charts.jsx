"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export const CHART_COLORS = [
  "#102B7B",
  "#2563eb",
  "#60a5fa",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#ef4444",
  "#64748b",
];

function ChartTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg">
      {label ? <p className="mb-1 font-semibold text-foreground">{label}</p> : null}
      {payload.map((entry) => (
        <p key={`${entry.dataKey}-${entry.name}`} className="text-muted-foreground">
          {entry.name}:{" "}
          <span className="font-semibold text-foreground">
            {currency ? formatCurrency(entry.value) : entry.value}
          </span>
        </p>
      ))}
    </div>
  );
}

export function ChartCard({ title, description, children, action, height = 280, empty = false, emptyText = "No data yet. Activity will appear here." }) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-2 pt-5">
        <div>
          <h2 className="text-base font-bold text-foreground">{title}</h2>
          {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="flex-1 px-3 pb-4 pt-2">
        {empty ? (
          <div style={{ height }} className="flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <BarChart3 className="h-7 w-7 opacity-40" />
            {emptyText}
          </div>
        ) : (
          <div style={{ width: "100%", height }}>
            <ResponsiveContainer width="100%" height="100%">
              {children}
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </Card>
  );
}

export function AreaTrendChart({
  data = [],
  xKey = "month",
  yKey = "revenue",
  name = "Revenue",
  currency = true,
  color = "#102B7B",
}) {
  return (
    <AreaChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
      <defs>
        <linearGradient id={`grad-${yKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={color} stopOpacity={0.35} />
          <stop offset="95%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
      <XAxis
        dataKey={xKey}
        tickLine={false}
        axisLine={false}
        tick={{ fontSize: 11 }}
        tickFormatter={(v) => {
          if (typeof v === "string" && /^\d{4}-\d{2}$/.test(v)) {
            const [y, m] = v.split("-");
            const d = new Date(Number(y), Number(m) - 1, 1);
            return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
          }
          return v;
        }}
        className="text-muted-foreground"
      />
      <YAxis
        tickLine={false}
        axisLine={false}
        width={62}
        tick={{ fontSize: 11 }}
        tickFormatter={(v) => (currency ? `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}` : v)}
        className="text-muted-foreground"
      />
      <Tooltip content={<ChartTooltip currency={currency} />} />
      <Area
        type="monotone"
        dataKey={yKey}
        name={name}
        stroke={color}
        strokeWidth={2.5}
        fill={`url(#grad-${yKey})`}
        dot={{ r: 3, strokeWidth: 2, fill: "#fff" }}
        activeDot={{ r: 5 }}
      />
    </AreaChart>
  );
}

export function HorizontalBarChart({
  data = [],
  labelKey = "name",
  valueKey = "count",
  name = "Listings",
  color = "#102B7B",
}) {
  return (
    <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
      <XAxis type="number" hide />
      <YAxis
        type="category"
        dataKey={labelKey}
        width={110}
        tickLine={false}
        axisLine={false}
        tick={{ fontSize: 11 }}
        className="text-muted-foreground"
      />
      <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(16,43,123,0.06)" }} />
      <Bar dataKey={valueKey} name={name} fill={color} radius={[0, 6, 6, 0]} barSize={16} />
    </BarChart>
  );
}

export function StatusDonutChart({ data = [], name = "Orders", colors = CHART_COLORS, height = 280 }) {
  return (
    <ChartCard title={name} height={height} empty={!data.length}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="46%"
          innerRadius={54}
          outerRadius={84}
          paddingAngle={2}
          strokeWidth={0}
        >
          {data.map((entry, idx) => (
            <Cell key={entry.name} fill={colors[idx % colors.length]} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip />} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
        />
      </PieChart>
    </ChartCard>
  );
}

export function toChartData(rows = [], keyField = "status", valueField = "count", labelFn = (v) => v) {
  return rows.map((r) => ({
    name: labelFn(r[keyField] ?? "unknown"),
    value: r[valueField] ?? 0,
  }));
}
