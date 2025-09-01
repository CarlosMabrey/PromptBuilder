import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, FolderOpen, Settings, Minimize2, Square, X } from 'lucide-react';

function Header({ project, setProject, isLoading, setCurrentStep, loadAllProjectData }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(typeof project?.name === 'string' ? project.name : 'New Project');

  const handleSave = async () => {
    if (!project) return;
    
    try {
      const result = await window.electronAPI.dbOperation('update', {
        table: 'projects',
        id: project.id,
        data: { name: editedName }
      });
      
      if (result.success) {
        setProject({ ...project, name: editedName });
      }
    } catch (error) {
      console.error('Failed to save project:', error);
    }
  };

  const handleLoad = async () => {
    try {
      const result = await window.electronAPI.dbOperation('findAll', {
        table: 'projects',
        orderBy: 'updated_at DESC',
        limit: 1
      });

      if (result.success && result.data.length > 0) {
        const recentProject = result.data[0];
        setProject(recentProject);
        
        // Load all project data including step content
        await loadAllProjectData(recentProject.id);
        
        // Reset to idea step to start fresh navigation
        setCurrentStep('idea');
      }
    } catch (error) {
      console.error('Failed to load project:', error);
    }
  };

  const handleSettings = () => {
    // Open settings modal or navigate to settings
    console.log('Settings clicked - feature coming soon');
  };

  const handleMinimize = () => {
    if (window.electronAPI && window.electronAPI.windowControl) {
      window.electronAPI.windowControl('minimize');
    }
  };

  const handleMaximize = () => {
    if (window.electronAPI && window.electronAPI.windowControl) {
      window.electronAPI.windowControl('maximize');
    }
  };

  const handleClose = () => {
    if (window.electronAPI && window.electronAPI.windowControl) {
      window.electronAPI.windowControl('close');
    }
  };

  const handleNameEdit = () => {
    if (isEditing) {
      handleSave();
    }
    setIsEditing(!isEditing);
  };

  return (
    <motion.header 
      className="glass border-b border-white/20 p-4"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">PC</span>
            </div>
            <h1 className="text-xl font-bold text-white">PromptCraft</h1>
          </div>
          
          <div className="h-6 w-px bg-white/30"></div>
          
          <div className="flex items-center space-x-2">
            {isEditing ? (
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                onBlur={handleNameEdit}
                onKeyPress={(e) => e.key === 'Enter' && handleNameEdit()}
                className="bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400"
                autoFocus
              />
            ) : (
              <button
                onClick={handleNameEdit}
                className="text-white hover:text-blue-200 transition-colors font-medium"
              >
                {typeof project?.name === 'string' ? project.name : 'New Project'}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleSave}
            disabled={isLoading || !project}
            className="glass-card px-3 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2 disabled:opacity-50"
          >
            <Save size={16} />
            <span className="hidden sm:inline">Save</span>
          </button>
          
          <button
            onClick={handleLoad}
            className="glass-card px-3 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2"
          >
            <FolderOpen size={16} />
            <span className="hidden sm:inline">Load</span>
          </button>
          
          <button 
            onClick={handleSettings}
            className="glass-card px-3 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg"
          >
            <Settings size={16} />
          </button>

          {/* Window controls (for Electron) */}
          <div className="flex items-center space-x-1 ml-4">
            <button 
              onClick={handleMinimize}
              className="w-8 h-8 rounded-full bg-yellow-500/20 hover:bg-yellow-500/40 flex items-center justify-center transition-colors"
            >
              <Minimize2 size={12} className="text-yellow-300" />
            </button>
            <button 
              onClick={handleMaximize}
              className="w-8 h-8 rounded-full bg-green-500/20 hover:bg-green-500/40 flex items-center justify-center transition-colors"
            >
              <Square size={12} className="text-green-300" />
            </button>
            <button 
              onClick={handleClose}
              className="w-8 h-8 rounded-full bg-red-500/20 hover:bg-red-500/40 flex items-center justify-center transition-colors"
            >
              <X size={12} className="text-red-300" />
            </button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

export default Header;
