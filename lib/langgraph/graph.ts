import { GraphState } from './state';
import { validateInput, understandQuery, retrieveContext, gradeContext, generateAnswer } from './nodes';

export async function runRAGGraph(input: GraphState): Promise<GraphState> {
  let state: GraphState = { ...input };

  // Step 1: Validate Input
  const validation = await validateInput(state);
  state = { ...state, ...validation };
  if (state.error) return state;

  // Step 2: Understand Query
  const understanding = await understandQuery(state);
  state = { ...state, ...understanding };

  // Step 3: Retrieve Context
  const retrieval = await retrieveContext(state);
  state = { ...state, ...retrieval };
  if (state.error) return state;

  // Step 4: Grade Context
  const grading = await gradeContext(state);
  state = { ...state, ...grading };

  // Step 5: Generate Answer
  const generation = await generateAnswer(state);
  state = { ...state, ...generation };

  return state;
}
