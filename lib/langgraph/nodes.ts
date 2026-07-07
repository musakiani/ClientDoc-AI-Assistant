import { GraphState } from './state';
import { generateEmbedding } from '@/lib/embeddings';
import { searchVectors } from '@/lib/qdrant';
import { getGroqClient, GROQ_MODEL } from '@/lib/groq';
import { ISource } from '@/types';

export async function validateInput(state: GraphState): Promise<Partial<GraphState>> {
  if (!state.query?.trim()) {
    return { error: 'Query cannot be empty.' };
  }
  if (!state.clientId) {
    return { error: 'Client must be selected.' };
  }
  return {};
}

export async function understandQuery(state: GraphState): Promise<Partial<GraphState>> {
  if (state.error) return {};

  const query = state.query.toLowerCase();
  let intent = 'general_question';

  if (query.includes('requirement') || query.includes('spec')) intent = 'requirement_summary';
  else if (query.includes('development plan') || query.includes('dev plan')) intent = 'development_plan';
  else if (query.includes('task') || query.includes('todo')) intent = 'task_list';
  else if (query.includes('suggest') || query.includes('recommend')) intent = 'suggestions';
  else if (query.includes('risk')) intent = 'risk_analysis';
  else if (query.includes('timeline') || query.includes('schedule')) intent = 'timeline_estimate';
  else if (query.includes('tech stack') || query.includes('technology')) intent = 'tech_stack_recommendation';

  return { intent };
}

export async function retrieveContext(state: GraphState): Promise<Partial<GraphState>> {
  if (state.error) return {};

  try {
    const queryEmbedding = await generateEmbedding(state.query);
    const results = await searchVectors(queryEmbedding, state.clientId, 5);

    const retrievedChunks = results.map((r) => ({
      score: r.score,
      text: r.payload.text,
      source: {
        documentId: r.payload.documentId,
        documentTitle: r.payload.documentTitle,
        chunkIndex: r.payload.chunkIndex,
        text: r.payload.text,
        sourceFilename: r.payload.sourceFilename,
      } as ISource,
    }));

    return { retrievedChunks };
  } catch (err) {
    return { error: `Failed to retrieve context: ${err}` };
  }
}

export async function gradeContext(state: GraphState): Promise<Partial<GraphState>> {
  if (state.error) return {};

  const chunks = state.retrievedChunks || [];
  if (chunks.length === 0) {
    return { context: '', sources: [] };
  }

  const relevantChunks = chunks.filter((c) => c.score > 0.3);
  const context = relevantChunks.map((c) => c.text).join('\n\n---\n\n');
  const sources = relevantChunks.map((c) => c.source);

  return { context, sources };
}

export async function generateAnswer(state: GraphState): Promise<Partial<GraphState>> {
  if (state.error) return {};

  const client = getGroqClient();
  const context = state.context || '';
  const intent = state.intent || 'general_question';

  if (!context) {
    return {
      answer: 'I could not find this information in the uploaded client document.',
      sources: [],
    };
  }

  let systemPrompt = `You are ClientDoc AI Assistant. You answer questions using only uploaded client requirement documents. Be accurate, practical, and clear. Do not invent requirements. If the context does not contain the answer, say that the information was not found in the uploaded document.

Client: ${state.clientName}

Retrieved Context:
${context}

Instructions:
- Answer only from the retrieved context.
- If asked for requirements, summarize clearly.
- If asked for a development plan, create a structured plan using the document context.
- If giving suggestions, label them as "[AI Suggestion]".
- Include missing information when needed.
- Keep the response professional and developer-friendly.`;

  if (intent === 'development_plan') {
    systemPrompt += '\n\nFormat your response with sections:\n1. Confirmed Requirements\n2. Suggested Implementation\n3. Technical Steps\n4. Missing Information/Questions for Client';
  } else if (intent === 'task_list') {
    systemPrompt += '\n\nFormat your response as a numbered task list with priorities.';
  }

  try {
    const response = await client.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: state.query },
      ],
      temperature: 0.3,
      max_tokens: 2048,
    });

    const answer = response.choices[0]?.message?.content || 'Unable to generate a response.';
    return { answer };
  } catch (err) {
    return { error: `Failed to generate answer: ${err}` };
  }
}
