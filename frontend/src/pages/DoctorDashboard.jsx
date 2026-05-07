import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle, XCircle, Stethoscope, LogOut, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

export default function DoctorDashboard({ onLogout, user }) {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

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

  const updateAppointmentStatus = async (appointmentId, status) => {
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
              ? { ...apt, status }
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'accepted': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
      case 'rejected': return 'bg-red-500/20 text-red-400 border-red-500/50';
      case 'completed': return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen pastel-bg-main">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-sky-blue/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-br from-rose to-coral rounded-full flex items-center justify-center mr-3">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold pastel-heading">Health Nova - Doctor Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-stone" />
                <span className="pastel-body font-medium">Dr. {user?.name}</span>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center space-x-2 pastel-button-secondary px-4 py-2 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold pastel-heading mb-2">
            Welcome back, Dr. {user?.name}!
          </h2>
          <p className="pastel-subheading">
            Manage your appointments and patient consultations.
          </p>
          <div className="flex items-center space-x-2 mt-2">
            <span className="pastel-body text-sm">Specialization:</span>
            <span className="pastel-subheading font-medium">{user?.specialization}</span>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Appointments', value: appointments.length, color: 'from-sky-blue to-mint' },
            { label: 'Pending', value: appointments.filter(a => a.status === 'pending').length, color: 'from-yellow to-orange' },
            { label: 'Accepted', value: appointments.filter(a => a.status === 'accepted').length, color: 'from-emerald to-teal' },
            { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, color: 'from-blue to-indigo' }
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="pastel-card p-4 text-center"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div className="text-2xl font-bold pastel-heading">{stat.value}</div>
              <div className="pastel-body text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 mb-6 bg-white/50 p-1 rounded-lg border border-sky-blue/20">
          {['all', 'pending', 'accepted', 'rejected', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`flex-1 py-2 px-4 rounded-md transition-all capitalize ${
                filter === status 
                  ? 'bg-rose text-burgundy font-medium' 
                  : 'text-stone hover:text-burgundy'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Appointments List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="pastel-card p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold pastel-heading">Appointments</h3>
            <button
              onClick={fetchAppointments}
              className="flex items-center space-x-2 pastel-button-secondary px-4 py-2 rounded-lg"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose mx-auto"></div>
              <p className="pastel-body mt-2">Loading appointments...</p>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-stone mx-auto mb-4" />
              <p className="pastel-body">No appointments found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => (
                <motion.div
                  key={appointment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border border-cloud rounded-lg p-4 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold pastel-heading">{appointment.patient_name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                          {getStatusIcon(appointment.status)}
                          <span className="ml-1">{appointment.status}</span>
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm pastel-subheading">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4" />
                          <span>Age: {appointment.patient_age}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span>Gender: {appointment.patient_gender}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span>Email: {appointment.patient_email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span>Phone: {appointment.patient_phone}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 mt-3 text-sm pastel-subheading">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {appointment.appointment_date}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {appointment.appointment_time}
                        </span>
                      </div>

                      {appointment.symptoms && (
                        <div className="mt-3">
                          <p className="pastel-body text-sm">
                            <strong>Symptoms:</strong> {appointment.symptoms}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-2 ml-4">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateAppointmentStatus(appointment.id, 'accepted')}
                            className="pastel-button-primary px-3 py-1 rounded text-sm"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => updateAppointmentStatus(appointment.id, 'rejected')}
                            className="pastel-button-secondary px-3 py-1 rounded text-sm"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {appointment.status === 'accepted' && (
                        <button
                          onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                          className="pastel-button-primary px-3 py-1 rounded text-sm"
                        >
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
