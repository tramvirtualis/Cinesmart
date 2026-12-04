# Movie Ticket Booking System

Demo video: https://drive.google.com/file/d/1HUvA5wab1BHFEYKJacwm3it-RjKkSUue/

## 🚀 Features

### User Features
-   **User Authentication**: Secure login and registration using JWT and Google OAuth.
-   **Movie Browsing**: Browse currently showing and upcoming movies.
-   **Seat Selection**: Interactive seat map for choosing seats.
-   **Booking & Payment**: Secure booking process with payment integration (Momo, ZaloPay support implied by codebase).
-   **Ticket Management**: View booking history and QR codes for ticket verification.
-   **Real-time Updates**: WebSocket integration for real-time seat availability.

### Admin Features
-   **Dashboard**: Visual analytics using charts (Recharts) for revenue and booking statistics.
-   **Movie Management**: Add, update, and remove movies.
-   **Schedule Management**: Manage showtimes and theaters.
-   **Export Data**: Export booking data to Excel.
-   **Business Rules**: Dynamic pricing and rules using Drools.

## 🛠 Tech Stack

### Backend
-   **Framework**: Spring Boot 3.5.7
-   **Language**: Java 17
-   **Database**: MySQL
-   **Security**: Spring Security, JWT
-   **Real-time**: WebSocket (STOMP)
-   **Tools**: Lombok, Maven
-   **Integrations**: 
    -   Cloudinary (Image Storage)
    -   Google OAuth
    -   JavaMail (OTP/Notifications)
    -   Drools (Business Logic)
    -   ZXing (QR Code Generation)

### Frontend
-   **Framework**: React 19
-   **Build Tool**: Vite
-   **Styling**: Tailwind CSS
-   **Routing**: React Router DOM
-   **State/API**: Axios
-   **Real-time**: SockJS, STOMP
-   **Visualization**: Recharts
-   **Utilities**: ExcelJS, XLSX, QRCode.react

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
-   **Java JDK 17** or higher
-   **Node.js** (v18 or higher recommended) and **npm**
-   **MySQL** Server

## 📁 Project Structure

```
backend/    Spring Boot API (Maven, Dockerfile cho Render)
frontend/   React + Vite (deploy Vercel)
docs/       Tài liệu bổ sung (n8n tools)
vercel.json Cấu hình build Vercel từ root repo
```

## ⚙️ Installation & Setup

### 1. Backend
```bash
cd backend
cp .env.example .env      # điền DB, JWT, mail, Cloudinary, payment keys...
./mvnw spring-boot:run
```
API chạy tại `http://localhost:8080`. `BackendApplication` tự nạp `backend/.env`; biến môi trường OS cùng tên được ưu tiên.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
App chạy tại `http://localhost:5173`.

## 🔧 Environment Variables

Danh sách đầy đủ nằm trong:
-   [`backend/.env.example`](backend/.env.example) — DB, JWT, Google OAuth, Gmail SMTP, Cloudinary, ZaloPay, MoMo, n8n, CORS.
-   [`frontend/.env.example`](frontend/.env.example) — `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`, `VITE_N8N_WEBHOOK_URL`.

Không bao giờ commit file `.env`. Khi deploy, khai báo biến trên Render (backend, kèm `SPRING_PROFILES_ACTIVE=prod`) và Vercel (frontend).
