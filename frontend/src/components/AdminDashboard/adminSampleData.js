// Dữ liệu mẫu khởi tạo cho Admin Dashboard (trước khi tải dữ liệu thật từ API)

function generateSeats(rows, cols) {
  const seats = [];
  const rowLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  
  // Calculate walkway positions (every 4-5 seats, and in the middle if cols > 10)
  const walkwayPositions = new Set();
  for (let col = 5; col <= cols; col += 5) {
    walkwayPositions.add(col);
  }
  // Add middle walkway if room is wide enough
  if (cols > 10) {
    const middle = Math.floor(cols / 2);
    walkwayPositions.add(middle);
    walkwayPositions.add(middle + 1);
  }
  
  for (let row = 0; row < rows; row++) {
    for (let col = 1; col <= cols; col++) {
      // Skip walkway columns
      if (walkwayPositions.has(col)) continue;
      
      // Determine seat type based on row position
      let seatType = 'NORMAL';
      if (row < Math.floor(rows * 0.15)) {
        // First ~15% rows are VIP
        seatType = 'VIP';
      } else if (row >= rows - 2 && cols > 12) {
        // Last 2 rows might have couple seats in wide rooms
        // Randomly assign some couple seats (about 20%)
        if (Math.random() < 0.2) {
          seatType = 'COUPLE';
        }
      }
      
      seats.push({
        seatId: `${rowLetters[row]}${col}`,
        row: rowLetters[row],
        column: col,
        type: seatType,
        status: true
      });
    }
  }
  
  return seats;
}

export const initialCinemas = [
  {
    complexId: 1,
    name: 'Cinestar Quốc Thanh',
    address: '271 Nguyễn Trãi, Quận 1, TP.HCM',
    rooms: [
      {
        roomId: 1,
        roomName: 'Phòng 1',
        roomType: '2D',
        rows: 10,
        cols: 12,
        seats: generateSeats(10, 12)
      },
      {
        roomId: 2,
        roomName: 'Phòng 2',
        roomType: '3D',
        rows: 8,
        cols: 14,
        seats: generateSeats(8, 14)
      }
    ]
  },
  {
    complexId: 2,
    name: 'Cinestar Hai Bà Trưng',
    address: '135 Hai Bà Trưng, Quận 1, TP.HCM',
    rooms: [
      {
        roomId: 3,
        roomName: 'Phòng 1',
        roomType: '2D',
        rows: 12,
        cols: 15,
        seats: generateSeats(12, 15)
      }
    ]
  }
];

export const initialMovies = [
  {
    movieId: 1,
    title: 'Inception',
    genre: 'ACTION',
    duration: 148,
    releaseDate: '2010-07-16',
    ageRating: '13+',
    actor: 'Leonardo DiCaprio, Marion Cotillard, Tom Hardy',
    director: 'Christopher Nolan',
    description: 'A skilled thief is given a chance at redemption if he can perform an impossible task: Inception, planting an idea in someone\'s mind.',
    trailerURL: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    status: 'NOW_SHOWING',
    languages: ['VIETSUB', 'VIETNAMESE_DUB'],
    formats: ['2D', '3D']
  },
  {
    movieId: 2,
    title: 'Interstellar',
    genre: 'SCI-FI',
    duration: 169,
    releaseDate: '2014-11-07',
    ageRating: '13+',
    actor: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain',
    director: 'Christopher Nolan',
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    trailerURL: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    status: 'NOW_SHOWING',
    languages: ['VIETSUB'],
    formats: ['2D']
  },
  {
    movieId: 3,
    title: 'The Dark Knight',
    genre: 'ACTION',
    duration: 152,
    releaseDate: '2008-07-18',
    ageRating: '16+',
    actor: 'Christian Bale, Heath Ledger, Aaron Eckhart',
    director: 'Christopher Nolan',
    description: 'Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    trailerURL: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    status: 'NOW_SHOWING',
    languages: ['VIETSUB'],
    formats: ['2D']
  },
  {
    movieId: 4,
    title: 'Drive My Car',
    genre: 'DRAMA',
    duration: 179,
    releaseDate: '2021-08-20',
    ageRating: '13+',
    actor: 'Hidetoshi Nishijima, Tōko Miura, Masaki Okada',
    director: 'Ryusuke Hamaguchi',
    description: 'A widowed actor who directs theatre productions embarks on a road trip with a young female chauffeur.',
    trailerURL: 'https://www.youtube.com/watch?v=6BPKPb_RTwI',
    poster: 'https://image.tmdb.org/t/p/w500/lXi2YKI3m30qtX9cB5GPz8b3uaw.jpg',
    status: 'NOW_SHOWING',
    languages: ['VIETSUB'],
    formats: ['2D']
  },
  {
    movieId: 5,
    title: 'Wicked',
    genre: 'FANTASY',
    duration: 165,
    releaseDate: '2024-11-27',
    ageRating: '13+',
    actor: 'Cynthia Erivo, Ariana Grande, Jonathan Bailey',
    director: 'Jon M. Chu',
    description: 'The untold story of the witches of Oz.',
    trailerURL: 'https://www.youtube.com/watch?v=Y5BeTH2c3WA',
    poster: 'https://image.tmdb.org/t/p/w500/9azEue8jX6n8WcN6iYG3PaY5E9R.jpg',
    status: 'COMING_SOON',
    languages: ['VIETSUB'],
    formats: ['2D']
  },
];

