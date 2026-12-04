import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;

  return (
    <div
      className="rounded-2xl border px-3.5 py-2.5 shadow-lg text-xs"
      style={{
        backgroundColor: '#FFFFFF',
        borderColor: 'var(--border-strong)',
        color: '#4A4A4A',
      }}
    >
      <p className="font-semibold text-sm mb-1">
        {item.fullDay} {item.shortDate ? `(${item.shortDate})` : ''}
      </p>
      {item.isFuture ? (
        <p style={{ color: 'var(--text-muted)' }}>Upcoming day</p>
      ) : (
        <div className="space-y-0.5">
          <p className="font-medium" style={{ color: '#6D8196' }}>
            Completion: {item.percentage}%
          </p>
          <p style={{ color: 'var(--text-secondary)' }}>
            {item.completed} of {item.total} routines completed
          </p>
        </div>
      )}
    </div>
  );
}

export default function WeeklyChart({ data = [], height = 250 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(203, 203, 203, 0.55)"
          />
          <XAxis
            dataKey="dayLabel"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#686868', fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#868686', fontSize: 11 }}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            cursor={{ fill: 'rgba(109, 129, 150, 0.08)', radius: 8 }}
            content={<CustomTooltip />}
          />
          <Bar dataKey="percentage" radius={[10, 10, 10, 10]} maxBarSize={36}>
            {data.map((entry, idx) => {
              let fill = '#6D8196';
              if (entry.isFuture) {
                fill = 'rgba(203, 203, 203, 0.45)';
              } else if (entry.isToday) {
                fill = '#4A4A4A';
              } else if (entry.percentage < 50) {
                fill = '#CBCBCB';
              }
              return <Cell key={`cell-${idx}`} fill={fill} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
