import type {
  Model,
  GrazieMessage,
  Stage1Response,
  Stage2Evaluation,
  Stage3Response,
  LabelToModel,
  AggregateRanking,
} from '../types';
import { GrazieService } from './grazie';

export class CouncilService {
  private grazie: GrazieService;

  constructor(grazie: GrazieService) {
    this.grazie = grazie;
  }

  async collectStage1Responses(
    query: string,
    models: Model[],
    onUpdate: (modelId: string, response: Partial<Stage1Response>) => void
  ): Promise<Stage1Response[]> {
    const responses: Stage1Response[] = [];

    // Initialize all responses as loading
    for (const model of models) {
      responses.push({
        model: model.id,
        modelName: model.name,
        response: '',
        loading: true,
      });
      onUpdate(model.id, { loading: true, response: '' });
    }

    // Query all models in parallel
    const promises = models.map(async (model) => {
      const messages: GrazieMessage[] = [
        { type: 'user_message', content: query },
      ];

      try {
        let fullResponse = '';
        for await (const chunk of this.grazie.chatStream(messages, model.id)) {
          if (chunk.type === 'Content' && chunk.content) {
            fullResponse += chunk.content;
            onUpdate(model.id, { response: fullResponse, loading: true });
          }
        }
        onUpdate(model.id, { response: fullResponse, loading: false });
        return {
          model: model.id,
          modelName: model.name,
          response: fullResponse,
          loading: false,
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        onUpdate(model.id, { error: errorMsg, loading: false });
        return {
          model: model.id,
          modelName: model.name,
          response: '',
          error: errorMsg,
          loading: false,
        };
      }
    });

    const results = await Promise.all(promises);
    return results;
  }

  async collectStage2Evaluations(
    query: string,
    stage1Results: Stage1Response[],
    models: Model[],
    onUpdate: (modelId: string, evaluation: Partial<Stage2Evaluation>) => void
  ): Promise<{ evaluations: Stage2Evaluation[]; labelToModel: LabelToModel }> {
    // Create anonymous labels
    const labels = stage1Results.map((_, i) => String.fromCharCode(65 + i));
    const labelToModel: LabelToModel = {};

    stage1Results.forEach((result, i) => {
      labelToModel[`Response ${labels[i]}`] = result.model;
    });

    // Build anonymized responses text
    const anonymizedResponses = stage1Results
      .map((result, i) => `Response ${labels[i]}:\n${result.response}`)
      .join('\n\n---\n\n');

    const evaluationPrompt = `You are evaluating different responses to the following question:

Question: ${query}

Here are the responses from different models (anonymized):

${anonymizedResponses}

Your task:
1. First, evaluate each response individually. For each response, explain what it does well and what it does poorly.
2. Then, at the very end of your response, provide a final ranking.

IMPORTANT: Your final ranking MUST be formatted EXACTLY as follows:
- Start with the line "FINAL RANKING:" (all caps, with colon)
- Then list the responses from best to worst as a numbered list
- Each line should be: number, period, space, then ONLY the response label (e.g., "1. Response A")
- Do not add any other text or explanations in the ranking section

Example of the correct format for your ENTIRE response:

Response A provides good detail on X but misses Y...
Response B is accurate but lacks depth on Z...
Response C offers the most comprehensive answer...

FINAL RANKING:
1. Response C
2. Response A
3. Response B

Now provide your evaluation and ranking:`;

    const evaluations: Stage2Evaluation[] = [];

    // Initialize all evaluations as loading
    for (const model of models) {
      evaluations.push({
        model: model.id,
        modelName: model.name,
        evaluation: '',
        parsedRanking: [],
        loading: true,
      });
      onUpdate(model.id, { loading: true, evaluation: '' });
    }

    // Query all models in parallel for evaluation
    const promises = models.map(async (model) => {
      const messages: GrazieMessage[] = [
        { type: 'user_message', content: evaluationPrompt },
      ];

      try {
        let fullEvaluation = '';
        for await (const chunk of this.grazie.chatStream(messages, model.id)) {
          if (chunk.type === 'Content' && chunk.content) {
            fullEvaluation += chunk.content;
            onUpdate(model.id, { evaluation: fullEvaluation, loading: true });
          }
        }

        const parsedRanking = this.parseRanking(fullEvaluation);
        onUpdate(model.id, { evaluation: fullEvaluation, parsedRanking, loading: false });

        return {
          model: model.id,
          modelName: model.name,
          evaluation: fullEvaluation,
          parsedRanking,
          loading: false,
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        onUpdate(model.id, { error: errorMsg, loading: false });
        return {
          model: model.id,
          modelName: model.name,
          evaluation: '',
          parsedRanking: [],
          error: errorMsg,
          loading: false,
        };
      }
    });

    const results = await Promise.all(promises);
    return { evaluations: results, labelToModel };
  }

  private parseRanking(text: string): string[] {
    const ranking: string[] = [];

    // Try to find FINAL RANKING section
    const rankingMatch = text.match(/FINAL RANKING:?\s*([\s\S]*?)$/i);
    if (rankingMatch) {
      const rankingSection = rankingMatch[1];
      const lineMatches = rankingSection.matchAll(/\d+\.\s*Response\s+([A-Z])/gi);
      for (const match of lineMatches) {
        ranking.push(`Response ${match[1].toUpperCase()}`);
      }
    }

    // Fallback: extract any "Response X" patterns in order
    if (ranking.length === 0) {
      const allMatches = text.matchAll(/Response\s+([A-Z])/gi);
      const seen = new Set<string>();
      for (const match of allMatches) {
        const label = `Response ${match[1].toUpperCase()}`;
        if (!seen.has(label)) {
          seen.add(label);
          ranking.push(label);
        }
      }
    }

    return ranking;
  }

  calculateAggregateRankings(
    evaluations: Stage2Evaluation[],
    labelToModel: LabelToModel
  ): AggregateRanking[] {
    const modelPositions: Record<string, number[]> = {};

    for (const evaluation of evaluations) {
      if (evaluation.error || !evaluation.parsedRanking.length) continue;

      evaluation.parsedRanking.forEach((label, position) => {
        const modelId = labelToModel[label];
        if (modelId) {
          if (!modelPositions[modelId]) {
            modelPositions[modelId] = [];
          }
          modelPositions[modelId].push(position + 1);
        }
      });
    }

    const rankings: AggregateRanking[] = [];
    for (const [modelId, positions] of Object.entries(modelPositions)) {
      const averageRank = positions.reduce((a, b) => a + b, 0) / positions.length;
      const modelName = Object.entries(labelToModel).find(([_, id]) => id === modelId)?.[0] || modelId;

      rankings.push({
        model: modelId,
        modelName,
        averageRank,
        rankingsCount: positions.length,
      });
    }

    // Sort by average rank (lower is better)
    rankings.sort((a, b) => a.averageRank - b.averageRank);
    return rankings;
  }

  async generateStage3Response(
    query: string,
    stage1Results: Stage1Response[],
    stage2Results: Stage2Evaluation[],
    chairman: Model,
    onUpdate: (response: Partial<Stage3Response>) => void
  ): Promise<Stage3Response> {
    // Build context for chairman
    const stage1Context = stage1Results
      .map((r) => `Model: ${r.modelName}\nResponse: ${r.response}`)
      .join('\n\n---\n\n');

    const stage2Context = stage2Results
      .filter((e) => !e.error)
      .map((e) => `Model: ${e.modelName}\nEvaluation: ${e.evaluation}`)
      .join('\n\n---\n\n');

    const chairmanPrompt = `You are the Chairman of an LLM Council. Multiple AI models have provided responses to a user's question, and then evaluated and ranked each other's responses.

Original Question: ${query}

STAGE 1 - Individual Responses:
${stage1Context}

STAGE 2 - Peer Evaluations:
${stage2Context}

Your task as Chairman is to synthesize all of this information into a single, comprehensive, accurate answer to the user's original question. Consider:
- The individual responses and their unique insights
- The peer evaluations and what they reveal about response quality
- Any patterns of agreement or disagreement among the council members
- The strongest arguments and most valuable information from each response

Provide a clear, well-reasoned final answer that represents the council's collective wisdom:`;

    const messages: GrazieMessage[] = [
      { type: 'user_message', content: chairmanPrompt },
    ];

    onUpdate({ loading: true, response: '' });

    try {
      let fullResponse = '';
      for await (const chunk of this.grazie.chatStream(messages, chairman.id)) {
        if (chunk.type === 'Content' && chunk.content) {
          fullResponse += chunk.content;
          onUpdate({ response: fullResponse, loading: true });
        }
      }

      onUpdate({ response: fullResponse, loading: false });
      return {
        model: chairman.id,
        modelName: chairman.name,
        response: fullResponse,
        loading: false,
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      onUpdate({ error: errorMsg, loading: false });
      return {
        model: chairman.id,
        modelName: chairman.name,
        response: '',
        error: errorMsg,
        loading: false,
      };
    }
  }
}