export const initialBookingOrders = [
  {
    bookingId: 1001,
    user: { name: 'Nguyễn Văn A', email: 'a@example.com', phone: '0909000001' },
    movieId: 1,
    movieTitle: 'Inception',
    cinemaComplexId: 1,
    cinemaName: 'Cinestar Quốc Thanh',
    roomId: 1,
    roomName: 'Phòng 1',
    showtime: '2025-11-11T19:30:00',
    seats: ['E7', 'E8'],
    pricePerSeat: 120000,
    totalAmount: 240000,
    status: 'PAID', // PAID | CANCELED | REFUNDED
    paymentMethod: 'VNPAY' // VNPAY | MOMO | CASH
  },
  {
    bookingId: 1002,
    user: { name: 'Trần Thị B', email: 'b@example.com', phone: '0909000002' },
    movieId: 2,
    movieTitle: 'Interstellar',
    cinemaComplexId: 2,
    cinemaName: 'Cinestar Hai Bà Trưng',
    roomId: 3,
    roomName: 'Phòng 1',
    showtime: '2025-11-12T21:00:00',
    seats: ['B5'],
    pricePerSeat: 180000,
    totalAmount: 180000,
    status: 'PAID',
    paymentMethod: 'MOMO'
  },
  {
    bookingId: 1003,
    user: { name: 'Lê Văn C', email: 'c@example.com', phone: '0909000003' },
    movieId: 3,
    movieTitle: 'The Dark Knight',
    cinemaComplexId: 1,
    cinemaName: 'Cinestar Quốc Thanh',
    roomId: 2,
    roomName: 'Phòng 2',
    showtime: '2025-11-10T20:15:00',
    seats: ['A1', 'A2', 'A3'],
    pricePerSeat: 120000,
    totalAmount: 360000,
    status: 'REFUNDED',
    paymentMethod: 'CASH'
  },
  {
    bookingId: 1004,
    user: { name: 'Phạm Thị D', email: 'd@example.com', phone: '0909000004' },
    movieId: 4,
    movieTitle: 'Drive My Car',
    cinemaComplexId: 1,
    cinemaName: 'Cinestar Quốc Thanh',
    roomId: 1,
    roomName: 'Phòng 1',
    showtime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    seats: ['F5', 'F6'],
    pricePerSeat: 120000,
    totalAmount: 240000,
    status: 'PAID',
    paymentMethod: 'VNPAY'
  },
  {
    bookingId: 1005,
    user: { name: 'Hoàng Văn E', email: 'e@example.com', phone: '0909000005' },
    movieId: 1,
    movieTitle: 'Inception',
    cinemaComplexId: 2,
    cinemaName: 'Cinestar Hai Bà Trưng',
    roomId: 3,
    roomName: 'Phòng 1',
    showtime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    seats: ['C3', 'C4', 'C5'],
    pricePerSeat: 180000,
    totalAmount: 540000,
    status: 'PAID',
    paymentMethod: 'MOMO'
  },
  {
    bookingId: 1006,
    user: { name: 'Nguyễn Thị F', email: 'f@example.com', phone: '0909000006' },
    movieId: 2,
    movieTitle: 'Interstellar',
    cinemaComplexId: 1,
    cinemaName: 'Cinestar Quốc Thanh',
    roomId: 2,
    roomName: 'Phòng 2',
    showtime: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    seats: ['D7'],
    pricePerSeat: 150000,
    totalAmount: 150000,
    status: 'PAID',
    paymentMethod: 'VNPAY'
  },
  {
    bookingId: 1007,
    user: { name: 'Trần Văn G', email: 'g@example.com', phone: '0909000007' },
    movieId: 3,
    movieTitle: 'The Dark Knight',
    cinemaComplexId: 2,
    cinemaName: 'Cinestar Hai Bà Trưng',
    roomId: 3,
    roomName: 'Phòng 1',
    showtime: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    seats: ['E9', 'E10'],
    pricePerSeat: 180000,
    totalAmount: 360000,
    status: 'PAID',
    paymentMethod: 'CASH'
  },
  {
    bookingId: 1008,
    user: { name: 'Lê Thị H', email: 'h@example.com', phone: '0909000008' },
    movieId: 1,
    movieTitle: 'Inception',
    cinemaComplexId: 1,
    cinemaName: 'Cinestar Quốc Thanh',
    roomId: 1,
    roomName: 'Phòng 1',
    showtime: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    seats: ['A5', 'A6', 'A7', 'A8'],
    pricePerSeat: 120000,
    totalAmount: 480000,
    status: 'PAID',
    paymentMethod: 'VNPAY'
  },
  {
    bookingId: 1009,
    user: { name: 'Phạm Văn I', email: 'i@example.com', phone: '0909000009' },
    movieId: 4,
    movieTitle: 'Drive My Car',
    cinemaComplexId: 2,
    cinemaName: 'Cinestar Hai Bà Trưng',
    roomId: 3,
    roomName: 'Phòng 1',
    showtime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    seats: ['B8', 'B9'],
    pricePerSeat: 180000,
    totalAmount: 360000,
    status: 'PAID',
    paymentMethod: 'MOMO'
  },
  {
    bookingId: 1010,
    user: { name: 'Hoàng Thị K', email: 'k@example.com', phone: '0909000010' },
    movieId: 2,
    movieTitle: 'Interstellar',
    cinemaComplexId: 1,
    cinemaName: 'Cinestar Quốc Thanh',
    roomId: 2,
    roomName: 'Phòng 2',
    showtime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    seats: ['G3'],
    pricePerSeat: 150000,
    totalAmount: 150000,
    status: 'PAID',
    paymentMethod: 'VNPAY'
  }
];

