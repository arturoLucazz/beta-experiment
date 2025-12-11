import { createScorer } from "@mastra/core/evals";
import { createAgentTestRun, createTestMessage } from "@mastra/evals/scorers/utils";
import { mastra } from "../../src/mastra";

/**
 * Created to see if run.start make "Test Scorer" to show in UI
 * 
 * Mastra Studio: Didn't work.
 */
async function run() {
  const weatherWorkflow = mastra.getWorkflow('weatherWorkflow');

  const scorer = createScorer({
    id: 'test-scorer',
    name: 'Test Scorer',
    description: 'Test Scorer',
    type: 'agent',
    judge: {  
      model: 'openai/gpt-4o',
      instructions: 'Test Scorer',
    },
  })
  .generateScore(({ results }) => {
    return 0.999999;
  })
  .generateReason(({ results }) => {
    return 'Test Scorer';
  });

  const run = await weatherWorkflow.createRun();
  const result = await run.start({
    inputData: {
      city: 'New York',
    },
  }) as any

  console.log("result >>", result);

  const testRun = createAgentTestRun({
    inputMessages: [
      createTestMessage('user', 'What\'s the weather in New York?'),
    ],
    outputMessages: [
      createTestMessage('assistant', result.result.activities),
    ],
  })

  const scorerResult = await scorer.run({
    input: testRun.input,
    output: testRun.output,
  })

  console.log("scorerResult >>", scorerResult);
  await mastra.shutdown();

  
}

run().then(() => {
  console.log("success");
}).catch((error) => {
  console.error("error", error);
});