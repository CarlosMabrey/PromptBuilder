import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Rocket } from 'lucide-react';

function Footer({ steps, currentStep, setCurrentStep, project, isLoading }) {
  const currentIndex = steps.findIndex(s => s.id === currentStep);
  const canGoBack = currentIndex > 0;
  const canGoNext = currentIndex < steps.length - 1;
  const isLastStep = currentIndex === steps.length - 1;

  const handleBack = () => {
    if (canGoBack) {
      setCurrentStep(steps[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setCurrentStep(steps[currentIndex + 1].id);
    }
  };

  const handleGeneratePrompt = async () => {
    if (!project) return;
    
    try {
      // This will be handled by the ExportStep component
      console.log('Generate prompt clicked');
    } catch (error) {
      console.error('Failed to generate prompt:', error);
    }
  };

  return (
    <motion.footer 
      className="glass border-t border-white/20 p-4"
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleBack}
            disabled={!canGoBack || isLoading}
            className="glass-card px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
            <span>Back</span>
          </button>
          
          <div className="text-sm text-white/70">
            Step {currentIndex + 1} of {steps.length}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {!isLastStep ? (
            <button
              onClick={handleNext}
              disabled={!canGoNext || isLoading}
              className="glass-card px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleGeneratePrompt}
              disabled={!project || isLoading}
              className="gradient-button px-6 py-3 text-white font-semibold rounded-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="loading-spinner" />
              ) : (
                <Rocket size={18} />
              )}
              <span>Generate Prompt 🚀</span>
            </button>
          )}
        </div>
      </div>
    </motion.footer>
  );
}

export default Footer;
