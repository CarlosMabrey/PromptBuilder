const db = require('../database');
const { v4: uuidv4 } = require('uuid');

class OrchestratorAgent {
  constructor() {
    this.state = {};
  }

  async newProject(name, description = "") {
    try {
      const projectData = {
        name,
        description,
        status: 'draft'
      };
      
      const project = await db.create('projects', projectData);
      this.state = {
        project_id: project.id,
        step: 'idea',
        project: project
      };
      
      return {
        success: true,
        project,
        state: this.state
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async handleIdea(ideaText) {
    try {
      if (!this.state.project_id) {
        throw new Error('No active project');
      }

      // Save raw idea
      const ideaData = {
        project_id: this.state.project_id,
        raw_text: ideaText
      };
      
      const idea = await db.create('ideas', ideaData);
      
      // Process with App Designer Agent
      const agents = require('./index');
      const designResult = await agents.designer.process(ideaText);
      
      // Update idea with refined text
      await db.update('ideas', idea.id, {
        refined_text: designResult.refined_text
      });
      
      // Save mockups - always ensure we have mockups
      let mockupsToSave = designResult.mockups || [];
      if (mockupsToSave.length === 0) {
        // Use fallback mockups if none generated
        mockupsToSave = agents.designer.generateBasicMockups(ideaText);
      }
      
      const mockupData = mockupsToSave.map(mockup => ({
        project_id: this.state.project_id,
        template_id: mockup.template_id,
        layout_style: mockup.layout_style,
        ui_elements: JSON.stringify(mockup.ui_elements),
        color_scheme: mockup.color_scheme,
        description: mockup.description,
        image_path: mockup.image_path || null
      }));
      
      await db.bulkCreate('mockups', mockupData);
      
      // Update state
      this.state.step = 'mockups';
      await db.update('projects', this.state.project_id, { status: 'active' });
      
      return {
        success: true,
        refined_text: designResult.refined_text,
        mockups: mockupsToSave,
        state: this.state
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async selectMockup(mockupId) {
    try {
      if (!this.state.project_id) {
        throw new Error('No active project');
      }

      // Update selected mockup
      await db.update('mockups', mockupId, { selected: true });
      
      // Get project details for research
      const project = await db.getProjectWithDetails(this.state.project_id);
      const selectedMockup = await db.findById('mockups', mockupId);
      
      // Process with Tech Researcher Agent
      const agents = require('./index');
      const researchResult = await agents.researcher.process({
        project,
        mockup: selectedMockup
      });
      
      // Save recommended tools - always ensure we have tools
      let toolsToSave = researchResult.tools || [];
      if (toolsToSave.length === 0) {
        // Use fallback tools if none generated
        toolsToSave = agents.researcher.getFallbackTools();
      }
      
      const toolData = toolsToSave.map(tool => ({
        project_id: this.state.project_id,
        name: tool.name,
        category: tool.category,
        source: tool.source || 'KB',
        confidence_score: tool.confidence_score || 0.0,
        recommended: tool.recommended || false,
        notes: tool.notes || ''
      }));
      
      await db.bulkCreate('tools', toolData);
      
      // Update state
      this.state.step = 'tools';
      
      return {
        success: true,
        tools: toolsToSave,
        state: this.state
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async selectTools(toolIds) {
    try {
      if (!this.state.project_id) {
        throw new Error('No active project');
      }

      // Update selected tools
      await db.updateMany('tools', toolIds, { selected: true });
      
      // Get all project data for prompt building
      const project = await db.getProjectWithDetails(this.state.project_id);
      const idea = await db.findAll('ideas', { project_id: this.state.project_id });
      const mockups = await db.findAll('mockups', { project_id: this.state.project_id, selected: true });
      const tools = await db.findAll('tools', { project_id: this.state.project_id, selected: true });
      
      // Process with Prompt Builder Agent
      const agents = require('./index');
      const buildResult = await agents.builder.process({
        project,
        idea: idea[0],
        mockups,
        tools
      });
      
      // Save export
      const exportData = {
        project_id: this.state.project_id,
        prompt_text: buildResult.prompt_text,
        doc_text: buildResult.doc_text,
        version: 1
      };
      
      const exportRecord = await db.create('exports', exportData);
      
      // Update state
      this.state.step = 'export';
      await db.update('projects', this.state.project_id, { status: 'exported' });
      
      return {
        success: true,
        export: exportRecord,
        prompt_text: buildResult.prompt_text,
        doc_text: buildResult.doc_text,
        state: this.state
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getState() {
    return this.state;
  }

  async loadProject(projectId) {
    try {
      const project = await db.findById('projects', projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      // Determine current step based on project data
      const ideas = await db.findAll('ideas', { project_id: projectId });
      const mockups = await db.findAll('mockups', { project_id: projectId });
      const tools = await db.findAll('tools', { project_id: projectId });
      const exports = await db.findAll('exports', { project_id: projectId });

      let step = 'idea';
      if (exports.length > 0) step = 'export';
      else if (tools.length > 0) step = 'tools';
      else if (mockups.length > 0) step = 'mockups';
      else if (ideas.length > 0) step = 'idea';

      this.state = {
        project_id: projectId,
        step,
        project
      };

      return {
        success: true,
        project,
        state: this.state
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = OrchestratorAgent;