export const initialPrices = [
  { id: 1, roomType: '2D', seatType: 'NORMAL', price: 90000 },
  { id: 2, roomType: '2D', seatType: 'VIP', price: 120000 },
  { id: 3, roomType: '2D', seatType: 'COUPLE', price: 200000 },
  { id: 4, roomType: '3D', seatType: 'NORMAL', price: 120000 },
  { id: 5, roomType: '3D', seatType: 'VIP', price: 150000 },
  { id: 6, roomType: 'DELUXE', seatType: 'VIP', price: 180000 }
];

export const initialFoodBeverages = [
  {
    id: 1,
    name: 'Bắp rang bơ',
    category: 'FOOD',
    description: 'Bắp rang bơ thơm ngon, giòn tan',
    price: 45000,
    image: 'https://images.unsplash.com/photo-1574267432553-4b4628081c14?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE'
  },
  {
    id: 2,
    name: 'Coca Cola',
    category: 'BEVERAGE',
    description: 'Nước ngọt có ga Coca Cola 500ml',
    price: 35000,
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE'
  },
  {
    id: 3,
    name: 'Combo Phim 2',
    category: 'COMBO',
    description: '1 bắp + 2 nước ngọt',
    price: 110000,
    image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE'
  },
  {
    id: 4,
    name: 'Hot Dog',
    category: 'FOOD',
    description: 'Xúc xích Đức thơm ngon',
    price: 55000,
    image: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE'
  },
  {
    id: 5,
    name: 'Pepsi',
    category: 'BEVERAGE',
    description: 'Nước ngọt có ga Pepsi 500ml',
    price: 35000,
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE'
  },
  {
    id: 6,
    name: 'Combo Phim 3',
    category: 'COMBO',
    description: '1 bắp + 1 nước + 1 hot dog',
    price: 130000,
    image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE'
  },
  {
    id: 7,
    name: 'Khoai tây chiên',
    category: 'FOOD',
    description: 'Khoai tây chiên giòn, nóng hổi',
    price: 50000,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE'
  },
  {
    id: 8,
    name: '7Up',
    category: 'BEVERAGE',
    description: 'Nước ngọt có ga 7Up 500ml',
    price: 35000,
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?q=80&w=800&auto=format&fit=crop',
    status: 'UNAVAILABLE'
  }
];

