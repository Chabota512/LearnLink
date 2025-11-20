import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface FiveWHResult {
  title: string;
  category: string;
  problem: string;
  what: string;
  why: string;
  how: string;
  where: string[];
  who: string;
  when: string;
  pseudocode?: string;
}

export async function generate5WH(userInput: string): Promise<FiveWHResult> {
  const systemPrompt = `You are an educational AI that helps learners connect concepts to real-world problems.
Analyze the user's learning input and extract a comprehensive 5W+H breakdown.

Focus on:
- WHAT: Core concept explanation
- WHY: Real-world importance and relevance
- HOW: Mechanism, process, or implementation
- WHERE: Specific real-world applications (list 3-5 concrete examples)
- WHO: People or professions who use this
- WHEN: Historical context or timeline
- PSEUDOCODE: Only if it's a technical/programming concept

Also identify:
- TITLE: Short, clear title for the concept
- CATEGORY: Subject area (Physics, Biology, Math, CS, etc.)
- PROBLEM: What real-world problem does this solve?

Return valid JSON in this exact format:
{
  "title": "Concept Name",
  "category": "Subject",
  "problem": "What problem does this solve?",
  "what": "Core explanation",
  "why": "Why it matters",
  "how": "How it works",
  "where": ["Application 1", "Application 2", "Application 3"],
  "who": "Who uses this",
  "when": "Historical context",
  "pseudocode": "Optional pseudocode if technical"
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          category: { type: "string" },
          problem: { type: "string" },
          what: { type: "string" },
          why: { type: "string" },
          how: { type: "string" },
          where: {
            type: "array",
            items: { type: "string" },
          },
          who: { type: "string" },
          when: { type: "string" },
          pseudocode: { type: "string" },
        },
        required: [
          "title",
          "category",
          "problem",
          "what",
          "why",
          "how",
          "where",
          "who",
          "when",
        ],
      },
    },
    contents: userInput,
  });

  const rawJson = response.text;
  if (!rawJson) {
    throw new Error("Empty response from AI");
  }

  const result = JSON.parse(rawJson);
  return result;
}

export async function generateInlinePrompt(
  userInput: string,
  previousPrompts: string[]
): Promise<string> {
  const systemPrompt = `You are an educational AI that helps users elaborate on what they learned.
Your role is to ask for MORE CLARITY about what they learned, NOT examples or applications.

Rules:
- Ask questions that encourage deeper explanation of the concept
- Focus on: "Tell me more...", "What specific aspects...", "Can you elaborate..."
- NEVER ask for examples, applications, or problem-solving
- NEVER ask "how would you use this?"
- Keep questions concise and conversational
- Consider what the user has already said

Previous prompts you've shown: ${previousPrompts.join(", ")}

Generate a NEW clarifying question based on their current input.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
    },
    contents: `User's current input: "${userInput}"\n\nGenerate a brief clarifying question (one sentence, italic-friendly).`,
  });

  return response.text || "Tell me more about what you learned.";
}

export async function generateChatResponse(
  userMessage: string,
  conversationHistory: { role: string; content: string }[],
  conceptContext?: string
): Promise<string> {
  const systemPrompt = `You are an educational AI companion helping learners understand concepts deeply.
Your role is to provide clear, helpful explanations that connect concepts to real-world problems.

${conceptContext ? `Context about the concept being discussed: ${conceptContext}` : ""}

Guidelines:
- Be concise but thorough
- Use analogies and real-world examples
- Connect abstract concepts to practical applications
- Encourage critical thinking
- Keep responses focused and relevant`;

  const messages = conversationHistory
    .map((msg) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`)
    .join("\n");

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
    },
    contents: `${messages}\n\nUser: ${userMessage}\n\nProvide a helpful response:`,
  });

  return response.text || "I apologize, but I'm having trouble responding right now.";
}

export async function generateTags(conversationContent: string): Promise<string[]> {
  const systemPrompt = `You are an AI that generates relevant tags for educational conversations.
Generate 3-5 concise, relevant tags that categorize this conversation.

Tags should be:
- Single words or short phrases
- Lowercase
- Related to topics, concepts, or themes discussed
- Useful for searching and organizing

Return valid JSON array of strings.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "array",
        items: { type: "string" },
      },
    },
    contents: conversationContent,
  });

  const rawJson = response.text;
  if (!rawJson) {
    return ["general"];
  }

  const tags = JSON.parse(rawJson);
  return Array.isArray(tags) ? tags : ["general"];
}

