import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Stethoscope, Search, Filter, ArrowLeft, Check } from 'lucide-react';
import { motion } from 'motion/react';

export default function BookAppointment({ onBack, user }) {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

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

  const handleBookAppointment = async (e) => {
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
        setSuccess(true);
        // Reset form
        setSelectedDoctor(null);
        setSelectedSpecialization('');
        setAppointmentDate('');
        setAppointmentTime('');
        setSymptoms('');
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

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen pastel-bg-main">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-sky-blue/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={onBack}
                className="flex items-center space-x-2 pastel-button-secondary px-4 py-2 rounded-lg mr-4"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <div className="w-8 h-8 bg-gradient-to-br from-sky-blue to-mint rounded-full flex items-center justify-center mr-3">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold pastel-heading">Book Appointment</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="pastel-card p-8 text-center"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-emerald to-teal rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold pastel-heading mb-2">Appointment Booked!</h2>
            <p className="pastel-subheading mb-6">
              Your appointment has been successfully booked. You will receive a confirmation soon.
            </p>
            <button
              onClick={onBack}
              className="pastel-button-primary px-6 py-3 rounded-lg"
            >
              Back to Dashboard
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="pastel-card p-6"
          >
            <form onSubmit={handleBookAppointment} className="space-y-6">
              {/* Specialization Selection */}
              <div>
                <label className="block pastel-subheading text-sm font-medium mb-3">
                  Select Specialization
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {specializations.map((spec) => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => setSelectedSpecialization(spec)}
                      className={`py-2 px-3 rounded-lg border transition-all text-sm ${
                        selectedSpecialization === spec
                          ? 'border-sky-blue bg-sky-blue/20 text-navy font-medium'
                          : 'border-cloud bg-white/70 text-stone hover:border-sky-blue/50'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              {/* Doctor Selection */}
              <div>
                <label className="block pastel-subheading text-sm font-medium mb-3">
                  Select Doctor
                </label>
                {filteredDoctors.length === 0 ? (
                  <div className="text-center py-8 border border-cloud rounded-lg">
                    <User className="w-12 h-12 text-stone mx-auto mb-4" />
                    <p className="pastel-body">
                      {selectedSpecialization 
                        ? 'No doctors available for this specialization' 
                        : 'Select a specialization to see available doctors'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredDoctors.map((doctor) => (
                      <motion.div
                        key={doctor.id}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => setSelectedDoctor(doctor)}
                        className={`border rounded-lg p-4 cursor-pointer transition-all ${
                          selectedDoctor?.id === doctor.id
                            ? 'border-sky-blue bg-sky-blue/10'
                            : 'border-cloud hover:border-sky-blue/50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-rose to-coral rounded-full flex items-center justify-center">
                            <Stethoscope className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold pastel-heading">{doctor.name}</h4>
                            <p className="pastel-body text-sm">{doctor.specialization}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Date and Time Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block pastel-subheading text-sm font-medium mb-2">
                    Appointment Date
                  </label>
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    min={today}
                    className="w-full pastel-input px-4 py-3"
                    required
                  />
                </div>
                <div>
                  <label className="block pastel-subheading text-sm font-medium mb-2">
                    Preferred Time
                  </label>
                  <select
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full pastel-input px-4 py-3"
                    required
                  >
                    <option value="">Select time</option>
                    {timeSlots.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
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
                  placeholder="Describe your symptoms..."
                  rows={4}
                  className="w-full pastel-input px-4 py-3"
                />
              </div>

              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pastel-error-message"
                >
                  {error}
                </motion.div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !selectedDoctor || !appointmentDate || !appointmentTime}
                className="w-full pastel-button-primary py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Booking...' : 'Book Appointment'}
              </button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
}
