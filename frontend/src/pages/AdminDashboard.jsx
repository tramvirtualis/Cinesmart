import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar } from 'recharts';
import { useEnums } from '../hooks/useEnums';
import { cinemaComplexService } from '../services/cinemaComplexService';
import FoodBeverageManagement from '../components/AdminDashboard/FoodBeverageManagement';
import MovieManagement from '../components/AdminDashboard/MovieManagement';
import CinemaManagement from '../components/AdminDashboard/CinemaManagement';
import UserManagement from '../components/AdminDashboard/UserManagement';
import VoucherManagement from '../components/AdminDashboard/VoucherManagement';
import BookingManagement from '../components/AdminDashboard/BookingManagement';
import Reports from '../components/AdminDashboard/Reports';
import PriceManagement from '../components/AdminDashboard/PriceManagement';
import BannerManagement from '../components/AdminDashboard/BannerManagement';
import ActivityManagement from '../components/AdminDashboard/ActivityManagement';
import ReviewManagement from '../components/AdminDashboard/ReviewManagement';
import AdminShowtimeView from '../components/AdminDashboard/AdminShowtimeView';
import { initialCinemas, initialMovies, initialBookingOrders, initialPrices, initialFoodBeverages, initialVouchers, initialUsers } from '../components/AdminDashboard/adminSampleData';
import AdminSidebar from '../components/AdminDashboard/layout/AdminSidebar.jsx';
import AdminHeader from '../components/AdminDashboard/layout/AdminHeader.jsx';
import '../styles/admin/animations.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  useEnums(); // Tải trước enums cho các trang quản lý con
  const [activeSection, setActiveSection] = useState('movies');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hasNewActivity, setHasNewActivity] = useState(false);
  const [movies, setMovies] = useState(initialMovies);
  const [cinemas, setCinemas] = useState([]);
  const [, setLoadingCinemas] = useState(true);
  const [users, setUsers] = useState(initialUsers);
  const [vouchers, setVouchers] = useState(initialVouchers);
  const [orders, setOrders] = useState(initialBookingOrders);
  const [prices, setPrices] = useState(initialPrices);
  const [foodBeverages, setFoodBeverages] = useState(initialFoodBeverages);
  const [banners, setBanners] = useState([]);

  // Kiểm tra role - chỉ ADMIN mới được phép truy cập
  useEffect(() => {
    const checkRole = () => {
      try {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
          navigate('/signin');
          return;
        }
        const user = JSON.parse(userStr);
        const role = (user.role || '').toString().toUpperCase().trim();
        
        if (role !== 'ADMIN') {
          // Nếu không phải ADMIN, redirect về dashboard tương ứng hoặc home
          if (role === 'MANAGER') {
            navigate('/manager');
          } else if (role === 'CUSTOMER') {
            navigate('/');
          } else {
            navigate('/signin');
          }
        }
      } catch (e) {
        console.error('Error checking role:', e);
        navigate('/signin');
      }
    };
    
    checkRole();
  }, [navigate]);

  // Load cinemas from API
  useEffect(() => {
    const loadCinemas = async () => {
      setLoadingCinemas(true);
      try {
        const result = await cinemaComplexService.getAllCinemaComplexesAdmin();
        if (result.success && result.data) {
          setCinemas(result.data);
        } else {
          console.error('Failed to load cinemas:', result.error);
          setCinemas(initialCinemas); // Fallback to initial data
        }
      } catch (error) {
        console.error('Error loading cinemas:', error);
        setCinemas(initialCinemas); // Fallback to initial data
      } finally {
        setLoadingCinemas(false);
      }
    };
    loadCinemas();
  }, []);

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        setHasNewActivity={setHasNewActivity}
        hasNewActivity={hasNewActivity}
      />

      {/* Main Content */}
      <div className={`admin-main ${!sidebarOpen ? 'admin-main--sidebar-closed' : ''}`}>
        {/* Top Bar */}
        <AdminHeader
          activeSection={activeSection}
        />

        {/* Content Area */}
        <main className="admin-content">
          {activeSection === 'movies' && (
            <MovieManagement movies={movies} onMoviesChange={setMovies} />
          )}

          {activeSection === 'cinemas' && (
            <CinemaManagement cinemas={cinemas} onCinemasChange={setCinemas} />
          )}

          {activeSection === 'bookings' && (
            <BookingManagement orders={orders} cinemas={cinemas} movies={movies} onOrdersChange={setOrders} />
          )}

          {activeSection === 'users' && (
            <UserManagement users={users} cinemas={cinemas} vouchers={vouchers} onUsersChange={setUsers} onVouchersChange={setVouchers} />
          )}

          {activeSection === 'vouchers' && (
            <VoucherManagement vouchers={vouchers} users={users} onVouchersChange={setVouchers} />
          )}

          {activeSection === 'foodbeverages' && (
            <FoodBeverageManagement items={foodBeverages} onItemsChange={setFoodBeverages} />
          )}

          {activeSection === 'banners' && (
            <BannerManagement banners={banners} onBannersChange={setBanners} />
          )}

              {activeSection === 'prices' && (
                <PriceManagement prices={prices} onPricesChange={setPrices} />
          )}


          {activeSection === 'reviews' && (
            <ReviewManagement />
          )}

          {activeSection === 'activities' && (
            <ActivityManagement onNewActivity={() => setHasNewActivity(true)} />
          )}

          {activeSection === 'showtimes' && (
            <AdminShowtimeView />
          )}

          {activeSection === 'reports' && (
            <Reports 
              orders={orders}
              movies={movies}
              cinemas={cinemas}
              vouchers={vouchers}
              users={users}
            />
          )}
        </main>
      </div>
    </div>
  );
}

