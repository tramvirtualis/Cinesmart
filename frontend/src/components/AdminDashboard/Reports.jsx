import React, { useState } from 'react';
import ReportFilters from './reports/ReportFilters.jsx';
import ReportSummaryCards from './reports/ReportSummaryCards.jsx';
import RevenueCharts from './reports/RevenueCharts.jsx';
import CustomerAndCinemaStats from './reports/CustomerAndCinemaStats.jsx';
import MovieAndFoodStats from './reports/MovieAndFoodStats.jsx';
import PeakHoursChart from './reports/PeakHoursChart.jsx';
import useReportMetrics from './reports/useReportMetrics';
import useReportData from './reports/useReportData';

const TIER_CONFIG = [
  { key: 'PLATINUM', name: 'Bạch kim', color: '#7c4dff' },
  { key: 'GOLD', name: 'Vàng', color: '#ffd159' },
  { key: 'SILVER', name: 'Bạc', color: '#9e9e9e' },
  { key: 'MEMBER', name: 'Thành viên', color: '#5c5c5c' },
];

// Reports Component
function Reports({ movies, cinemas, users }) {
  const [timeRange, setTimeRange] = useState('30');
  const [selectedCinema, setSelectedCinema] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [, setAllShowtimes] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  
  useReportData({ setLoading, cinemas, setOrders, setAllUsers, movies, setAllShowtimes });
  const {
    summaryStats,
    revenueByMovie,
    dailyRevenue,
    top5Movies,
    cinemaPerformance,
    foodComboSales,
    peakHours,
    tierDistribution,
    totalCustomers,
    formatPrice,
    formatNumber,
    COLORS,
  } = useReportMetrics({ timeRange, orders, selectedCinema, movies, cinemas, allUsers, users, TIER_CONFIG });
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px', color: '#fff' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid rgba(232, 59, 65, 0.3)',
            borderTop: '4px solid #e83b41',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p>Đang tải dữ liệu báo cáo...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Description */}
      <p style={{ color: '#c9c4c5', fontSize: '14px', marginBottom: '8px' }}>
        Tổng quan hiệu suất kinh doanh và xu hướng doanh thu
      </p>

      {/* Filters */}
      <ReportFilters
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        selectedCinema={selectedCinema}
        setSelectedCinema={setSelectedCinema}
        cinemas={cinemas}
      />

      {/* Summary Cards - 2 rows */}
      <ReportSummaryCards
        formatPrice={formatPrice}
        summaryStats={summaryStats}
        formatNumber={formatNumber}
        totalCustomers={totalCustomers}
      />

      {/* Main Charts */}
      <RevenueCharts
        dailyRevenue={dailyRevenue}
        formatPrice={formatPrice}
        revenueByMovie={revenueByMovie}
        cinemaPerformance={cinemaPerformance}
        COLORS={COLORS}
      />

      {/* Member Tier Distribution */}
      <CustomerAndCinemaStats
        totalCustomers={totalCustomers}
        tierDistribution={tierDistribution}
        formatNumber={formatNumber}
      />

      {/* Tables Section */}
      <MovieAndFoodStats
        top5Movies={top5Movies}
        formatNumber={formatNumber}
        formatPrice={formatPrice}
        foodComboSales={foodComboSales}
      />

      {/* Peak Hours Analysis */}
      <PeakHoursChart
        peakHours={peakHours}
        formatPrice={formatPrice}
      />
    </div>
  );
}

export default Reports;