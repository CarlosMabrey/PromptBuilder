import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Palette, Check, Eye, Upload, Plus, Sparkles, Settings } from 'lucide-react';
import TemplateManager from './TemplateManager';

function MockupSelection({ project, setProject, isLoading, setIsLoading, onNext, stepData, saveStepData }) {
  const [mockups, setMockups] = useState(stepData?.mockups || []);
  const [selectedMockup, setSelectedMockup] = useState(stepData?.selected || null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [apiLogs, setApiLogs] = useState([]);

  useEffect(() => {
    loadMockups();
  }, [project]);

  const loadMockups = async () => {
    try {
      if (project) {
        // Try to load existing mockups from database
        const result = await window.electronAPI.dbOperation('findAll', {
          table: 'mockups',
          conditions: { project_id: project.id }
        });

        if (result.success && result.data.length > 0) {
          setMockups(result.data);
          return;
        }
      }

      // Load default templates + custom templates
      const defaultMockups = getDefaultMockups();
      const customTemplates = loadCustomTemplates();
      setMockups([...defaultMockups, ...customTemplates]);
    } catch (error) {
      console.error('Failed to load mockups:', error);
      // Fallback to default mockups on error
      const defaultMockups = getDefaultMockups();
      setMockups(defaultMockups);
    }
  };

  const loadCustomTemplates = () => {
    try {
      const savedTemplates = localStorage.getItem('customMockupTemplates');
      return savedTemplates ? JSON.parse(savedTemplates) : [];
    } catch (error) {
      console.error('Failed to load custom templates:', error);
      return [];
    }
  };

  const handleTemplateUpdate = (updatedTemplates) => {
    // Reload mockups when templates are updated
    loadMockups();
  };

  const getDefaultMockups = () => {
    return [
      {
        id: 'default_1',
        template_id: 'template_1',
        layout_style: 'Modern Dashboard',
        ui_elements: ['header', 'sidebar', 'main content area', 'footer'],
        color_scheme: 'Blue and white with accent colors',
        description: 'Clean dashboard layout with navigation sidebar, perfect for data-heavy applications and admin panels',
        image_path: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZjhmOWZhIi8+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNjAiIGZpbGw9IiMzYjgyZjYiLz4KPHJlY3QgeD0iMjAiIHk9IjIwIiB3aWR0aD0iMTIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJ3aGl0ZSIgcng9IjQiLz4KPHJlY3QgeD0iMCIgeT0iNjAiIHdpZHRoPSIxMDAiIGhlaWdodD0iMjQwIiBmaWxsPSIjZTVlN2ViIi8+CjxyZWN0IHg9IjIwIiB5PSI4MCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjE2IiBmaWxsPSIjNmI3MjgwIiByeD0iNCIvPgo8cmVjdCB4PSIyMCIgeT0iMTEwIiB3aWR0aD0iNjAiIGhlaWdodD0iMTYiIGZpbGw9IiM2YjcyODAiIHJ4PSI0Ii8+CjxyZWN0IHg9IjIwIiB5PSIxNDAiIHdpZHRoPSI2MCIgaGVpZ2h0PSIxNiIgZmlsbD0iIzZiNzI4MCIgcng9IjQiLz4KPHJlY3QgeD0iMTIwIiB5PSI4MCIgd2lkdGg9IjI2MCIgaGVpZ2h0PSIyMDAiIGZpbGw9IndoaXRlIi8+CjxyZWN0IHg9IjE0MCIgeT0iMTAwIiB3aWR0aD0iMjIwIiBoZWlnaHQ9IjE2MCIgZmlsbD0iI2Y5ZmFmYiIvPgo8L3N2Zz4='
      },
      {
        id: 'default_2',
        template_id: 'template_2',
        layout_style: 'Card-Based Grid',
        ui_elements: ['header', 'card grid', 'search bar', 'filters'],
        color_scheme: 'Purple and gray with modern gradients',
        description: 'Card-based layout for content organization, ideal for portfolios, galleries, and content platforms',
        image_path: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZjNmNGY2Ii8+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNjAiIGZpbGw9IiM4YjVjZjYiLz4KPHJlY3QgeD0iMjAiIHk9IjIwIiB3aWR0aD0iMTIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJ3aGl0ZSIgcng9IjQiLz4KPHJlY3QgeD0iMjAiIHk9IjgwIiB3aWR0aD0iMTcwIiBoZWlnaHQ9IjEwMCIgZmlsbD0id2hpdGUiIHJ4PSI4Ii8+CjxyZWN0IHg9IjIxMCIgeT0iODAiIHdpZHRoPSIxNzAiIGhlaWdodD0iMTAwIiBmaWxsPSJ3aGl0ZSIgcng9IjgiLz4KPHJlY3QgeD0iMjAiIHk9IjE5MCIgd2lkdGg9IjE3MCIgaGVpZ2h0PSIxMDAiIGZpbGw9IndoaXRlIiByeD0iOCIvPgo8cmVjdCB4PSIyMTAiIHk9IjE5MCIgd2lkdGg9IjE3MCIgaGVpZ2h0PSIxMDAiIGZpbGw9IndoaXRlIiByeD0iOCIvPgo8L3N2Zz4='
      },
      {
        id: 'default_3',
        template_id: 'template_3',
        layout_style: 'Step-by-Step Wizard',
        ui_elements: ['progress indicator', 'form steps', 'navigation buttons'],
        color_scheme: 'Green and white with progress indicators',
        description: 'Step-by-step wizard interface, great for onboarding, forms, and guided processes',
        image_path: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZjBmZGY0Ii8+CjxyZWN0IHg9IjUwIiB5PSI0MCIgd2lkdGg9IjMwMCIgaGVpZ2h0PSI0MCIgZmlsbD0iIzEwYjk4MSIgcng9IjgiLz4KPGNpcmNsZSBjeD0iMTAwIiBjeT0iNjAiIHI9IjEyIiBmaWxsPSJ3aGl0ZSIvPgo8Y2lyY2xlIGN4PSIyMDAiIGN5PSI2MCIgcj0iMTIiIGZpbGw9IndoaXRlIi8+CjxjaXJjbGUgY3g9IjMwMCIgY3k9IjYwIiByPSIxMiIgZmlsbD0id2hpdGUiLz4KPHJlY3QgeD0iNTAiIHk9IjEwMCIgd2lkdGg9IjMwMCIgaGVpZ2h0PSIxNjAiIGZpbGw9IndoaXRlIiByeD0iOCIvPgo8cmVjdCB4PSI3MCIgeT0iMTIwIiB3aWR0aD0iMjYwIiBoZWlnaHQ9IjEyMCIgZmlsbD0iI2Y5ZmFmYiIvPgo8L3N2Zz4='
      },
      {
        id: 'default_4',
        template_id: 'template_4',
        layout_style: 'E-commerce Product Page',
        ui_elements: ['product gallery', 'product details', 'add to cart', 'reviews'],
        color_scheme: 'Orange and white with call-to-action buttons',
        description: 'Product-focused layout with image gallery and purchase flow, perfect for online stores',
        image_path: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZmVmM2UyIi8+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNjAiIGZpbGw9IiNmOTczMTYiLz4KPHJlY3QgeD0iMjAiIHk9IjIwIiB3aWR0aD0iMTIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJ3aGl0ZSIgcng9IjQiLz4KPHJlY3QgeD0iMjAiIHk9IjgwIiB3aWR0aD0iMTgwIiBoZWlnaHQ9IjIwMCIgZmlsbD0id2hpdGUiIHJ4PSI4Ii8+CjxyZWN0IHg9IjIyMCIgeT0iODAiIHdpZHRoPSIxNjAiIGhlaWdodD0iMjAwIiBmaWxsPSJ3aGl0ZSIgcng9IjgiLz4KPHJlY3QgeD0iMjQwIiB5PSIyNDAiIHdpZHRoPSIxMjAiIGhlaWdodD0iMzAiIGZpbGw9IiNmOTczMTYiIHJ4PSI4Ii8+Cjwvc3ZnPg=='
      },
      {
        id: 'default_5',
        template_id: 'template_5',
        layout_style: 'Landing Page Hero',
        ui_elements: ['hero section', 'features grid', 'testimonials', 'CTA buttons'],
        color_scheme: 'Teal and white with gradient backgrounds',
        description: 'Marketing-focused landing page with hero section and conversion elements',
        image_path: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMTgwIiBmaWxsPSIjMGQ5NDg4Ii8+CjxyZWN0IHg9IjUwIiB5PSI2MCIgd2lkdGg9IjMwMCIgaGVpZ2h0PSI2MCIgZmlsbD0id2hpdGUiIHJ4PSI4Ii8+CjxyZWN0IHg9IjIwIiB5PSIyMDAiIHdpZHRoPSIxMTAiIGhlaWdodD0iODAiIGZpbGw9IndoaXRlIiByeD0iOCIvPgo8cmVjdCB4PSIxNDUiIHk9IjIwMCIgd2lkdGg9IjExMCIgaGVpZ2h0PSI4MCIgZmlsbD0id2hpdGUiIHJ4PSI4Ii8+CjxyZWN0IHg9IjI3MCIgeT0iMjAwIiB3aWR0aD0iMTEwIiBoZWlnaHQ9IjgwIiBmaWxsPSJ3aGl0ZSIgcng9IjgiLz4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0iZ3JhZCIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMGQ5NDg4Ii8+CjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzE0Yjhh"Ii8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+'
      },
      {
        id: 'default_6',
        template_id: 'template_6',
        layout_style: 'Blog/Article Layout',
        ui_elements: ['article header', 'content area', 'sidebar', 'related posts'],
        color_scheme: 'Dark theme with reading-focused typography',
        description: 'Content-focused layout optimized for reading and blog posts',
        image_path: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjMWYyOTM3Ii8+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNjAiIGZpbGw9IiMzNzQxNTEiLz4KPHJlY3QgeD0iMjAiIHk9IjIwIiB3aWR0aD0iMTIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJ3aGl0ZSIgcng9IjQiLz4KPHJlY3QgeD0iMjAiIHk9IjgwIiB3aWR0aD0iMjYwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzI1MzE0MSIgcng9IjgiLz4KPHJlY3QgeD0iMzAwIiB5PSI4MCIgd2lkdGg9IjgwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzM3NDE1MSIgcng9IjgiLz4KPHJlY3QgeD0iNDAiIHk9IjEwMCIgd2lkdGg9IjIyMCIgaGVpZ2h0PSIxNjAiIGZpbGw9IiMzNzQxNTEiLz4KPC9zdmc+'
      }
    ];
  };

  const addApiLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setApiLogs(prev => [...prev, { timestamp, message, type }]);
  };

  const handleUploadImage = async (file, mockupData) => {
    try {
      addApiLog('Starting image upload...', 'info');
      
      // Create a new mockup with the uploaded image
      const reader = new FileReader();
      reader.onload = async (e) => {
        const newMockup = {
          id: `custom_${Date.now()}`,
          template_id: `custom_${Date.now()}`,
          layout_style: mockupData.name || 'Custom Design',
          ui_elements: mockupData.elements || ['custom elements'],
          color_scheme: mockupData.colorScheme || 'Custom color scheme',
          description: mockupData.description || 'Custom uploaded design',
          image_path: e.target.result // Base64 data URL
        };
        
        setMockups(prev => [...prev, newMockup]);
        addApiLog('Image uploaded successfully', 'success');
        setShowUploadModal(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      addApiLog(`Upload failed: ${error.message}`, 'error');
    }
  };

  const generateMockupsWithOpenAI = async () => {
    if (!project) {
      addApiLog('No project found. Please create a project first.', 'error');
      return;
    }

    setIsLoading(true);
    addApiLog('Calling OpenAI to generate custom mockups...', 'info');

    try {
      const result = await window.electronAPI.agentOperation(
        'designer',
        'process',
        project.description || 'Generate diverse UI mockup concepts'
      );

      if (result.success) {
        addApiLog('OpenAI mockups generated successfully', 'success');
        const newMockups = result.data.mockups || [];
        
        if (newMockups.length > 0) {
          setMockups(prev => [...prev, ...newMockups]);
          addApiLog(`Added ${newMockups.length} new mockup concepts`, 'info');
        }
      } else {
        addApiLog(`OpenAI generation failed: ${result.error}`, 'error');
      }
    } catch (error) {
      addApiLog(`API call failed: ${error.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMockupSelect = async (mockup) => {
    if (isLoading) return;

    setSelectedMockup(mockup);
    setIsLoading(true);

    try {
      const result = await window.electronAPI.agentOperation(
        'orchestrator',
        'selectMockup',
        mockup.id
      );

      if (result.success) {
        // Save step data
        const mockupData = {
          mockups: mockups,
          selected: mockup,
          project_id: project.id
        };
        saveStepData(mockupData);

        setTimeout(() => {
          onNext('tools');
        }, 1500);
      } else {
        console.error('Failed to select mockup:', result.error);
      }
    } catch (error) {
      console.error('Error selecting mockup:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const MockupCard = ({ mockup, isSelected, onSelect }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`
        glass-card p-6 cursor-pointer transition-all duration-300
        ${isSelected ? 'ring-2 ring-blue-400 bg-blue-500/20' : 'hover:bg-white/15'}
      `}
      onClick={() => onSelect(mockup)}
    >
      {/* Mockup Preview */}
      <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg mb-4 flex items-center justify-center relative overflow-hidden">
        {mockup.image_path ? (
          <img 
            src={mockup.image_path} 
            alt={mockup.template_id}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center">
            <Eye size={32} className="text-white/50 mx-auto mb-2" />
            <div className="text-white/70 text-sm">{mockup.layout_style}</div>
          </div>
        )}
        
        {isSelected && (
          <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
            <Check size={14} className="text-white" />
          </div>
        )}
      </div>

      {/* Mockup Details */}
      <div className="space-y-2">
        <h3 className="text-white font-semibold capitalize">
          {mockup.layout_style || mockup.template_id}
        </h3>
        
        {mockup.description && (
          <p className="text-white/70 text-sm">
            {mockup.description}
          </p>
        )}
        
        {mockup.color_scheme && (
          <div className="flex items-center space-x-2 text-xs">
            <Palette size={12} className="text-white/50" />
            <span className="text-white/60">{mockup.color_scheme}</span>
          </div>
        )}
        
        {mockup.ui_elements && (
          <div className="flex flex-wrap gap-1 mt-2">
            {(() => {
              let elements = mockup.ui_elements;
              if (typeof elements === 'string') {
                try {
                  elements = JSON.parse(elements);
                } catch (e) {
                  elements = mockup.ui_elements.split(',').map(s => s.trim());
                }
              }
              if (!Array.isArray(elements)) return null;
              
              return (
                <>
                  {elements.slice(0, 3).map((element, index) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-white/10 rounded text-xs text-white/70"
                    >
                      {element}
                    </span>
                  ))}
                  {elements.length > 3 && (
                    <span className="px-2 py-1 bg-white/10 rounded text-xs text-white/70">
                      +{elements.length - 3}
                    </span>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="h-full flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
            <Palette className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Choose Your Design</h1>
            <p className="text-white/70">Select a mockup style that fits your vision</p>
          </div>
        </div>
      </motion.div>

      <div className="flex-1">
        <div className="space-y-6">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mb-6">
            <button
              onClick={() => setShowUploadModal(true)}
              className="glass-card px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2"
            >
              <Upload size={16} />
              <span>Upload Custom Image</span>
            </button>
            
            <button
              onClick={() => setShowTemplateManager(true)}
              className="glass-card px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2"
            >
              <Settings size={16} />
              <span>Manage Templates</span>
            </button>
            
            <button
              onClick={generateMockupsWithOpenAI}
              disabled={isLoading}
              className="glass-card px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 rounded-lg flex items-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="loading-spinner" />
              ) : (
                <Sparkles size={16} />
              )}
              <span>Generate with AI</span>
            </button>
          </div>

          {/* Mockups Grid */}
          {mockups.length > 0 ? (
            <div className="mockup-grid">
              {mockups.map((mockup, index) => (
                <MockupCard
                  key={mockup.id}
                  mockup={mockup}
                  isSelected={selectedMockup?.id === mockup.id}
                  onSelect={handleMockupSelect}
                />
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center text-white/50">
                <Palette size={48} className="mx-auto mb-4 opacity-30" />
                <p>Loading mockup templates...</p>
              </div>
            </div>
          )}

          {/* API Logs */}
          {apiLogs.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3 flex items-center space-x-2">
                <Eye size={16} />
                <span>API Activity Log</span>
              </h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {apiLogs.slice(-5).map((log, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm">
                    <span className="text-white/60">{log.timestamp}</span>
                    <span className={`
                      ${log.type === 'error' ? 'text-red-400' : 
                        log.type === 'success' ? 'text-green-400' : 'text-white/80'}
                    `}>
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {selectedMockup && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 glass-card p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Check className="text-green-400" size={20} />
              <span className="text-white font-medium">
                Selected: {selectedMockup.layout_style}
              </span>
            </div>
            {isLoading && (
              <div className="flex items-center space-x-2 text-white/70">
                <div className="loading-spinner" />
                <span className="text-sm">Analyzing design requirements...</span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Template Manager Modal */}
      {showTemplateManager && (
        <TemplateManager
          onClose={() => setShowTemplateManager(false)}
          onTemplateUpdate={handleTemplateUpdate}
        />
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Upload Custom Mockup</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const file = formData.get('image');
              const mockupData = {
                name: formData.get('name'),
                description: formData.get('description'),
                colorScheme: formData.get('colorScheme'),
                elements: formData.get('elements').split(',').map(s => s.trim())
              };
              
              if (file && file.size > 0) {
                handleUploadImage(file, mockupData);
              }
            }} className="space-y-4">
              
              <div>
                <label className="block text-white/80 font-medium mb-2">Design Name</label>
                <input
                  name="name"
                  type="text"
                  placeholder="e.g., Modern E-commerce"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Description</label>
                <textarea
                  name="description"
                  placeholder="Describe the design style and purpose"
                  rows={2}
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Color Scheme</label>
                <input
                  name="colorScheme"
                  type="text"
                  placeholder="e.g., Blue and white with orange accents"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">UI Elements (comma-separated)</label>
                <input
                  name="elements"
                  type="text"
                  placeholder="header, navigation, product grid, footer"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Upload Image</label>
                <input
                  name="image"
                  type="file"
                  accept="image/*"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
                  required
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 gradient-button py-2 px-4 rounded-lg font-semibold"
                >
                  Upload Mockup
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 glass-card py-2 px-4 text-white hover:bg-white/20 transition-all duration-200 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default MockupSelection;
