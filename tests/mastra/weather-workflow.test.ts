import { createScorer, runEvals } from "@mastra/core/evals";
import { describe, expect, it } from 'vitest';
import { weatherAgent } from "../../src/mastra/agents/weather-agent";
import { mastra } from "../../src/mastra";

// https://mastra.ai/docs/v1/evals/running-in-ci#basic-setup

describe('Weather Agent Tests', () => {
  it('should correctly extract locations from queries', async () => {
    const scorer = createScorer({
      id: 'test-scorer-2',
      name: 'Test Scorer',
      description: 'Test Scorer 2',
      type: 'agent',
      judge: {  
        model: 'openai/gpt-4o',
        instructions: 'Test Scorer 2',
      },
    })
    .generateScore(({ results }) => {
      return 1;
    })
    .generateReason(({ results }) => {
      return 'Test Scorer 2: test reason';
    });
  
    const result = await runEvals({
      data: [
        {
          input: 'weather in Berlin',
          groundTruth: { expectedLocation: 'Berlin', expectedCountry: 'DE' }
        },
        {
          input: 'weather in Berlin, Maryland',
          groundTruth: { expectedLocation: 'Berlin', expectedCountry: 'US' }
        },
        {
          input: 'weather in Berlin, Russia',
          groundTruth: { expectedLocation: 'Berlin', expectedCountry: 'RU' }
        },
      ],
      concurrency: 4,
      target: weatherAgent,
      scorers: [scorer]
    });

    console.log("result", result);

    // Assert aggregate score meets threshold
    expect(result.scores['test-scorer-2']).toBe(1);
    expect(result.summary.totalItems).toBe(3);

    await mastra.shutdown();
  });
});