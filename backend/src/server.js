import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Simple in-memory database for demonstration
const users = [];
const appointments = [];
let nextUserId = 1;
let nextAppointmentId = 1;

// JSON parse error handler — return 400 instead of crashing the server
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    console.error('Invalid JSON received:', err.message);
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  next(err);
});

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) console.warn('GEMINI_API_KEY not set — /api/generate will return 500 if called.');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone, role, age, gender, specialization } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = {
      id: nextUserId++,
      name,
      email,
      password: hashedPassword,
      phone,
      role,
      age: age || null,
      gender: gender || null,
      specialization: specialization || null,
      created_at: new Date().toISOString()
    };

    users.push(newUser);

    // Create token
    const token = jwt.sign(
      { id: newUser.id, email, role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password: _, ...userResponse } = newUser;

    res.json({
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Find user
    const user = users.find(u => u.email === email && u.role === role);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Create token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password: _, ...userResponse } = user;

    res.json({
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get doctors by specialization
app.get('/api/doctors', (req, res) => {
  try {
    const { specialization } = req.query;
    let doctors = users.filter(u => u.role === 'doctor');
    
    if (specialization) {
      doctors = doctors.filter(d => d.specialization === specialization);
    }
    
    // Remove password from response
    const doctorsResponse = doctors.map(({ password, ...rest }) => rest);
    res.json(doctorsResponse);
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

// Create appointment
app.post('/api/appointments', authenticateToken, (req, res) => {
  try {
    const { doctorId, specialization, appointmentDate, appointmentTime, symptoms } = req.body;
    const patientId = req.user.id;

    const newAppointment = {
      id: nextAppointmentId++,
      patient_id: patientId,
      doctor_id: doctorId,
      specialization,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      symptoms,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    appointments.push(newAppointment);

    res.json({ id: newAppointment.id });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

// Get appointments for doctor
app.get('/api/doctor/appointments', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const doctorAppointments = appointments.filter(a => a.doctor_id === req.user.id);
    
    // Add patient details
    const appointmentsWithPatients = doctorAppointments.map(apt => {
      const patient = users.find(u => u.id === apt.patient_id);
      return {
        ...apt,
        patient_name: patient?.name,
        patient_email: patient?.email,
        patient_phone: patient?.phone,
        patient_age: patient?.age,
        patient_gender: patient?.gender
      };
    }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json(appointmentsWithPatients);
  } catch (error) {
    console.error('Get doctor appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Get appointments for patient
app.get('/api/patient/appointments', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'patient') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const patientAppointments = appointments.filter(a => a.patient_id === req.user.id);
    
    // Add doctor details
    const appointmentsWithDoctors = patientAppointments.map(apt => {
      const doctor = users.find(u => u.id === apt.doctor_id);
      return {
        ...apt,
        doctor_name: doctor?.name,
        doctor_specialization: doctor?.specialization
      };
    }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json(appointmentsWithDoctors);
  } catch (error) {
    console.error('Get patient appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Update appointment status
app.put('/api/appointments/:id/status', authenticateToken, (req, res) => {
  try {
    const { status } = req.body;
    const appointmentId = parseInt(req.params.id);

    // Find appointment
    const appointmentIndex = appointments.findIndex(a => a.id === appointmentId);
    if (appointmentIndex === -1) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    const appointment = appointments[appointmentIndex];

    // Check if doctor owns this appointment
    if (appointment.doctor_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update status
    appointments[appointmentIndex] = { ...appointment, status };

    res.json({ success: true });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ error: 'Failed to update appointment' });
  }
});

app.post('/api/generate', async (req, res) => {
  const { prompt, conversationHistory, userInput } = req.body || {};
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY not configured on server.' });

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${prompt}\n\nConversation History:\n${conversationHistory}\n\nPatient: "${userInput}"\nDoctor:`,
      config: {
        systemInstruction: prompt,
        temperature: 0.4
      }
    });

    const text = response?.text || null;
    res.json({ text });
  } catch (err) {
    console.error('GenAI error:', err);
    res.status(500).json({ error: 'GenAI error', details: String(err) });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`AI proxy server listening on ${port}`));
