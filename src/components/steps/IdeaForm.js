import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Send, Sparkles } from 'lucide-react';

function IdeaForm({ project, setProject, isLoading, setIsLoading, onNext, stepData, saveStepData }) {
  const [ideaText, setIdeaText] = useState(stepData?.original_text || '');
  const [refinedIdea, setRefinedIdea] = useState(stepData?.refined_text || '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ideaText.trim() || isLoading) return;

    setIsLoading(true);
    try {
      // Create new project if none exists
      if (!project) {
        const newProjectResult = await window.electronAPI.agentOperation(
          'orchestrator', 
          'newProject', 
          { name: 'New Project', description: ideaText }
        );
        
        if (newProjectResult.success) {
          setProject(newProjectResult.data.project);
        } else {
          console.error('Failed to create new project:', newProjectResult.error);
          return;
        }
      }

      // Process the idea with the orchestrator
      const result = await window.electronAPI.agentOperation(
        'orchestrator', 
        'handleIdea', 
        ideaText
      );

      if (result.success) {
        // Ensure we have a valid project before proceeding
        if (!project?.id) {
          console.error('No valid project available after creation');
          return;
        }
        
        const ideaData = {
          original_text: ideaText,
          refined_text: result.data.refined_idea,
          project_id: project.id
        };
        
        setRefinedIdea(result.data.refined_idea);
        saveStepData(ideaData);
        
        // Auto-advance to mockups step
        setTimeout(() => {
          onNext('mockups');
        }, 1500);
      } else {
        console.error('Failed to process idea:', result.error);
      }
    } catch (error) {
      console.error('Error processing idea:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const exampleIdeas = [
    "A task management app for remote teams with real-time collaboration",
    "An AI-powered recipe generator based on available ingredients",
    "A personal finance tracker with automated expense categorization",
    "A meditation app with personalized guided sessions"
  ];

  return (
    <div className="h-full flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
            <Lightbulb className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Share Your Idea</h1>
            <p className="text-white/70">Describe your app concept and let our AI agents refine it</p>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className="glass-card p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-white font-medium mb-2">
                What's your app idea?
              </label>
              <textarea
                value={ideaText}
                onChange={(e) => setIdeaText(e.target.value)}
                placeholder="Describe your app idea in detail. What problem does it solve? Who is it for? What features should it have?"
                className="w-full h-32 bg-white/10 border border-white/20 rounded-lg p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none"
                disabled={isLoading}
              />
              
              <button
                type="submit"
                disabled={!ideaText.trim() || isLoading}
                className="w-full gradient-button py-3 px-6 rounded-lg font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="loading-spinner" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    <span>Refine My Idea</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Example Ideas */}
          <div className="glass-card p-6">
            <h3 className="text-white font-medium mb-4 flex items-center space-x-2">
              <Sparkles size={18} />
              <span>Need inspiration?</span>
            </h3>
            <div className="space-y-2">
              {exampleIdeas.map((example, index) => (
                <button
                  key={index}
                  onClick={() => setIdeaText(example)}
                  disabled={isLoading}
                  className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all duration-200 text-sm disabled:opacity-50"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Refined Idea Display */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-6"
        >
          <div className="glass-card p-6 h-full">
            <h3 className="text-white font-medium mb-4">Refined Concept</h3>
            {refinedIdea ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="prose prose-invert max-w-none"
              >
                <div className="text-white/90 whitespace-pre-wrap leading-relaxed">
                  {refinedIdea}
                </div>
              </motion.div>
            ) : (
              <div className="flex items-center justify-center h-64 text-white/50">
                <div className="text-center">
                  <Lightbulb size={48} className="mx-auto mb-4 opacity-30" />
                  <p>Your refined idea will appear here</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default IdeaForm;