export const initialVouchers = [
  {
    voucherId: 1,
    code: 'WELCOME10',
    name: 'Chào mừng 10%',
    description: 'Giảm 10% cho đơn đầu tiên',
    discountType: 'PERCENT', // PERCENT | AMOUNT
    discountValue: 10,
    maxDiscount: 30000,
    minOrder: 100000,
    startDate: '2025-11-01',
    endDate: '2025-12-31',
    quantity: 1000,
    status: true,
    isPublic: true, // PUBLIC | PRIVATE
    assignedUserIds: [], // Array of userIds for private vouchers
    image: 'https://images.unsplash.com/photo-1493707553565-03c0f1a3c9a8?q=80&w=800&auto=format&fit=crop'
  },
  {
    voucherId: 2,
    code: 'CINE50K',
    name: 'Giảm 50.000đ',
    description: 'Áp dụng vé xem phim 2D',
    discountType: 'AMOUNT',
    discountValue: 50000,
    maxDiscount: 50000,
    minOrder: 120000,
    startDate: '2025-11-05',
    endDate: '2025-11-30',
    quantity: 300,
    status: true,
    isPublic: true,
    assignedUserIds: [],
    image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=800&auto=format&fit=crop'
  },
  {
    voucherId: 3,
    code: 'VIP100K',
    name: 'Voucher VIP 100K',
    description: 'Voucher riêng tư cho khách hàng VIP',
    discountType: 'AMOUNT',
    discountValue: 100000,
    maxDiscount: 100000,
    minOrder: 200000,
    startDate: '2025-11-01',
    endDate: '2025-12-31',
    quantity: 50,
    status: true,
    isPublic: false,
    assignedUserIds: [],
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800&auto=format&fit=crop'
  }
];

export const initialUsers = [
  {
    userId: 1,
    username: 'admin',
    password: '******',
    email: 'admin@cinesmart.vn',
    phone: '0909000001',
    address: '01 Lê Lợi, Quận 1, Hồ Chí Minh',
    status: true,
    role: 'ADMIN'
  },
  {
    userId: 2,
    username: 'manager_qt',
    password: '******',
    email: 'manager.qt@cinesmart.vn',
    phone: '0909000002',
    address: '271 Nguyễn Trãi, Quận 1, Hồ Chí Minh',
    status: true,
    role: 'MANAGER',
    cinemaComplexId: 1
  },
  {
    userId: 3,
    username: 'user_a',
    password: '******',
    email: 'user.a@example.com',
    phone: '0909000003',
    address: 'Hai Bà Trưng, Quận 1, Hồ Chí Minh',
    status: true,
    role: 'USER'
  }
];
