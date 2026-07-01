import React from 'react';

const Stepper = ({ currentStage }) => {
  const stages = [
    "Started", 
    "Eligibility", 
    "Documents", 
    "Knowledge", 
    "Checklist", 
    "Completed"
  ];
  
  const currentIndex = stages.indexOf(currentStage);

  return (
    <div className="w-full flex items-center justify-between mb-8 relative z-10">
      {stages.map((stage, index) => (
        <div key={stage} className="flex flex-col items-center flex-1 relative">
          <div 
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-extrabold shadow-lg transition-all duration-500 transform
              ${index < currentIndex ? "bg-gradient-to-br from-green-400 to-emerald-600 text-white shadow-green-500/40" : 
                index === currentIndex ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white ring-4 ring-blue-300/50 shadow-blue-500/50 scale-110 animate-pulse-glow" : 
                "bg-white/80 text-gray-400 border border-white backdrop-blur-sm"}`}
          >
            {index < currentIndex ? "✓" : index + 1}
          </div>
          <span className={`text-xs mt-3 font-bold tracking-wide transition-colors duration-300 ${index < currentIndex ? "text-emerald-700" : index === currentIndex ? "text-blue-800" : "text-gray-500"}`}>
            {stage}
          </span>
          {index < stages.length - 1 && (
            <div className={`h-1.5 w-full mt-[-1.6rem] z-[-1] ml-[50%] rounded-full shadow-inner transition-all duration-700
              ${index < currentIndex ? "bg-gradient-to-r from-emerald-400 to-green-500" : "bg-white/60"}`}>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Stepper;
