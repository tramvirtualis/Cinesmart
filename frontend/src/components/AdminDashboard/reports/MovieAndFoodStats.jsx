export default function MovieAndFoodStats({
  top5Movies,
  formatNumber,
  formatPrice,
  foodComboSales,
}) {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Top 5 Movies by Ticket */}
        <div className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">🏆 Top 5 phim bán chạy</h2>
          </div>
          <div className="admin-card__content">
            <div className="admin-table">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Hạng</th>
                    <th>Phim</th>
                    <th style={{ textAlign: 'right' }}>Vé</th>
                    <th style={{ textAlign: 'right' }}>Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {top5Movies.map((movie) => (
                    <tr key={movie.movieId}>
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: movie.rank === 1 ? 'linear-gradient(135deg, #ffd700, #ffed4e)' : 
                                      movie.rank === 2 ? 'linear-gradient(135deg, #c0c0c0, #e8e8e8)' : 
                                      movie.rank === 3 ? 'linear-gradient(135deg, #cd7f32, #f4a460)' : 
                                      'rgba(255,255,255,0.1)',
                          color: movie.rank <= 3 ? '#000' : '#fff',
                          fontSize: '14px',
                          fontWeight: 700,
                          boxShadow: movie.rank <= 3 ? '0 2px 8px rgba(0,0,0,0.3)' : 'none'
                        }}>
                          {movie.rank}
                        </span>
                      </td>
                      <td style={{ fontWeight: 500 }}>{movie.title}</td>
                      <td style={{ textAlign: 'right', color: '#2196f3' }}>{formatNumber(movie.tickets)}</td>
                      <td style={{ textAlign: 'right', color: '#4caf50', fontWeight: 600 }}>{formatPrice(movie.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Food Combo Sales - Only show if there's data */}
        {foodComboSales && foodComboSales.length > 0 && (
          <div className="admin-card">
            <div className="admin-card__header">
              <h2 className="admin-card__title">🍿 Doanh số combo đồ ăn</h2>
            </div>
            <div className="admin-card__content">
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>Combo</th>
                      <th style={{ textAlign: 'right' }}>SL</th>
                      <th style={{ textAlign: 'right' }}>Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {foodComboSales.map((combo, idx) => (
                      <tr key={combo.id || idx}>
                        <td style={{ fontWeight: 500 }}>{combo.name}</td>
                        <td style={{ textAlign: 'right', color: '#ffd159' }}>{formatNumber(combo.quantity)}</td>
                        <td style={{ textAlign: 'right', color: '#4caf50', fontWeight: 600 }}>{formatPrice(combo.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
