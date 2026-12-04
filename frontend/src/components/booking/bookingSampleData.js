// Dữ liệu mẫu dùng làm fallback khi chưa tải được dữ liệu thật
// Generate seats for a room
export function generateSeats(rows, cols) {
  const seats = [];
  const rowLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const walkwayPositions = new Set();
  for (let col = 5; col <= cols; col += 5) {
    walkwayPositions.add(col);
  }
  if (cols > 10) {
    const middle = Math.floor(cols / 2);
    walkwayPositions.add(middle);
    walkwayPositions.add(middle + 1);
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 1; col <= cols; col++) {
      if (walkwayPositions.has(col)) continue;

      let seatType = 'NORMAL';
      if (row < Math.floor(rows * 0.15)) {
        seatType = 'VIP';
      } else if (row >= rows - 2 && cols > 12) {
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

// Sample data - would come from API/database
export const SEAT_TYPES = ['NORMAL', 'VIP', 'COUPLE'];
export const ROOM_TYPES = ['2D', '3D', 'DELUXE'];

// Sample movies
export const movies = [
  { movieId: 1, title: 'Inception', poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg', rating: 'T16' },
  { movieId: 2, title: 'Interstellar', poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', rating: 'T13' },
  { movieId: 3, title: 'The Dark Knight', poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', rating: 'T16' },
];

// Sample cinemas with rooms
export const cinemas = [
  {
    complexId: 1,
    name: 'Cinestar Quốc Thanh',
    province: 'Hồ Chí Minh',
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
    province: 'Hồ Chí Minh',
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

// Sample showtimes
export const showtimes = [
  { showtimeId: 1, movieId: 1, roomId: 1, startTime: '2025-11-15T19:30:00', endTime: '2025-11-15T22:00:00' },
  { showtimeId: 2, movieId: 1, roomId: 2, startTime: '2025-11-15T20:00:00', endTime: '2025-11-15T22:30:00' },
  { showtimeId: 3, movieId: 2, roomId: 3, startTime: '2025-11-15T21:00:00', endTime: '2025-11-15T23:50:00' },
];

// Sample prices
export const prices = [
  { roomType: '2D', seatType: 'NORMAL', price: 90000 },
  { roomType: '2D', seatType: 'VIP', price: 120000 },
  { roomType: '2D', seatType: 'COUPLE', price: 200000 },
  { roomType: '3D', seatType: 'NORMAL', price: 120000 },
  { roomType: '3D', seatType: 'VIP', price: 150000 },
  { roomType: 'DELUXE', seatType: 'VIP', price: 180000 }
];

// Sample booked seats (from existing orders)
export const bookedSeats = [
  { showtimeId: 1, seatId: 'A5' },
  { showtimeId: 1, seatId: 'A6' },
  { showtimeId: 1, seatId: 'E7' },
  { showtimeId: 1, seatId: 'E8' },
  { showtimeId: 2, seatId: 'B5' },
];