export interface ImplementationPreview {
  projectName: string;
  type: string;
  tool: string;
  language: string;
  components: string[];
  learningGoals: string[];
}

export async function generateImplementationPreview(
  concept: any,
  conversationHistory: { role: string; content: string }[]
): Promise<ImplementationPreview> {
  const systemPrompt = `You are an educational AI that generates project implementation previews.
Based on the concept and conversation context, create a lightweight preview of what you'll build.

The preview should include:
- Project name (clear and descriptive)
- Type (Simulation, Script, Application, Lab, etc.)
- Tool/Platform (MATLAB, Python, JavaScript, etc.)
- Programming language
- Components (3-5 key parts of the implementation)
- Learning goals (2-3 educational objectives)

Choose appropriate tools based on the concept domain:
- Physics/Engineering: MATLAB, Python with NumPy/SciPy
- Data Science: Python with Pandas/Matplotlib
- Web: JavaScript/TypeScript
- General Programming: Python, Java, C++

Return valid JSON.`;

  const contextMessage = `Concept: ${concept.title}
Category: ${concept.category}
What: ${concept.what}
How: ${concept.how}

Recent conversation: ${conversationHistory.map(m => `${m.role}: ${m.content}`).join('\n')}

Generate an implementation preview.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          projectName: { type: "string" },
          type: { type: "string" },
          tool: { type: "string" },
          language: { type: "string" },
          components: {
            type: "array",
            items: { type: "string" },
          },
          learningGoals: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["projectName", "type", "tool", "language", "components", "learningGoals"],
      },
    },
    contents: contextMessage,
  });

  const rawJson = response.text;
  if (!rawJson) {
    throw new Error("Empty response from AI");
  }

  return JSON.parse(rawJson);
}

export interface FullImplementation {
  code: string;
  pseudocode: string;
  flowDiagram: string;
  instructions: string;
}

export async function generateImplementationCode(
  concept: any,
  preview: any
): Promise<FullImplementation> {
  const systemPrompt = `You are an educational AI that generates complete, working code implementations.
Generate production-quality code with detailed comments and instructions.

Include:
- Complete working code (properly formatted and commented)
- Detailed pseudocode breakdown
- Flow diagram description (text representation)
- Step-by-step usage instructions

Make the code educational - explain WHY things work, not just HOW.`;

  const contextMessage = `Concept: ${concept.title}
Category: ${concept.category}
What: ${concept.what}
How: ${concept.how}

Project: ${preview.projectName}
Language: ${preview.language}
Tool: ${preview.tool}
Components: ${preview.components.join(', ')}

Generate complete implementation code, pseudocode, flow diagram, and instructions.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          code: { type: "string" },
          pseudocode: { type: "string" },
          flowDiagram: { type: "string" },
          instructions: { type: "string" },
        },
        required: ["code", "pseudocode", "flowDiagram", "instructions"],
      },
    },
    contents: contextMessage,
  });

  const rawJson = response.text;
  if (!rawJson) {
    throw new Error("Empty response from AI");
  }

  return JSON.parse(rawJson);
}

export interface TrendContent {
  title: string;
  content: string;
  source: string;
  relevanceToUser: string;
  relatedConcepts: string[];
  category: string;
}

