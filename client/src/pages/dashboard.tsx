import { ConceptInput } from "@/components/concept-input";
import { KnowledgeDetail } from "@/components/knowledge-detail";
import { StatItem } from "@/components/stat-item";
import { RotatingTrendHeadline } from "@/components/rotating-trend-headline";
import { useQuery } from "@tanstack/react-query";
import type { Concept } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

interface OpportunityProject {
  id: string;
  title: string;
  summary: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedHours: number;
  skills: string[];
  relatedConceptIds: number[];
  recommendedImplementationId?: string;
}

const mockOpportunityProjects: OpportunityProject[] = [
  {
    id: "proj-1",
    title: "Smart Home Force Logger",
    summary: "Build a sensor system that logs forces acting on everyday objects in your home, applying Newton's Laws to detect motion patterns and predict maintenance needs.",
    difficulty: "intermediate",
    estimatedHours: 8,
    skills: ["Force measurement", "Data logging", "Pattern recognition", "IoT basics"],
    relatedConceptIds: [1],
    recommendedImplementationId: "impl-force-logger",
  },
  {
    id: "proj-2",
    title: "Cargo Drone Balancer",
    summary: "Design a lightweight cargo drone that uses real-time force calculations to auto-balance payloads during flight, ensuring stable delivery.",
    difficulty: "advanced",
    estimatedHours: 16,
    skills: ["Flight dynamics", "Control systems", "Force decomposition", "Embedded programming"],
    relatedConceptIds: [1],
    recommendedImplementationId: "impl-drone-balancer",
  },
  {
    id: "proj-3",
    title: "Athlete Motion Analyzer",
    summary: "Create a mobile app that analyzes athlete movements using video input, calculating forces and suggesting form improvements for injury prevention.",
    difficulty: "beginner",
    estimatedHours: 6,
    skills: ["Computer vision", "Biomechanics", "Mobile development", "Data visualization"],
    relatedConceptIds: [1],
    recommendedImplementationId: "impl-motion-analyzer",
  },
];

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [savedProjects, setSavedProjects] = useState<Set<string>>(new Set());

  const { data: concepts = [], isLoading } = useQuery<Concept[]>({
    queryKey: ["/api/concepts"],
  });

  const recentConcepts = concepts
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const favorites = concepts.filter((c) => c.isFavorite);

  const handleStartProject = (projectId: string) => {
    setLocation(`/implementation-preview?projectId=${projectId}`);
  };

  const handleSaveProject = (projectId: string) => {
    setSavedProjects((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(projectId)) {
        newSet.delete(projectId);
      } else {
        newSet.add(projectId);
      }
      return newSet;
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="py-6">
        <h1 className="text-2xl font-semibold mb-1">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Connect what you learn to the problems it solves
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-4 border-y">
        <StatItem label="Concepts" value={concepts.length.toString()} subtitle="Total learned" />
        <StatItem label="Favorites" value={favorites.length.toString()} subtitle="Starred" />
        <StatItem label="Categories" value={new Set(concepts.map((c) => c.category)).size.toString()} subtitle="Subjects" />
        <StatItem label="Latest" value={recentConcepts.length > 0 ? "Today" : "None"} subtitle="Recent activity" />
      </div>

      <div className="py-4">
        <RotatingTrendHeadline />
      </div>

      <ConceptInput />

      <div className="py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Opportunity Projects</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/trends")}
            data-testid="button-view-all-projects"
          >
            View All
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        <div className="space-y-4">
          {mockOpportunityProjects.map((project) => {
            const isSaved = savedProjects.has(project.id);
            const difficultyColor =
              project.difficulty === "beginner"
                ? "secondary"
                : project.difficulty === "intermediate"
                ? "default"
                : "outline";

            return (
              <Card key={project.id} className="p-4" data-testid={`card-project-${project.id}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1" data-testid={`text-project-title-${project.id}`}>
                      {project.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3" data-testid={`text-project-summary-${project.id}`}>
                      {project.summary}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <Badge variant={difficultyColor} data-testid={`badge-difficulty-${project.id}`}>
                        {project.difficulty}
                      </Badge>
                      <span className="text-xs text-muted-foreground" data-testid={`text-hours-${project.id}`}>
                        {project.estimatedHours} hours
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {project.skills.map((skill, i) => (
                        <Badge key={i} variant="outline" className="text-xs" data-testid={`badge-skill-${project.id}-${i}`}>
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleStartProject(project.id)}
                      data-testid={`button-start-${project.id}`}
                    >
                      Start Project
                    </Button>
                    <Button
                      variant={isSaved ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleSaveProject(project.id)}
                      data-testid={`button-save-${project.id}`}
                    >
                      <Bookmark className={`h-4 w-4 mr-1 ${isSaved ? "fill-current" : ""}`} />
                      {isSaved ? "Saved" : "Save"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="py-4">
        <h2 className="text-lg font-semibold mb-4">Recent Learning</h2>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading concepts...</p>
        ) : recentConcepts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No concepts yet. Start by sharing what you learned above!</p>
        ) : (
          recentConcepts.map((concept) => (
            <KnowledgeDetail
              key={concept.id}
              id={concept.id}
              title={concept.title}
              category={concept.category}
              problem={concept.problem}
              what={concept.what}
              why={concept.why}
              how={concept.how}
              where={concept.where}
              who={concept.who}
              when={concept.when}
              pseudocode={concept.pseudocode || undefined}
              tags={concept.tags || undefined}
              isFavorite={concept.isFavorite || undefined}
              timestamp={formatDistanceToNow(new Date(concept.createdAt), { addSuffix: true })}
            />
          ))
        )}
      </div>
    </div>
  );
}
