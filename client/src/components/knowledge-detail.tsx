import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Star, Tag, Send, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ChatSession, ChatMessage, Concept } from "@shared/schema";
import { cn } from "@/lib/utils";
import { KnowledgeGapAnalysis } from "./knowledge-gap-analysis";

interface KnowledgeDetailProps {
  id?: number;
  title: string;
  category: string;
  what: string;
  why: string;
  how: string;
  where: string[];
  who: string;
  when: string;
  problem: string;
  pseudocode?: string;
  timestamp: string;
  tags?: string[];
  isFavorite?: boolean;
}

export function KnowledgeDetail({
  id,
  title,
  category,
  what,
  why,
  how,
  where,
  who,
  problem,
  pseudocode,
  timestamp,
  tags = [],
  isFavorite = false,
}: KnowledgeDetailProps) {
  const [showCode, setShowCode] = useState(false);
  const [favorite, setFavorite] = useState(isFavorite);
  const [chatOpen, setChatOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [inlinePrompt, setInlinePrompt] = useState<string | null>(null);
  const [isPauseDetected, setIsPauseDetected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const queryClient = useQueryClient();

  const { data: chatSession } = useQuery<ChatSession | null>({
    queryKey: id ? [`/api/concepts/${id}/chat-session`] : [],
    enabled: !!id && chatOpen,
  });

  const { data: messages = [] } = useQuery<ChatMessage[]>({
    queryKey: sessionId ? [`/api/chat-sessions/${sessionId}/messages`] : [],
    enabled: !!sessionId,
  });

  useEffect(() => {
    if (chatSession) {
      setSessionId(chatSession.id);
    }
  }, [chatSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
    }

    if (userMessage.trim().length > 3 && chatOpen) {
      setInlinePrompt(null);
      setIsPauseDetected(false);
      
      pauseTimerRef.current = setTimeout(() => {
        setIsPauseDetected(true);
        const suggestions = [
          "Try asking 'Can you explain this in simpler terms?'",
          "Try asking 'What are some real-world examples?'",
          "Try asking 'How does this relate to other concepts?'",
          "Try asking 'Can you break this down step by step?'",
        ];
        const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
        setInlinePrompt(randomSuggestion);
      }, 3000);
    } else {
      setInlinePrompt(null);
      setIsPauseDetected(false);
    }

    return () => {
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }
    };
  }, [userMessage, chatOpen]);

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/chat-sessions", {
        type: "concept_clarification",
        conceptId: id,
        tags: [],
        isCollapsed: false,
      });
      return await res.json();
    },
    onSuccess: (newSession: ChatSession) => {
      setSessionId(newSession.id);
      if (id) {
        queryClient.invalidateQueries({ queryKey: [`/api/concepts/${id}/chat-session`] });
      }
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!sessionId) {
        const session = await createSessionMutation.mutateAsync();
        const currentSessionId = session.id;
        
        const userMsgRes = await apiRequest("POST", `/api/chat-sessions/${currentSessionId}/messages`, {
          role: "user",
          content: message,
        });
        await userMsgRes.json();

        const conceptContext = `Title: ${title}\nWhat: ${what}\nWhy: ${why}\nHow: ${how}`;
        const aiRes = await apiRequest("POST", "/api/ai/chat-response", {
          userMessage: message,
          conversationHistory: [],
          conceptContext,
        });
        const { response } = await aiRes.json();

        const aiMsgRes = await apiRequest("POST", `/api/chat-sessions/${currentSessionId}/messages`, {
          role: "assistant",
          content: response,
        });
        return await aiMsgRes.json();
      } else {
        const userMsgRes = await apiRequest("POST", `/api/chat-sessions/${sessionId}/messages`, {
          role: "user",
          content: message,
        });
        await userMsgRes.json();

        const conversationHistory = messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));
        const conceptContext = `Title: ${title}\nWhat: ${what}\nWhy: ${why}\nHow: ${how}`;
        
        const aiRes = await apiRequest("POST", "/api/ai/chat-response", {
          userMessage: message,
          conversationHistory,
          conceptContext,
        });
        const { response } = await aiRes.json();

        const aiMsgRes = await apiRequest("POST", `/api/chat-sessions/${sessionId}/messages`, {
          role: "assistant",
          content: response,
        });
        return await aiMsgRes.json();
      }
    },
    onSuccess: () => {
      if (sessionId) {
        queryClient.invalidateQueries({ queryKey: [`/api/chat-sessions/${sessionId}/messages`] });
      }
      setUserMessage("");
    },
  });

  const handleSendMessage = () => {
    if (!userMessage.trim()) return;
    sendMessageMutation.mutate(userMessage);
  };

  const handleAskQuestion = () => {
    setChatOpen(true);
    if (messages.length > 0) {
      setCollapsed(true);
    }
  };

  const mockPrerequisites = [
    {
      id: "action-reaction",
      concept: "Understanding Action and Reaction Pairs",
      isCompleted: true,
      importance: "essential" as const,
    },
    {
      id: "net-force",
      concept: "Net Force and Force Decomposition",
      isCompleted: false,
      importance: "essential" as const,
    },
    {
      id: "vector-addition",
      concept: "Vector Addition and Subtraction",
      isCompleted: true,
      importance: "helpful" as const,
    },
    {
      id: "friction",
      concept: "Friction and Normal Forces",
      isCompleted: false,
      importance: "optional" as const,
    },
  ];

  const mockLearningResources = [
    {
      type: "google" as const,
      title: "Search: Newton's Third Law explained",
      url: "https://www.google.com/search?q=newton%27s+third+law+explained",
    },
    {
      type: "youtube" as const,
      title: "Khan Academy: Newton's Third Law",
      url: "https://www.youtube.com/results?search_query=newton+third+law+khan+academy",
    },
    {
      type: "book" as const,
      title: "Physics for Scientists and Engineers",
      url: "https://example.com/physics-textbook",
    },
    {
      type: "course" as const,
      title: "MIT OCW: Classical Mechanics",
      url: "https://ocw.mit.edu/courses/physics/",
    },
  ];

  return (
    <div className="py-6 border-b last:border-b-0">
      <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-xl font-semibold">{title}</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setFavorite(!favorite)}
              data-testid="button-favorite"
            >
              <Star className={`h-4 w-4 ${favorite ? "fill-primary text-primary" : ""}`} />
            </Button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" data-testid={`badge-${category.toLowerCase()}`}>
              {category}
            </Badge>
            {tags.map((tag, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                <Tag className="h-3 w-3 mr-1" />
                {tag}
              </Badge>
            ))}
            <span className="text-xs text-muted-foreground">{timestamp}</span>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <KnowledgeGapAnalysis
          conceptTitle={title}
          prerequisites={mockPrerequisites}
          learningResources={mockLearningResources}
        />
      </div>

      {!collapsed ? (
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              What Problem Does This Solve?
            </h3>
            <p className="text-sm leading-relaxed" data-testid="text-problem">
              {problem}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                What is it?
              </h3>
              <p className="text-sm leading-relaxed" data-testid="text-what">
                {what}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                Why does it matter?
              </h3>
              <p className="text-sm leading-relaxed" data-testid="text-why">
                {why}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              How does it work?
            </h3>
            <p className="text-sm leading-relaxed" data-testid="text-how">
              {how}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              Where is it used?
            </h3>
            <ul className="space-y-1.5">
              {where.map((location, index) => (
                <li key={index} className="flex items-start gap-2 text-sm" data-testid={`text-where-${index}`}>
                  <span className="text-muted-foreground mt-0.5">•</span>
                  <span className="leading-relaxed">{location}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              Who uses this?
            </h3>
            <p className="text-sm leading-relaxed" data-testid="text-who">
              {who}
            </p>
          </div>

          {pseudocode && (
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCode(!showCode)}
                className="-ml-3"
                data-testid="button-toggle-code"
              >
                {showCode ? "Hide" : "Show"} Implementation
                {showCode ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
              </Button>
              {showCode && (
                <div className="border-l-2 border-primary pl-3 mt-2">
                  <pre className="text-xs font-mono leading-relaxed overflow-x-auto" data-testid="text-code">
                    <code>{pseudocode}</code>
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(false)}
            className="-ml-3"
            data-testid="button-expand"
          >
            <ChevronDown className="mr-2 h-4 w-4" />
            Show Details
          </Button>
        </div>
      )}

      {chatOpen && (
        <div className="mt-6 space-y-4">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  )}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex gap-2 items-end">
            <div className="flex-1 border-b-2 border-border focus-within:border-primary transition-colors relative">
              <textarea
                placeholder="Ask follow-up..."
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="w-full resize-none bg-transparent border-0 focus:outline-none text-sm p-0 placeholder:text-muted-foreground placeholder:italic min-h-[60px] relative z-10"
                data-testid="input-chat-message"
              />
              {inlinePrompt && isPauseDetected && (
                <div 
                  className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden"
                  data-testid="inline-prompt-container"
                >
                  <p 
                    className="text-sm text-muted-foreground/40 italic whitespace-pre-wrap pt-0.5"
                    data-testid="inline-prompt"
                  >
                    <span className="invisible">{userMessage}</span>
                    <span className="text-muted-foreground/40 italic">{inlinePrompt}</span>
                  </p>
                </div>
              )}
            </div>
            <Button
              size="icon"
              onClick={handleSendMessage}
              disabled={!userMessage.trim() || sendMessageMutation.isPending}
              data-testid="button-send-message"
            >
              {sendMessageMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      )}

      {!chatOpen && (
        <div className="mt-6 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleAskQuestion}
            data-testid="button-ask-question"
          >
            Ask a Question
          </Button>
        </div>
      )}
    </div>
  );
}
