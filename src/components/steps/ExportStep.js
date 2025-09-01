import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Rocket, Copy, Download, FileText, Code } from 'lucide-react';

function ExportStep({ project, setProject, isLoading, setIsLoading, stepData, saveStepData }) {
  const [exportData, setExportData] = useState({
    prompt_text: stepData?.prompt_text || '',
    doc_text: stepData?.doc_text || ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('prompt');
  const [copySuccess, setCopySuccess] = useState('');

  useEffect(() => {
    generateExport();
  }, [project]);

  const generateExport = async () => {
    if (!project) return;

    setIsLoading(true);
    try {
      // Check if export already exists
      const existingExport = await window.electronAPI.dbOperation('findAll', {
        table: 'exports',
        conditions: { project_id: project.id }
      });

      if (existingExport.success && existingExport.data.length > 0) {
        setExportData(existingExport.data[0]);
      } else {
        // Load project data for export generation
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

        const projectData = {
          idea: ideaResult.success ? ideaResult.data[0] : null,
          mockups: mockupsResult.success ? mockupsResult.data : [],
          tools: toolsResult.success ? toolsResult.data : []
        };

        // Generate export with mockup image context
        const result = await generateExportWithMockup(projectData);
        
        if (result.success) {
          const newExportData = {
            prompt_text: result.prompt_text,
            doc_text: result.doc_text
          };
        
          setExportData(newExportData);

          // Save step data
          saveStepData({
            ...newExportData,
            project_id: project.id
          });

          // Save to database
          await window.electronAPI.dbOperation('create', {
            table: 'exports',
            data: {
              project_id: project.id,
              prompt_text: result.prompt_text,
              doc_text: result.doc_text,
              created_at: new Date().toISOString()
            }
          });
        } else {
          console.error('Failed to generate export:', result.error);
        }
      }
    } catch (error) {
      console.error('Failed to generate export:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateExportWithMockup = async (projectData) => {
    try {
      const selectedMockup = projectData.mockups[0];
      const selectedTools = projectData.tools;
      const idea = projectData.idea;

      // Create comprehensive prompt that includes mockup design context
      const promptContext = `
Project: ${typeof project.name === 'string' ? project.name : 'New Project'}
Description: ${typeof project.description === 'string' ? project.description : ''}

Original Idea: ${idea?.original_text || ''}
Refined Concept: ${idea?.refined_text || ''}

Design Layout: ${selectedMockup ? selectedMockup.layout_style : 'Custom design'}
Design Description: ${selectedMockup ? selectedMockup.description : ''}
UI Elements: ${selectedMockup ? selectedMockup.ui_elements.join(', ') : ''}
Color Scheme: ${selectedMockup ? selectedMockup.color_scheme : ''}

Technology Stack: ${selectedTools.map(t => `${t.name} (${t.category})`).join(', ')}

${selectedMockup && selectedMockup.image_path ? `
IMPORTANT: The selected design mockup shows a ${selectedMockup.layout_style} layout. 
Please reference this visual design when creating the implementation prompt.
The mockup includes: ${selectedMockup.ui_elements.join(', ')} with ${selectedMockup.color_scheme}.
` : ''}`;

      const promptGenerationRequest = `Based on the project context above, create a comprehensive Windsurf prompt for building this application. The prompt should:

1. Include specific design requirements based on the selected mockup
2. Reference the exact UI elements and layout structure
3. Specify the technology stack and implementation approach
4. Include detailed styling and color scheme instructions
5. Provide clear component structure and functionality requirements

Format as a professional development prompt that a developer can follow to build the complete application.`;

      const docGenerationRequest = `Create a comprehensive technical documentation markdown file for this project including:

1. Project Overview and Goals
2. Technical Architecture
3. Design System and UI Components
4. Implementation Timeline
5. Deployment Strategy
6. Future Enhancements

Make it professional and detailed.`;

      // Generate both prompt and documentation
      const [promptResult, docResult] = await Promise.all([
        window.electronAPI.openaiRequest({
          messages: [
            {
              role: 'system',
              content: 'You are an expert software architect and prompt engineer. Create detailed, actionable development prompts.'
            },
            {
              role: 'user',
              content: promptContext + '\n\n' + promptGenerationRequest
            }
          ],
          temperature: 0.7,
          max_tokens: 2000
        }),
        window.electronAPI.openaiRequest({
          messages: [
            {
              role: 'system',
              content: 'You are a technical documentation specialist. Create comprehensive project documentation.'
            },
            {
              role: 'user',
              content: promptContext + '\n\n' + docGenerationRequest
            }
          ],
          temperature: 0.6,
          max_tokens: 2000
        })
      ]);

      return {
        success: true,
        prompt_text: promptResult.success ? promptResult.data : 'Failed to generate prompt',
        doc_text: docResult.success ? docResult.data : 'Failed to generate documentation'
      };
    } catch (error) {
      console.error('Failed to generate export with mockup:', error);
      return {
        success: false,
        prompt_text: 'Error generating prompt',
        doc_text: 'Error generating documentation'
      };
    }
  };

  const handleCopy = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopySuccess('Copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownload = (content, filename) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-white">
          <div className="loading-spinner mx-auto mb-4 w-12 h-12" />
          <h2 className="text-2xl font-semibold mb-2">Generating Your Prompt</h2>
          <p className="text-white/70">Our AI agents are crafting the perfect prompt for your project...</p>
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
          <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
            <Rocket className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Your Prompt is Ready! 🚀</h1>
            <p className="text-white/70">Copy your Windsurf-ready prompt or download the project documentation</p>
          </div>
        </div>
      </motion.div>

      {exportData ? (
        <div className="flex-1 flex flex-col">
          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-6">
            <button
              onClick={() => setActiveTab('prompt')}
              className={`
                px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2
                ${activeTab === 'prompt' 
                  ? 'gradient-button text-white' 
                  : 'glass-card text-white/70 hover:text-white hover:bg-white/10'
                }
              `}
            >
              <Code size={18} />
              <span>Windsurf Prompt</span>
            </button>
            <button
              onClick={() => setActiveTab('docs')}
              className={`
                px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2
                ${activeTab === 'docs' 
                  ? 'gradient-button text-white' 
                  : 'glass-card text-white/70 hover:text-white hover:bg-white/10'
                }
              `}
            >
              <FileText size={18} />
              <span>Project Documentation</span>
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 glass-card p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">
                {activeTab === 'prompt' ? 'Windsurf Prompt' : 'Project Documentation'}
              </h2>
              <div className="flex items-center space-x-2">
                {copySuccess && (
                  <span className="text-green-400 text-sm">{copySuccess}</span>
                )}
                <button
                  onClick={() => handleCopy(activeTab === 'prompt' ? exportData.prompt_text : exportData.doc_text)}
                  className="glass-card px-3 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2"
                >
                  <Copy size={16} />
                  <span>Copy</span>
                </button>
                <button
                  onClick={() => handleDownload(
                    activeTab === 'prompt' ? exportData.prompt_text : exportData.doc_text,
                    activeTab === 'prompt' ? `${typeof project.name === 'string' ? project.name : 'project'}-prompt.txt` : `${typeof project.name === 'string' ? project.name : 'project'}-docs.md`
                  )}
                  className="glass-card px-3 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2"
                >
                  <Download size={16} />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <div className="flex-1 export-preview bg-black/20 rounded-lg p-4 overflow-auto">
              <pre className="text-white/90 text-sm leading-relaxed whitespace-pre-wrap">
                {activeTab === 'prompt' ? exportData.prompt_text : exportData.doc_text}
              </pre>
            </div>
          </div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 glass-card p-4"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-500/30 rounded-full flex items-center justify-center">
                <Rocket className="text-green-400" size={16} />
              </div>
              <div>
                <div className="text-white font-medium">Project Ready for Development!</div>
                <div className="text-white/70 text-sm">
                  Copy the Windsurf prompt and paste it into your Windsurf chat to start building your app.
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white/50">
            <Rocket size={48} className="mx-auto mb-4 opacity-30" />
            <p>No export data available. Please complete the previous steps first.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExportStep;
