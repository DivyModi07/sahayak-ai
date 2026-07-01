import React, { useState } from 'react';
import Stepper from '../components/Stepper';
import DocumentUpload from '../components/DocumentUpload';

const Dashboard = () => {
  const [currentStage, setCurrentStage] = useState("Started");
  const [progress, setProgress] = useState(10);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  const services = ["Passport", "Driving Licence", "PAN Card", "Voter ID", "Ayushman Bharat", "PM Awas Yojana"];

  const [sessionId, setSessionId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [pendingQuestion, setPendingQuestion] = useState(null);

  const startService = async (serviceName) => {
    const userMsg = `I want to apply for a ${serviceName}`;
    setMessages([{ sender: 'user', text: userMsg }]);
    
    try {
      const response = await fetch("http://localhost:8000/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_code: serviceName.toLowerCase().replace(/ /g, ""),
          message: userMsg,
          session_id: null,
          context: { answers: {} }
        })
      });
      if (!response.ok) throw new Error("Backend request failed");
      
      const data = await response.json();
      setSessionId(data.session_id);
      setCurrentStage(data.next_stage);
      
      const stageMap = { "Started": 10, "Eligibility": 30, "Documents": 50, "Checklist": 70, "Completed": 100 };
      setProgress(stageMap[data.next_stage] || 50);
      setMessages(prev => [...prev, { sender: 'bot', text: data.message }]);
      
      if (data.next_stage === "Eligibility" && data.agent_outputs?.eligibility?.missing_questions?.length > 0) {
         setPendingQuestion(data.agent_outputs.eligibility.missing_questions[0].question_key);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { sender: 'bot', text: 'Error connecting to the agent.' }]);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setInput('');
    
    try {
      let currentService = "passport"; // Hardcoded for demo if not selected
      if (userMsg.toLowerCase().includes('passport') && currentStage === "Started") {
        currentService = "passport";
      }

      // If we are waiting for an answer to an eligibility question
      let currentAnswers = { ...answers };
      if (pendingQuestion && currentStage === "Eligibility") {
         currentAnswers[pendingQuestion] = userMsg;
         setAnswers(currentAnswers);
         setPendingQuestion(null);
      }

      const response = await fetch("http://localhost:8000/api/agent/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          service_code: currentService,
          message: userMsg,
          session_id: sessionId,
          context: { answers: currentAnswers }
        })
      });

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();
      setSessionId(data.session_id);
      setCurrentStage(data.next_stage);
      
      // Update progress based on stage
      const stageMap = {
        "Started": 10,
        "Eligibility": 30,
        "Documents": 50,
        "Checklist": 70,
        "Completed": 100
      };
      setProgress(stageMap[data.next_stage] || 50);

      setMessages(prev => [...prev, { sender: 'bot', text: data.message }]);
      
      // Check if we need more info for eligibility
      if (data.next_stage === "Eligibility" && data.agent_outputs?.eligibility?.missing_questions?.length > 0) {
         setPendingQuestion(data.agent_outputs.eligibility.missing_questions[0].question_key);
      }
      
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { sender: 'bot', text: 'Error connecting to the agent.' }]);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col items-center py-10 px-4">
      <div className="max-w-4xl w-full glass rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[800px] border border-white/40">
        
        {/* Header */}
        <div className="bg-white/20 backdrop-blur-md border-b border-white/20 p-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Sahayak AI</h1>
            <p className="text-gray-700 mt-1 text-sm font-semibold">Intelligent Government Service Navigator</p>
          </div>
          <div className="h-10 w-10 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white shadow-lg animate-pulse-glow">
            ✨
          </div>
        </div>

        {/* Stepper & Progress */}
        <div className="p-6 border-b border-white/30 bg-white/40 backdrop-blur-sm">
          <Stepper currentStage={currentStage} />
          <div className="mt-4 w-full bg-white/50 rounded-full h-3 shadow-inner overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-700 ease-out shadow-md" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="text-right text-xs text-gray-600 mt-2 font-bold tracking-wide">{progress}% Complete</p>
        </div>

          {/* Main Content Area */}
          {messages.length === 0 ? (
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth animate-slide-up flex flex-col gap-8">
              {/* Welcome Banner */}
              <div className="glass-dark p-8 rounded-3xl shadow-lg border border-white/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <h2 className="text-2xl font-extrabold text-gray-800 mb-2">Welcome to Sahayak AI! 🚀</h2>
                <p className="text-gray-600 font-medium leading-relaxed max-w-2xl relative z-10">
                  I am a multi-agent workflow automation platform designed to help you navigate complex government services effortlessly. I'll check your eligibility, verify your documents via OCR, and build a personalized action checklist for you.
                </p>
                
                {/* How it works */}
                <div className="flex gap-4 mt-8 relative z-10">
                  <div className="flex-1 bg-white/60 p-4 rounded-2xl shadow-sm border border-white">
                    <span className="text-2xl mb-2 block">1️⃣</span>
                    <h4 className="font-bold text-sm text-blue-800">Select a Service</h4>
                    <p className="text-xs text-gray-500 mt-1">Tell me what you need help with.</p>
                  </div>
                  <div className="flex-1 bg-white/60 p-4 rounded-2xl shadow-sm border border-white">
                    <span className="text-2xl mb-2 block">2️⃣</span>
                    <h4 className="font-bold text-sm text-purple-800">Verify Details</h4>
                    <p className="text-xs text-gray-500 mt-1">Upload required documents securely.</p>
                  </div>
                  <div className="flex-1 bg-white/60 p-4 rounded-2xl shadow-sm border border-white">
                    <span className="text-2xl mb-2 block">3️⃣</span>
                    <h4 className="font-bold text-sm text-indigo-800">Get Your Guide</h4>
                    <p className="text-xs text-gray-500 mt-1">Download your tailored PDF checklist.</p>
                  </div>
                </div>
              </div>

              {/* Quick Start Services */}
              <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 px-2">Quick Start Services</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {services.map((service, idx) => (
                    <button 
                      key={idx}
                      onClick={() => startService(service)}
                      className="glass bg-white/70 hover:bg-white p-5 rounded-2xl text-left shadow-sm hover:shadow-md border border-white/50 transition-all transform hover:-translate-y-1 group"
                    >
                      <span className="block text-xl mb-2 group-hover:scale-110 transition-transform">
                        {service.includes("Passport") ? "🛂" : service.includes("Licence") ? "🚗" : service.includes("PAN") ? "💳" : service.includes("Voter") ? "🗳️" : "🏛️"}
                      </span>
                      <h4 className="font-bold text-gray-800">{service}</h4>
                      <p className="text-xs text-gray-500 mt-1">Start application</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6 bg-white/30 backdrop-blur-sm flex flex-col gap-4 scroll-smooth">
              {/* Chat / Messages */}
              <div className="flex-1 space-y-6">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`} style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className={`max-w-[80%] rounded-3xl px-6 py-4 shadow-md backdrop-blur-md ${
                      m.sender === 'user' 
                        ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm shadow-blue-500/30' 
                        : 'glass-dark text-gray-800 rounded-bl-sm border border-white/50'
                    }`}>
                      <p className="text-sm font-medium leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                ))}
              </div>

          {/* Dynamic Component Injection based on Stage */}
          {currentStage === "Documents" && (
            <div className="mt-6 animate-slide-up">
               <DocumentUpload requiredDocuments={[{name: 'Aadhaar Card'}, {name: 'PAN Card'}]} onUpload={() => {
                 setMessages(prev => [...prev, { sender: 'bot', text: 'Document uploaded and verified via OCR.'}]);
                 setCurrentStage("Checklist");
                 setProgress(70);
               }} />
            </div>
          )}
          
          {currentStage === "Checklist" && (
             <div className="mt-6 p-6 glass-dark rounded-2xl shadow-lg border border-white/50 animate-slide-up">
               <h3 className="font-extrabold text-xl mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Your Action Checklist</h3>
               <ul className="space-y-3">
                 <li className="flex items-center text-sm font-medium text-gray-700 bg-white/50 p-3 rounded-lg"><span className="text-green-500 mr-3 text-xl drop-shadow-sm">✓</span> Eligibility Confirmed</li>
                 <li className="flex items-center text-sm font-medium text-gray-700 bg-white/50 p-3 rounded-lg"><span className="text-green-500 mr-3 text-xl drop-shadow-sm">✓</span> Documents Verified</li>
                 <li className="flex items-center text-sm font-medium text-gray-700 bg-white/50 p-3 rounded-lg"><span className="text-gray-400 mr-3 text-xl">○</span> Pay Fees & Book Appointment</li>
               </ul>
               <a 
                 href={`http://localhost:8000/api/reports/${sessionId}`}
                 target="_blank"
                 rel="noreferrer"
                 className="mt-6 bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 py-3 rounded-xl text-sm font-bold w-full hover:from-black hover:to-gray-900 text-center block shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5"
               >
                 Download Application Guide PDF
               </a>
             </div>
          )}
        </div>
        )}

        {/* Input Area */}
        <div className="p-5 glass border-t border-white/30 rounded-b-3xl">
           <form onSubmit={handleSend} className="flex gap-3">
             <input 
               type="text"
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Type your message here..."
               className="flex-1 bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 text-sm shadow-inner transition-all text-gray-800 placeholder-gray-400 font-medium"
             />
             <button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl px-8 py-4 font-bold hover:shadow-lg hover:shadow-blue-500/40 transition-all transform hover:-translate-y-0.5 active:translate-y-0">
               Send
             </button>
           </form>
        </div>
        
      </div>
    </div>
  );
};

export default Dashboard;
