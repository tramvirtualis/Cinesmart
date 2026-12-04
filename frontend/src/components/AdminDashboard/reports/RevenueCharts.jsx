import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';

export default function RevenueCharts({
  dailyRevenue,
  formatPrice,
  revenueByMovie,
  cinemaPerformance,
  COLORS,
}) {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        {/* Daily Revenue - Full Width */}
        <div className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">Xu hướng doanh thu (30 ngày)</h2>
          </div>
          <div className="admin-card__content">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={dailyRevenue}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffd159" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ffd159" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="displayDate" 
                  stroke="#c9c4c5"
                  fontSize={12}
                  tick={{ fill: '#c9c4c5' }}
                />
                <YAxis 
                  stroke="#c9c4c5"
                  fontSize={12}
                  tick={{ fill: '#c9c4c5' }}
                  tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(20, 15, 16, 0.95)', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                  }}
                  formatter={(value) => [formatPrice(value), 'Doanh thu']}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#ffd159" 
                  strokeWidth={3}
                  dot={{ fill: '#ffd159', r: 5, strokeWidth: 2, stroke: '#1a1517' }}
                  activeDot={{ r: 7 }}
                  fill="url(#revenueGradient)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px' }}>
          {/* Revenue by Movie */}
          <div className="admin-card">
            <div className="admin-card__header">
              <h2 className="admin-card__title">Top phim theo doanh thu</h2>
            </div>
            <div className="admin-card__content">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={revenueByMovie.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="title" 
                    angle={-35}
                    textAnchor="end"
                    height={120}
                    stroke="#c9c4c5"
                    fontSize={11}
                    tick={{ fill: '#c9c4c5' }}
                  />
                  <YAxis 
                    stroke="#c9c4c5"
                    fontSize={12}
                    tick={{ fill: '#c9c4c5' }}
                    tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(20, 15, 16, 0.95)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                    formatter={(value) => [formatPrice(value), 'Doanh thu']}
                  />
                  <Bar dataKey="revenue" fill="#e83b41" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue by Cinema - Pie Chart */}
          <div className="admin-card">
            <div className="admin-card__header">
              <h2 className="admin-card__title">Phân bố doanh thu theo rạp</h2>
            </div>
            <div className="admin-card__content">
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={cinemaPerformance}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => {
                      // Shorten cinema name if too long
                      const shortName = name.length > 15 ? name.substring(0, 12) + '...' : name;
                      return `${shortName}: ${(percent * 100).toFixed(0)}%`;
                    }}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {cinemaPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(20, 15, 16, 0.95)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                    formatter={(value) => formatPrice(value)}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    wrapperStyle={{ fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
