import React, { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

const initialState = {
  project: null,
  currentStep: 'idea',
  idea: null,
  mockups: [],
  selectedMockup: null,
  tools: [],
  selectedTools: [],
  exportData: null,
  isLoading: false,
  error: null
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_PROJECT':
      return { ...state, project: action.payload };
    
    case 'SET_CURRENT_STEP':
      return { ...state, currentStep: action.payload };
    
    case 'SET_IDEA':
      return { ...state, idea: action.payload };
    
    case 'SET_MOCKUPS':
      return { ...state, mockups: action.payload };
    
    case 'SELECT_MOCKUP':
      return { ...state, selectedMockup: action.payload };
    
    case 'SET_TOOLS':
      return { ...state, tools: action.payload };
    
    case 'SELECT_TOOLS':
      return { ...state, selectedTools: action.payload };
    
    case 'SET_EXPORT_DATA':
      return { ...state, exportData: action.payload };
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'RESET_STATE':
      return initialState;
    
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const value = {
    state,
    dispatch,
    // Helper functions
    setProject: (project) => dispatch({ type: 'SET_PROJECT', payload: project }),
    setCurrentStep: (step) => dispatch({ type: 'SET_CURRENT_STEP', payload: step }),
    setIdea: (idea) => dispatch({ type: 'SET_IDEA', payload: idea }),
    setMockups: (mockups) => dispatch({ type: 'SET_MOCKUPS', payload: mockups }),
    selectMockup: (mockup) => dispatch({ type: 'SELECT_MOCKUP', payload: mockup }),
    setTools: (tools) => dispatch({ type: 'SET_TOOLS', payload: tools }),
    selectTools: (tools) => dispatch({ type: 'SELECT_TOOLS', payload: tools }),
    setExportData: (data) => dispatch({ type: 'SET_EXPORT_DATA', payload: data }),
    setLoading: (loading) => dispatch({ type: 'SET_LOADING', payload: loading }),
    setError: (error) => dispatch({ type: 'SET_ERROR', payload: error }),
    resetState: () => dispatch({ type: 'RESET_STATE' })
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