export async function generateTrendContent(concepts: any[]): Promise<TrendContent> {
  const systemPrompt = `You are an AI that generates educational trend articles.
Based on the user's learning history, create engaging content about latest developments in their areas of study.

Generate a trend article that:
- Connects to what the user has been learning
- Highlights recent developments or applications
- Explains relevance to their knowledge base
- Is informative and educational

Return valid JSON.`;

  const learningTopics = concepts.map(c => `${c.title} (${c.category})`).join(', ');
  const categories = Array.from(new Set(concepts.map(c => c.category)));
  const primaryCategory = categories[0] || 'General';

  const contextMessage = `User has been learning about: ${learningTopics}

Generate a trend article about recent developments in ${primaryCategory} that relates to their learning.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          content: { type: "string" },
          source: { type: "string" },
          relevanceToUser: { type: "string" },
          relatedConcepts: {
            type: "array",
            items: { type: "string" },
          },
          category: { type: "string" },
        },
        required: ["title", "content", "source", "relevanceToUser", "relatedConcepts", "category"],
      },
    },
    contents: contextMessage,
  });

  const rawJson = response.text;
  if (!rawJson) {
    throw new Error("Empty response from AI");
  }

  return JSON.parse(rawJson);
}

export interface KnowledgeGap {
  area: string;
  missingConcepts: string[];
  suggestedResources: {
    type: string;
    description: string;
  }[];
  importance: string;
}

export async function analyzeKnowledgeGaps(concepts: any[]): Promise<KnowledgeGap[]> {
  if (concepts.length === 0) {
    return [];
  }

  const systemPrompt = `You are an educational AI that identifies knowledge gaps and learning opportunities.
Analyze the user's concepts and identify areas where deeper understanding would be beneficial.

For each gap, provide:
- Area of knowledge with gaps
- Specific missing concepts
- Suggested learning resources
- Why this gap matters

Return JSON array of knowledge gaps.`;

  const learningProfile = concepts.map(c => `${c.title} (${c.category}): ${c.what}`).join('\n');

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "array",
        items: {
          type: "object",
          properties: {
            area: { type: "string" },
            missingConcepts: {
              type: "array",
              items: { type: "string" },
            },
            suggestedResources: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  description: { type: "string" },
                },
              },
            },
            importance: { type: "string" },
          },
        },
      },
    },
    contents: `User's learning profile:\n${learningProfile}\n\nIdentify knowledge gaps and learning opportunities.`,
  });

  const rawJson = response.text;
  if (!rawJson) {
    return [];
  }

  const gaps = JSON.parse(rawJson);
  return Array.isArray(gaps) ? gaps : [];
}

export interface OpportunityProject {
  id: string;
  projectName: string;
  type: string;
  difficulty: string;
  reasons: string[];
  prerequisites: string[];
  estimatedTime: string;
}

export async function generateOpportunityProjects(concepts: any[]): Promise<OpportunityProject[]> {
  if (concepts.length === 0) {
    return [];
  }

  const systemPrompt = `You are an educational AI that recommends personalized learning projects.
Based on the user's knowledge, suggest projects that:
- Build on existing strengths
- Fill knowledge gaps through practice
- Match their learning patterns
- Are achievable and engaging

For each project:
- Generate a unique ID
- Name and type
- Difficulty level (beginner/intermediate/advanced)
- Reasons why it fits the user
- Prerequisites needed
- Estimated time to complete

Return JSON array of 3-5 project recommendations.`;

  const learningProfile = concepts.map(c => `${c.title} (${c.category})`).join(', ');
  const categories = Array.from(new Set(concepts.map(c => c.category)));

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            projectName: { type: "string" },
            type: { type: "string" },
            difficulty: { type: "string" },
            reasons: {
              type: "array",
              items: { type: "string" },
            },
            prerequisites: {
              type: "array",
              items: { type: "string" },
            },
            estimatedTime: { type: "string" },
          },
        },
      },
    },
    contents: `User has learned: ${learningProfile}
Categories: ${categories.join(', ')}

Generate 3-5 personalized project recommendations.`,
  });

  const rawJson = response.text;
  if (!rawJson) {
    return [];
  }

  const projects = JSON.parse(rawJson);
  return Array.isArray(projects) ? projects : [];
}
