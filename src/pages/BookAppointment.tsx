import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Stethoscope, Search, Filter, ArrowLeft, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface Doctor {
  id: number;
  name: string;
  email: string;
  phone: string;
  specialization: string;
}

interface BookAppointmentProps {
  onBack: () => void;
  user: any;
}

export default function BookAppointment({ onBack, user }: BookAppointmentProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [appointmentDetails, setAppointmentDetails] = useState({
    doctor: '',
    date: '',
    time: ''
  });

  const specializations = [
    'General Practice',
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Orthopedics',
    'Gynecology',
    'Neurology',
    'Psychiatry',
    'ENT',
    'Ophthalmology'
  ];

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM',
    '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ];

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedSpecialization) {
      const filtered = doctors.filter(doc => doc.specialization === selectedSpecialization);
      setFilteredDoctors(filtered);
    } else {
      setFilteredDoctors(doctors);
    }
  }, [selectedSpecialization, doctors]);

  const fetchDoctors = async () => {
    try {
      const response = await fetch('/api/doctors');
      const data = await response.json();
      setDoctors(data);
      setFilteredDoctors(data);
    } catch (error) {
      setError('Failed to fetch doctors');
    }
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor || !appointmentDate || !appointmentTime) {
      setError('Please fill all required fields');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: selectedDoctor.id,
          specialization: selectedDoctor.specialization,
          appointmentDate,
          appointmentTime,
          symptoms
        })
      });

      if (response.ok) {
        setAppointmentDetails({
          doctor: selectedDoctor.name,
          date: appointmentDate,
          time: appointmentTime
        });
        setSuccess(true);
        setTimeout(() => {
          onBack();
        }, 3000);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to book appointment');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen pastel-bg-main flex items-center justify-center p-4"
      >
        <div className="pastel-card p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-sky-blue to-mint rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Check className="w-8 h-8 text-navy" />
          </div>
          <h2 className="text-2xl font-bold pastel-heading mb-2">Appointment Booked!</h2>
          <p className="pastel-subheading">Your appointment with {appointmentDetails.doctor} on {appointmentDetails.date} at {appointmentDetails.time} has been successfully scheduled.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen pastel-bg-main p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="w-10 h-10 bg-white/50 rounded-full flex items-center justify-center text-stone hover:text-navy hover:bg-white/70 transition-colors border border-sky-blue/20"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold pastel-heading">Book Appointment</h1>
            <p className="pastel-subheading">Schedule a consultation with a specialist</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Doctor Selection */}
          <div className="space-y-6">
            <div className="pastel-dashboard-card p-6">
              <h2 className="text-xl font-semibold pastel-heading mb-4 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-sky-blue" />
                Select Specialist
              </h2>

              {/* Specialization Filter */}
              <div className="mb-6">
                <label className="block pastel-subheading text-sm font-medium mb-2">
                  Specialization
                </label>
                <select
                  value={selectedSpecialization}
                  onChange={(e) => setSelectedSpecialization(e.target.value)}
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                >
                  <option value="">All Specializations</option>
                  {specializations.map(spec => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>

              {/* Doctor List */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredDoctors.map((doctor) => (
                  <motion.div
                    key={doctor.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedDoctor(doctor)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedDoctor?.id === doctor.id
                        ? 'bg-emerald-500/20 border-emerald-500'
                        : 'bg-slate-700/30 border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-sky-blue/20 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-sky-blue" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white font-medium">{doctor.name}</h3>
                        <p className="text-emerald-400 text-sm">{doctor.specialization}</p>
                        <p className="text-slate-400 text-sm">{doctor.email}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Appointment Form */}
          <div className="pastel-dashboard-card p-6">
            <h2 className="text-xl font-semibold pastel-heading mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-sky-blue" />
              Schedule Appointment
            </h2>

            <form onSubmit={handleBookAppointment} className="space-y-6">
              {/* Selected Doctor */}
              {selectedDoctor && (
                <div className="p-4 bg-sky-blue/10 border border-sky-blue/30 rounded-lg">
                  <p className="text-sm text-sky-blue mb-1">Selected Doctor</p>
                  <p className="pastel-body font-medium">{selectedDoctor.name}</p>
                  <p className="pastel-subheading text-sm">{selectedDoctor.specialization}</p>
                </div>
              )}

              {/* Date */}
              <div>
                <label className="block pastel-subheading text-sm font-medium mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Appointment Date
                </label>
                <input
                  type="date"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full pastel-input px-4 py-3"
                  required
                />
              </div>

              {/* Time */}
              <div>
                <label className="block pastel-subheading text-sm font-medium mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Preferred Time
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setAppointmentTime(time)}
                      className={`py-2 px-3 rounded-lg text-sm transition-all ${
                        appointmentTime === time
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptoms */}
              <div>
                <label className="block pastel-subheading text-sm font-medium mb-2">
                  Symptoms (Optional)
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  rows={4}
                  className="w-full pastel-input px-4 py-3 placeholder-stone"
                  placeholder="Describe your symptoms or reason for visit..."
                />
              </div>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="pastel-error-message rounded-lg p-3 text-sm"
                >
                  {error}
                </motion.div>
              )}

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={!selectedDoctor || !appointmentDate || !appointmentTime || isLoading}
                whileHover={{ scale: !selectedDoctor || !appointmentDate || !appointmentTime || isLoading ? 1 : 1.02 }}
                whileTap={{ scale: !selectedDoctor || !appointmentDate || !appointmentTime || isLoading ? 1 : 0.98 }}
                className={`w-full py-4 font-semibold rounded-xl shadow-lg transition-all duration-300 ${
                  !selectedDoctor || !appointmentDate || !appointmentTime || isLoading
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50'
                    : 'dark-button-primary hover:shadow-xl'
                }`}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Booking...
                  </span>
                ) : (
                  'Book Appointment'
                )}
              </motion.button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
