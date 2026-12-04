import { useEffect, useState } from 'react';
import { getExpenseStatistics, updateOldOrders } from '../../services/customer.js';

const EMPTY_STATS = {
  totalSpent: 0,
  last12MonthsSpent: 0,
  totalTickets: 0,
  totalOrders: 0,
  totalTopUp: 0,
  thisMonthSpent: 0,
  lastMonthSpent: 0,
  lastThreeMonthsSpent: 0,
};

export default function ExpensesTab() {
  const [expenseStats, setExpenseStats] = useState(EMPTY_STATS);
  const [loadingExpenseStats, setLoadingExpenseStats] = useState(false);

  useEffect(() => {
    const loadExpenseStatistics = async () => {
      if (!localStorage.getItem('jwt')) return;
      setLoadingExpenseStats(true);
      try {
        // Cập nhật vnpPayDate cho các đơn cũ trước khi thống kê
        await updateOldOrders();
        const stats = await getExpenseStatistics();
        setExpenseStats(Object.fromEntries(
          Object.keys(EMPTY_STATS).map((key) => [key, stats[key] ? Number(stats[key]) : 0])
        ));
      } catch {
        // Giữ giá trị mặc định khi lỗi
      } finally {
        setLoadingExpenseStats(false);
      }
    };
    loadExpenseStatistics();
  }, []);

  return (
    <div>
      {loadingExpenseStats ? (
        <div className="text-center py-[60px] px-5 text-[#c9c4c5]">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#ffd159] mb-5"></div>
          <p className="text-base m-0">Đang tải thống kê chi tiêu...</p>
        </div>
      ) : (
        <>
          {/* Main Statistics - 3 columns */}
          <div className="profile-stats-grid" style={{ marginBottom: '32px', gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {/* Tổng chi tiêu (all-time) */}
            <div className="profile-stat-card">
              <div className="profile-stat-card__icon text-[#ffd159]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23"/>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
              </div>
              <div className="profile-stat-card__content">
                <div className="profile-stat-card__value">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(expenseStats.totalSpent)}
                </div>
                <div className="profile-stat-card__label">Tổng chi tiêu</div>
              </div>
            </div>

            {/* Tổng số đơn hàng */}
            <div className="profile-stat-card">
              <div className="profile-stat-card__icon text-[#4caf50]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
                  <path d="M9 12h6M9 16h6"/>
                </svg>
              </div>
              <div className="profile-stat-card__content">
                <div className="profile-stat-card__value">{expenseStats.totalOrders}</div>
                <div className="profile-stat-card__label">Tổng số đơn hàng</div>
              </div>
            </div>

            {/* Tổng số tiền nạp vào ví */}
            <div className="profile-stat-card">
              <div className="profile-stat-card__icon text-[#4a90e2]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                  <line x1="1" y1="10" x2="23" y2="10"/>
                </svg>
              </div>
              <div className="profile-stat-card__content">
                <div className="profile-stat-card__value">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(expenseStats.totalTopUp)}
                </div>
                <div className="profile-stat-card__label">Tổng số tiền nạp vào ví</div>
              </div>
            </div>
          </div>

          {/* Monthly Expenses */}
          <div className="profile-section">
            <h2 className="profile-section__title">Chi tiêu theo tháng</h2>
            <div style={{ marginTop: '20px', padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontSize: '13px', color: '#c9c4c5', marginBottom: '8px' }}>Tháng này</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(expenseStats.thisMonthSpent)}
                  </div>
                </div>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontSize: '13px', color: '#c9c4c5', marginBottom: '8px' }}>Tháng trước</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(expenseStats.lastMonthSpent)}
                  </div>
                </div>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontSize: '13px', color: '#c9c4c5', marginBottom: '8px' }}>3 tháng qua</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(expenseStats.lastThreeMonthsSpent)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
