import React, { useState } from 'react';
import { useCouncil } from '../../contexts/CouncilContext';
import { Tabs, TabPanel, Card, Badge, Spinner, StatusDot } from '../ui';
import { getProviderColor } from '../../utils/modelUtils';

export function Stage1Responses() {
  const { state } = useCouncil();
  const { stage1Responses, selection } = state;
  const [activeTab, setActiveTab] = useState(stage1Responses[0]?.model || '');

  // Update active tab when responses come in
  React.useEffect(() => {
    if (stage1Responses.length > 0 && !activeTab) {
      setActiveTab(stage1Responses[0].model);
    }
  }, [stage1Responses, activeTab]);

  const tabs = stage1Responses.map((response) => {
    const model = selection.models.find((m) => m.id === response.model);
    const isChairman = selection.chairman?.id === response.model;

    return {
      id: response.model,
      label: response.modelName || model?.name || response.model,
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
          {response.loading && (
            <StatusDot status="loading" className="ml-1" />
          )}
          {response.error && <StatusDot status="error" className="ml-1" />}
          {!response.loading && !response.error && response.response && (
            <StatusDot status="success" className="ml-1" />
          )}
          {isChairman && (
            <Badge variant="purple" size="sm" className="ml-2">
              Chairman
            </Badge>
          )}
        </>
      ),
    };
  });

  const completedCount = stage1Responses.filter(
    (r) => !r.loading && !r.error && r.response
  ).length;
  const totalCount = stage1Responses.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-dark-text-primary">
          Stage 1: First Opinions
        </h2>
        <Badge variant={completedCount === totalCount ? 'success' : 'info'}>
          {completedCount} / {totalCount} complete
        </Badge>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      {stage1Responses.map((response) => (
        <TabPanel key={response.model} isActive={activeTab === response.model}>
          <Card className="p-6">
            {response.loading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Spinner size="lg" className="text-accent-purple mb-4" />
                <p className="text-dark-text-secondary">
                  {response.response
                    ? 'Generating response...'
                    : 'Waiting for response...'}
                </p>
                {response.response && (
                  <div className="mt-4 w-full">
                    <div className="prose prose-invert max-w-none text-dark-text-primary whitespace-pre-wrap">
                      {response.response}
                      <span className="animate-pulse">|</span>
                    </div>
                  </div>
                )}
              </div>
            ) : response.error ? (
              <div className="p-4 bg-status-error/10 border border-status-error/30 rounded-lg">
                <p className="text-status-error">Error: {response.error}</p>
              </div>
            ) : (
              <div className="prose prose-invert max-w-none text-dark-text-primary whitespace-pre-wrap markdown-content">
                {response.response}
              </div>
            )}
          </Card>
        </TabPanel>
      ))}
    </div>
  );
}
