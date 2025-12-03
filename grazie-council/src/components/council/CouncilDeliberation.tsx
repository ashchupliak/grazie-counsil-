import { useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCouncil } from '../../contexts/CouncilContext';
import { CouncilService } from '../../services/council';
import { Button, Card, Stepper, ProgressBar } from '../ui';
import { Stage1Responses } from './Stage1Responses';
import { Stage2Evaluations } from './Stage2Evaluations';
import { Stage3Chairman } from './Stage3Chairman';

interface CouncilDeliberationProps {
  onBack: () => void;
  onNewQuery: () => void;
}

export function CouncilDeliberation({
  onBack,
  onNewQuery,
}: CouncilDeliberationProps) {
  const { getGrazieService } = useAuth();
  const { state, dispatch } = useCouncil();
  const { query, selection, currentStage, stage1Responses, stage2Evaluations } =
    state;

  const steps = [
    { id: 'stage1', label: 'First Opinions', description: 'Individual responses' },
    { id: 'stage2', label: 'Peer Review', description: 'Cross-evaluation' },
    { id: 'stage3', label: 'Synthesis', description: 'Final answer' },
  ];

  const currentStepIndex =
    currentStage === 'stage1'
      ? 0
      : currentStage === 'stage2'
      ? 1
      : currentStage === 'stage3' || currentStage === 'complete'
      ? 2
      : -1;

  const runDeliberation = useCallback(async () => {
    const grazie = getGrazieService();
    if (!grazie || !selection.chairman) return;

    const council = new CouncilService(grazie);

    // Stage 1: Collect individual responses
    dispatch({ type: 'SET_STAGE', payload: 'stage1' });

    // Initialize stage 1 responses
    const initialResponses = selection.models.map((m) => ({
      model: m.id,
      modelName: m.name,
      response: '',
      loading: true,
    }));
    dispatch({ type: 'SET_STAGE1_RESPONSES', payload: initialResponses });

    const stage1Results = await council.collectStage1Responses(
      query,
      selection.models,
      (modelId, response) => {
        dispatch({
          type: 'UPDATE_STAGE1_RESPONSE',
          payload: { modelId, response },
        });
      }
    );

    dispatch({ type: 'SET_STAGE1_RESPONSES', payload: stage1Results });

    // Check if we have enough successful responses
    const successfulResponses = stage1Results.filter((r) => !r.error && r.response);
    if (successfulResponses.length < 2) {
      dispatch({
        type: 'SET_ERROR',
        payload: 'Not enough models responded successfully to continue.',
      });
      return;
    }

    // Stage 2: Collect peer evaluations
    dispatch({ type: 'SET_STAGE', payload: 'stage2' });

    // Initialize stage 2 evaluations
    const initialEvaluations = selection.models.map((m) => ({
      model: m.id,
      modelName: m.name,
      evaluation: '',
      parsedRanking: [],
      loading: true,
    }));
    dispatch({ type: 'SET_STAGE2_EVALUATIONS', payload: initialEvaluations });

    const { evaluations, labelToModel } = await council.collectStage2Evaluations(
      query,
      successfulResponses,
      selection.models,
      (modelId, evaluation) => {
        dispatch({
          type: 'UPDATE_STAGE2_EVALUATION',
          payload: { modelId, evaluation },
        });
      }
    );

    dispatch({ type: 'SET_STAGE2_EVALUATIONS', payload: evaluations });
    dispatch({ type: 'SET_LABEL_TO_MODEL', payload: labelToModel });

    // Calculate aggregate rankings
    const aggregateRankings = council.calculateAggregateRankings(
      evaluations,
      labelToModel
    );
    dispatch({ type: 'SET_AGGREGATE_RANKINGS', payload: aggregateRankings });

    // Stage 3: Chairman synthesis
    dispatch({ type: 'SET_STAGE', payload: 'stage3' });

    dispatch({
      type: 'SET_STAGE3_RESPONSE',
      payload: {
        model: selection.chairman.id,
        modelName: selection.chairman.name,
        response: '',
        loading: true,
      },
    });

    const stage3Result = await council.generateStage3Response(
      query,
      successfulResponses,
      evaluations,
      selection.chairman,
      (response) => {
        dispatch({ type: 'UPDATE_STAGE3_RESPONSE', payload: response });
      }
    );

    dispatch({ type: 'SET_STAGE3_RESPONSE', payload: stage3Result });
    dispatch({ type: 'SET_STAGE', payload: 'complete' });

    // Save result
    dispatch({
      type: 'SAVE_RESULT',
      payload: {
        query,
        stage1: stage1Results,
        stage2: evaluations,
        stage3: stage3Result,
        labelToModel,
        aggregateRankings,
        timestamp: new Date(),
      },
    });
  }, [getGrazieService, selection, query, dispatch]);

  // Start deliberation when component mounts
  useEffect(() => {
    if (currentStage === 'idle' && query && selection.models.length >= 2) {
      runDeliberation();
    }
  }, [currentStage, query, selection.models.length, runDeliberation]);

  const getProgress = () => {
    if (currentStage === 'idle') return 0;

    const stage1Progress =
      stage1Responses.length > 0
        ? (stage1Responses.filter((r) => !r.loading).length /
            stage1Responses.length) *
          33
        : 0;

    const stage2Progress =
      currentStage === 'stage2' || currentStage === 'stage3' || currentStage === 'complete'
        ? stage2Evaluations.length > 0
          ? (stage2Evaluations.filter((e) => !e.loading).length /
              stage2Evaluations.length) *
            33
          : 0
        : 0;

    const stage3Progress =
      currentStage === 'complete' ? 34 : currentStage === 'stage3' ? 17 : 0;

    return Math.round(stage1Progress + stage2Progress + stage3Progress);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-dark-text-primary">
            Council Deliberation
          </h1>
          {currentStage === 'complete' && (
            <div className="flex gap-3">
              <Button variant="secondary" onClick={onBack}>
                Edit Selection
              </Button>
              <Button onClick={onNewQuery}>New Query</Button>
            </div>
          )}
        </div>

        <Card className="p-4 mb-4">
          <p className="text-sm text-dark-text-muted mb-2">Query</p>
          <p className="text-dark-text-primary">{query}</p>
        </Card>

        <Stepper steps={steps} currentStep={currentStepIndex + 1} className="mb-4" />

        {currentStage !== 'complete' && (
          <ProgressBar value={getProgress()} showLabel />
        )}
      </div>

      {/* Error State */}
      {state.error && (
        <Card className="p-6 mb-6 border-status-error">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-status-error/10 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-status-error"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-status-error">
                Deliberation Error
              </p>
              <p className="text-sm text-dark-text-secondary">{state.error}</p>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <Button variant="secondary" onClick={onBack}>
              Go Back
            </Button>
            <Button
              onClick={() => {
                dispatch({ type: 'SET_ERROR', payload: null });
                dispatch({ type: 'SET_STAGE', payload: 'idle' });
                runDeliberation();
              }}
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Stage Content */}
      <div className="space-y-8">
        {(currentStage === 'stage1' ||
          currentStage === 'stage2' ||
          currentStage === 'stage3' ||
          currentStage === 'complete') &&
          stage1Responses.length > 0 && <Stage1Responses />}

        {(currentStage === 'stage2' ||
          currentStage === 'stage3' ||
          currentStage === 'complete') &&
          stage2Evaluations.length > 0 && <Stage2Evaluations />}

        {(currentStage === 'stage3' || currentStage === 'complete') && (
          <Stage3Chairman />
        )}
      </div>

      {/* Completion State */}
      {currentStage === 'complete' && (
        <Card className="mt-8 p-6 bg-status-success/5 border-status-success/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-status-success/10 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-status-success"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-status-success">
                Deliberation Complete
              </p>
              <p className="text-sm text-dark-text-secondary">
                The council has reached a consensus. Review the results above.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
