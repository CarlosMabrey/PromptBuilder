import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

function Sidebar({ steps, currentStep, setCurrentStep }) {
  const getStepStatus = (stepId) => {
    const stepIndex = steps.findIndex(s => s.id === stepId);
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  const canNavigateToStep = (stepId) => {
    // Allow navigation to any step that has been visited or is the next logical step
    const stepIndex = steps.findIndex(s => s.id === stepId);
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    return stepIndex <= currentIndex + 1; // Allow going to next step or any previous step
  };

  return (
    <motion.aside 
      className="w-64 glass border-r border-white/20 p-6"
      initial={{ x: -250, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white mb-6">Project Steps</h2>
        
        {steps.map((step, index) => {
          const status = getStepStatus(step.id);
          const canNavigate = canNavigateToStep(step.id);
          
          return (
            <motion.div
              key={step.id}
              className="relative"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <button
                onClick={() => canNavigate && setCurrentStep(step.id)}
                disabled={!canNavigate}
                className={`
                  w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200
                  ${status === 'active' 
                    ? 'glass-card bg-blue-500/20 border-blue-400/50' 
                    : status === 'completed'
                    ? 'glass-card bg-green-500/20 border-green-400/50'
                    : 'glass-card hover:bg-white/10'
                  }
                  ${!canNavigate ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all
                  ${status === 'active' 
                    ? 'border-blue-400 bg-blue-500/30' 
                    : status === 'completed'
                    ? 'border-green-400 bg-green-500/30'
                    : 'border-white/30 bg-white/10'
                  }
                `}>
                  {status === 'completed' ? (
                    <Check size={16} className="text-green-300" />
                  ) : (
                    <span className="text-sm">{step.icon}</span>
                  )}
                </div>
                
                <div className="flex-1 text-left">
                  <div className={`
                    font-medium transition-colors
                    ${status === 'active' ? 'text-blue-200' : 'text-white'}
                  `}>
                    {step.name}
                  </div>
                  <div className="text-xs text-white/60 mt-1">
                    {status === 'completed' ? 'Completed' : 
                     status === 'active' ? 'In Progress' : 'Pending'}
                  </div>
                </div>
              </button>
              
              {/* Connection line */}
              {index < steps.length - 1 && (
                <div className={`
                  absolute left-7 top-14 w-0.5 h-4 transition-colors
                  ${getStepStatus(steps[index + 1].id) !== 'pending' 
                    ? 'bg-green-400/50' 
                    : 'bg-white/20'
                  }
                `} />
              )}
            </motion.div>
          );
        })}
      </div>
      
      {/* Progress indicator */}
      <div className="mt-8 p-4 glass-card">
        <div className="text-sm text-white/80 mb-2">Overall Progress</div>
        <div className="w-full bg-white/20 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
            style={{ 
              width: `${((steps.findIndex(s => s.id === currentStep) + 1) / steps.length) * 100}%` 
            }}
          />
        </div>
        <div className="text-xs text-white/60 mt-1">
          Step {steps.findIndex(s => s.id === currentStep) + 1} of {steps.length}
        </div>
      </div>
    </motion.aside>
  );
}

export default Sidebar;
