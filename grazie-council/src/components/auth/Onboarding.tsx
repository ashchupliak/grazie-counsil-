import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input, Card, CardContent, Stepper, Badge, StatusDot } from '../ui';

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const { setTokens, isValidating, validationResult } = useAuth();
  const [step, setStep] = useState(0);
  const [stagingToken, setStagingToken] = useState('');
  const [productionToken, setProductionToken] = useState('');
  const [error, setError] = useState<string | null>(null);

  const steps = [
    { id: 'welcome', label: 'Welcome' },
    { id: 'staging', label: 'Staging Token' },
    { id: 'production', label: 'Production Token' },
    { id: 'validate', label: 'Validate' },
  ];

  const handleValidate = async () => {
    setError(null);

    if (!stagingToken && !productionToken) {
      setError('Please provide at least one token');
      return;
    }

    const result = await setTokens({
      stagingToken: stagingToken || null,
      productionToken: productionToken || null,
    });

    if (!result.staging && !result.production) {
      setError('Both tokens failed validation. Please check and try again.');
      return;
    }

    onComplete();
  };

  const renderWelcome = () => (
    <div className="text-center animate-fade-in">
      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-accent-purple to-accent-blue rounded-2xl flex items-center justify-center">
        <svg
          className="w-10 h-10 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      </div>
      <h1 className="text-3xl font-bold text-dark-text-primary mb-3">
        Welcome to LLM Council
      </h1>
      <p className="text-dark-text-secondary text-lg mb-8 max-w-md mx-auto">
        Harness collective AI intelligence by querying multiple LLMs, having them
        review each other, and synthesizing the best insights.
      </p>
      <div className="grid grid-cols-3 gap-4 mb-8 max-w-lg mx-auto">
        <div className="p-4 bg-dark-bg-tertiary rounded-lg">
          <div className="text-2xl mb-2">1</div>
          <p className="text-sm text-dark-text-secondary">Gather responses</p>
        </div>
        <div className="p-4 bg-dark-bg-tertiary rounded-lg">
          <div className="text-2xl mb-2">2</div>
          <p className="text-sm text-dark-text-secondary">Peer review</p>
        </div>
        <div className="p-4 bg-dark-bg-tertiary rounded-lg">
          <div className="text-2xl mb-2">3</div>
          <p className="text-sm text-dark-text-secondary">Synthesize</p>
        </div>
      </div>
      <Button onClick={() => setStep(1)} size="lg">
        Get Started
      </Button>
    </div>
  );

  const renderStagingToken = () => (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-dark-text-primary mb-2">
        Staging Environment
      </h2>
      <p className="text-dark-text-secondary mb-6">
        Enter your Grazie staging (STGN) JWT token. This is used for development
        and testing.
      </p>

      <div className="bg-dark-bg-tertiary rounded-lg p-4 mb-6">
        <h3 className="text-sm font-medium text-dark-text-primary mb-2">
          Why do we need this?
        </h3>
        <p className="text-sm text-dark-text-muted">
          The Grazie service requires authentication to access LLM APIs. Your
          staging token allows you to test the council with development models.
        </p>
      </div>

      <Input
        label="Staging Token"
        type="password"
        value={stagingToken}
        onChange={(e) => setStagingToken(e.target.value)}
        placeholder="Enter your STGN JWT token..."
        helperText="Optional - Skip if you only have a production token"
      />

      <div className="flex gap-3 mt-8">
        <Button variant="secondary" onClick={() => setStep(0)}>
          Back
        </Button>
        <Button onClick={() => setStep(2)}>
          {stagingToken ? 'Continue' : 'Skip'}
        </Button>
      </div>
    </div>
  );

  const renderProductionToken = () => (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-dark-text-primary mb-2">
        Production Environment
      </h2>
      <p className="text-dark-text-secondary mb-6">
        Enter your Grazie production (PROD) JWT token for accessing production
        LLM services.
      </p>

      <div className="bg-dark-bg-tertiary rounded-lg p-4 mb-6">
        <h3 className="text-sm font-medium text-dark-text-primary mb-2">
          Production vs Staging
        </h3>
        <p className="text-sm text-dark-text-muted">
          Production tokens provide access to the full range of models and higher
          rate limits. Use staging for testing.
        </p>
      </div>

      <Input
        label="Production Token"
        type="password"
        value={productionToken}
        onChange={(e) => setProductionToken(e.target.value)}
        placeholder="Enter your PROD JWT token..."
        helperText="Optional - Skip if you only have a staging token"
      />

      <div className="flex gap-3 mt-8">
        <Button variant="secondary" onClick={() => setStep(1)}>
          Back
        </Button>
        <Button onClick={() => setStep(3)}>
          {productionToken ? 'Continue' : 'Skip'}
        </Button>
      </div>
    </div>
  );

  const renderValidate = () => (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-dark-text-primary mb-2">
        Validate Tokens
      </h2>
      <p className="text-dark-text-secondary mb-6">
        Review your tokens and validate them with the Grazie service.
      </p>

      <div className="space-y-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-dark-text-primary">Staging Token</p>
              <p className="text-sm text-dark-text-muted">
                {stagingToken ? 'Token provided' : 'Not provided'}
              </p>
            </div>
            {validationResult && (
              <Badge variant={validationResult.staging ? 'success' : 'default'}>
                <StatusDot
                  status={validationResult.staging ? 'success' : 'info'}
                  className="mr-1.5"
                />
                {validationResult.staging ? 'Valid' : 'Not validated'}
              </Badge>
            )}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-dark-text-primary">
                Production Token
              </p>
              <p className="text-sm text-dark-text-muted">
                {productionToken ? 'Token provided' : 'Not provided'}
              </p>
            </div>
            {validationResult && (
              <Badge variant={validationResult.production ? 'success' : 'default'}>
                <StatusDot
                  status={validationResult.production ? 'success' : 'info'}
                  className="mr-1.5"
                />
                {validationResult.production ? 'Valid' : 'Not validated'}
              </Badge>
            )}
          </div>
        </Card>
      </div>

      {error && (
        <div className="p-4 bg-status-error/10 border border-status-error/30 rounded-lg mb-6">
          <p className="text-status-error text-sm">{error}</p>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => setStep(2)}>
          Back
        </Button>
        <Button onClick={handleValidate} loading={isValidating}>
          {isValidating ? 'Validating...' : 'Validate & Continue'}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-dark-bg-primary">
      <div className="w-full max-w-xl">
        <Card>
          <CardContent className="p-8">
            {step > 0 && (
              <Stepper steps={steps} currentStep={step} className="mb-8" />
            )}

            {step === 0 && renderWelcome()}
            {step === 1 && renderStagingToken()}
            {step === 2 && renderProductionToken()}
            {step === 3 && renderValidate()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
