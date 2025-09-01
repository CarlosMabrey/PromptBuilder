const OpenAI = require('openai');

class PromptBuilderAgent {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async process(data) {
    try {
      const { project, idea, mockups, tools } = data;
      
      // Generate Windsurf-ready prompt
      const promptText = await this.generateWindsurfPrompt(project, idea, mockups, tools);
      
      // Generate Markdown documentation
      const docText = await this.generateMarkdownDoc(project, idea, mockups, tools);
      
      return {
        prompt_text: promptText,
        doc_text: docText
      };
    } catch (error) {
      console.error('Prompt Builder Agent error:', error);
      return {
        prompt_text: this.generateFallbackPrompt(data),
        doc_text: this.generateFallbackDoc(data)
      };
    }
  }

  async generateWindsurfPrompt(project, idea, mockups, tools) {
    const selectedMockup = mockups.find(m => m.selected) || mockups[0];
    const toolsList = tools.map(t => t.name).join(', ');
    
    const prompt = `
Create a comprehensive Windsurf prompt for building this application with detailed design specifications:

Project: ${project.name}
Description: ${project.description}
Refined Idea: ${idea.refined_text}

SELECTED DESIGN MOCKUP:
- Layout Style: ${selectedMockup?.layout_style || 'Standard layout'}
- UI Elements: ${selectedMockup?.ui_elements?.join(', ') || 'Standard components'}
- Color Scheme: ${selectedMockup?.color_scheme || 'Professional palette'}
- Typography: ${selectedMockup?.typography || 'Modern sans-serif'}
- Design Language: ${selectedMockup?.design_language || 'Clean and modern'}
- Interaction Patterns: ${selectedMockup?.interaction_patterns || 'Standard web interactions'}
- Responsive Notes: ${selectedMockup?.responsive_notes || 'Mobile-first design'}

Tech Stack: ${toolsList}

Generate a detailed prompt that includes:
1. Clear app description and requirements
2. Specific tech stack instructions with exact versions
3. DETAILED UI/UX requirements based on the selected mockup design language
4. Color palette implementation (CSS variables/Tailwind classes)
5. Typography hierarchy and font specifications
6. Component architecture matching the mockup layout
7. Responsive breakpoints and mobile considerations
8. Animation and interaction specifications
9. Database schema if needed
10. API endpoints and functionality
11. File structure recommendations
12. Step-by-step implementation guide

IMPORTANT: Integrate the mockup's design language throughout the entire prompt. The final application should visually match the selected mockup's style, colors, typography, and interaction patterns.

Format as a comprehensive prompt that a developer could copy-paste into Windsurf to build the complete application with the exact visual design specified.
`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2000,
        temperature: 0.3
      });

      return completion.choices[0].message.content;
    } catch (error) {
      return this.generateFallbackPrompt({ project, idea, mockups, tools });
    }
  }

  async generateMarkdownDoc(project, idea, mockups, tools) {
    const selectedMockup = mockups[0];
    
    const prompt = `
Create a comprehensive Markdown project documentation for this application:

Project: ${project.name}
Description: ${project.description}
Refined Idea: ${idea.refined_text}
Selected Mockup: ${selectedMockup?.layout_style || 'Standard layout'}
Tools: ${JSON.stringify(tools.map(t => ({ name: t.name, category: t.category })), null, 2)}

Generate documentation that includes:
1. Project Overview
2. Features and Requirements
3. Technical Architecture
4. UI/UX Design Guidelines
5. Database Design
6. API Documentation
7. File Structure
8. Dependencies
9. Development Setup
10. Deployment Instructions

Format as clean, professional Markdown suitable for a project README.
`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1500,
        temperature: 0.3
      });

      return completion.choices[0].message.content;
    } catch (error) {
      return this.generateFallbackDoc({ project, idea, mockups, tools });
    }
  }

  generateFallbackPrompt(data) {
    const { project, idea, mockups, tools } = data;
    const selectedMockup = mockups.find(m => m.selected) || mockups[0];
    const toolNames = tools.map(t => t.name).join(', ');

    return `# ${project.name} - Development Prompt

## Project Overview
Build a ${project.name} application with the following specifications:

**Description:** ${project.description}

**Refined Requirements:**
${idea.refined_text}

## Design Specifications (CRITICAL - Must be implemented exactly)

**Selected Mockup:** ${selectedMockup?.layout_style || 'Modern, clean interface'}
- **Layout Architecture:** ${selectedMockup?.description || 'Responsive design with intuitive navigation'}
- **Color Scheme:** ${selectedMockup?.color_scheme || 'Professional color palette'}
- **Typography:** ${selectedMockup?.typography || 'Modern sans-serif with clear hierarchy'}
- **Design Language:** ${selectedMockup?.design_language || 'Clean and modern'}
- **UI Elements:** ${selectedMockup?.ui_elements?.join(', ') || 'Standard components'}
- **Interactions:** ${selectedMockup?.interaction_patterns || 'Smooth hover states and transitions'}
- **Responsive Design:** ${selectedMockup?.responsive_notes || 'Mobile-first approach'}

## Technical Specifications

**Tech Stack:** ${toolNames}

## Implementation Requirements

1. **Frontend Development**
   - Create responsive user interface
   - Implement core features as specified
   - Follow modern UI/UX best practices
   - Ensure cross-browser compatibility

2. **Backend Development**
   - Set up server architecture
   - Implement API endpoints
   - Handle data persistence
   - Add authentication if required

3. **Database Design**
   - Design appropriate schema
   - Set up data relationships
   - Implement CRUD operations
   - Add data validation

4. **Integration & Testing**
   - Connect frontend and backend
   - Test all functionality
   - Handle error cases
   - Optimize performance

## Deliverables
- Complete, functional application
- Clean, documented code
- Setup and deployment instructions
- User documentation

Please implement this step-by-step, ensuring each component works before moving to the next.`;
  }

  generateFallbackDoc(data) {
    const { project, idea, mockups, tools } = data;
    const selectedMockup = mockups[0];

    return `# ${project.name}

## Project Overview
${project.description}

## Features & Requirements
${idea.refined_text}

## Technical Architecture

### Selected Mockup
- **Layout Style:** ${selectedMockup?.layout_style || 'Standard'}
- **Description:** ${selectedMockup?.description || 'Clean, modern interface'}
- **Color Scheme:** ${selectedMockup?.color_scheme || 'Professional palette'}

### Technology Stack
${tools.map(tool => `- **${tool.category}:** ${tool.name}${tool.notes ? ` - ${tool.notes}` : ''}`).join('\n')}

## File Structure
\`\`\`
${project.name.toLowerCase()}/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── utils/
├── public/
├── tests/
├── docs/
└── README.md
\`\`\`

## Development Setup

1. Clone the repository
2. Install dependencies
3. Set up environment variables
4. Run development server
5. Access application at localhost

## Dependencies
${tools.map(tool => `- ${tool.name}`).join('\n')}

## Deployment
- Configure production environment
- Build application
- Deploy to hosting platform
- Set up monitoring

## Future Enhancements
- Additional features based on user feedback
- Performance optimizations
- Mobile app version
- Advanced integrations

---
*Generated by PromptCraft - ${new Date().toLocaleDateString()}*`;
  }
}

module.exports = PromptBuilderAgent;
