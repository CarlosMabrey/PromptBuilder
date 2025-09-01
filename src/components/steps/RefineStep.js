import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Edit3, Save } from 'lucide-react';

function RefineStep({ project, setProject, isLoading, setIsLoading, onNext, stepData, saveStepData }) {
  const [editableFields, setEditableFields] = useState({
    projectName: stepData?.projectName || project?.name || 'New Project',
    projectDescription: stepData?.projectDescription || project?.description || '',
    refinedIdea: stepData?.refinedIdea || ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [projectData, setProjectData] = useState({
    idea: null,
    mockups: [],
    tools: []
  });
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadProjectData();
  }, [project]);

  const loadProjectData = async () => {
    if (!project) return;

    try {
      // Load all project data
      const [ideaResult, mockupsResult, toolsResult] = await Promise.all([
        window.electronAPI.dbOperation('findAll', {
          table: 'ideas',
          conditions: { project_id: project.id }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'mockups',
          conditions: { project_id: project.id, selected: true }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'tools',
          conditions: { project_id: project.id, selected: true }
        })
      ]);

      const data = {
        idea: ideaResult.success ? ideaResult.data[0] : null,
        mockups: mockupsResult.success ? mockupsResult.data : [],
        tools: toolsResult.success ? toolsResult.data : []
      };

      setProjectData(data);
      
      // Check if we need to generate project details
      const needsGeneration = !project.name || 
                             project.name === '[object Object]' || 
                             typeof project.name === 'object' ||
                             !project.description || 
                             !data.idea?.refined_text;
      
      if (needsGeneration) {
        await generateProjectDetails(data);
      } else {
        setEditableFields({
          projectName: typeof project.name === 'string' ? project.name : 'New Project',
          projectDescription: typeof project.description === 'string' ? project.description : '',
          refinedIdea: data.idea?.refined_text || ''
        });
      }
    } catch (error) {
      console.error('Failed to load project data:', error);
    }
  };

  const generateProjectDetails = async (data) => {
    setIsGenerating(true);
    try {
      // Prepare context for AI generation
      const context = {
        originalIdea: data.idea?.original_text || '',
        selectedMockup: data.mockups[0] || null,
        selectedTools: data.tools || [],
        currentProject: project
      };

      const prompt = `Based on the following project context, generate a professional project name, description, and refined concept:

Original Idea: ${context.originalIdea}
Selected Design: ${context.selectedMockup ? `${context.selectedMockup.layout_style} - ${context.selectedMockup.description}` : 'No design selected'}
Technology Stack: ${context.selectedTools.map(t => t.name).join(', ')}

Please provide:
1. A concise, professional project name (2-4 words)
2. A clear project description (1-2 sentences)
3. A refined concept that incorporates the design choice and technology stack (2-3 paragraphs)

Format your response as JSON:
{
  "projectName": "...",
  "projectDescription": "...",
  "refinedConcept": "..."
}`;

      const result = await window.electronAPI.openaiRequest({
        messages: [
          {
            role: 'system',
            content: 'You are a project planning assistant. Generate professional project details based on user requirements.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      });

      if (result.success && result.data) {
        try {
          const generatedData = JSON.parse(result.data);
          
          setEditableFields({
            projectName: generatedData.projectName || 'New Project',
            projectDescription: generatedData.projectDescription || '',
            refinedIdea: generatedData.refinedConcept || context.originalIdea
          });

          // Auto-save the generated data
          await saveGeneratedData(generatedData, data);
          
        } catch (parseError) {
          console.error('Failed to parse AI response:', parseError);
          // Fallback to default values
          setEditableFields({
            projectName: 'New Project',
            projectDescription: context.originalIdea || '',
            refinedIdea: context.originalIdea || ''
          });
        }
      } else {
        // Fallback if API fails
        setEditableFields({
          projectName: 'New Project',
          projectDescription: context.originalIdea || '',
          refinedIdea: context.originalIdea || ''
        });
      }
    } catch (error) {
      console.error('Failed to generate project details:', error);
      // Fallback values
      setEditableFields({
        projectName: 'New Project',
        projectDescription: data.idea?.original_text || '',
        refinedIdea: data.idea?.original_text || ''
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const saveGeneratedData = async (generatedData, projectData) => {
    try {
      // Update project
      await window.electronAPI.dbOperation('update', {
        table: 'projects',
        id: project.id,
        data: {
          name: generatedData.projectName,
          description: generatedData.projectDescription
        }
      });

      // Update idea if exists
      if (projectData?.idea) {
        await window.electronAPI.dbOperation('update', {
          table: 'ideas',
          id: projectData.idea.id,
          data: {
            refined_text: generatedData.refinedConcept
          }
        });
      }

      setProject(prev => ({
        ...prev,
        name: generatedData.projectName,
        description: generatedData.projectDescription
      }));
    } catch (error) {
      console.error('Failed to save generated data:', error);
    }
  };

  const handleFieldChange = (field, value) => {
    setEditableFields(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!hasChanges || isLoading) return;

    setIsLoading(true);
    try {
      // Update project
      await window.electronAPI.dbOperation('update', {
        table: 'projects',
        id: project.id,
        data: {
          name: editableFields.projectName,
          description: editableFields.projectDescription
        }
      });

      // Update idea if exists
      if (projectData?.idea) {
        await window.electronAPI.dbOperation('update', {
          table: 'ideas',
          id: projectData.idea.id,
          data: {
            refined_text: editableFields.refinedIdea
          }
        });
      }

      setProject(prev => ({
        ...prev,
        name: editableFields.projectName,
        description: editableFields.projectDescription
      }));

      // Save step data
      saveStepData({
        projectName: editableFields.projectName,
        projectDescription: editableFields.projectDescription,
        refinedIdea: editableFields.refinedIdea,
        project_id: project.id
      });

      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save changes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToExport = async () => {
    if (hasChanges) {
      await handleSave();
    }
    
    setIsGeneratingPrompt(true);
    
    // Add a nice animation delay
    setTimeout(() => {
      onNext('export');
      setIsGeneratingPrompt(false);
    }, 2000);
  };

  if (!projectData || isGenerating) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-white/50">
          <div className="loading-spinner mx-auto mb-4" />
          <p>{isGenerating ? 'AI is generating project details...' : 'Loading project data...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
            <Sparkles className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Refine Your Project</h1>
            <p className="text-white/70">Review and adjust your project details before generating the final prompt</p>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 space-y-6">
        {/* Project Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
              <Edit3 size={20} />
              <span>Project Details</span>
            </h2>
            {hasChanges && (
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="gradient-button px-4 py-2 rounded-lg font-medium flex items-center space-x-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="loading-spinner" />
                ) : (
                  <Save size={16} />
                )}
                <span>Save Changes</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-white/80 font-medium mb-2">Project Name</label>
              <input
                type="text"
                value={editableFields.projectName}
                onChange={(e) => handleFieldChange('projectName', e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-white/80 font-medium mb-2">Project Description</label>
              <textarea
                value={editableFields.projectDescription}
                onChange={(e) => handleFieldChange('projectDescription', e.target.value)}
                rows={3}
                className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-white/80 font-medium mb-2">Refined Concept</label>
              <textarea
                value={editableFields.refinedIdea}
                onChange={(e) => handleFieldChange('refinedIdea', e.target.value)}
                rows={6}
                className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              />
            </div>
          </div>
        </motion.div>

        {/* Selected Mockup */}
        {projectData.mockups.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-4">Selected Design</h2>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-12 bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg flex items-center justify-center">
                <span className="text-xs text-white/70">
                  {projectData.mockups[0].layout_style}
                </span>
              </div>
              <div>
                <div className="text-white font-medium capitalize">
                  {projectData.mockups[0].layout_style}
                </div>
                <div className="text-white/70 text-sm">
                  {typeof projectData.mockups[0].description === 'string' 
                    ? projectData.mockups[0].description 
                    : JSON.stringify(projectData.mockups[0].description)}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Selected Tools */}
        {projectData.tools.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-4">Technology Stack</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {projectData.tools.map((tool) => (
                <div
                  key={tool.id}
                  className="bg-white/10 rounded-lg p-3 text-center"
                >
                  <div className="text-white font-medium text-sm">{tool.name}</div>
                  <div className="text-white/60 text-xs capitalize">{tool.category}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 flex justify-end"
      >
        <motion.button
          onClick={handleContinueToExport}
          disabled={isGeneratingPrompt}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={isGeneratingPrompt ? { 
            scale: [1, 1.1, 1],
            boxShadow: [
              "0 0 0 0 rgba(59, 130, 246, 0.7)",
              "0 0 0 10px rgba(59, 130, 246, 0)",
              "0 0 0 0 rgba(59, 130, 246, 0)"
            ]
          } : {}}
          transition={{ 
            duration: isGeneratingPrompt ? 0.6 : 0.2,
            repeat: isGeneratingPrompt ? Infinity : 0
          }}
          className="gradient-button px-8 py-3 rounded-lg font-semibold flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
        >
          {isGeneratingPrompt && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-blue-400/20"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          )}
          <span className="relative z-10">
            {isGeneratingPrompt ? 'Generating Prompt...' : 'Generate Final Prompt'}
          </span>
          <motion.div
            animate={isGeneratingPrompt ? { rotate: 360 } : {}}
            transition={{ duration: 2, repeat: isGeneratingPrompt ? Infinity : 0, ease: "linear" }}
          >
            <Sparkles size={18} className="relative z-10" />
          </motion.div>
        </motion.button>
        {hasChanges && (
          <p className="text-white/60 text-sm mt-2">
            Please save your changes before continuing
          </p>
        )}
      </motion.div>
    </div>
  );
}

export default RefineStep;
