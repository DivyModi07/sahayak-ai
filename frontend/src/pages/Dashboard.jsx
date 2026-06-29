import React, { useState } from 'react';
import Stepper from '../components/Stepper';
import DocumentUpload from '../components/DocumentUpload';

const Dashboard = () => {
  const [currentStage, setCurrentStage] = useState("Started");
  const [progress, setProgress] = useState(10);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Welcome to Sahayak AI. Please select a service to start.' }
  ]);
  const [input, setInput] = useState('');

  const services = ["Passport", "Driving Licence", "PAN Card", "Voter ID", "Ayushman Bharat", "PM Awas Yojana"];

  const [sessionId, setSessionId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [pendingQuestion, setPendingQuestion] = useState(null);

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
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col h-[800px]">
        
        {/* Header */}
        <div className="bg-blue-600 text-white p-6">
          <h1 className="text-3xl font-extrabold tracking-tight">Sahayak AI</h1>
          <p className="text-blue-100 mt-1 text-sm font-medium">Intelligent Government Service Navigator</p>
        </div>

        {/* Stepper & Progress */}
        <div className="p-6 border-b border-gray-100 bg-gray-50">
          <Stepper currentStage={currentStage} />
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2.5">
            <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="text-right text-xs text-gray-500 mt-1 font-bold">{progress}% Complete</p>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 flex flex-col gap-4">
          {/* Chat / Messages */}
          <div className="flex-1 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm ${
                  m.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                }`}>
                  <p className="text-sm font-medium">{m.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Dynamic Component Injection based on Stage */}
          {currentStage === "Documents" && (
            <div className="mt-4">
               <DocumentUpload requiredDocuments={[{name: 'Aadhaar Card'}, {name: 'PAN Card'}]} onUpload={() => {
                 setMessages(prev => [...prev, { sender: 'bot', text: 'Document uploaded and verified via OCR.'}]);
                 setCurrentStage("Checklist");
                 setProgress(70);
               }} />
            </div>
          )}
          
          {currentStage === "Checklist" && (
             <div className="mt-4 p-5 bg-white rounded-xl shadow-sm border border-gray-100">
               <h3 className="font-bold text-lg mb-2 text-gray-800">Your Action Checklist</h3>
               <ul className="space-y-2">
                 <li className="flex items-center text-sm"><span className="text-green-500 mr-2 text-lg">✓</span> Eligibility Confirmed</li>
                 <li className="flex items-center text-sm"><span className="text-green-500 mr-2 text-lg">✓</span> Documents Verified</li>
                 <li className="flex items-center text-sm"><span className="text-gray-300 mr-2 text-lg">○</span> Pay Fees & Book Appointment</li>
               </ul>
               <a 
                 href={`http://localhost:8000/api/reports/${sessionId}`}
                 target="_blank"
                 rel="noreferrer"
                 className="mt-4 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold w-full hover:bg-gray-800 text-center block"
               >
                 Download Application Guide PDF
               </a>
             </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100">
           <form onSubmit={handleSend} className="flex gap-2">
             <input 
               type="text"
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Type a message (e.g. 'I want to apply for a Passport')"
               className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
             />
             <button type="submit" className="bg-blue-600 text-white rounded-xl px-6 py-3 font-bold hover:bg-blue-700 transition-colors">
               Send
             </button>
           </form>
        </div>
        
      </div>
    </div>
  );
};

export default Dashboard;
