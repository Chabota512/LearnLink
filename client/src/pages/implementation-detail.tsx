import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, Code2, MessageSquare, ChevronDown, ChevronUp, Send, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatSession, ChatMessage } from "@shared/schema";

interface Implementation {
  id: number;
  conceptId: number;
  projectName: string;
  tool: string;
  language: string;
  code: string;
  pseudocode: string;
  flowDiagram: string;
  instructions: string;
}

export default function ImplementationDetail() {
  const [, params] = useRoute("/implementation/:id");
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [showConversionOptions, setShowConversionOptions] = useState(false);
  const queryClient = useQueryClient();

  const implementationId = params?.id ? parseInt(params.id) : null;

  const { data: chatSession } = useQuery<ChatSession | null>({
    queryKey: implementationId ? [`/api/implementations/${implementationId}/chat-session`] : [],
    enabled: !!implementationId,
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

  const mockImplementation: Implementation = {
    id: implementationId || 1,
    conceptId: 1,
    projectName: "Spring Damping Simulation",
    tool: "MATLAB/Simulink",
    language: "MATLAB",
    code: `% Spring-Mass-Damper System Simulation
% Parameters
m = 1;      % mass (kg)
k = 10;     % spring constant (N/m)
c = 2;      % damping coefficient (N·s/m)

% Time vector
t = 0:0.01:10;

% Initial conditions
x0 = 1;     % initial position
v0 = 0;     % initial velocity

% Calculate natural frequency and damping ratio
wn = sqrt(k/m);
zeta = c/(2*sqrt(m*k));

% Solve differential equation
[t, x] = ode45(@(t,x) [x(2); -(k/m)*x(1) - (c/m)*x(2)], t, [x0; v0]);

% Plot results
figure;
plot(t, x(:,1), 'LineWidth', 2);
xlabel('Time (s)');
ylabel('Position (m)');
title('Spring-Mass-Damper Response');
grid on;`,
    pseudocode: `ALGORITHM SpringDampingSimulation
INPUT: mass m, spring_constant k, damping_coefficient c
OUTPUT: position vs time plot

1. INITIALIZE parameters
   - Set mass, spring constant, damping coefficient
   - Define time range [0, 10] seconds
   
2. CALCULATE system properties
   - natural_frequency = sqrt(k / m)
   - damping_ratio = c / (2 * sqrt(m * k))
   
3. SET initial conditions
   - position = 1 meter
   - velocity = 0 m/s
   
4. SOLVE differential equation
   - Define state equations:
     dx/dt = velocity
     dv/dt = -(k/m)*position - (c/m)*velocity
   - Use numerical solver (ODE45)
   
5. VISUALIZE results
   - Plot position vs time
   - Add labels and grid
   
END ALGORITHM`,
    flowDiagram: `┌─────────────────────────┐
│   Start Simulation      │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Input Parameters       │
│  - mass (m)             │
│  - spring const (k)     │
│  - damping coeff (c)    │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Calculate Properties   │
│  - Natural frequency    │
│  - Damping ratio        │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Set Initial State      │
│  - Position x₀ = 1m     │
│  - Velocity v₀ = 0      │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Numerical Integration  │
│  (ODE Solver)           │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Generate Plot          │
│  Position vs Time       │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│   Display Results       │
└─────────────────────────┘`,
    instructions: `Step-by-Step Instructions:

1. Setup MATLAB Environment
   - Open MATLAB on your computer
   - Create a new script file (.m extension)
   - Save it as "spring_damping_sim.m"

2. Copy and Paste the Code
   - Copy the provided MATLAB code
   - Paste it into your script file
   - Review the parameters to understand each variable

3. Understand the Parameters
   - m: Mass of the object (1 kg by default)
   - k: Spring constant (10 N/m by default)
   - c: Damping coefficient (2 N·s/m by default)
   - Try changing these values to see different behaviors

4. Run the Simulation
   - Click the "Run" button in MATLAB
   - Or press F5 on your keyboard
   - Or type the filename in the command window

5. Interpret the Results
   - Observe how the system oscillates
   - Notice how damping affects the amplitude
   - Underdamped: oscillates before settling
   - Critically damped: settles quickly without oscillation
   - Overdamped: slowly returns to equilibrium

6. Experiment with Different Values
   - Try c = 0 (no damping) - continuous oscillation
   - Try c = 6.32 (critical damping) - fastest settling
   - Try c = 10 (overdamping) - slow return

7. Real-World Applications
   - Car suspension systems
   - Building earthquake resistance
   - Mechanical vibration control`,
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsLoading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  const handleDownload = () => {
    const blob = new Blob([mockImplementation.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mockImplementation.projectName.toLowerCase().replace(/\s+/g, "_")}.m`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/chat-sessions", {
        type: "project_support",
        projectId: implementationId,
        tags: ["implementation", "support"],
        isCollapsed: false,
      });
      return await res.json();
    },
    onSuccess: (newSession: ChatSession) => {
      setSessionId(newSession.id);
      if (implementationId) {
        queryClient.invalidateQueries({ queryKey: [`/api/implementations/${implementationId}/chat-session`] });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      let currentSessionId = sessionId;
      
      if (!currentSessionId) {
        const session = await createSessionMutation.mutateAsync();
        currentSessionId = session.id;
      }

      const userMsgRes = await apiRequest("POST", `/api/chat-sessions/${currentSessionId}/messages`, {
        role: "user",
        content: message,
      });
      await userMsgRes.json();

      const conversationHistory = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));
      const projectContext = `Project: ${mockImplementation.projectName}\nTool: ${mockImplementation.tool}\nCode:\n${mockImplementation.code}`;

      const aiRes = await apiRequest("POST", "/api/ai/chat-response", {
        userMessage: message,
        conversationHistory,
        conceptContext: projectContext,
      });
      const { response } = await aiRes.json();

      const aiMsgRes = await apiRequest("POST", `/api/chat-sessions/${currentSessionId}/messages`, {
        role: "assistant",
        content: response,
      });
      await aiMsgRes.json();

      return { sessionId: currentSessionId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/chat-sessions/${data.sessionId}/messages`] });
      setUserMessage("");
    },
  });

  const handleSendMessage = () => {
    if (!userMessage.trim()) return;
    sendMessageMutation.mutate(userMessage);
  };

  const handleConvertTo = (language: string) => {
    const conversionMessage = `Convert this to ${language}`;
    setUserMessage(conversionMessage);
    setTimeout(() => handleSendMessage(), 100);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="py-6">
          <div className="flex items-center gap-3 mb-8">
            <Code2 className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-2xl font-semibold">Generating Your Project...</h1>
              <p className="text-sm text-muted-foreground">Creating simulation code and documentation</p>
            </div>
          </div>

          <div className="space-y-4">
            <Progress value={progress} className="w-full" data-testid="progress-generation" />
            <p className="text-sm text-muted-foreground">
              {progress < 40 && "Analyzing concept..."}
              {progress >= 40 && progress < 70 && "Generating code..."}
              {progress >= 70 && progress < 100 && "Creating documentation..."}
              {progress === 100 && "Complete!"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="py-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-6"
          data-testid="button-back-to-dashboard"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <div className="flex items-start gap-3">
            <Code2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h1 className="text-2xl font-semibold mb-1">{mockImplementation.projectName}</h1>
              <p className="text-sm text-muted-foreground">
                {mockImplementation.tool} | {mockImplementation.language}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            data-testid="button-download"
          >
            <Download className="h-4 w-4 mr-2" />
            Download Code
          </Button>
        </div>

        <Tabs defaultValue="code" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="code" data-testid="tab-code">Code</TabsTrigger>
            <TabsTrigger value="pseudocode" data-testid="tab-pseudocode">Pseudocode</TabsTrigger>
            <TabsTrigger value="flow" data-testid="tab-flow">Flow</TabsTrigger>
            <TabsTrigger value="instructions" data-testid="tab-instructions">Instructions</TabsTrigger>
          </TabsList>

          <TabsContent value="code" className="mt-4">
            <div className="border rounded-md bg-muted/50">
              <pre className="p-4 overflow-x-auto">
                <code className="text-sm font-mono">{mockImplementation.code}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="pseudocode" className="mt-4">
            <div className="border rounded-md bg-muted/50">
              <pre className="p-4 overflow-x-auto">
                <code className="text-sm font-mono">{mockImplementation.pseudocode}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="flow" className="mt-4">
            <div className="border rounded-md bg-muted/50">
              <pre className="p-4 overflow-x-auto">
                <code className="text-sm font-mono">{mockImplementation.flowDiagram}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="instructions" className="mt-4">
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-line text-sm leading-relaxed">
                {mockImplementation.instructions}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="border-t mt-8 pt-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Questions about this project?</h2>
          </div>

          {chatOpen && messages.length > 0 && (
            <div className="mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setChatCollapsed(!chatCollapsed)}
                className="-ml-3"
                data-testid="button-toggle-chat"
              >
                {chatCollapsed ? (
                  <>
                    <ChevronDown className="mr-2 h-4 w-4" />
                    Show Conversation
                  </>
                ) : (
                  <>
                    <ChevronUp className="mr-2 h-4 w-4" />
                    Hide Conversation
                  </>
                )}
              </Button>
            </div>
          )}

          {chatOpen && !chatCollapsed && messages.length > 0 && (
            <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-line",
                      msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                    )}
                    data-testid={`support-message-${index}`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!showConversionOptions ? (
            <div className="space-y-3">
              <div className="flex gap-2 items-end">
                <div className="flex-1 border-b-2 border-border focus-within:border-primary transition-colors">
                  <textarea
                    placeholder={chatOpen ? "Ask follow-up..." : "Ask a question about the code..."}
                    value={userMessage}
                    onChange={(e) => {
                      setUserMessage(e.target.value);
                      if (!chatOpen) setChatOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="w-full resize-none bg-transparent border-0 focus:outline-none text-sm p-0 placeholder:text-muted-foreground placeholder:italic min-h-[60px]"
                    data-testid="input-support-chat"
                  />
                </div>
                <Button
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={!userMessage.trim() || sendMessageMutation.isPending}
                  data-testid="button-send-support"
                >
                  {sendMessageMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowConversionOptions(true)}
                data-testid="button-convert-tool"
              >
                Convert to Different Tool
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground mb-3">Convert this project to:</p>
              <div className="flex gap-2 flex-wrap">
                <Badge
                  className="cursor-pointer hover-elevate px-3 py-1.5"
                  onClick={() => handleConvertTo("Python")}
                  data-testid="badge-convert-python"
                >
                  Python (NumPy/SciPy)
                </Badge>
                <Badge
                  className="cursor-pointer hover-elevate px-3 py-1.5"
                  onClick={() => handleConvertTo("JavaScript")}
                  data-testid="badge-convert-javascript"
                >
                  JavaScript (D3.js)
                </Badge>
                <Badge
                  className="cursor-pointer hover-elevate px-3 py-1.5"
                  onClick={() => handleConvertTo("C++")}
                  data-testid="badge-convert-cpp"
                >
                  C++
                </Badge>
                <Badge
                  className="cursor-pointer hover-elevate px-3 py-1.5"
                  onClick={() => handleConvertTo("GNU Octave")}
                  data-testid="badge-convert-octave"
                >
                  GNU Octave
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowConversionOptions(false)}
                data-testid="button-cancel-conversion"
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
