import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wrench, Check, Star, Globe, Database } from 'lucide-react';

function ToolSelection({ project, setProject, isLoading, setIsLoading, onNext, stepData, saveStepData }) {
  const [tools, setTools] = useState(stepData?.tools || []);
  const [selectedTools, setSelectedTools] = useState(stepData?.selected || []);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    loadTools();
  }, [project]);

  const loadTools = async () => {
    try {
      let toolsData = [];
      
      if (project) {
        const result = await window.electronAPI.dbOperation('findAll', {
          table: 'tools',
          conditions: { project_id: project.id }
        });

        if (result.success && result.data.length > 0) {
          toolsData = result.data;
        }
      }
      
      // If no project-specific tools found, load default tools
      if (toolsData.length === 0) {
        toolsData = getDefaultTools();
      }

      setTools(toolsData);
      // Pre-select recommended tools
      const recommended = toolsData.filter(tool => tool.recommended);
      setSelectedTools(recommended.map(tool => tool.id));
    } catch (error) {
      console.error('Failed to load tools:', error);
      // Fallback to default tools on error
      const defaultTools = getDefaultTools();
      setTools(defaultTools);
      const recommended = defaultTools.filter(tool => tool.recommended);
      setSelectedTools(recommended.map(tool => tool.id));
    }
  };

  const getDefaultTools = () => {
    return [
      // Frontend Tools
      {
        id: 'react',
        name: 'React',
        category: 'frontend',
        notes: 'Popular JavaScript library for building user interfaces with component-based architecture',
        recommended: true,
        confidence_score: 0.95,
        source: 'KB'
      },
      {
        id: 'nextjs',
        name: 'Next.js',
        category: 'frontend',
        notes: 'React framework with server-side rendering, routing, and optimization features',
        recommended: true,
        confidence_score: 0.90,
        source: 'KB'
      },
      {
        id: 'tailwind',
        name: 'Tailwind CSS',
        category: 'frontend',
        notes: 'Utility-first CSS framework for rapid UI development',
        recommended: true,
        confidence_score: 0.88,
        source: 'KB'
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        category: 'frontend',
        notes: 'Typed superset of JavaScript that compiles to plain JavaScript',
        recommended: false,
        confidence_score: 0.85,
        source: 'KB'
      },
      
      // Backend Tools
      {
        id: 'nodejs',
        name: 'Node.js',
        category: 'backend',
        notes: 'JavaScript runtime for server-side development',
        recommended: true,
        confidence_score: 0.92,
        source: 'KB'
      },
      {
        id: 'express',
        name: 'Express.js',
        category: 'backend',
        notes: 'Fast, unopinionated web framework for Node.js',
        recommended: true,
        confidence_score: 0.90,
        source: 'KB'
      },
      {
        id: 'fastapi',
        name: 'FastAPI',
        category: 'backend',
        notes: 'Modern, fast Python web framework for building APIs',
        recommended: false,
        confidence_score: 0.87,
        source: 'KB'
      },
      
      // Database Tools
      {
        id: 'postgresql',
        name: 'PostgreSQL',
        category: 'database',
        notes: 'Advanced open-source relational database',
        recommended: true,
        confidence_score: 0.89,
        source: 'KB'
      },
      {
        id: 'mongodb',
        name: 'MongoDB',
        category: 'database',
        notes: 'NoSQL document database for flexible data storage',
        recommended: false,
        confidence_score: 0.82,
        source: 'KB'
      },
      {
        id: 'prisma',
        name: 'Prisma',
        category: 'database',
        notes: 'Modern database toolkit and ORM for Node.js and TypeScript',
        recommended: true,
        confidence_score: 0.86,
        source: 'KB'
      },
      
      // Authentication
      {
        id: 'auth0',
        name: 'Auth0',
        category: 'auth',
        notes: 'Identity platform for authentication and authorization',
        recommended: true,
        confidence_score: 0.88,
        source: 'KB'
      },
      {
        id: 'nextauth',
        name: 'NextAuth.js',
        category: 'auth',
        notes: 'Complete authentication solution for Next.js applications',
        recommended: false,
        confidence_score: 0.84,
        source: 'KB'
      },
      
      // Deployment
      {
        id: 'vercel',
        name: 'Vercel',
        category: 'deployment',
        notes: 'Platform for frontend deployment with serverless functions',
        recommended: true,
        confidence_score: 0.91,
        source: 'KB'
      },
      {
        id: 'netlify',
        name: 'Netlify',
        category: 'deployment',
        notes: 'Platform for web deployment with continuous integration',
        recommended: false,
        confidence_score: 0.85,
        source: 'KB'
      },
      {
        id: 'docker',
        name: 'Docker',
        category: 'deployment',
        notes: 'Containerization platform for consistent deployments',
        recommended: false,
        confidence_score: 0.80,
        source: 'KB'
      }
    ];
  };

  const handleToolToggle = (toolId) => {
    setSelectedTools(prev => 
      prev.includes(toolId) 
        ? prev.filter(id => id !== toolId)
        : [...prev, toolId]
    );
  };

  const handleContinue = async () => {
    if (selectedTools.length === 0 || isLoading) return;

    setIsLoading(true);
    try {
      const result = await window.electronAPI.agentOperation(
        'orchestrator',
        'selectTools',
        selectedTools
      );

      if (result.success) {
        // Save step data
        const toolData = {
          tools: tools,
          selected: selectedTools,
          project_id: project.id
        };
        saveStepData(toolData);
        
        onNext('refine');
      } else {
        console.error('Failed to select tools:', result.error);
      }
    } catch (error) {
      console.error('Error selecting tools:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'frontend': return '🎨';
      case 'backend': return '⚙️';
      case 'database': return '🗄️';
      case 'auth': return '🔐';
      case 'deployment': return '🚀';
      case 'integrations': return '🔗';
      default: return '🔧';
    }
  };

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'frontend': return 'from-blue-500 to-cyan-500';
      case 'backend': return 'from-green-500 to-emerald-500';
      case 'database': return 'from-purple-500 to-violet-500';
      case 'auth': return 'from-red-500 to-pink-500';
      case 'deployment': return 'from-orange-500 to-yellow-500';
      case 'integrations': return 'from-indigo-500 to-blue-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const groupedTools = tools.reduce((acc, tool) => {
    const category = tool.category || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(tool);
    return acc;
  }, {});

  const ToolCard = ({ tool, isSelected, onToggle }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`
        glass-card p-4 cursor-pointer transition-all duration-300 relative
        ${isSelected ? 'ring-2 ring-blue-400 bg-blue-500/20' : 'hover:bg-white/15'}
      `}
      onClick={() => onToggle(tool.id)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <h3 className="text-white font-semibold">{tool.name}</h3>
          {tool.recommended && (
            <Star size={14} className="text-yellow-400 fill-current" />
          )}
        </div>
        
        {isSelected && (
          <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
            <Check size={12} className="text-white" />
          </div>
        )}
      </div>

      {tool.notes && (
        <p className="text-white/70 text-sm mb-3">{tool.notes}</p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {tool.source === 'KB' ? (
            <Database size={12} className="text-green-400" />
          ) : (
            <Globe size={12} className="text-blue-400" />
          )}
          <span className="text-xs text-white/60">
            {tool.source === 'KB' ? 'Knowledge Base' : 'Web Research'}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="confidence-bar w-16">
            <div 
              className="confidence-fill"
              style={{ width: `${(tool.confidence_score || 0) * 100}%` }}
            />
          </div>
          <span className="text-xs text-white/60">
            {Math.round((tool.confidence_score || 0) * 100)}%
          </span>
        </div>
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
          <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
            <Wrench className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Select Your Tools</h1>
            <p className="text-white/70">Choose the technologies and frameworks for your project</p>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 space-y-6">
        {Object.entries(groupedTools).map(([category, categoryTools]) => (
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 bg-gradient-to-r ${getCategoryColor(category)} rounded-lg flex items-center justify-center`}>
                <span className="text-sm">{getCategoryIcon(category)}</span>
              </div>
              <h2 className="text-xl font-semibold text-white capitalize">
                {category}
              </h2>
              <div className="text-sm text-white/60">
                ({categoryTools.length} options)
              </div>
            </div>
            
            <div className="tool-grid">
              {categoryTools.map((tool, index) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ToolCard
                    tool={tool}
                    isSelected={selectedTools.includes(tool.id)}
                    onToggle={handleToolToggle}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {selectedTools.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 glass-card p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Check className="text-green-400" size={20} />
              <span className="text-white font-medium">
                {selectedTools.length} tools selected
              </span>
            </div>
            <button
              onClick={handleContinue}
              disabled={isLoading}
              className="gradient-button px-6 py-2 rounded-lg font-semibold flex items-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="loading-spinner" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Continue to Refinement</span>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default ToolSelection;
