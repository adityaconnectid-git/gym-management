import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ProgressLogRecord } from '@/src/services/firestoreService';

interface MemberProgressChartProps {
  logs: ProgressLogRecord[];
}

export function MemberProgressChart({ logs }: MemberProgressChartProps) {
  if (logs.length === 0) {
    return (
      <div className="h-[220px] rounded-xl bg-black/30 border border-white/10 flex items-center justify-center text-xs text-[#A1A1AA]">
        No progress check-ins logged yet. Record your first weigh-in to plot trends.
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full rounded-xl bg-black/30 border border-white/10 p-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={logs} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
          <XAxis
            dataKey="dateKey"
            tick={{ fill: '#A1A1AA', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
          />
          <YAxis
            tick={{ fill: '#A1A1AA', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#09090B',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#FFFFFF',
            }}
          />
          <Line
            type="monotone"
            dataKey="weightKg"
            name="Weight (kg)"
            stroke="#FFFFFF"
            strokeWidth={2}
            dot={{ r: 3, fill: '#FFFFFF' }}
          />
          <Line
            type="monotone"
            dataKey="squatKg"
            name="Squat (kg)"
            stroke="#F97316"
            strokeWidth={2}
            dot={{ r: 3, fill: '#F97316' }}
          />
          <Line
            type="monotone"
            dataKey="benchKg"
            name="Bench (kg)"
            stroke="#FB923C"
            strokeWidth={1.8}
            dot={{ r: 2.5, fill: '#FB923C' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
