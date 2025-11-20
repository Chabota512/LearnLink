import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { VoiceInput } from "./voice-input";
import { useDebounce } from "@/hooks/use-debounce";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Concept } from "@shared/schema";

export function ConceptInput() {
  const [concept, setConcept] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [inlinePrompt, setInlinePrompt] = useState("");
  const [dismissedPrompts, setDismissedPrompts] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const debouncedConcept = useDebounce(concept, 3000);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const generatePromptMutation = useMutation({
    mutationFn: async (userInput: string) => {
      const res = await apiRequest("POST", "/api/ai/inline-prompt", {
        userInput,
        previousPrompts: dismissedPrompts,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setInlinePrompt(data.prompt);
    },
  });

  const submitConceptMutation = useMutation({
    mutationFn: async (userInput: string) => {
      const res = await apiRequest("POST", "/api/ai/generate-5wh", { userInput });
      const fiveWH = await res.json();
      
      const conceptData = {
        ...fiveWH,
        tags: [],
        isFavorite: false,
      };
      
      const createRes = await apiRequest("POST", "/api/concepts", conceptData);
      return await createRes.json();
    },
    onSuccess: (newConcept: Concept) => {
      queryClient.invalidateQueries({ queryKey: ["/api/concepts"] });
      toast({
        title: "Concept created!",
        description: `"${newConcept.title}" has been added to your knowledge base.`,
      });
      setConcept("");
      setInlinePrompt("");
      setDismissedPrompts([]);
      setIsFocused(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create concept. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (debouncedConcept && !isTyping && isFocused && concept.trim().length > 20) {
      generatePromptMutation.mutate(debouncedConcept);
    } else {
      setInlinePrompt("");
    }
  }, [debouncedConcept, isTyping, isFocused]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && inlinePrompt) {
        e.preventDefault();
        setDismissedPrompts((prev) => [...prev, inlinePrompt]);
        setInlinePrompt("");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [inlinePrompt]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setConcept(e.target.value);
    setIsTyping(true);
    setInlinePrompt("");
    
    setTimeout(() => setIsTyping(false), 300);
  };

  const handleSubmit = () => {
    if (!concept.trim()) return;
    submitConceptMutation.mutate(concept);
  };

  const handleVoiceTranscript = (text: string) => {
    setConcept((prev) => (prev + " " + text).trim());
    setIsFocused(true);
  };

  return (
    <div className="py-6">
      <div className="space-y-1 mb-4">
        <h2 className="text-lg font-semibold">What did you learn today?</h2>
        <p className="text-sm text-muted-foreground">
          Share a concept and discover the real-world problems it solves
        </p>
      </div>

      <div className="space-y-3">
        <div
          className={`border-b-2 transition-colors ${
            isFocused ? "border-primary" : "border-border"
          }`}
        >
          <div className="relative">
            <textarea
              ref={textareaRef}
              placeholder="e.g., Newton's Third Law of Motion..."
              value={concept}
              onChange={handleInputChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => !concept && setIsFocused(false)}
              className="w-full min-h-[120px] resize-none bg-transparent border-0 focus:outline-none text-base p-0 placeholder:text-muted-foreground"
              data-testid="input-concept"
            />
            {inlinePrompt && !isTyping && (
              <div className="text-muted-foreground/60 italic text-sm mt-1" data-testid="inline-prompt">
                {inlinePrompt}
              </div>
            )}
          </div>
        </div>

        {(isFocused || concept) && (
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <VoiceInput onTranscript={handleVoiceTranscript} />
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setConcept("");
                  setInlinePrompt("");
                  setDismissedPrompts([]);
                  setIsFocused(false);
                }}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!concept.trim() || submitConceptMutation.isPending}
                data-testid="button-explore"
              >
                {submitConceptMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Submit"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
