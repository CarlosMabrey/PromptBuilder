import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Edit, Save, X, Upload, Eye, Copy, Trash2, Plus } from 'lucide-react';

function TemplateManager({ onClose, onTemplateUpdate }) {
  const [templates, setTemplates] = useState([]);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showAddNew, setShowAddNew] = useState(false);

  useEffect(() => {
    loadCustomTemplates();
  }, []);

  const loadCustomTemplates = async () => {
    try {
      // Load custom templates from database or localStorage
      const savedTemplates = localStorage.getItem('customMockupTemplates');
      if (savedTemplates) {
        setTemplates(JSON.parse(savedTemplates));
      }
    } catch (error) {
      console.error('Failed to load custom templates:', error);
    }
  };

  const saveTemplates = (updatedTemplates) => {
    localStorage.setItem('customMockupTemplates', JSON.stringify(updatedTemplates));
    setTemplates(updatedTemplates);
    if (onTemplateUpdate) {
      onTemplateUpdate(updatedTemplates);
    }
  };

  const handleSaveTemplate = (templateData) => {
    const newTemplate = {
      id: templateData.id || `custom_${Date.now()}`,
      template_id: templateData.template_id || `template_${Date.now()}`,
      layout_style: templateData.layout_style,
      ui_elements: Array.isArray(templateData.ui_elements) 
        ? templateData.ui_elements 
        : templateData.ui_elements.split(',').map(s => s.trim()),
      color_scheme: templateData.color_scheme,
      typography: templateData.typography,
      design_language: templateData.design_language,
      interaction_patterns: templateData.interaction_patterns,
      responsive_notes: templateData.responsive_notes,
      description: templateData.description,
      image_path: templateData.image_path,
      prompt_instructions: templateData.prompt_instructions,
      created_at: templateData.created_at || new Date().toISOString()
    };

    const updatedTemplates = templateData.id 
      ? templates.map(t => t.id === templateData.id ? newTemplate : t)
      : [...templates, newTemplate];
    
    saveTemplates(updatedTemplates);
    setEditingTemplate(null);
    setShowAddNew(false);
  };

  const handleDeleteTemplate = (templateId) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      const updatedTemplates = templates.filter(t => t.id !== templateId);
      saveTemplates(updatedTemplates);
    }
  };

  const handleImageUpload = (file, callback) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      callback(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const TemplateEditor = ({ template, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      layout_style: template?.layout_style || '',
      ui_elements: Array.isArray(template?.ui_elements) 
        ? template.ui_elements.join(', ') 
        : template?.ui_elements || '',
      color_scheme: template?.color_scheme || '',
      typography: template?.typography || '',
      design_language: template?.design_language || '',
      interaction_patterns: template?.interaction_patterns || '',
      responsive_notes: template?.responsive_notes || '',
      description: template?.description || '',
      image_path: template?.image_path || '',
      prompt_instructions: template?.prompt_instructions || ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave({
        ...template,
        ...formData
      });
    };

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white">
            {template ? 'Edit Template' : 'Create New Template'}
          </h3>
          <button
            onClick={onCancel}
            className="text-white/60 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-white border-b border-white/20 pb-2">
                Basic Information
              </h4>
              
              <div>
                <label className="block text-white/80 font-medium mb-2">Layout Style</label>
                <input
                  type="text"
                  value={formData.layout_style}
                  onChange={(e) => setFormData(prev => ({ ...prev, layout_style: e.target.value }))}
                  placeholder="e.g., Modern Dashboard, E-commerce Product Page"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the design style and use case"
                  rows={3}
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">UI Elements (comma-separated)</label>
                <input
                  type="text"
                  value={formData.ui_elements}
                  onChange={(e) => setFormData(prev => ({ ...prev, ui_elements: e.target.value }))}
                  placeholder="header, navigation, sidebar, main content, footer"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      handleImageUpload(file, (dataUrl) => {
                        setFormData(prev => ({ ...prev, image_path: dataUrl }));
                      });
                    }
                  }}
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
                />
                {formData.image_path && (
                  <div className="mt-2">
                    <img 
                      src={formData.image_path} 
                      alt="Preview" 
                      className="w-32 h-24 object-cover rounded-lg border border-white/20"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Design Specifications */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-white border-b border-white/20 pb-2">
                Design Specifications
              </h4>

              <div>
                <label className="block text-white/80 font-medium mb-2">Color Scheme</label>
                <input
                  type="text"
                  value={formData.color_scheme}
                  onChange={(e) => setFormData(prev => ({ ...prev, color_scheme: e.target.value }))}
                  placeholder="e.g., Blue and white with orange accents"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Typography</label>
                <input
                  type="text"
                  value={formData.typography}
                  onChange={(e) => setFormData(prev => ({ ...prev, typography: e.target.value }))}
                  placeholder="e.g., Modern sans-serif with clear hierarchy"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Design Language</label>
                <input
                  type="text"
                  value={formData.design_language}
                  onChange={(e) => setFormData(prev => ({ ...prev, design_language: e.target.value }))}
                  placeholder="e.g., Minimalist, Material Design, Glassmorphism"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Interaction Patterns</label>
                <input
                  type="text"
                  value={formData.interaction_patterns}
                  onChange={(e) => setFormData(prev => ({ ...prev, interaction_patterns: e.target.value }))}
                  placeholder="e.g., Smooth hover states, slide transitions"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-2">Responsive Notes</label>
                <input
                  type="text"
                  value={formData.responsive_notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, responsive_notes: e.target.value }))}
                  placeholder="e.g., Mobile-first approach, tablet breakpoints"
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Prompt Instructions */}
          <div>
            <h4 className="text-lg font-medium text-white border-b border-white/20 pb-2 mb-4">
              Custom Prompt Instructions
            </h4>
            <div>
              <label className="block text-white/80 font-medium mb-2">
                Additional Prompt Instructions
                <span className="text-white/50 text-sm ml-2">(These will be added to the final prompt)</span>
              </label>
              <textarea
                value={formData.prompt_instructions}
                onChange={(e) => setFormData(prev => ({ ...prev, prompt_instructions: e.target.value }))}
                placeholder="Add specific instructions that should be included in the final prompt when this template is selected. For example: 'Use React with TypeScript', 'Include dark mode toggle', 'Add animation library', etc."
                rows={6}
                className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              className="flex-1 gradient-button py-3 px-6 rounded-lg font-semibold flex items-center justify-center space-x-2"
            >
              <Save size={16} />
              <span>Save Template</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 glass-card py-3 px-6 text-white hover:bg-white/20 transition-all duration-200 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      {(editingTemplate || showAddNew) ? (
        <TemplateEditor
          template={editingTemplate}
          onSave={handleSaveTemplate}
          onCancel={() => {
            setEditingTemplate(null);
            setShowAddNew(false);
          }}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-6 max-w-6xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Template Manager</h2>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowAddNew(true)}
                className="gradient-button px-4 py-2 rounded-lg font-semibold flex items-center space-x-2"
              >
                <Plus size={16} />
                <span>Add New Template</span>
              </button>
              <button
                onClick={onClose}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-4"
              >
                <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg mb-3 overflow-hidden">
                  {template.image_path ? (
                    <img 
                      src={template.image_path} 
                      alt={template.layout_style}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Eye size={24} className="text-white/30" />
                    </div>
                  )}
                </div>

                <h3 className="text-white font-semibold mb-2">{template.layout_style}</h3>
                <p className="text-white/60 text-sm mb-3 line-clamp-2">{template.description}</p>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setEditingTemplate(template)}
                    className="flex-1 glass-card py-2 px-3 text-white hover:bg-white/20 transition-all duration-200 rounded text-sm flex items-center justify-center space-x-1"
                  >
                    <Edit size={14} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteTemplate(template.id)}
                    className="glass-card py-2 px-3 text-red-400 hover:bg-red-500/20 transition-all duration-200 rounded text-sm"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {templates.length === 0 && (
            <div className="text-center py-12">
              <Upload size={48} className="text-white/30 mx-auto mb-4" />
              <p className="text-white/60">No custom templates yet. Create your first template!</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

export default TemplateManager;
