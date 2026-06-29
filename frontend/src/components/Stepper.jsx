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
    <div className="w-full flex items-center justify-between mb-8">
      {stages.map((stage, index) => (
        <div key={stage} className="flex flex-col items-center flex-1">
          <div 
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
              ${index < currentIndex ? "bg-green-500 text-white" : 
                index === currentIndex ? "bg-blue-600 text-white ring-4 ring-blue-200" : 
                "bg-gray-200 text-gray-500"}`}
          >
            {index < currentIndex ? "✓" : index + 1}
          </div>
          <span className={`text-xs mt-2 font-medium ${index <= currentIndex ? "text-gray-900" : "text-gray-400"}`}>
            {stage}
          </span>
          {index < stages.length - 1 && (
            <div className={`h-1 w-full mt-[-1.25rem] z-[-1] ml-[50%] 
              ${index < currentIndex ? "bg-green-500" : "bg-gray-200"}`}>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Stepper;
