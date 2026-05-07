import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/telemedicine';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB successfully'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Define Mongoose Schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  role: { type: String, required: true },
  age: Number,
  gender: String,
  specialization: String,
  created_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

const appointmentSchema = new mongoose.Schema({
  patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: String,
  appointment_date: String,
  appointment_time: String,
  symptoms: String,
  status: { type: String, default: 'pending' },
  created_at: { type: Date, default: Date.now }
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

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
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role,
      age: age || null,
      gender: gender || null,
      specialization: specialization || null,
      created_at: new Date()
    });

    await newUser.save();

    // Create token
    const token = jwt.sign(
      { id: newUser._id.toString(), email, role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const userResponse = newUser.toObject();
    userResponse.id = userResponse._id.toString();
    delete userResponse.password;
    delete userResponse._id;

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
    const user = await User.findOne({ email, role });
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
      { id: user._id.toString(), email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const userResponse = user.toObject();
    userResponse.id = userResponse._id.toString();
    delete userResponse.password;
    delete userResponse._id;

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
app.get('/api/doctors', async (req, res) => {
  try {
    const { specialization } = req.query;
    
    let query = { role: 'doctor' };
    if (specialization) {
      query.specialization = specialization;
    }

    const doctors = await User.find(query);
    
    // Format response
    const doctorsResponse = doctors.map(d => {
      const doc = d.toObject();
      doc.id = doc._id.toString();
      delete doc.password;
      delete doc._id;
      return doc;
    });

    res.json(doctorsResponse);
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

// Create appointment
app.post('/api/appointments', authenticateToken, async (req, res) => {
  try {
    const { doctorId, specialization, appointmentDate, appointmentTime, symptoms } = req.body;
    const patientId = req.user.id;

    const newAppointment = new Appointment({
      patient_id: patientId,
      doctor_id: doctorId,
      specialization,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      symptoms,
      status: 'pending',
      created_at: new Date()
    });

    await newAppointment.save();

    res.json({ id: newAppointment._id.toString() });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

// Get appointments for doctor
app.get('/api/doctor/appointments', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const doctorAppointments = await Appointment.find({ doctor_id: req.user.id })
      .populate('patient_id', 'name email phone age gender')
      .sort({ created_at: -1 });
    
    // Format output
    const appointmentsWithPatients = doctorAppointments.map(apt => {
      const a = apt.toObject();
      a.id = a._id.toString();
      
      return {
        ...a,
        patient_name: a.patient_id?.name,
        patient_email: a.patient_id?.email,
        patient_phone: a.patient_id?.phone,
        patient_age: a.patient_id?.age,
        patient_gender: a.patient_id?.gender,
        patient_id: a.patient_id?._id?.toString() || a.patient_id
      };
    });

    res.json(appointmentsWithPatients);
  } catch (error) {
    console.error('Get doctor appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Get appointments for patient
app.get('/api/patient/appointments', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'patient') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const patientAppointments = await Appointment.find({ patient_id: req.user.id })
      .populate('doctor_id', 'name specialization')
      .sort({ created_at: -1 });
    
    // Format output
    const appointmentsWithDoctors = patientAppointments.map(apt => {
      const a = apt.toObject();
      a.id = a._id.toString();
      
      return {
        ...a,
        doctor_name: a.doctor_id?.name,
        doctor_specialization: a.doctor_id?.specialization,
        doctor_id: a.doctor_id?._id?.toString() || a.doctor_id
      };
    });

    res.json(appointmentsWithDoctors);
  } catch (error) {
    console.error('Get patient appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Update appointment status
app.put('/api/appointments/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const appointmentId = req.params.id;

    // Find appointment
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Check if doctor owns this appointment
    if (appointment.doctor_id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update status
    appointment.status = status;
    await appointment.save();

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
