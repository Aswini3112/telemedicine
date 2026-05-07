# Telemedicine Project Setup Guide

## Project Structure

The project has been reorganized into separate frontend and backend folders with JavaScript instead of TypeScript:

```
telemedicine project fsd/
├── frontend/                 # React frontend (JavaScript)
│   ├── src/
│   │   ├── pages/           # React components
│   │   ├── styles/          # CSS styles
│   │   ├── App.js           # Main App component
│   │   ├── main.js          # Entry point
│   │   └── index.css        # Global styles
│   ├── package.json         # Frontend dependencies
│   ├── vite.config.js       # Vite configuration
│   └── index.html           # HTML template
├── backend/                  # Express backend (JavaScript)
│   ├── src/
│   │   └── server.js        # Express server
│   ├── package.json         # Backend dependencies
│   └── .env.example         # Environment variables template
└── PROJECT_SETUP.md         # This file
```

## Setup Instructions

### 1. Backend Setup

1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` file and add your API keys:
```
PORT=4000
JWT_SECRET=your-secret-key-change-in-production
GEMINI_API_KEY=your-gemini-api-key-here
```

5. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:4000`

### 2. Frontend Setup

1. Open a new terminal and navigate to the frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Features

### Patient Features
- User registration and login
- Book appointments with doctors
- View appointment history
- AI health assistant chat
- Symptom analysis
- Health tips and emergency information

### Doctor Features
- Doctor registration and login
- View patient appointments
- Accept/reject appointments
- Mark appointments as completed
- Patient information management

### Technical Features
- JWT authentication
- RESTful API
- Real-time chat with AI assistant
- Responsive design
- Modern UI with animations
- Pastel color theme

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors?specialization=Cardiology` - Get doctors by specialization

### Appointments
- `POST /api/appointments` - Create appointment
- `GET /api/patient/appointments` - Get patient appointments
- `GET /api/doctor/appointments` - Get doctor appointments
- `PUT /api/appointments/:id/status` - Update appointment status

### AI Assistant
- `POST /api/generate` - Generate AI response

## Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 4000)
- `JWT_SECRET` - Secret key for JWT tokens
- `GEMINI_API_KEY` - Google Gemini API key for AI assistant

### Frontend (.env)
- `VITE_API_URL` - Backend API URL (optional, uses proxy by default)

## Development

### Running in Development Mode
1. Start backend: `cd backend && npm start`
2. Start frontend: `cd frontend && npm run dev`

### Building for Production
1. Build frontend: `cd frontend && npm run build`
2. Deploy backend and frontend dist folder

## Technologies Used

### Frontend
- React 19
- Vite
- Tailwind CSS
- Lucide React (icons)
- Motion (animations)
- React Markdown

### Backend
- Node.js
- Express
- JWT Authentication
- bcryptjs (password hashing)
- Google Gemini AI
- CORS

## Getting Google Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key and add it to your `.env` file

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the PORT in `.env` file
2. **CORS errors**: Ensure backend is running and frontend proxy is configured
3. **API errors**: Check that GEMINI_API_KEY is correctly set in `.env`
4. **Build errors**: Run `npm install` in both frontend and backend folders

### Database
This project uses an in-memory database for demonstration. In production, you should integrate with a proper database like MongoDB, PostgreSQL, or MySQL.

## Security Notes

- Change the JWT_SECRET in production
- Use environment variables for sensitive data
- Implement rate limiting for API endpoints
- Add input validation and sanitization
- Use HTTPS in production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes. Please ensure compliance with healthcare regulations if using in production.
