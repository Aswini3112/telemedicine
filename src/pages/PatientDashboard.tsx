import React, { useState, useEffect, useRef } from 'react';
import { Calendar, MessageCircle, User, LogOut, Stethoscope, Clock, Send, Bot, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import ChatWithDoctor from '../components/ChatWithDoctor';

interface Appointment {
  id: number;
  doctor_name: string;
  specialization: string;
  appointment_date: string;
  appointment_time: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  symptoms: string;
}

interface PatientDashboardProps {
  onLogout: () => void;
  onBookAppointment: () => void;
  user: any;
}

type Message = {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
};

export default function PatientDashboard({ onLogout, onBookAppointment, user }: PatientDashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'appointments' | 'chat'>('appointments');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Chat states
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: "Hello! I'm Health Nova, your AI health assistant. How can I help you today? You can ask me about symptoms, diseases, or general health questions.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<{role: string, content: string}[]>([]);
  const [currentDisease, setCurrentDisease] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Expanded disease database with more conditions
  const diseases: Record<string, { 
    name: string; 
    symptoms: string; 
    causes: string;
    treatment: string; 
    prevention: string;
    whenDoctor: string;
    homeRemedies: string;
    medicines: string;
    category: string;
    severity: 'mild' | 'moderate' | 'severe';
  }> = {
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

  const emergencyConditions = [
    { 
      name: 'Heart Attack', 
      symptoms: 'Chest pain, shortness of breath, pain in arm/jaw, cold sweat',
      action: 'Call emergency services immediately (911/112/108)'
    },
    { 
      name: 'Stroke', 
      symptoms: 'Face drooping, arm weakness, speech difficulty, sudden confusion',
      action: 'Call emergency immediately - time is critical'
    },
    { 
      name: 'Severe Bleeding', 
      symptoms: 'Heavy bleeding that won\'t stop, pale skin, weak pulse',
      action: 'Apply pressure and call emergency services'
    },
    { 
      name: 'Breathing Difficulty', 
      symptoms: 'Severe shortness of breath, blue lips, unable to speak',
      action: 'Call emergency services immediately'
    },
    { 
      name: 'Severe Allergic Reaction', 
      symptoms: 'Swelling of face/tongue, difficulty breathing, hives',
      action: 'Use EpiPen if available, then call emergency'
    },
    { 
      name: 'Poisoning', 
      symptoms: 'Nausea, vomiting, confusion, loss of consciousness',
      action: 'Call poison control center immediately'
    }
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

    const userMessage: Message = {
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
        const botMessage: Message = {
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
      const errorMessage: Message = {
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

  const handleQuickAction = (action: string) => {
    if (action === 'symptoms') {
      const symptomMessage: Message = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "I can help you analyze symptoms! Please tell me:\n\n📋 What symptoms are you experiencing?\n⏰ When did they start?\n🔥 How severe are they (1-10)?\n💊 Any medications you're taking?\n🩺 Any existing medical conditions?\n\n⚠️ Remember: For severe symptoms or emergencies, please seek immediate medical care!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, symptomMessage]);
    } else if (action === 'emergency') {
      const emergencyMessage: Message = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "🚨 **MEDICAL EMERGENCIES** 🚨\n\nCall emergency services immediately if you experience:\n\n❤️ **Heart Attack:** Chest pain, shortness of breath, arm/jaw pain\n🧠 **Stroke:** Face drooping, arm weakness, speech difficulty\n🫁 **Severe Bleeding:** Heavy bleeding that won't stop\n😮 **Breathing Difficulty:** Severe shortness of breath, blue lips\n🤧 **Severe Allergic Reaction:** Swelling, breathing difficulty\n☠️ **Poisoning:** Nausea, confusion, loss of consciousness\n\n📞 Emergency Numbers:\n• India: 108\n• USA: 911\n• UK: 112\n• EU: 112\n\nDon't wait - every second counts in emergencies!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, emergencyMessage]);
    } else if (action === 'tips') {
      const tipsMessage: Message = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "💡 **DAILY HEALTH TIPS** 💡\n\n" + healthTips.join('\n\n') + "\n\n🌟 Small daily habits lead to big health improvements!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, tipsMessage]);
    } else if (action === 'medicine') {
      const medicineMessage: Message = {
        id: Date.now().toString(),
        sender: 'bot',
        text: "💊 **MEDICINE SAFETY** 💊\n\n📋 **Important Guidelines:**\n• Always consult a doctor before taking any medication\n• Follow dosage instructions exactly\n• Check expiration dates before use\n• Store medicines properly (cool, dry place)\n• Never share prescription medications\n• Inform doctor about all medications you take\n• Watch for side effects and report them\n• Keep emergency numbers handy\n\n⚠️ **Common Mistakes to Avoid:**\n• Taking antibiotics for viral infections\n• Stopping medication when you feel better\n• Taking more than prescribed dose\n• Mixing alcohol with medications\n• Using expired medicines\n\n🩺 **When to Call Doctor:**\n• Allergic reactions (rash, swelling, breathing issues)\n• Severe side effects\n• No improvement after prescribed duration\n• New symptoms while taking medication\n\nRemember: This information is educational - always follow your doctor's specific instructions!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, medicineMessage]);
    }
  };

  const analyzeSymptoms = (userInput: string) => {
    const input = userInput.toLowerCase();
    let foundDiseases: string[] = [];
    let diseaseInfo: string = '';

    // Check for disease keywords
    Object.keys(diseases).forEach(diseaseKey => {
      const disease = diseases[diseaseKey];
      const keywords = [disease.name.toLowerCase(), diseaseKey, ...disease.symptoms.toLowerCase().split('\n•').map(s => s.split(' ')[0])];
      
      if (keywords.some(keyword => input.includes(keyword))) {
        foundDiseases.push(diseaseKey);
      }
    });

    if (foundDiseases.length > 0) {
      const disease = diseases[foundDiseases[0]];
      setCurrentDisease(foundDiseases[0]);
      
      diseaseInfo = `
🩺 **${disease.name}**

📋 **Symptoms:**
${disease.symptoms}

🔍 **Possible Causes:**
${disease.causes}

💊 **Treatment Options:**
${disease.treatment}

🛡️ **Prevention:**
${disease.prevention}

🏠 **Home Remedies:**
${disease.homeRemedies}

💊 **Common Medicines:**
${disease.medicines}

⚠️ **When to See Doctor:**
${disease.whenDoctor}

---
*Severity: ${disease.severity} | Category: ${disease.category}*

📌 **Important:** This information is for educational purposes only. Always consult a healthcare professional for proper diagnosis and treatment.
      `;
    }

    return diseaseInfo;
  };

  const checkEmergency = (userInput: string) => {
    const input = userInput.toLowerCase();
    const emergencyKeywords = [
      'chest pain', 'heart attack', 'stroke', 'difficulty breathing', 'severe bleeding',
      'unconscious', 'faint', 'seizure', 'poison', 'overdose', 'suicide', 'emergency'
    ];

    const hasEmergency = emergencyKeywords.some(keyword => input.includes(keyword));
    
    if (hasEmergency) {
      return '🚨 **EMERGENCY DETECTED** 🚨\n\nBased on your symptoms, this could be a medical emergency. Please:\n\n1️⃣ **Call emergency services immediately**\n2️⃣ **Don\'t wait - every second counts**\n3️⃣ **Go to nearest emergency room**\n\n📞 Emergency Numbers:\n• India: 108\n• USA: 911\n• UK: 112\n• EU: 112\n\n⚠️ I am an AI and cannot provide emergency medical care. Please seek immediate human medical assistance!';
    }

    return null;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-lemon/20 text-forest border-lemon/50';
      case 'accepted': return 'bg-mint/20 text-forest border-mint/50';
      case 'rejected': return 'bg-rose/20 text-burgundy border-rose/50';
      case 'completed': return 'bg-sky-blue/20 text-navy border-sky-blue/50';
      default: return 'bg-cloud/20 text-stone border-cloud/50';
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
                <User className="w-6 h-6 text-navy" />
              </div>
              <div>
                <h1 className="text-2xl font-bold pastel-heading">Patient Dashboard</h1>
                <p className="pastel-subheading">Welcome back, {user.name}</p>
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
        {/* Tab Navigation */}
        <div className="bg-white/80 backdrop-blur-lg border border-sky-blue/20 rounded-xl p-1 mb-6">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('appointments')}
              className={`flex-1 py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === 'appointments'
                  ? 'bg-sky-blue text-navy font-medium'
                  : 'text-stone hover:text-navy'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Appointments
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === 'chat'
                  ? 'bg-sky-blue text-navy font-medium'
                  : 'text-stone hover:text-navy'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              Chat with Doctor
            </button>
          </div>
        </div>

        {/* Appointments Tab */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="pastel-dashboard-card p-6"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="pastel-heading font-medium">Total Appointments</h3>
                  <Calendar className="w-5 h-5 text-sky-blue" />
                </div>
                <p className="text-2xl font-bold pastel-body">{appointments.length}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="pastel-dashboard-card p-6"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="pastel-heading font-medium">Pending</h3>
                  <Clock className="w-5 h-5 text-lemon" />
                </div>
                <p className="text-2xl font-bold pastel-body">
                  {appointments.filter(a => a.status === 'pending').length}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="pastel-dashboard-card p-6"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="pastel-heading font-medium">Accepted</h3>
                  <Stethoscope className="w-5 h-5 text-mint" />
                </div>
                <p className="text-2xl font-bold pastel-body">
                  {appointments.filter(a => a.status === 'accepted').length}
                </p>
              </motion.div>
            </div>

            {/* Book Appointment Button */}
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={onBookAppointment}
              className="w-full pastel-button-primary py-4 font-medium flex items-center justify-center gap-2"
            >
              <Calendar className="w-5 h-5" />
              Book New Appointment
            </motion.button>

            {/* Appointments List */}
            <div className="pastel-dashboard-card p-6">
              <h2 className="text-xl font-semibold pastel-heading mb-6">Your Appointments</h2>
              
              {isLoading ? (
                <div className="text-center py-8 pastel-subheading">
                  Loading appointments...
                </div>
              ) : appointments.length === 0 ? (
                <div className="text-center py-8 pastel-subheading">
                  <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  No appointments scheduled
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.map((appointment) => (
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
                              <Stethoscope className="w-5 h-5 text-sky-blue" />
                            </div>
                            <div>
                              <h3 className="pastel-body font-medium">Dr. {appointment.doctor_name}</h3>
                              <p className="pastel-subheading text-sm">{appointment.specialization}</p>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="pastel-subheading text-sm">
                                <span className="font-medium">Date:</span> {appointment.appointment_date}
                              </p>
                              <p className="pastel-subheading text-sm">
                                <span className="font-medium">Time:</span> {appointment.appointment_time}
                              </p>
                            </div>
                            <div>
                              {appointment.symptoms && (
                                <div>
                                  <p className="pastel-subheading text-sm font-medium">Symptoms:</p>
                                  <p className="pastel-body text-sm">{appointment.symptoms}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="h-[600px]">
            <ChatWithDoctor />
          </div>
        )}
      </div>
    </div>
  );
}
