import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export default function CustomerAndCinemaStats({
  totalCustomers,
  tierDistribution,
  formatNumber,
}) {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px' }}>
        <div className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">Tỉ lệ hạng thành viên</h2>
          </div>
          <div className="admin-card__content">
            {totalCustomers === 0 ? (
              <p style={{ color: '#c9c4c5', textAlign: 'center', padding: '40px 0' }}>Chưa có dữ liệu khách hàng</p>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={tierDistribution.filter(t => t.count > 0)}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {tierDistribution.filter(t => t.count > 0).map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(20, 15, 16, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                    formatter={(value, name, props) => [
                      `${formatNumber(value)} khách (${props.payload.sharePercent.toFixed(1)}%)`,
                      props.payload.name
                    ]}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">Chi tiết hạng thành viên</h2>
          </div>
          <div className="admin-card__content">
            <div className="admin-table">
              <table>
                <thead>
                  <tr>
                    <th>Hạng</th>
                    <th style={{ textAlign: 'right' }}>Số lượng</th>
                    <th style={{ textAlign: 'right' }}>Tỉ lệ</th>
                  </tr>
                </thead>
                <tbody>
                  {tierDistribution.map((tier) => (
                    <tr key={tier.key}>
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontWeight: 500
                        }}>
                          <span style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: tier.color,
                            flexShrink: 0
                          }} />
                          {tier.name}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', color: '#ffd159' }}>{formatNumber(tier.count)}</td>
                      <td style={{ textAlign: 'right', color: '#4caf50', fontWeight: 600 }}>
                        {tier.sharePercent.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                  <tr style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <td style={{ fontWeight: 700 }}>Tổng cộng</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#fff' }}>{formatNumber(totalCustomers)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#fff' }}>100%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
