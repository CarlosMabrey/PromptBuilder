const AppDesignerAgent = require('./appDesigner');
const TechResearcherAgent = require('./techResearcher');
const PromptBuilderAgent = require('./promptBuilder');
const OrchestratorAgent = require('./orchestrator');

module.exports = {
  designer: new AppDesignerAgent(),
  researcher: new TechResearcherAgent(),
  builder: new PromptBuilderAgent(),
  orchestrator: new OrchestratorAgent()
};
