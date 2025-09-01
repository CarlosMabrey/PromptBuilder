import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MainCanvas from './components/MainCanvas';
import Footer from './components/Footer';
import { AppProvider } from './context/AppContext';
import './App.css';

function App() {
  const [currentStep, setCurrentStep] = useState('idea');
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [stepData, setStepData] = useState({
    idea: null,
    mockups: null,
    tools: null,
    refine: null,
    export: null
  });

  // Initialize or load project on startup
  useEffect(() => {
    initializeProject();
  }, []);

  const initializeProject = async () => {
    try {
      const recentProject = await loadMostRecentProject();
      if (recentProject) {
        setProject(recentProject);
        await loadAllProjectData(recentProject.id);
      } else {
        await createNewProject();
      }
    } catch (error) {
      console.error('Failed to initialize project:', error);
      await createNewProject();
    }
  };

  const loadMostRecentProject = async () => {
    try {
      const result = await window.electronAPI.dbOperation('findAll', {
        table: 'projects',
        orderBy: 'updated_at DESC',
        limit: 1
      });

      if (result.success && result.data.length > 0) {
        const recentProject = result.data[0];
        return recentProject;
      }
    } catch (error) {
      console.error('Failed to load recent project:', error);
    }
    return null;
  };

  const loadAllProjectData = async (projectId) => {
    try {
      const [ideaResult, mockupsResult, toolsResult, exportsResult] = await Promise.all([
        window.electronAPI.dbOperation('findAll', {
          table: 'ideas',
          conditions: { project_id: projectId }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'mockups',
          conditions: { project_id: projectId }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'tools',
          conditions: { project_id: projectId }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'exports',
          conditions: { project_id: projectId },
          orderBy: 'created_at DESC',
          limit: 1
        })
      ]);

      const reconstructedStepData = {
        idea: ideaResult.success && ideaResult.data.length > 0 ? {
          original_text: ideaResult.data[0].original_text,
          refined_text: ideaResult.data[0].refined_text,
          project_id: projectId
        } : {},
        
        mockups: mockupsResult.success && mockupsResult.data.length > 0 ? {
          mockups: mockupsResult.data,
          selected: mockupsResult.data.find(m => m.selected) || mockupsResult.data[0],
          project_id: projectId
        } : {},
        
        tools: toolsResult.success && toolsResult.data.length > 0 ? {
          tools: toolsResult.data,
          selected: toolsResult.data.filter(t => t.selected).map(t => t.id),
          project_id: projectId
        } : {},
        
        refine: {
          projectName: typeof project?.name === 'string' ? project.name : 'New Project',
          projectDescription: typeof project?.description === 'string' ? project.description : '',
          refinedIdea: ideaResult.success && ideaResult.data.length > 0 ? ideaResult.data[0].refined_text : '',
          project_id: projectId
        },
        
        export: exportsResult.success && exportsResult.data.length > 0 ? {
          prompt_text: exportsResult.data[0].prompt_text,
          doc_text: exportsResult.data[0].doc_text,
          project_id: projectId
        } : {}
      };

      setStepData(reconstructedStepData);
    } catch (error) {
      console.error('Failed to load project data:', error);
    }
  };

  const createNewProject = async () => {
    try {
      const result = await window.electronAPI.dbOperation('create', {
        table: 'projects',
        data: {
          name: 'New Project',
          description: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      });

      if (result.success) {
        setProject(result.data);
      }
    } catch (error) {
      console.error('Failed to create new project:', error);
    }
  };

  const loadProjectStepData = async (projectId) => {
    try {
      const [ideaResult, mockupsResult, toolsResult, exportsResult] = await Promise.all([
        window.electronAPI.dbOperation('findAll', {
          table: 'ideas',
          conditions: { project_id: projectId }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'mockups',
          conditions: { project_id: projectId }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'tools',
          conditions: { project_id: projectId }
        }),
        window.electronAPI.dbOperation('findAll', {
          table: 'exports',
          conditions: { project_id: projectId }
        })
      ]);

      setStepData({
        idea: ideaResult.success ? ideaResult.data[0] : null,
        mockups: mockupsResult.success ? mockupsResult.data : [],
        tools: toolsResult.success ? toolsResult.data : [],
        refine: null, // Will be populated from idea data
        export: exportsResult.success ? exportsResult.data[0] : null
      });
    } catch (error) {
      console.error('Failed to load project step data:', error);
    }
  };

  const saveStepData = async (step, data) => {
    if (!project) return;

    try {
      setStepData(prev => ({ ...prev, [step]: data }));
      
      // Update project timestamp
      await window.electronAPI.dbOperation('update', {
        table: 'projects',
        id: project.id,
        data: { updated_at: new Date().toISOString() }
      });
    } catch (error) {
      console.error(`Failed to save ${step} data:`, error);
    }
  };

  const steps = [
    { id: 'idea', name: 'Idea', icon: '💡' },
    { id: 'mockups', name: 'Mockups', icon: '🎨' },
    { id: 'tools', name: 'Tools', icon: '🔧' },
    { id: 'refine', name: 'Refine', icon: '✨' },
    { id: 'export', name: 'Export', icon: '🚀' }
  ];

  return (
    <AppProvider>
      <div className="App min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-purple-700">
        {/* Background decoration */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 flex flex-col h-screen">
          <Header 
            project={project} 
            setProject={setProject}
            isLoading={isLoading}
            setCurrentStep={setCurrentStep}
            loadAllProjectData={loadAllProjectData}
          />
          
          <div className="flex flex-1 overflow-hidden">
            <Sidebar 
              steps={steps}
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
            />
            
            <MainCanvas 
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              project={project}
              setProject={setProject}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
              stepData={stepData}
              saveStepData={saveStepData}
            />
          </div>
          
          <Footer 
            steps={steps}
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            project={project}
            isLoading={isLoading}
          />
        </div>
      </div>
    </AppProvider>
  );
}

export default App;
