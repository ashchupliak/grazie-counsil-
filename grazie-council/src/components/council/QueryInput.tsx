import { useState } from 'react';
import { useCouncil } from '../../contexts/CouncilContext';
import { Button, Textarea, Card, Badge } from '../ui';

interface QueryInputProps {
  onSubmit: () => void;
  onBack: () => void;
}

export function QueryInput({ onSubmit, onBack }: QueryInputProps) {
  const { state, dispatch } = useCouncil();
  const [localQuery, setLocalQuery] = useState(state.query);

  const handleSubmit = () => {
    if (!localQuery.trim()) return;
    dispatch({ type: 'SET_QUERY', payload: localQuery.trim() });
    onSubmit();
  };

  const { selection } = state;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-dark-text-primary mb-2">
          Ask the Council
        </h1>
        <p className="text-dark-text-secondary">
          Enter your question or prompt. The council will deliberate and provide a
          comprehensive response.
        </p>
      </div>

      {/* Council Summary */}
      <Card className="p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-dark-text-primary">Council Members</h3>
          <Button variant="ghost" size="sm" onClick={onBack}>
            Edit Selection
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {selection.models.map((model) => (
            <Badge
              key={model.id}
              variant={model.id === selection.chairman?.id ? 'purple' : 'default'}
            >
              {model.name}
              {model.id === selection.chairman?.id && ' (Chairman)'}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Query Input */}
      <div className="space-y-4">
        <Textarea
          label="Your Question"
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          placeholder="Enter your question here... The council will gather diverse perspectives and synthesize the best response."
          rows={6}
          className="min-h-[150px]"
        />

        <div className="flex items-center justify-between">
          <p className="text-sm text-dark-text-muted">
            {localQuery.length > 0 && `${localQuery.length} characters`}
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={onBack}>
              Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!localQuery.trim()}
              className="min-w-[140px]"
            >
              Start Deliberation
            </Button>
          </div>
        </div>
      </div>

      {/* Process Overview */}
      <Card className="mt-8 p-6 bg-dark-bg-tertiary">
        <h3 className="font-medium text-dark-text-primary mb-4">
          What happens next?
        </h3>
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-accent-blue/20 text-accent-blue flex items-center justify-center text-sm font-medium">
              1
            </div>
            <div>
              <p className="font-medium text-dark-text-primary">First Opinions</p>
              <p className="text-sm text-dark-text-muted">
                Each model provides their independent response to your question.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-accent-purple/20 text-accent-purple flex items-center justify-center text-sm font-medium">
              2
            </div>
            <div>
              <p className="font-medium text-dark-text-primary">Peer Review</p>
              <p className="text-sm text-dark-text-muted">
                Models anonymously evaluate and rank each other's responses.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-accent-green/20 text-accent-green flex items-center justify-center text-sm font-medium">
              3
            </div>
            <div>
              <p className="font-medium text-dark-text-primary">Chairman Synthesis</p>
              <p className="text-sm text-dark-text-muted">
                The Chairman synthesizes all insights into a final, comprehensive
                answer.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
