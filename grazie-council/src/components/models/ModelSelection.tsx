import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCouncil } from '../../contexts/CouncilContext';
import { Button, Card, Badge, Input, Spinner } from '../ui';
import { findDefaultChairman, getProviderColor } from '../../utils/modelUtils';
import type { Model } from '../../types';

interface ModelSelectionProps {
  onContinue: () => void;
}

export function ModelSelection({ onContinue }: ModelSelectionProps) {
  const { availableModels, activeEnvironment, validationResult, setActiveEnvironment } =
    useAuth();
  const { state, dispatch } = useCouncil();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { selection } = state;

  // Set default chairman when models load
  useEffect(() => {
    if (availableModels.length > 0 && !selection.chairman) {
      const defaultChairman = findDefaultChairman(availableModels);
      if (defaultChairman) {
        dispatch({ type: 'SET_CHAIRMAN', payload: defaultChairman });
        dispatch({ type: 'ADD_MODEL', payload: defaultChairman });
      }
    }
  }, [availableModels, selection.chairman, dispatch]);

  const filteredModels = availableModels.filter(
    (model) =>
      model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isModelSelected = (modelId: string) =>
    selection.models.some((m) => m.id === modelId);

  const isChairman = (modelId: string) => selection.chairman?.id === modelId;

  const handleModelToggle = (model: Model) => {
    if (isModelSelected(model.id)) {
      dispatch({ type: 'REMOVE_MODEL', payload: model.id });
    } else {
      dispatch({ type: 'ADD_MODEL', payload: model });
    }
  };

  const handleSetChairman = (model: Model) => {
    if (!isModelSelected(model.id)) {
      dispatch({ type: 'ADD_MODEL', payload: model });
    }
    dispatch({ type: 'SET_CHAIRMAN', payload: model });
  };

  const handleEnvironmentChange = async (env: 'staging' | 'production') => {
    setIsLoading(true);
    await setActiveEnvironment(env);
    setIsLoading(false);
  };

  const canContinue = selection.models.length >= 2 && selection.chairman !== null;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-dark-text-primary mb-2">
          Select Council Members
        </h1>
        <p className="text-dark-text-secondary">
          Choose 2-6 LLM models to participate in the council deliberation. Designate
          one as the Chairman who will synthesize the final response.
        </p>
      </div>

      {/* Environment Toggle */}
      {validationResult?.staging && validationResult?.production && (
        <div className="mb-6">
          <div className="flex items-center gap-2 p-1 bg-dark-bg-tertiary rounded-lg w-fit">
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeEnvironment === 'staging'
                  ? 'bg-dark-bg-secondary text-dark-text-primary shadow-sm'
                  : 'text-dark-text-secondary hover:text-dark-text-primary'
              }`}
              onClick={() => handleEnvironmentChange('staging')}
              disabled={isLoading}
            >
              Staging
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeEnvironment === 'production'
                  ? 'bg-dark-bg-secondary text-dark-text-primary shadow-sm'
                  : 'text-dark-text-secondary hover:text-dark-text-primary'
              }`}
              onClick={() => handleEnvironmentChange('production')}
              disabled={isLoading}
            >
              Production
            </button>
          </div>
        </div>
      )}

      {/* Selection Summary */}
      <Card className="p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-sm text-dark-text-muted">Selected Models</p>
              <p className="text-xl font-semibold text-dark-text-primary">
                {selection.models.length}
                <span className="text-dark-text-muted text-sm font-normal">
                  {' '}
                  / 6
                </span>
              </p>
            </div>
            <div className="h-8 w-px bg-dark-border" />
            <div>
              <p className="text-sm text-dark-text-muted">Chairman</p>
              <p className="text-dark-text-primary font-medium">
                {selection.chairman?.name || 'Not selected'}
              </p>
            </div>
          </div>
          <Button
            onClick={onContinue}
            disabled={!canContinue}
            className="min-w-[120px]"
          >
            Continue
          </Button>
        </div>
        {selection.models.length < 2 && (
          <p className="text-sm text-accent-yellow mt-3">
            Select at least 2 models to continue
          </p>
        )}
      </Card>

      {/* Search */}
      <div className="mb-6">
        <Input
          placeholder="Search models..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />
      </div>

      {/* Models Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" className="text-accent-purple" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredModels.map((model) => (
            <Card
              key={model.id}
              selected={isModelSelected(model.id)}
              hover
              className="p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: getProviderColor(model.provider) }}
                    />
                    <span className="text-xs text-dark-text-muted">
                      {model.provider}
                    </span>
                    {isChairman(model.id) && (
                      <Badge variant="purple" size="sm">
                        Chairman
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-medium text-dark-text-primary truncate">
                    {model.name}
                  </h3>
                  <p className="text-xs text-dark-text-muted mt-1">
                    Context: {(model.contextLimit / 1000).toFixed(0)}K tokens
                  </p>
                </div>
                <div className="flex flex-col gap-2 ml-4">
                  <Button
                    variant={isModelSelected(model.id) ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => handleModelToggle(model)}
                    disabled={
                      !isModelSelected(model.id) && selection.models.length >= 6
                    }
                  >
                    {isModelSelected(model.id) ? 'Selected' : 'Select'}
                  </Button>
                  {isModelSelected(model.id) && !isChairman(model.id) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetChairman(model)}
                      className="text-xs"
                    >
                      Make Chairman
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {filteredModels.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-dark-text-muted">
            No models found matching "{searchQuery}"
          </p>
        </div>
      )}
    </div>
  );
}
