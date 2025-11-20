import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

export function KnowledgeInput() {
  const [concept, setConcept] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = () => {
    if (!concept.trim()) return;
    setIsProcessing(true);
    console.log("Processing concept:", concept);
    setTimeout(() => {
      setIsProcessing(false);
      setConcept("");
    }, 2000);
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">What did you learn today?</h2>
            <p className="text-sm text-muted-foreground">
              Share a concept or knowledge you're curious about, and I'll help you understand its real-world applications.
            </p>
          </div>
          <Textarea
            placeholder="E.g., I learned about Newton's Third Law of Motion in physics class..."
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            className="min-h-[200px] resize-none"
            data-testid="input-concept"
          />
          <Button
            onClick={handleSubmit}
            disabled={!concept.trim() || isProcessing}
            className="w-full"
            data-testid="button-submit-concept"
          >
            {isProcessing ? (
              <>
                <div className="animate-pulse">Processing...</div>
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Explore with AI
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
