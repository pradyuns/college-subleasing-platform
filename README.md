# College Apartment Renting App

A web application for college students to find and list apartments near their campus. Built with React, Node.js, Express, and MongoDB.

## Features

- User authentication (sign up, sign in, sign out)
- Property listing creation and management
- Search properties by college
- Filter listings by price, bedrooms, and distance from campus
- View detailed property information
- Contact property owners
- AI-powered chatbot for local area information
- Responsive design for mobile and desktop

## Tech Stack

- Frontend: React, Material-UI, Vite
- Backend: Node.js, Express
- Database: MongoDB
- Authentication: JWT
- File Upload: Multer
- AI Integration: OpenAI API

## Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone [your-repo-url]
cd [your-repo-name]
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd frontend
npm install
```

4. Create environment files:

Backend (.env):
```
JWT_SECRET=your_super_secret_jwt_key_2024
NODE_ENV=development
OPENAI_API_KEY=your_openai_api_key
```

5. Start the servers:

Backend:
```bash
cd backend
npm run dev
```

Frontend:
```bash
cd frontend
npm run dev
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 