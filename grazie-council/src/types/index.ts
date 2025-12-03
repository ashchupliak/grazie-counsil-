// Authentication types
export interface TokenConfig {
  stagingToken: string | null;
  productionToken: string | null;
}

export interface TokenValidationResult {
  staging: boolean;
  production: boolean;
  error?: string;
}

export type Environment = 'staging' | 'production';

// Model types
export interface Model {
  id: string;
  name: string;
  provider: string;
  features: string[];
  contextLimit: number;
  maxOutputTokens: number;
  deprecated: boolean;
}

export interface ModelSelection {
  models: Model[];
  chairman: Model | null;
}

// Council types
export interface Stage1Response {
  model: string;
  modelName: string;
  response: string;
  error?: string;
  loading?: boolean;
}

export interface Stage2Evaluation {
  model: string;
  modelName: string;
  evaluation: string;
  parsedRanking: string[];
  error?: string;
  loading?: boolean;
}

export interface Stage3Response {
  model: string;
  modelName: string;
  response: string;
  error?: string;
  loading?: boolean;
}

export interface LabelToModel {
  [label: string]: string;
}

export interface AggregateRanking {
  model: string;
  modelName: string;
  averageRank: number;
  rankingsCount: number;
}

export interface CouncilResult {
  query: string;
  stage1: Stage1Response[];
  stage2: Stage2Evaluation[];
  stage3: Stage3Response | null;
  labelToModel: LabelToModel;
  aggregateRankings: AggregateRanking[];
  timestamp: Date;
}

export type CouncilStage = 'idle' | 'stage1' | 'stage2' | 'stage3' | 'complete';

// API types
export interface GrazieMessage {
  type: 'system_message' | 'user_message' | 'assistant_message';
  content: string;
}

export interface GrazieStreamChunk {
  type: 'Content' | 'FinishMetadata' | 'QuotaMetadata' | 'ModelMetadata';
  content?: string;
  reason?: string;
  spent?: { amount: number };
}

// UI types
export interface Tab {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}
