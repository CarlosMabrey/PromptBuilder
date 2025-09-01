# PromptCraft 🚀

An Electron-based desktop application that helps users refine their ideas into production-ready prompts and technical documentation for app creation.

## Features

- **Multi-Agent Orchestration**: AI-powered agents (App Designer, Tech Researcher, Prompt Builder) work together to refine your ideas
- **Interactive UI**: Modern glassmorphism design with step-by-step workflow
- **State Persistence**: Complete project state management with seamless navigation between steps
- **Local Storage**: SQLite database for project persistence with comprehensive data recovery
- **Smart Recommendations**: AI-driven tool and framework suggestions
- **Export Ready**: Generate Windsurf-ready prompts and Markdown documentation
- **Animated UI**: Smooth animations and visual feedback for enhanced user experience
- **Cross-Step Navigation**: Navigate freely between project steps without losing data

## Tech Stack

- **Frontend**: React with Tailwind CSS and Framer Motion
- **Backend**: Node.js with Electron
- **Database**: SQLite for local data storage
- **AI Integration**: OpenAI API for intelligent processing
- **UI/UX**: Glassmorphism design with modern animations

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd PromptCraft
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env and add your OpenAI API key
```

4. Create data directory:
```bash
mkdir -p src/main/data
```

### Development

Start the development server:
```bash
npm start
```

This will:
- Start the React development server on port 3000
- Launch the Electron app
- Enable hot reloading for development

### Building

Build the application for production:
```bash
npm run build
npm run electron-pack
```

## Project Structure

```
PromptCraft/
├── public/                 # Static files
├── src/
│   ├── components/        # React components
│   │   ├── steps/        # Step-specific components
│   │   ├── Header.js
│   │   ├── Sidebar.js
│   │   ├── MainCanvas.js
│   │   └── Footer.js
│   ├── context/          # React context providers
│   ├── main/             # Electron main process
│   │   ├── agents/       # AI agent implementations
│   │   ├── data/         # Database and knowledge base
│   │   ├── database.js   # SQLite operations
│   │   ├── main.js       # Electron main process
│   │   └── preload.js    # Electron preload script
│   ├── App.js            # Main React component
│   ├── App.css           # Application styles
│   ├── index.js          # React entry point
│   └── index.css         # Global styles
├── package.json
├── tailwind.config.js
└── README.md
```

## Usage

### Workflow Steps

1. **Idea Input**: Enter your app concept and let AI refine it into a structured project idea
2. **Mockup Selection**: Choose from curated design templates with embedded SVG previews
3. **Tool Selection**: Pick from recommended frameworks, databases, and deployment options
4. **Project Refinement**: Review and edit project details with AI-generated suggestions
5. **Export Generation**: Create comprehensive Windsurf prompts and technical documentation

### Key Features in Action

- **Seamless Navigation**: Click any step in the sidebar to navigate freely without losing work
- **Auto-Save**: All changes are automatically saved as you progress through steps
- **State Recovery**: Return to any previous project with complete data restoration
- **Generate Final Prompt**: Animated button with visual feedback during AI processing
- **Project Management**: Save, load, and manage multiple projects from the header controls

## Agent System

### App Designer Agent
- Refines raw ideas into structured concepts
- Generates UI/UX mockup suggestions
- Uses OpenAI for intelligent idea enhancement

### Tech Researcher Agent
- Analyzes project requirements
- Recommends tools and frameworks
- Combines knowledge base with web research

### Prompt Builder Agent
- Creates comprehensive Windsurf prompts
- Generates detailed project documentation
- Formats output for immediate use

### Orchestrator Agent
- Manages workflow state
- Coordinates between agents
- Handles data persistence

## Database Schema

The application uses SQLite with the following tables:
- `projects`: Project metadata and timestamps
- `ideas`: Raw and refined project concepts with full text storage
- `mockups`: UI/UX design options with embedded SVG data and selection state
- `tools`: Technology recommendations with confidence scores and categories
- `exports`: Generated prompts and documentation with creation timestamps

### State Management

The application implements comprehensive state persistence:
- **Step Data**: Each workflow step maintains its own data structure
- **Cross-Step Navigation**: Users can move between any steps without data loss
- **Auto-Recovery**: Projects automatically restore complete state on load
- **Real-time Saving**: All user inputs are saved immediately to prevent data loss

## Configuration

### Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `COMFYUI_URL`: ComfyUI endpoint for image generation (optional)
- `DB_PATH`: Database file path (default: ./data/promptcraft.db)

### Knowledge Base

The local knowledge base (`src/main/data/knowledge-base.json`) contains curated information about:
- Frontend frameworks and libraries
- Backend technologies
- Database solutions
- Authentication methods
- Integration options
- Deployment platforms

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Check the GitHub issues page
- Review the documentation
- Contact the development team

---

Built with ❤️ using Electron, React, and AI
