import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IdeaForm from './steps/IdeaForm';
import MockupSelection from './steps/MockupSelection';
import ToolSelection from './steps/ToolSelection';
import RefineStep from './steps/RefineStep';
import ExportStep from './steps/ExportStep';

function MainCanvas({ 
  currentStep, 
  setCurrentStep, 
  project, 
  setProject, 
  isLoading, 
  setIsLoading,
  stepData,
  saveStepData
}) {
  const renderStep = () => {
    const stepProps = {
      project,
      setProject,
      isLoading,
      setIsLoading,
      onNext: (nextStep) => setCurrentStep(nextStep),
      stepData: stepData[currentStep],
      saveStepData: (data) => saveStepData(currentStep, data)
    };

    switch (currentStep) {
      case 'idea':
        return <IdeaForm {...stepProps} />;
      case 'mockups':
        return <MockupSelection {...stepProps} />;
      case 'tools':
        return <ToolSelection {...stepProps} />;
      case 'refine':
        return <RefineStep {...stepProps} />;
      case 'export':
        return <ExportStep {...stepProps} />;
      default:
        return <IdeaForm {...stepProps} />;
    }
  };

  return (
    <main className="flex-1 p-6 overflow-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          {renderStep()}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

export default MainCanvas;
