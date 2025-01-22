# College Housing App

A web application for college students to find and list housing near their campus.

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/college_rentals
   JWT_SECRET=your_super_secret_jwt_key_2024
   NODE_ENV=development
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```

3. Start the frontend development server:
   ```bash
   npm run dev
   ```

The application should now be running at:
- Frontend: http://localhost:3001
- Backend: http://localhost:3000

## Features
- User authentication (signup/login)
- Property listing creation and management
- Search properties by college/university
- Image upload for property listings
- Detailed property information display
- Contact property owners
- Responsive design for mobile and desktop

## Tech Stack
- Frontend: React, Material-UI, Vite
- Backend: Node.js, Express
- Database: MongoDB
- Authentication: JWT
- File Upload: Multer

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 