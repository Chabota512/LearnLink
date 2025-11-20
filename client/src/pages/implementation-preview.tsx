import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";

interface ImplementationPreview {
  id: number;
  conceptId: number;
  projectName: string;
  type: string;
  components: string[];
  learningGoals: string[];
}

export default function ImplementationPreview() {
  const [, params] = useRoute("/implementation/preview/:conceptId");
  const [, setLocation] = useLocation();
  const [isGenerating, setIsGenerating] = useState(false);

  const conceptId = params?.conceptId ? parseInt(params.conceptId) : null;

  const mockPreview: ImplementationPreview = {
    id: 1,
    conceptId: conceptId || 1,
    projectName: "Spring Damping Simulation",
    type: "MATLAB/Simulink",
    components: [
      "Mass-spring-damper system model",
      "Damping coefficient controller",
      "Force input generator",
      "Position and velocity plots",
    ],
    learningGoals: [
      "Understand how damping affects oscillation behavior",
      "Learn to model second-order systems in Simulink",
      "Visualize the relationship between damping ratio and system response",
    ],
  };

  const handleGenerateNew = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 1500);
  };

  const handleProceed = () => {
    setLocation(`/implementation/${mockPreview.id}`);
  };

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

        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
            <div>
              <h1 className="text-2xl font-semibold mb-1">Implementation Preview</h1>
              <p className="text-sm text-muted-foreground">
                Based on your conversation, here's what I'll create
              </p>
            </div>
          </div>

          {isGenerating ? (
            <div className="border-l-2 border-primary pl-4 py-6 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <p className="text-sm text-muted-foreground">Generating alternative implementation...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-l-2 border-primary pl-4 py-4">
                <h2 className="text-xl font-semibold mb-1">{mockPreview.projectName}</h2>
                <p className="text-sm text-muted-foreground">{mockPreview.type}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-3">Components</h3>
                <ul className="space-y-2">
                  {mockPreview.components.map((component, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{component}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-3">Learning Goals</h3>
                <ul className="space-y-2">
                  {mockPreview.learningGoals.map((goal, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-3 flex-wrap pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={handleGenerateNew}
                  data-testid="button-generate-new"
                >
                  Generate New Implementation
                </Button>
                <Button
                  onClick={handleProceed}
                  data-testid="button-proceed"
                >
                  Proceed with Implementation →
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
