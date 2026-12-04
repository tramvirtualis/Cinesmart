export default function BookingFilters({
  setOrderTypeFilter,
  orderTypeFilter,
  allOrdersCount,
  ticketOrdersCount,
  foodOrdersCount,
  searchTerm,
  setSearchTerm,
  filterCinema,
  setFilterCinema,
  cinemasList,
  filterMovie,
  setFilterMovie,
  moviesList,
  filterStatus,
  setFilterStatus,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
}) {
  return (
    <>
      <div className="admin-card__header">
        <h2 className="admin-card__title">Quản lý đặt vé & đồ ăn</h2>

        {/* Order Type Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '16px',
          borderBottom: '2px solid #333',
          paddingBottom: '8px'
        }}>
          <button
            onClick={() => setOrderTypeFilter('ALL')}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: orderTypeFilter === 'ALL' ? '#e83b41' : 'transparent',
              color: orderTypeFilter === 'ALL' ? '#fff' : '#9e9e9e',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: orderTypeFilter === 'ALL' ? 600 : 400,
              transition: 'all 0.2s',
              borderBottom: orderTypeFilter === 'ALL' ? '2px solid #e83b41' : '2px solid transparent',
              marginBottom: orderTypeFilter === 'ALL' ? '-2px' : '0'
            }}
          >
            Tất cả ({allOrdersCount})
          </button>
          <button
            onClick={() => setOrderTypeFilter('TICKET')}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: orderTypeFilter === 'TICKET' ? '#e83b41' : 'transparent',
              color: orderTypeFilter === 'TICKET' ? '#fff' : '#9e9e9e',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: orderTypeFilter === 'TICKET' ? 600 : 400,
              transition: 'all 0.2s',
              borderBottom: orderTypeFilter === 'TICKET' ? '2px solid #e83b41' : '2px solid transparent',
              marginBottom: orderTypeFilter === 'TICKET' ? '-2px' : '0'
            }}
          >
            🎬 Đơn vé ({ticketOrdersCount})
          </button>
          <button
            onClick={() => setOrderTypeFilter('FOOD_ONLY')}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: orderTypeFilter === 'FOOD_ONLY' ? '#e83b41' : 'transparent',
              color: orderTypeFilter === 'FOOD_ONLY' ? '#fff' : '#9e9e9e',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: orderTypeFilter === 'FOOD_ONLY' ? 600 : 400,
              transition: 'all 0.2s',
              borderBottom: orderTypeFilter === 'FOOD_ONLY' ? '2px solid #e83b41' : '2px solid transparent',
              marginBottom: orderTypeFilter === 'FOOD_ONLY' ? '-2px' : '0'
            }}
          >
            🍿 Đơn đồ ăn ({foodOrdersCount})
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="movie-search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
            <input className="movie-search__input" placeholder="Tìm tên KH, sđt, phim, rạp..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="movie-filter" value={filterCinema} onChange={(e) => setFilterCinema(e.target.value)}>
            <option value="">Tất cả rạp</option>
            {cinemasList.map(c => <option key={c.complexId} value={c.complexId}>#{c.complexId} - {c.name}</option>)}
          </select>
          {orderTypeFilter !== 'FOOD_ONLY' && (
            <select className="movie-filter" value={filterMovie} onChange={(e) => setFilterMovie(e.target.value)}>
              <option value="">Tất cả phim</option>
              {moviesList.map(m => <option key={m.movieId} value={m.movieId}>{m.title}</option>)}
            </select>
          )}
          <select className="movie-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">Còn hạn</option>
            <option value="EXPIRED">Hết hạn</option>
          </select>
          <input type="date" className="movie-filter" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <input type="date" className="movie-filter" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
      </div>
    </>
  );
}
