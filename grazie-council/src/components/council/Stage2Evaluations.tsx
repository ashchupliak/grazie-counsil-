import React, { useState } from 'react';
import { useCouncil } from '../../contexts/CouncilContext';
import { Tabs, TabPanel, Card, Badge, Spinner, StatusDot } from '../ui';
import { getProviderColor, deAnonymizeText } from '../../utils/modelUtils';

export function Stage2Evaluations() {
  const { state } = useCouncil();
  const { stage2Evaluations, selection, labelToModel, aggregateRankings } = state;
  const [activeTab, setActiveTab] = useState(stage2Evaluations[0]?.model || '');
  const [showDeAnonymized, setShowDeAnonymized] = useState(false);

  // Update active tab when evaluations come in
  React.useEffect(() => {
    if (stage2Evaluations.length > 0 && !activeTab) {
      setActiveTab(stage2Evaluations[0].model);
    }
  }, [stage2Evaluations, activeTab]);

  const tabs = stage2Evaluations.map((evaluation) => {
    const model = selection.models.find((m) => m.id === evaluation.model);

    return {
      id: evaluation.model,
      label: evaluation.modelName || model?.name || evaluation.model,
      icon: (
        <span
          className="w-2 h-2 rounded-full"
          style={{
            backgroundColor: model
              ? getProviderColor(model.provider)
              : '#9D4EDD',
          }}
        />
      ),
      badge: (
        <>
          {evaluation.loading && <StatusDot status="loading" className="ml-1" />}
          {evaluation.error && <StatusDot status="error" className="ml-1" />}
          {!evaluation.loading && !evaluation.error && evaluation.evaluation && (
            <StatusDot status="success" className="ml-1" />
          )}
        </>
      ),
    };
  });

  const completedCount = stage2Evaluations.filter(
    (e) => !e.loading && !e.error && e.evaluation
  ).length;
  const totalCount = stage2Evaluations.length;

  const processText = (text: string) => {
    if (showDeAnonymized) {
      return deAnonymizeText(text, labelToModel, selection.models);
    }
    return text;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-dark-text-primary">
          Stage 2: Peer Review
        </h2>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowDeAnonymized(!showDeAnonymized)}
            className="text-sm text-dark-text-secondary hover:text-dark-text-primary transition-colors"
          >
            {showDeAnonymized ? 'Show Anonymous' : 'Reveal Model Names'}
          </button>
          <Badge variant={completedCount === totalCount ? 'success' : 'info'}>
            {completedCount} / {totalCount} complete
          </Badge>
        </div>
      </div>

      {/* Aggregate Rankings */}
      {aggregateRankings.length > 0 && (
        <Card className="p-4">
          <h3 className="font-medium text-dark-text-primary mb-3">
            Aggregate Rankings
          </h3>
          <div className="flex flex-wrap gap-2">
            {aggregateRankings.map((ranking, index) => {
              const model = selection.models.find((m) => m.id === ranking.model);
              return (
                <div
                  key={ranking.model}
                  className="flex items-center gap-2 px-3 py-2 bg-dark-bg-tertiary rounded-lg"
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0
                        ? 'bg-accent-yellow text-dark-bg-primary'
                        : index === 1
                        ? 'bg-gray-400 text-dark-bg-primary'
                        : index === 2
                        ? 'bg-amber-700 text-white'
                        : 'bg-dark-bg-hover text-dark-text-secondary'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="text-dark-text-primary text-sm">
                    {model?.name || ranking.modelName}
                  </span>
                  <span className="text-dark-text-muted text-xs">
                    (avg: {ranking.averageRank.toFixed(2)})
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      {stage2Evaluations.map((evaluation) => (
        <TabPanel key={evaluation.model} isActive={activeTab === evaluation.model}>
          <Card className="p-6">
            {evaluation.loading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Spinner size="lg" className="text-accent-purple mb-4" />
                <p className="text-dark-text-secondary">
                  {evaluation.evaluation
                    ? 'Generating evaluation...'
                    : 'Waiting for evaluation...'}
                </p>
                {evaluation.evaluation && (
                  <div className="mt-4 w-full">
                    <div className="prose prose-invert max-w-none text-dark-text-primary whitespace-pre-wrap">
                      {processText(evaluation.evaluation)}
                      <span className="animate-pulse">|</span>
                    </div>
                  </div>
                )}
              </div>
            ) : evaluation.error ? (
              <div className="p-4 bg-status-error/10 border border-status-error/30 rounded-lg">
                <p className="text-status-error">Error: {evaluation.error}</p>
              </div>
            ) : (
              <div>
                {evaluation.parsedRanking.length > 0 && (
                  <div className="mb-4 p-3 bg-dark-bg-tertiary rounded-lg">
                    <p className="text-sm font-medium text-dark-text-primary mb-2">
                      Ranking:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {evaluation.parsedRanking.map((label, index) => {
                        const modelId = labelToModel[label];
                        const model = selection.models.find(
                          (m) => m.id === modelId
                        );
                        return (
                          <Badge
                            key={label}
                            variant={
                              index === 0
                                ? 'success'
                                : index === evaluation.parsedRanking.length - 1
                                ? 'warning'
                                : 'default'
                            }
                          >
                            {index + 1}.{' '}
                            {showDeAnonymized && model
                              ? model.name
                              : label}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="prose prose-invert max-w-none text-dark-text-primary whitespace-pre-wrap markdown-content">
                  {processText(evaluation.evaluation)}
                </div>
              </div>
            )}
          </Card>
        </TabPanel>
      ))}
    </div>
  );
}
