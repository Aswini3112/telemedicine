import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle, XCircle, Stethoscope, LogOut, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface Appointment {
  id: number;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  patient_age: string;
  patient_gender: string;
  specialization: string;
  appointment_date: string;
  appointment_time: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  symptoms: string;
  created_at: string;
}

interface DoctorDashboardProps {
  onLogout: () => void;
  user: any;
}

export default function DoctorDashboard({ onLogout, user }: DoctorDashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected' | 'completed'>('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/doctor/appointments', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      } else {
        setError('Failed to fetch appointments');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId: number, status: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/appointments/${appointmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        setAppointments(prev => 
          prev.map(apt => 
            apt.id === appointmentId 
              ? { ...apt, status: status as Appointment['status'] }
              : apt
          )
        );
      } else {
        setError('Failed to update appointment');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(apt => 
    filter === 'all' || apt.status === filter
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'accepted': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
      case 'rejected': return 'bg-red-500/20 text-red-400 border-red-500/50';
      case 'completed': return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen pastel-bg-main">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-sky-blue/20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-sky-blue to-mint rounded-full flex items-center justify-center">
                <Stethoscope className="w-6 h-6 text-navy" />
              </div>
              <div>
                <h1 className="text-2xl font-bold pastel-heading">Doctor Dashboard</h1>
                <p className="pastel-subheading">Dr. {user.name} • {user.specialization}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 bg-rose/20 text-burgundy rounded-lg hover:bg-rose/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Appointments', count: appointments.length, color: 'bg-cloud/20 text-navy' },
            { label: 'Pending', count: appointments.filter(a => a.status === 'pending').length, color: 'bg-lemon/20 text-forest' },
            { label: 'Accepted', count: appointments.filter(a => a.status === 'accepted').length, color: 'bg-mint/20 text-forest' },
            { label: 'Completed', count: appointments.filter(a => a.status === 'completed').length, color: 'bg-sky-blue/20 text-navy' }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`${stat.color} border border-current/20 rounded-xl p-4`}
            >
              <p className="text-sm opacity-80">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.count}</p>
            </motion.div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="bg-white/80 backdrop-blur-lg border border-sky-blue/20 rounded-xl p-1 mb-6">
          <div className="flex gap-1">
            {[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'Pending' },
              { value: 'accepted', label: 'Accepted' },
              { value: 'rejected', label: 'Rejected' },
              { value: 'completed', label: 'Completed' }
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value as any)}
                className={`flex-1 py-2 px-4 rounded-lg transition-all ${
                  filter === tab.value
                    ? 'bg-sky-blue text-navy font-medium'
                    : 'text-stone hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List */}
        <div className="pastel-dashboard-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold pastel-heading">Appointments</h2>
            <button
              onClick={fetchAppointments}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-sky-blue/20 text-sky-blue rounded-lg hover:bg-sky-blue/30 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="pastel-error-message rounded-lg p-3 text-sm mb-4"
            >
              {error}
            </motion.div>
          )}

          {isLoading ? (
            <div className="text-center py-8 pastel-subheading">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
              Loading appointments...
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-8 pastel-subheading">
              <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
              No appointments found
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => (
                <motion.div
                  key={appointment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white/50 border border-sky-blue/20 rounded-xl p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-sky-blue/20 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-sky-blue" />
                        </div>
                        <div>
                          <h3 className="pastel-body font-medium">{appointment.patient_name}</h3>
                          <p className="pastel-subheading text-sm">
                            {appointment.patient_age} years • {appointment.patient_gender}
                          </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getStatusColor(appointment.status)}`}>
                          {getStatusIcon(appointment.status)}
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div className="space-y-1">
                          <p className="pastel-subheading text-sm">
                            <span className="font-medium">Email:</span> {appointment.patient_email}
                          </p>
                          <p className="pastel-subheading text-sm">
                            <span className="font-medium">Phone:</span> {appointment.patient_phone}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="pastel-subheading text-sm">
                            <span className="font-medium">Date:</span> {appointment.appointment_date}
                          </p>
                          <p className="pastel-subheading text-sm">
                            <span className="font-medium">Time:</span> {appointment.appointment_time}
                          </p>
                        </div>
                      </div>

                      {appointment.symptoms && (
                        <div className="bg-cloud/30 rounded-lg p-3">
                          <p className="pastel-subheading text-sm font-medium mb-1">Symptoms:</p>
                          <p className="pastel-body text-sm">{appointment.symptoms}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {appointment.status === 'pending' && (
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => updateAppointmentStatus(appointment.id, 'accepted')}
                        className="flex-1 py-2 bg-mint hover:bg-sky-blue text-navy rounded-lg transition-colors font-medium"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => updateAppointmentStatus(appointment.id, 'rejected')}
                        className="flex-1 py-2 bg-rose hover:bg-coral text-burgundy rounded-lg transition-colors font-medium"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {appointment.status === 'accepted' && (
                    <button
                      onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                      className="w-full py-2 bg-sky-blue hover:bg-mint text-navy rounded-lg transition-colors mt-4 font-medium"
                    >
                      Mark as Completed
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
