import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import { 
  concepts,
  chatSessions,
  chatMessages,
  implementations,
  trends,
  type Concept, 
  type InsertConcept,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  type Implementation,
  type InsertImplementation,
  type Trend,
  type InsertTrend
} from "@shared/schema";

export interface IStorage {
  // Concepts
  getConcepts(): Promise<Concept[]>;
  getConceptById(id: number): Promise<Concept | undefined>;
  createConcept(concept: InsertConcept): Promise<Concept>;
  updateConcept(id: number, concept: Partial<InsertConcept>): Promise<Concept | undefined>;
  deleteConcept(id: number): Promise<boolean>;
  
  // Chat Sessions
  getChatSessions(): Promise<ChatSession[]>;
  getChatSessionById(id: number): Promise<ChatSession | undefined>;
  getChatSessionByConceptId(conceptId: number): Promise<ChatSession | undefined>;
  getChatSessionByProjectId(projectId: number): Promise<ChatSession | undefined>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: number, session: Partial<InsertChatSession>): Promise<ChatSession | undefined>;
  deleteChatSession(id: number): Promise<boolean>;
  
  // Chat Messages
  getChatMessagesBySessionId(sessionId: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Implementations
  getImplementations(): Promise<Implementation[]>;
  getImplementationById(id: number): Promise<Implementation | undefined>;
  getImplementationsByConceptId(conceptId: number): Promise<Implementation[]>;
  createImplementation(implementation: InsertImplementation): Promise<Implementation>;
  updateImplementation(id: number, implementation: Partial<InsertImplementation>): Promise<Implementation | undefined>;
  deleteImplementation(id: number): Promise<boolean>;
  
  // Trends
  getTrends(): Promise<Trend[]>;
  getTrendById(id: number): Promise<Trend | undefined>;
  getTrendsByCategory(category: string): Promise<Trend[]>;
  createTrend(trend: InsertTrend): Promise<Trend>;
  updateTrend(id: number, trend: Partial<InsertTrend>): Promise<Trend | undefined>;
  deleteTrend(id: number): Promise<boolean>;
}

export class DbStorage implements IStorage {
  // Concepts
  async getConcepts(): Promise<Concept[]> {
    return await db.select().from(concepts).orderBy(desc(concepts.createdAt));
  }

  async getConceptById(id: number): Promise<Concept | undefined> {
    const result = await db.select().from(concepts).where(eq(concepts.id, id));
    return result[0];
  }

  async createConcept(insertConcept: InsertConcept): Promise<Concept> {
    const result = await db.insert(concepts).values(insertConcept as any).returning();
    return result[0];
  }

  async updateConcept(id: number, updates: Partial<InsertConcept>): Promise<Concept | undefined> {
    const result = await db.update(concepts)
      .set(updates as any)
      .where(eq(concepts.id, id))
      .returning();
    return result[0];
  }

  async deleteConcept(id: number): Promise<boolean> {
    const result = await db.delete(concepts).where(eq(concepts.id, id)).returning();
    return result.length > 0;
  }

  // Chat Sessions
  async getChatSessions(): Promise<ChatSession[]> {
    return await db.select().from(chatSessions).orderBy(desc(chatSessions.lastMessageAt));
  }

  async getChatSessionById(id: number): Promise<ChatSession | undefined> {
    const result = await db.select().from(chatSessions).where(eq(chatSessions.id, id));
    return result[0];
  }

  async getChatSessionByConceptId(conceptId: number): Promise<ChatSession | undefined> {
    const result = await db.select().from(chatSessions)
      .where(eq(chatSessions.conceptId, conceptId));
    return result[0];
  }

  async getChatSessionByProjectId(projectId: number): Promise<ChatSession | undefined> {
    const result = await db.select().from(chatSessions)
      .where(eq(chatSessions.projectId, projectId));
    return result[0];
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const result = await db.insert(chatSessions).values(insertSession as any).returning();
    return result[0];
  }

  async updateChatSession(id: number, updates: Partial<InsertChatSession>): Promise<ChatSession | undefined> {
    const result = await db.update(chatSessions)
      .set({ ...updates, lastMessageAt: new Date() } as any)
      .where(eq(chatSessions.id, id))
      .returning();
    return result[0];
  }

  async deleteChatSession(id: number): Promise<boolean> {
    const result = await db.delete(chatSessions).where(eq(chatSessions.id, id)).returning();
    return result.length > 0;
  }

  // Chat Messages
  async getChatMessagesBySessionId(sessionId: number): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.createdAt);
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const result = await db.insert(chatMessages).values(insertMessage).returning();
    
    // Update session's lastMessageAt
    await db.update(chatSessions)
      .set({ lastMessageAt: new Date() })
      .where(eq(chatSessions.id, insertMessage.sessionId));
    
    return result[0];
  }

  // Implementations
  async getImplementations(): Promise<Implementation[]> {
    return await db.select().from(implementations).orderBy(desc(implementations.createdAt));
  }

  async getImplementationById(id: number): Promise<Implementation | undefined> {
    const result = await db.select().from(implementations).where(eq(implementations.id, id));
    return result[0];
  }

  async getImplementationsByConceptId(conceptId: number): Promise<Implementation[]> {
    return await db.select().from(implementations)
      .where(eq(implementations.conceptId, conceptId))
      .orderBy(desc(implementations.createdAt));
  }

  async createImplementation(insertImplementation: InsertImplementation): Promise<Implementation> {
    const result = await db.insert(implementations).values(insertImplementation as any).returning();
    return result[0];
  }

  async updateImplementation(id: number, updates: Partial<InsertImplementation>): Promise<Implementation | undefined> {
    const result = await db.update(implementations)
      .set(updates as any)
      .where(eq(implementations.id, id))
      .returning();
    return result[0];
  }

  async deleteImplementation(id: number): Promise<boolean> {
    const result = await db.delete(implementations).where(eq(implementations.id, id)).returning();
    return result.length > 0;
  }

  // Trends
  async getTrends(): Promise<Trend[]> {
    return await db.select().from(trends).orderBy(desc(trends.publishedAt));
  }

  async getTrendById(id: number): Promise<Trend | undefined> {
    const result = await db.select().from(trends).where(eq(trends.id, id));
    return result[0];
  }

  async getTrendsByCategory(category: string): Promise<Trend[]> {
    return await db.select().from(trends)
      .where(eq(trends.category, category))
      .orderBy(desc(trends.publishedAt));
  }

  async createTrend(insertTrend: InsertTrend): Promise<Trend> {
    const result = await db.insert(trends).values(insertTrend as any).returning();
    return result[0];
  }

  async updateTrend(id: number, updates: Partial<InsertTrend>): Promise<Trend | undefined> {
    const result = await db.update(trends)
      .set(updates as any)
      .where(eq(trends.id, id))
      .returning();
    return result[0];
  }

  async deleteTrend(id: number): Promise<boolean> {
    const result = await db.delete(trends).where(eq(trends.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DbStorage();
