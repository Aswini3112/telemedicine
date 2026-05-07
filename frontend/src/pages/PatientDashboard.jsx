import React, { useState, useEffect, useRef } from 'react';
import { Calendar, MessageCircle, User, LogOut, Stethoscope, Clock, Send, Bot, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

export default function PatientDashboard({ onLogout, onBookAppointment, user }) {
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Chat states
  const [messages, setMessages] = useState([
    {
      id: '1',
      sender: 'bot',
      text: "Hello! I'm Health Nova, your AI health assistant. How can I help you today? You can ask me about symptoms, diseases, or general health questions.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const messagesEndRef = useRef(null);

  // Expanded disease database with more conditions
  const diseases = {
    'fever': { 
      name: 'Fever', 
      symptoms: '• High body temperature (above 99°F)\n• Chills and shivering\n• Sweating\n• Headache\n• Body aches\n• Fatigue\n• Loss of appetite',
      causes: '• Viral infection (cold, flu)\n• Bacterial infection\n• Inflammation\n• Heat exhaustion\n• Vaccination reaction\n• Autoimmune disorders',
      treatment: '• Paracetamol (500mg-1000mg)\n• Ibuprofen (200mg-400mg)\n• Lukewarm sponge bath\n• Drink plenty of fluids\n• Rest\n• Light clothing',
      prevention: '• Good hand hygiene\n• Avoid close contact with sick people\n• Stay up to date on vaccinations\n• Eat nutritious food\n• Exercise regularly',
      whenDoctor: '• Fever above 103°F (39.4°C)\n• Lasts more than 3 days\n• Severe headache with stiff neck\n• Rash\n• Difficulty breathing\n• Confusion',
      homeRemedies: '• Drink plenty of water & fluids\n• Rest in a cool, comfortable room\n• Apply lukewarm compress to forehead\n• Drink ginger tea with honey\n• Eat light foods like soup, fruits\n• Turmeric milk before bedtime',
      medicines: '• Paracetamol (Calpol, Crocin, Panadol)\n• Ibuprofen (Advil, Motrin)\n• Acetaminophen (Tylenol)\n⚠️ ALWAYS consult a doctor before taking medicines! Dosage varies by age and condition.',
      category: 'common',
      severity: 'mild'
    },
    'cough': { 
      name: 'Cough', 
      symptoms: '• Persistent cough (dry or wet)\n• Mucus/Phlegm production\n• Throat irritation\n• Shortness of breath\n• Wheezing\n• Chest tightness',
      causes: '• Viral infection (cold, flu)\n• Allergies\n• Smoke/irritants\n• Asthma\n• GERD (acid reflux)\n• Post-nasal drip',
      treatment: '• Honey (1 tsp for adults)\n• Warm water with lemon\n• Turmeric milk\n• Steam inhalation\n• Cough syrup (if prescribed)\n• Expectorants',
      prevention: '• Avoid dust and pollutants\n• Cover mouth when coughing\n• Wash hands frequently\n• Stay warm\n• Quit smoking\n• Use humidifier',
      whenDoctor: '• Cough lasting more than 2 weeks\n• Blood in cough\n• High fever\n• Difficulty breathing\n• Chest pain\n• Wheezing',
      homeRemedies: '• Honey (1 tsp) in warm water - best for dry cough\n• Steam inhalation with eucalyptus oil\n• Ginger tea with lemon and honey\n• Turmeric milk (haldi doodh)\n• Salt water gargle (warm)\n• Basil (tulsi) leaves with honey',
      medicines: '• Honey (for dry cough)\n• Cough syrups (Benadryl, Corex, Smyle)\n• Expectorants (guaifenesin)\n• Mucolytics (ambroxol)\n⚠️ Consult doctor for proper medicine!',
      category: 'common',
      severity: 'mild'
    },
    'cold': { 
      name: 'Common Cold', 
      symptoms: '• Runny or stuffy nose\n• Sneezing\n• Sore throat\n• Mild fever\n• Cough\n• Fatigue\n• Watery eyes',
      causes: '• Rhinovirus (most common)\n• Contact with infected person\n• Low immunity\n• Cold weather\n• Stress',
      treatment: '• Warm water and fluids\n• Steam inhalation\n• Turmeric milk\n• Rest\n• Vitamin C\n• Decongestants',
      prevention: '• Wash hands frequently with soap\n• Avoid touching face\n• Avoid cold weather/drafts\n• Vitamin C supplements\n• Stay warm\n• Boost immunity with healthy food',
      whenDoctor: '• Symptoms worsen after 10 days\n• High fever (above 101°F)\n• Difficulty breathing\n• Severe sore throat\n• Sinus pain lasting more than a week',
      homeRemedies: '• Steam inhalation (best remedy)\n• Ginger honey tea\n• Warm chicken soup\n• Garlic milk\n• Neti pot for nasal clearance\n• Eucalyptus oil in hot water\n• Rest and hydration',
      medicines: "• Paracetamol for fever\n• Antihistamines (cetirizine)\n• Decongestants (pseudoephedrine)\n• Vitamin C tablets\n⚠️ Antibiotics DON'T work for cold!",
      category: 'common',
      severity: 'mild'
    },
    'headache': { 
      name: 'Headache', 
      symptoms: '• Pain in head, face, or neck\n• Throbbing or constant pain\n• Sensitivity to light/sound\n• Nausea (sometimes)\n• Dizziness\n• Difficulty concentrating',
      causes: '• Stress and tension\n• Dehydration\n• Lack of sleep\n• Eye strain\n• Caffeine withdrawal\n• Sinus pressure\n• Migraines',
      treatment: '• Rest in quiet, dark room\n• Cold compress on forehead\n• Paracetamol or ibuprofen\n• Stay hydrated\n• Gentle neck massage\n• Avoid triggers',
      prevention: '• Manage stress with relaxation\n• Stay hydrated\n• Regular sleep schedule\n• Take breaks from screens\n• Regular exercise\n• Avoid excessive caffeine',
      whenDoctor: '• Sudden severe headache\n• Headache after head injury\n• Fever with stiff neck\n• Vision changes\n• Weakness or numbness\n• Worst headache of your life',
      homeRemedies: '• Apply cold pack to forehead\n• Drink plenty of water\n• Rest in dark, quiet room\n• Gentle neck stretches\n• Peppermint oil on temples\n• Caffeine (small amount)\n• Warm shower',
      medicines: '• Paracetamol (500mg-1000mg)\n• Ibuprofen (200mg-400mg)\n• Aspirin (for adults only)\n• Sumatriptan (for migraines - prescription)\n⚠️ Don\'t overuse painkillers - can cause rebound headaches!',
      category: 'common',
      severity: 'mild'
    }
  };

  const quickActions = [
    { label: 'Check Symptoms', icon: '🔍', action: 'symptoms' },
    { label: 'Emergency Info', icon: '🚨', action: 'emergency' },
    { label: 'Health Tips', icon: '💡', action: 'tips' },
    { label: 'Medicine Info', icon: '💊', action: 'medicine' }
  ];

  const healthTips = [
    '💧 Drink 8 glasses of water daily for optimal hydration',
    '🥗 Include 5 servings of fruits and vegetables in your diet',
    '🏃 Aim for 30 minutes of moderate exercise 5 days a week',
    '😴 Get 7-9 hours of quality sleep each night',
    '🧘 Practice stress management through meditation or yoga',
    '🚭 Avoid smoking and limit alcohol consumption',
    '🩺 Schedule regular health check-ups and screenings',
    '🧠 Keep your mind active with reading, puzzles, or learning',
    '👥 Maintain social connections for mental wellbeing',
    '🦷 Practice good oral hygiene - brush and floss daily'
  ];

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/patient/appointments', {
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

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: "You are a helpful medical AI assistant. Provide accurate health information, symptoms analysis, and general medical guidance. Always include a disclaimer that patients should consult real doctors for diagnosis and treatment. Be empathetic and professional.",
          conversationHistory: conversationHistory.map(h => `${h.role}: ${h.content}`).join('\n'),
          userInput: input
        })
      });

      const data = await response.json();
      
      if (data.text) {
        const botMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: data.text,
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, botMessage]);
        setConversationHistory(prev => [
          ...prev,
          { role: 'user', content: input },
          { role: 'assistant', content: data.text }
        ]);
      }
    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (action) => {
    if (action === 'symptoms') {
      const symptomMessage = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "I can help you analyze symptoms! Please tell me:\n\n📋 What symptoms are you experiencing?\n⏰ When did they start?\n🔥 How severe are they (1-10)?\n💊 Any medications you're taking?\n🩺 Any existing medical conditions?\n\n⚠️ Remember: For severe symptoms or emergencies, please seek immediate medical care!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, symptomMessage]);
    } else if (action === 'emergency') {
      const emergencyMessage = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "🚨 **MEDICAL EMERGENCIES** 🚨\n\nCall emergency services immediately if you experience:\n\n❤️ **Heart Attack:** Chest pain, shortness of breath, arm/jaw pain\n🧠 **Stroke:** Face drooping, arm weakness, speech difficulty\n🫁 **Severe Bleeding:** Heavy bleeding that won't stop\n😮 **Breathing Difficulty:** Severe shortness of breath, blue lips\n🤧 **Severe Allergic Reaction:** Swelling, breathing difficulty\n☠️ **Poisoning:** Nausea, confusion, loss of consciousness\n\n📞 Emergency Numbers:\n• India: 108\n• USA: 911\n• UK: 112\n• EU: 112\n\nDon't wait - every second counts in emergencies!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, emergencyMessage]);
    } else if (action === 'tips') {
      const tipsMessage = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "💡 **DAILY HEALTH TIPS** 💡\n\n" + healthTips.join('\n\n') + "\n\n🌟 Small daily habits lead to big health improvements!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, tipsMessage]);
    } else if (action === 'medicine') {
      const medicineMessage = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "💊 **MEDICINE SAFETY** 💊\n\n📋 **Important Guidelines:**\n• Always consult a doctor before taking any medication\n• Follow dosage instructions exactly\n• Check expiration dates before use\n• Store medicines properly (cool, dry place)\n• Never share prescription medications\n• Inform doctor about all medications you take\n• Watch for side effects and report them\n• Keep emergency numbers handy\n\n⚠️ **Common Mistakes to Avoid:**\n• Taking antibiotics for viral infections\n• Stopping medication when you feel better\n• Taking more than prescribed dose\n• Mixing alcohol with medications\n• Using expired medicines\n\n🩺 **When to Call Doctor:**\n• Allergic reactions (rash, swelling, breathing issues)\n• Severe side effects\n• No improvement after prescribed duration\n• New symptoms while taking medication\n\nRemember: This information is educational - always follow your doctor's specific instructions!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, medicineMessage]);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen pastel-bg-main">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-sky-blue/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-br from-sky-blue to-mint rounded-full flex items-center justify-center mr-3">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold pastel-heading">Health Nova</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-stone" />
                <span className="pastel-body font-medium">{user?.name}</span>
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
            Welcome back, {user?.name}!
          </h2>
          <p className="pastel-subheading">
            Your health is our priority. How can we help you today?
          </p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {quickActions.map((action, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleQuickAction(action.action)}
              className="pastel-card p-4 text-center hover:shadow-lg transition-all duration-300"
            >
              <div className="text-2xl mb-2">{action.icon}</div>
              <div className="pastel-body text-sm font-medium">{action.label}</div>
            </motion.button>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-white/50 p-1 rounded-lg border border-sky-blue/20">
          <button
            onClick={() => setActiveTab('appointments')}
            className={`flex-1 py-2 px-4 rounded-md transition-all ${
              activeTab === 'appointments' 
                ? 'bg-sky-blue text-navy font-medium' 
                : 'text-stone hover:text-navy'
            }`}
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            My Appointments
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2 px-4 rounded-md transition-all ${
              activeTab === 'chat' 
                ? 'bg-sky-blue text-navy font-medium' 
                : 'text-stone hover:text-navy'
            }`}
          >
            <MessageCircle className="w-4 h-4 inline mr-2" />
            Health Assistant
          </button>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'appointments' ? (
            <motion.div
              key="appointments"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="pastel-card p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold pastel-heading">Your Appointments</h3>
                <button
                  onClick={onBookAppointment}
                  className="pastel-button-primary px-4 py-2 rounded-lg"
                >
                  Book New Appointment
                </button>
              </div>

              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-blue mx-auto"></div>
                  <p className="pastel-body mt-2">Loading appointments...</p>
                </div>
              ) : appointments.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-stone mx-auto mb-4" />
                  <p className="pastel-body">No appointments scheduled yet.</p>
                  <button
                    onClick={onBookAppointment}
                    className="pastel-button-primary mt-4 px-4 py-2 rounded-lg"
                  >
                    Book Your First Appointment
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div key={appointment.id} className="border border-cloud rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold pastel-heading">{appointment.doctor_name}</h4>
                          <p className="pastel-body text-sm">{appointment.specialization}</p>
                          <div className="flex items-center space-x-4 mt-2 text-sm pastel-subheading">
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
                            <p className="pastel-body text-sm mt-2">
                              <strong>Symptoms:</strong> {appointment.symptoms}
                            </p>
                          )}
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pastel-card p-6"
            >
              <div className="h-96 flex flex-col">
                <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.sender === 'user'
                            ? 'bg-sky-blue text-white'
                            : 'bg-cloud text-navy'
                        }`}
                      >
                        {message.sender === 'bot' && (
                          <div className="flex items-center mb-1">
                            <Bot className="w-4 h-4 mr-1" />
                            <span className="text-xs font-medium">Health Assistant</span>
                          </div>
                        )}
                        <div className="text-sm">
                          <Markdown>{message.text}</Markdown>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-cloud px-4 py-2 rounded-lg">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-stone rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-stone rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-stone rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask me about your health..."
                    className="flex-1 pastel-input px-4 py-2"
                    disabled={isTyping}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim() || isTyping}
                    className="pastel-button-primary px-4 py-2 rounded-lg disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
