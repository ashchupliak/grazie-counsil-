import React, { createContext, useContext, useReducer } from 'react';
import type {
  Model,
  ModelSelection,
  CouncilResult,
  CouncilStage,
  Stage1Response,
  Stage2Evaluation,
  Stage3Response,
  LabelToModel,
  AggregateRanking,
} from '../types';

interface CouncilState {
  selection: ModelSelection;
  query: string;
  currentStage: CouncilStage;
  stage1Responses: Stage1Response[];
  stage2Evaluations: Stage2Evaluation[];
  stage3Response: Stage3Response | null;
  labelToModel: LabelToModel;
  aggregateRankings: AggregateRanking[];
  results: CouncilResult[];
  error: string | null;
}

type CouncilAction =
  | { type: 'SET_SELECTION'; payload: ModelSelection }
  | { type: 'ADD_MODEL'; payload: Model }
  | { type: 'REMOVE_MODEL'; payload: string }
  | { type: 'SET_CHAIRMAN'; payload: Model }
  | { type: 'SET_QUERY'; payload: string }
  | { type: 'SET_STAGE'; payload: CouncilStage }
  | { type: 'SET_STAGE1_RESPONSES'; payload: Stage1Response[] }
  | { type: 'UPDATE_STAGE1_RESPONSE'; payload: { modelId: string; response: Partial<Stage1Response> } }
  | { type: 'SET_STAGE2_EVALUATIONS'; payload: Stage2Evaluation[] }
  | { type: 'UPDATE_STAGE2_EVALUATION'; payload: { modelId: string; evaluation: Partial<Stage2Evaluation> } }
  | { type: 'SET_STAGE3_RESPONSE'; payload: Stage3Response }
  | { type: 'UPDATE_STAGE3_RESPONSE'; payload: Partial<Stage3Response> }
  | { type: 'SET_LABEL_TO_MODEL'; payload: LabelToModel }
  | { type: 'SET_AGGREGATE_RANKINGS'; payload: AggregateRanking[] }
  | { type: 'SAVE_RESULT'; payload: CouncilResult }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET_COUNCIL' };

const initialState: CouncilState = {
  selection: {
    models: [],
    chairman: null,
  },
  query: '',
  currentStage: 'idle',
  stage1Responses: [],
  stage2Evaluations: [],
  stage3Response: null,
  labelToModel: {},
  aggregateRankings: [],
  results: [],
  error: null,
};

function councilReducer(state: CouncilState, action: CouncilAction): CouncilState {
  switch (action.type) {
    case 'SET_SELECTION':
      return { ...state, selection: action.payload };

    case 'ADD_MODEL':
      if (state.selection.models.length >= 6) return state;
      if (state.selection.models.find((m) => m.id === action.payload.id)) return state;
      return {
        ...state,
        selection: {
          ...state.selection,
          models: [...state.selection.models, action.payload],
        },
      };

    case 'REMOVE_MODEL':
      const newModels = state.selection.models.filter((m) => m.id !== action.payload);
      let newChairman = state.selection.chairman;
      if (state.selection.chairman?.id === action.payload) {
        newChairman = newModels.length > 0 ? newModels[0] : null;
      }
      return {
        ...state,
        selection: {
          models: newModels,
          chairman: newChairman,
        },
      };

    case 'SET_CHAIRMAN':
      return {
        ...state,
        selection: {
          ...state.selection,
          chairman: action.payload,
        },
      };

    case 'SET_QUERY':
      return { ...state, query: action.payload };

    case 'SET_STAGE':
      return { ...state, currentStage: action.payload };

    case 'SET_STAGE1_RESPONSES':
      return { ...state, stage1Responses: action.payload };

    case 'UPDATE_STAGE1_RESPONSE':
      return {
        ...state,
        stage1Responses: state.stage1Responses.map((r) =>
          r.model === action.payload.modelId
            ? { ...r, ...action.payload.response }
            : r
        ),
      };

    case 'SET_STAGE2_EVALUATIONS':
      return { ...state, stage2Evaluations: action.payload };

    case 'UPDATE_STAGE2_EVALUATION':
      return {
        ...state,
        stage2Evaluations: state.stage2Evaluations.map((e) =>
          e.model === action.payload.modelId
            ? { ...e, ...action.payload.evaluation }
            : e
        ),
      };

    case 'SET_STAGE3_RESPONSE':
      return { ...state, stage3Response: action.payload };

    case 'UPDATE_STAGE3_RESPONSE':
      return {
        ...state,
        stage3Response: state.stage3Response
          ? { ...state.stage3Response, ...action.payload }
          : null,
      };

    case 'SET_LABEL_TO_MODEL':
      return { ...state, labelToModel: action.payload };

    case 'SET_AGGREGATE_RANKINGS':
      return { ...state, aggregateRankings: action.payload };

    case 'SAVE_RESULT':
      return {
        ...state,
        results: [action.payload, ...state.results],
      };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'RESET_COUNCIL':
      return {
        ...state,
        query: '',
        currentStage: 'idle',
        stage1Responses: [],
        stage2Evaluations: [],
        stage3Response: null,
        labelToModel: {},
        aggregateRankings: [],
        error: null,
      };

    default:
      return state;
  }
}

interface CouncilContextType {
  state: CouncilState;
  dispatch: React.Dispatch<CouncilAction>;
}

const CouncilContext = createContext<CouncilContextType | undefined>(undefined);

export function CouncilProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(councilReducer, initialState);

  return (
    <CouncilContext.Provider value={{ state, dispatch }}>
      {children}
    </CouncilContext.Provider>
  );
}

export function useCouncil() {
  const context = useContext(CouncilContext);
  if (context === undefined) {
    throw new Error('useCouncil must be used within a CouncilProvider');
  }
  return context;
}
