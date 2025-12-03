import { useCouncil } from '../../contexts/CouncilContext';
import { Card, Badge, Spinner } from '../ui';
import { getProviderColor } from '../../utils/modelUtils';

export function Stage3Chairman() {
  const { state } = useCouncil();
  const { stage3Response, selection } = state;

  if (!stage3Response) {
    return null;
  }

  const chairmanModel = selection.models.find(
    (m) => m.id === stage3Response.model
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-dark-text-primary">
          Stage 3: Council's Final Answer
        </h2>
        <Badge
          variant={
            stage3Response.loading
              ? 'info'
              : stage3Response.error
              ? 'error'
              : 'success'
          }
        >
          {stage3Response.loading
            ? 'Synthesizing...'
            : stage3Response.error
            ? 'Error'
            : 'Complete'}
        </Badge>
      </div>

      <Card className="border-2 border-accent-purple/30">
        <div className="px-6 py-4 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-dark-text-primary">
                Chairman's Synthesis
              </p>
              <p className="text-sm text-dark-text-secondary flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: chairmanModel
                      ? getProviderColor(chairmanModel.provider)
                      : '#9D4EDD',
                  }}
                />
                {stage3Response.modelName || chairmanModel?.name}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {stage3Response.loading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Spinner size="lg" className="text-accent-purple mb-4" />
              <p className="text-dark-text-secondary">
                {stage3Response.response
                  ? 'The Chairman is synthesizing the council\'s wisdom...'
                  : 'Preparing final synthesis...'}
              </p>
              {stage3Response.response && (
                <div className="mt-4 w-full">
                  <div className="prose prose-invert max-w-none text-dark-text-primary whitespace-pre-wrap markdown-content">
                    {stage3Response.response}
                    <span className="animate-pulse">|</span>
                  </div>
                </div>
              )}
            </div>
          ) : stage3Response.error ? (
            <div className="p-4 bg-status-error/10 border border-status-error/30 rounded-lg">
              <p className="text-status-error">Error: {stage3Response.error}</p>
            </div>
          ) : (
            <div className="prose prose-invert max-w-none text-dark-text-primary whitespace-pre-wrap markdown-content">
              {stage3Response.response}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
