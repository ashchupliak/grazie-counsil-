import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useCouncil } from './contexts/CouncilContext';
import { Layout } from './components/layout/Layout';
import { Onboarding } from './components/auth/Onboarding';
import { ModelSelection } from './components/models/ModelSelection';
import { QueryInput } from './components/council/QueryInput';
import { CouncilDeliberation } from './components/council/CouncilDeliberation';

type AppView = 'onboarding' | 'model-selection' | 'query-input' | 'deliberation';

function App() {
  const { isAuthenticated } = useAuth();
  const { dispatch } = useCouncil();
  const [view, setView] = useState<AppView>(
    isAuthenticated ? 'model-selection' : 'onboarding'
  );

  const handleOnboardingComplete = () => {
    setView('model-selection');
  };

  const handleModelSelectionComplete = () => {
    setView('query-input');
  };

  const handleQuerySubmit = () => {
    setView('deliberation');
  };

  const handleBackToModels = () => {
    dispatch({ type: 'RESET_COUNCIL' });
    setView('model-selection');
  };

  const handleNewQuery = () => {
    dispatch({ type: 'RESET_COUNCIL' });
    setView('query-input');
  };

  // Show onboarding if not authenticated
  if (!isAuthenticated && view !== 'onboarding') {
    return (
      <Layout showHeader={false}>
        <Onboarding onComplete={handleOnboardingComplete} />
      </Layout>
    );
  }

  if (view === 'onboarding') {
    return (
      <Layout showHeader={false}>
        <Onboarding onComplete={handleOnboardingComplete} />
      </Layout>
    );
  }

  return (
    <Layout showHeader={true}>
      {view === 'model-selection' && (
        <ModelSelection onContinue={handleModelSelectionComplete} />
      )}
      {view === 'query-input' && (
        <QueryInput onSubmit={handleQuerySubmit} onBack={handleBackToModels} />
      )}
      {view === 'deliberation' && (
        <CouncilDeliberation
          onBack={handleBackToModels}
          onNewQuery={handleNewQuery}
        />
      )}
    </Layout>
  );
}

export default App;
