# Cinesmart — Movie Ticket Booking

Website đặt vé xem phim: chọn ghế realtime, thanh toán online, quản lý rạp cho admin/manager.

- **Live:** https://cinesmart-movie-ticket-booking.vercel.app
- **Demo video:** https://drive.google.com/file/d/1HUvA5wab1BHFEYKJacwm3it-RjKkSUue/

## Tính năng

**Khách hàng**
- Đăng nhập JWT / Google OAuth, xác thực OTP qua email
- Xem phim, lịch chiếu, rạp; xem ghế 360°
- Chọn ghế realtime (WebSocket), mua kèm combo bắp nước
- Thanh toán MoMo, ZaloPay, ví nội bộ (mã PIN); voucher, hạng thành viên
- Vé QR, lịch sử đặt vé, đánh giá phim, chatbot hỗ trợ (n8n)

**Admin / Manager**
- Dashboard thống kê doanh thu, xuất Excel
- Quản lý phim, rạp, phòng chiếu, suất chiếu, giá vé, voucher, banner
- Luật giá và kiểm tra lịch chiếu bằng Drools

## Công nghệ

| | |
|---|---|
| **Backend** | Java 17, Spring Boot, Spring Security + JWT, MySQL, WebSocket (STOMP), Drools, Cloudinary |
| **Frontend** | React 19, Vite, Tailwind CSS, React Router, Axios, Recharts |
| **Deploy** | Backend: Render (Docker) · Frontend: Vercel |

## Cấu trúc

```
backend/    Spring Boot API
frontend/   React + Vite
docs/       Tài liệu n8n tools
```
