import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertConceptSchema, 
  insertChatSessionSchema, 
  insertChatMessageSchema,
  insertImplementationSchema,
  insertTrendSchema
} from "@shared/schema";
import { 
  generate5WH, 
  generateInlinePrompt, 
  generateChatResponse, 
  generateTags,
  generateImplementationPreview,
  generateImplementationCode,
  generateTrendContent,
  analyzeKnowledgeGaps,
  generateOpportunityProjects
} from "./ai-service";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Concepts endpoints
  app.get("/api/concepts", async (_req, res) => {
    try {
      const concepts = await storage.getConcepts();
      res.json(concepts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch concepts" });
    }
  });

  app.get("/api/concepts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const concept = await storage.getConceptById(id);
      if (!concept) {
        return res.status(404).json({ message: "Concept not found" });
      }
      res.json(concept);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch concept" });
    }
  });

  app.post("/api/concepts", async (req, res) => {
    try {
      const validated = insertConceptSchema.parse(req.body);
      const concept = await storage.createConcept(validated);
      res.status(201).json(concept);
    } catch (error) {
      console.error("Concept creation error:", error);
      res.status(400).json({ message: "Invalid concept data" });
    }
  });

  app.patch("/api/concepts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const concept = await storage.updateConcept(id, updates);
      if (!concept) {
        return res.status(404).json({ message: "Concept not found" });
      }
      res.json(concept);
    } catch (error) {
      res.status(500).json({ message: "Failed to update concept" });
    }
  });

  app.delete("/api/concepts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteConcept(id);
      if (!success) {
        return res.status(404).json({ message: "Concept not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete concept" });
    }
  });

  // Chat Sessions endpoints
  app.get("/api/chat-sessions", async (_req, res) => {
    try {
      const sessions = await storage.getChatSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });

  app.get("/api/chat-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const session = await storage.getChatSessionById(id);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat session" });
    }
  });

  app.get("/api/concepts/:conceptId/chat-session", async (req, res) => {
    try {
      const conceptId = parseInt(req.params.conceptId);
      const session = await storage.getChatSessionByConceptId(conceptId);
      res.json(session || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat session" });
    }
  });

  app.get("/api/implementations/:implementationId/chat-session", async (req, res) => {
    try {
      const implementationId = parseInt(req.params.implementationId);
      const session = await storage.getChatSessionByProjectId(implementationId);
      res.json(session || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat session" });
    }
  });

  app.post("/api/chat-sessions", async (req, res) => {
    try {
      const validated = insertChatSessionSchema.parse(req.body);
      const session = await storage.createChatSession(validated);
      res.status(201).json(session);
    } catch (error) {
      console.error("Chat session creation error:", error);
      res.status(400).json({ message: "Invalid chat session data" });
    }
  });

  app.patch("/api/chat-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const session = await storage.updateChatSession(id, updates);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to update chat session" });
    }
  });

  app.delete("/api/chat-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteChatSession(id);
      if (!success) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete chat session" });
    }
  });

  // Chat Messages endpoints
  app.get("/api/chat-sessions/:sessionId/messages", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const messages = await storage.getChatMessagesBySessionId(sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/chat-sessions/:sessionId/messages", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const validated = insertChatMessageSchema.parse({
        ...req.body,
        sessionId,
      });
      const message = await storage.createChatMessage(validated);
      res.status(201).json(message);
    } catch (error) {
      console.error("Message creation error:", error);
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  // AI endpoints
  app.post("/api/ai/generate-5wh", async (req, res) => {
    try {
      const { userInput } = req.body;
      if (!userInput) {
        return res.status(400).json({ message: "userInput is required" });
      }
      const result = await generate5WH(userInput);
      res.json(result);
    } catch (error) {
      console.error("5W+H generation error:", error);
      res.status(500).json({ message: "Failed to generate 5W+H" });
    }
  });

  app.post("/api/ai/inline-prompt", async (req, res) => {
    try {
      const { userInput, previousPrompts = [] } = req.body;
      if (!userInput) {
        return res.status(400).json({ message: "userInput is required" });
      }
      const prompt = await generateInlinePrompt(userInput, previousPrompts);
      res.json({ prompt });
    } catch (error) {
      console.error("Inline prompt generation error:", error);
      res.status(500).json({ message: "Failed to generate prompt" });
    }
  });

  app.post("/api/ai/chat-response", async (req, res) => {
    try {
      const { userMessage, conversationHistory = [], conceptContext } = req.body;
      if (!userMessage) {
        return res.status(400).json({ message: "userMessage is required" });
      }
      const response = await generateChatResponse(
        userMessage,
        conversationHistory,
        conceptContext
      );
      res.json({ response });
    } catch (error) {
      console.error("Chat response generation error:", error);
      res.status(500).json({ message: "Failed to generate response" });
    }
  });

  app.post("/api/ai/generate-tags", async (req, res) => {
    try {
      const { conversationContent } = req.body;
      if (!conversationContent) {
        return res.status(400).json({ message: "conversationContent is required" });
      }
      const tags = await generateTags(conversationContent);
      res.json({ tags });
    } catch (error) {
      console.error("Tag generation error:", error);
      res.status(500).json({ message: "Failed to generate tags" });
    }
  });

  // Implementations endpoints
  app.get("/api/implementations", async (_req, res) => {
    try {
      const implementations = await storage.getImplementations();
      res.json(implementations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch implementations" });
    }
  });

  app.get("/api/implementations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const implementation = await storage.getImplementationById(id);
      if (!implementation) {
        return res.status(404).json({ message: "Implementation not found" });
      }
      res.json(implementation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch implementation" });
    }
  });

  app.get("/api/concepts/:conceptId/implementations", async (req, res) => {
    try {
      const conceptId = parseInt(req.params.conceptId);
      const implementations = await storage.getImplementationsByConceptId(conceptId);
      res.json(implementations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch implementations" });
    }
  });

  app.post("/api/implementations/preview", async (req, res) => {
    try {
      const { conceptId, conversationHistory } = req.body;
      if (!conceptId) {
        return res.status(400).json({ message: "conceptId is required" });
      }
      
      const concept = await storage.getConceptById(conceptId);
      if (!concept) {
        return res.status(404).json({ message: "Concept not found" });
      }
      
      const preview = await generateImplementationPreview(concept, conversationHistory || []);
      
      // Persist preview to database with status="preview"
      const implementation = await storage.createImplementation({
        conceptId,
        projectName: preview.projectName,
        type: preview.type,
        tool: preview.tool,
        language: preview.language,
        components: preview.components,
        learningGoals: preview.learningGoals,
        status: "preview"
      });
      
      res.json(implementation);
    } catch (error) {
      console.error("Preview generation error:", error);
      res.status(500).json({ message: "Failed to generate preview" });
    }
  });

  app.post("/api/implementations", async (req, res) => {
    try {
      const validated = insertImplementationSchema.parse(req.body);
      const implementation = await storage.createImplementation(validated);
      res.status(201).json(implementation);
    } catch (error) {
      console.error("Implementation creation error:", error);
      res.status(400).json({ message: "Invalid implementation data" });
    }
  });

  app.post("/api/implementations/:id/generate", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const implementation = await storage.getImplementationById(id);
      if (!implementation) {
        return res.status(404).json({ message: "Implementation not found" });
      }
      
      const concept = await storage.getConceptById(implementation.conceptId);
      if (!concept) {
        return res.status(404).json({ message: "Concept not found" });
      }
      
      const fullCode = await generateImplementationCode(concept, implementation);
      const updated = await storage.updateImplementation(id, {
        code: fullCode.code,
        pseudocode: fullCode.pseudocode,
        flowDiagram: fullCode.flowDiagram,
        instructions: fullCode.instructions,
        status: "complete"
      });
      
      res.json(updated);
    } catch (error) {
      console.error("Implementation generation error:", error);
      res.status(500).json({ message: "Failed to generate implementation" });
    }
  });

  app.patch("/api/implementations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const implementation = await storage.updateImplementation(id, updates);
      if (!implementation) {
        return res.status(404).json({ message: "Implementation not found" });
      }
      res.json(implementation);
    } catch (error) {
      res.status(500).json({ message: "Failed to update implementation" });
    }
  });

  app.delete("/api/implementations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteImplementation(id);
      if (!success) {
        return res.status(404).json({ message: "Implementation not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete implementation" });
    }
  });

  // Trends endpoints
  app.get("/api/trends", async (_req, res) => {
    try {
      const trends = await storage.getTrends();
      res.json(trends);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trends" });
    }
  });

  app.get("/api/trends/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const trend = await storage.getTrendById(id);
      if (!trend) {
        return res.status(404).json({ message: "Trend not found" });
      }
      res.json(trend);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trend" });
    }
  });

  app.get("/api/trends/category/:category", async (req, res) => {
    try {
      const category = req.params.category;
      const trends = await storage.getTrendsByCategory(category);
      res.json(trends);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trends" });
    }
  });

  app.post("/api/trends/generate", async (req, res) => {
    try {
      const concepts = await storage.getConcepts();
      if (concepts.length === 0) {
        return res.status(400).json({ message: "No concepts found to generate trends" });
      }
      
      const trendContent = await generateTrendContent(concepts);
      const trend = await storage.createTrend(trendContent);
      res.status(201).json(trend);
    } catch (error) {
      console.error("Trend generation error:", error);
      res.status(500).json({ message: "Failed to generate trend" });
    }
  });

  app.post("/api/trends", async (req, res) => {
    try {
      const validated = insertTrendSchema.parse(req.body);
      const trend = await storage.createTrend(validated);
      res.status(201).json(trend);
    } catch (error) {
      console.error("Trend creation error:", error);
      res.status(400).json({ message: "Invalid trend data" });
    }
  });

  app.patch("/api/trends/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const trend = await storage.updateTrend(id, updates);
      if (!trend) {
        return res.status(404).json({ message: "Trend not found" });
      }
      res.json(trend);
    } catch (error) {
      res.status(500).json({ message: "Failed to update trend" });
    }
  });

  app.delete("/api/trends/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteTrend(id);
      if (!success) {
        return res.status(404).json({ message: "Trend not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete trend" });
    }
  });

  // Insights/Analytics endpoints
  app.get("/api/insights/knowledge-gaps", async (_req, res) => {
    try {
      const concepts = await storage.getConcepts();
      const gaps = await analyzeKnowledgeGaps(concepts);
      res.json(gaps);
    } catch (error) {
      console.error("Knowledge gap analysis error:", error);
      res.status(500).json({ message: "Failed to analyze knowledge gaps" });
    }
  });

  app.get("/api/insights/opportunity-projects", async (_req, res) => {
    try {
      const concepts = await storage.getConcepts();
      const projects = await generateOpportunityProjects(concepts);
      res.json(projects);
    } catch (error) {
      console.error("Opportunity projects generation error:", error);
      res.status(500).json({ message: "Failed to generate opportunity projects" });
    }
  });

  // History/Timeline endpoint
  app.get("/api/history", async (_req, res) => {
    try {
      const concepts = await storage.getConcepts();
      res.json(concepts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  // Voice transcription endpoint with SSE
  app.post("/api/voice/transcribe", async (req, res) => {
    try {
      const { audioData } = req.body;
      
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      const mockTranscripts = [
        "Today I learned about Newton's Third Law of Motion",
        "Forces always come in pairs - action and reaction forces",
        "The concept of photosynthesis converts light energy into chemical energy",
        "Understanding how machine learning algorithms process data patterns",
        "Calculus helps us understand rates of change in real-world systems"
      ];
      
      const randomTranscript = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
      const statusPhases = ["Loading...", "Transcribing...", "Cleaning...", "Done."];
      
      for (const status of statusPhases) {
        res.write('data: ' + JSON.stringify({ status }) + '\n\n');
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      res.write('data: ' + JSON.stringify({ transcript: randomTranscript }) + '\n\n');
      res.end();
    } catch (error) {
      res.write('data: ' + JSON.stringify({ error: "Failed to transcribe audio" }) + '\n\n');
      res.end();
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
