const OpenAI = require('openai');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class TechResearcherAgent {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    this.knowledgeBase = null;
    this.loadKnowledgeBase();
  }

  async loadKnowledgeBase() {
    try {
      const kbPath = path.join(__dirname, '../data/knowledge-base.json');
      const data = await fs.readFile(kbPath, 'utf8');
      this.knowledgeBase = JSON.parse(data);
    } catch (error) {
      console.log('Knowledge base not found, using web research only');
      this.knowledgeBase = this.getDefaultKnowledgeBase();
    }
  }

  async process(data) {
    try {
      const { project, mockup } = data;
      
      // Analyze requirements
      const requirements = await this.analyzeRequirements(project, mockup);
      
      // Get tools from knowledge base
      const kbTools = this.searchKnowledgeBase(requirements);
      
      // Get additional tools from web research
      const webTools = await this.webResearch(requirements);
      
      // Combine and score tools
      const allTools = [...kbTools, ...webTools];
      const scoredTools = this.scoreTools(allTools, requirements);
      
      return {
        tools: scoredTools
      };
    } catch (error) {
      console.error('Tech Researcher Agent error:', error);
      return {
        tools: this.getFallbackTools()
      };
    }
  }

  async analyzeRequirements(project, mockup) {
    const prompt = `
Analyze this app project and mockup to determine technical requirements:

Project: ${project.name}
Description: ${project.description}
Refined Idea: ${project.refined_text || 'Not available'}
Mockup Style: ${mockup?.layout_style || 'Not specified'}

Identify:
1. Frontend framework needs
2. Backend requirements
3. Database needs
4. Authentication requirements
5. Third-party integrations
6. Deployment considerations

Return as JSON with categories: frontend, backend, database, auth, integrations, deployment
`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
        temperature: 0.3
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      return this.getBasicRequirements(project, mockup);
    }
  }

  searchKnowledgeBase(requirements) {
    if (!this.knowledgeBase) return [];

    const tools = [];
    
    Object.keys(requirements).forEach(category => {
      if (this.knowledgeBase[category]) {
        const categoryTools = this.knowledgeBase[category].filter(tool => {
          const reqText = JSON.stringify(requirements[category]).toLowerCase();
          return tool.keywords.some(keyword => reqText.includes(keyword.toLowerCase()));
        });
        
        tools.push(...categoryTools.map(tool => ({
          ...tool,
          source: 'KB',
          category: category,
          confidence_score: 0.8
        })));
      }
    });

    return tools;
  }

  async webResearch(requirements) {
    const prompt = `
Based on these technical requirements, recommend specific tools and frameworks:

${JSON.stringify(requirements, null, 2)}

For each recommendation, provide:
- name: Tool/framework name
- category: Which requirement category it addresses
- confidence_score: 0.0-1.0 based on how well it fits
- recommended: boolean if it's a top choice
- notes: Brief explanation why it's suitable

Return as JSON array of tool objects.
`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 800,
        temperature: 0.4
      });

      const tools = JSON.parse(completion.choices[0].message.content);
      return tools.map(tool => ({
        ...tool,
        source: 'web'
      }));
    } catch (error) {
      return this.getFallbackWebTools();
    }
  }

  scoreTools(tools, requirements) {
    return tools
      .map(tool => {
        let score = tool.confidence_score || 0.5;
        
        // Boost score for knowledge base tools
        if (tool.source === 'KB') score += 0.1;
        
        // Boost score for recommended tools
        if (tool.recommended) score += 0.2;
        
        // Ensure score is between 0 and 1
        score = Math.min(1.0, Math.max(0.0, score));
        
        return {
          ...tool,
          confidence_score: score
        };
      })
      .sort((a, b) => b.confidence_score - a.confidence_score)
      .slice(0, 15); // Limit to top 15 tools
  }

  getBasicRequirements(project, mockup) {
    return {
      frontend: ['React', 'Vue', 'Angular'],
      backend: ['Node.js', 'Python', 'Express'],
      database: ['PostgreSQL', 'MongoDB', 'SQLite'],
      auth: ['JWT', 'OAuth', 'Firebase Auth'],
      integrations: ['REST API', 'GraphQL'],
      deployment: ['Vercel', 'Netlify', 'Heroku']
    };
  }

  getFallbackTools() {
    return [
      // Frontend
      { name: 'React.js', category: 'frontend', confidence_score: 0.9, recommended: true, source: 'KB', notes: 'Popular library for building user interfaces with component-based architecture' },
      { name: 'Vue.js', category: 'frontend', confidence_score: 0.8, recommended: false, source: 'KB', notes: 'Progressive framework for building user interfaces' },
      { name: 'Angular', category: 'frontend', confidence_score: 0.7, recommended: false, source: 'KB', notes: 'Full-featured framework for large-scale applications' },
      { name: 'Tailwind CSS', category: 'frontend', confidence_score: 0.8, recommended: true, source: 'KB', notes: 'Utility-first CSS framework for rapid UI development' },
      
      // Backend
      { name: 'Node.js', category: 'backend', confidence_score: 0.9, recommended: true, source: 'KB', notes: 'JavaScript runtime for server-side operations' },
      { name: 'Express.js', category: 'backend', confidence_score: 0.8, recommended: true, source: 'KB', notes: 'Fast, minimalist web framework for Node.js' },
      { name: 'FastAPI', category: 'backend', confidence_score: 0.7, recommended: false, source: 'KB', notes: 'Modern Python framework for building APIs' },
      { name: 'Django', category: 'backend', confidence_score: 0.6, recommended: false, source: 'KB', notes: 'High-level Python web framework' },
      
      // Database
      { name: 'MongoDB', category: 'database', confidence_score: 0.8, recommended: true, source: 'KB', notes: 'NoSQL document database for flexible data storage' },
      { name: 'PostgreSQL', category: 'database', confidence_score: 0.8, recommended: true, source: 'KB', notes: 'Advanced relational database with JSON support' },
      { name: 'SQLite', category: 'database', confidence_score: 0.6, recommended: false, source: 'KB', notes: 'Lightweight database for small to medium applications' },
      { name: 'Redis', category: 'database', confidence_score: 0.7, recommended: false, source: 'KB', notes: 'In-memory data store for caching and sessions' },
      
      // Authentication
      { name: 'JWT', category: 'auth', confidence_score: 0.8, recommended: true, source: 'KB', notes: 'JSON Web Tokens for stateless authentication' },
      { name: 'OAuth 2.0', category: 'auth', confidence_score: 0.7, recommended: false, source: 'KB', notes: 'Industry standard for authorization' },
      { name: 'Firebase Auth', category: 'auth', confidence_score: 0.7, recommended: false, source: 'KB', notes: 'Google\'s authentication service with social login' },
      
      // Deployment
      { name: 'Vercel', category: 'deployment', confidence_score: 0.8, recommended: true, source: 'KB', notes: 'Platform optimized for frontend frameworks and serverless functions' },
      { name: 'Netlify', category: 'deployment', confidence_score: 0.7, recommended: false, source: 'KB', notes: 'JAMstack platform with continuous deployment' },
      { name: 'Heroku', category: 'deployment', confidence_score: 0.6, recommended: false, source: 'KB', notes: 'Cloud platform with easy deployment and scaling' },
      
      // Integrations
      { name: 'REST API', category: 'integrations', confidence_score: 0.9, recommended: true, source: 'KB', notes: 'Standard architectural style for web services' },
      { name: 'GraphQL', category: 'integrations', confidence_score: 0.7, recommended: false, source: 'KB', notes: 'Query language for APIs with flexible data fetching' },
      { name: 'Stripe', category: 'integrations', confidence_score: 0.8, recommended: false, source: 'KB', notes: 'Payment processing platform for online transactions' }
    ];
  }

  getFallbackWebTools() {
    return [
      { name: 'Tailwind CSS', category: 'frontend', confidence_score: 0.8, recommended: true, notes: 'Utility-first CSS framework' },
      { name: 'Prisma', category: 'database', confidence_score: 0.7, recommended: false, notes: 'Modern database toolkit' },
      { name: 'NextAuth.js', category: 'auth', confidence_score: 0.8, recommended: true, notes: 'Authentication for Next.js' }
    ];
  }

  getDefaultKnowledgeBase() {
    return {
      frontend: [
        { name: 'React', keywords: ['react', 'component', 'jsx', 'spa'], popularity: 0.9 },
        { name: 'Vue.js', keywords: ['vue', 'component', 'reactive'], popularity: 0.7 },
        { name: 'Angular', keywords: ['angular', 'typescript', 'enterprise'], popularity: 0.6 },
        { name: 'Tailwind CSS', keywords: ['css', 'styling', 'utility'], popularity: 0.8 }
      ],
      backend: [
        { name: 'Node.js', keywords: ['javascript', 'server', 'api'], popularity: 0.9 },
        { name: 'Express', keywords: ['express', 'middleware', 'routing'], popularity: 0.8 },
        { name: 'FastAPI', keywords: ['python', 'api', 'async'], popularity: 0.7 },
        { name: 'Django', keywords: ['python', 'orm', 'admin'], popularity: 0.6 }
      ],
      database: [
        { name: 'PostgreSQL', keywords: ['relational', 'sql', 'acid'], popularity: 0.8 },
        { name: 'MongoDB', keywords: ['nosql', 'document', 'json'], popularity: 0.7 },
        { name: 'SQLite', keywords: ['lightweight', 'embedded', 'file'], popularity: 0.6 },
        { name: 'Redis', keywords: ['cache', 'memory', 'session'], popularity: 0.7 }
      ],
      auth: [
        { name: 'JWT', keywords: ['token', 'stateless', 'json'], popularity: 0.8 },
        { name: 'OAuth 2.0', keywords: ['oauth', 'social', 'third-party'], popularity: 0.7 },
        { name: 'Firebase Auth', keywords: ['firebase', 'google', 'social'], popularity: 0.6 }
      ]
    };
  }
}

module.exports = TechResearcherAgent;
