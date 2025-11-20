import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Trend {
  id: number;
  title: string;
  content: string;
  source: string;
  sourceUrl?: string;
  relevanceToUser: string;
  relatedConcepts: string[];
  category: string;
  publishedAt: string;
  readByUser: boolean;
  userRating?: number;
}

export default function TrendDetail() {
  const [, params] = useRoute("/trends/:id");
  const [, setLocation] = useLocation();

  const mockTrends: Trend[] = [
    {
      id: 1,
      title: "Machine Learning Applications in Physics Simulations Trending +23%",
      content: `Recent advances in machine learning have revolutionized how we approach physics simulations. Neural networks are now being used to predict complex molecular dynamics, optimize control systems, and even solve partial differential equations faster than traditional numerical methods.

Traditional physics simulations rely on numerical integration methods that can be computationally expensive, especially for complex systems. Machine learning models, particularly physics-informed neural networks (PINNs), can learn the underlying physics from data and make predictions orders of magnitude faster.

Key Developments:
• DeepMind's AlphaFold has shown how AI can predict protein structures, a complex physics problem
• Neural networks are being used to simulate fluid dynamics in real-time for engineering applications
• AI-accelerated simulations are helping design better control systems for robotics and aerospace

This intersection of machine learning and physics is creating new opportunities for researchers and engineers to solve problems that were previously intractable.`,
      source: "ai_generated",
      relevanceToUser: "Based on your recent study of Newton's Laws and forces, this trend shows how modern AI is being applied to physics problems you're learning about.",
      relatedConcepts: ["Forces", "Newton's Third Law"],
      category: "Physics",
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      readByUser: false,
    },
    {
      id: 2,
      title: "Quantum Computing Breakthroughs in Chemical Bonding Analysis",
      content: `IBM and Google have announced new quantum algorithms that can accurately predict chemical bonding patterns in complex molecules. This development could accelerate drug discovery and materials science research by several orders of magnitude.

Classical computers struggle with the quantum mechanical calculations needed to understand chemical bonds in large molecules. Quantum computers, however, naturally operate on quantum principles and can simulate these systems more efficiently.

Recent Achievements:
• IBM's quantum computer successfully simulated the ground state energy of increasingly complex molecules
• Google's Sycamore processor demonstrated quantum advantage in specific chemistry calculations
• New hybrid quantum-classical algorithms are making near-term quantum computers more practical

The ability to accurately predict how atoms will bond together has profound implications for designing new drugs, creating novel materials, and understanding biological processes at the molecular level.`,
      source: "internet_fetched",
      sourceUrl: "https://example.com/quantum-chemistry",
      relevanceToUser: "Connects to your understanding of chemical bonding and shows cutting-edge applications in computational chemistry.",
      relatedConcepts: ["Chemical Bonding"],
      category: "Chemistry",
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      readByUser: false,
    },
    {
      id: 3,
      title: "Photosynthesis Efficiency Improvements in Bioengineering",
      content: `Scientists at MIT have successfully engineered plants with 40% improved photosynthesis efficiency by modifying key enzymes in the Calvin cycle. This breakthrough could revolutionize agriculture and carbon capture technologies.

Photosynthesis, while remarkably sophisticated, isn't perfectly efficient. The enzyme RuBisCO, which captures CO2, sometimes mistakenly captures oxygen instead (photorespiration), wasting energy. Researchers have found ways to optimize this process.

Major Innovations:
• Modified RuBisCO enzymes with higher CO2 specificity
• Introduction of carbon-concentrating mechanisms from algae into crops
• Synthetic biology approaches to bypass photorespiration entirely

These improvements could lead to higher crop yields with the same resources, help capture more atmospheric CO2, and provide insights into how we might adapt agriculture to changing climate conditions.`,
      source: "internet_fetched",
      sourceUrl: "https://example.com/photosynthesis-breakthrough",
      relevanceToUser: "Directly relates to your recent study of photosynthesis and shows real-world applications in solving climate change.",
      relatedConcepts: ["Photosynthesis"],
      category: "Biology",
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      readByUser: true,
    },
    {
      id: 4,
      title: "New Mathematical Framework for Supply Chain Optimization",
      content: `Researchers have developed a novel mathematical approach combining graph theory and optimization algorithms to solve supply chain problems. Major retailers are already implementing these methods to reduce costs by 15-20%.

Supply chains are incredibly complex networks involving suppliers, manufacturers, distributors, and retailers. Traditional optimization methods often struggle with the scale and dynamic nature of modern supply chains.

Breakthrough Methodology:
• Graph neural networks that learn from historical supply chain data
• Real-time optimization algorithms that adapt to changing conditions
• Multi-objective optimization balancing cost, speed, and reliability

The mathematical framework treats the supply chain as a dynamic graph where edges represent relationships and flows of goods. By applying advanced graph algorithms and machine learning, companies can predict disruptions, optimize inventory levels, and reduce waste.`,
      source: "ai_generated",
      relevanceToUser: "Builds on your understanding of supply and demand with practical mathematical applications in economics.",
      relatedConcepts: ["Supply and Demand"],
      category: "Mathematics",
      publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      readByUser: false,
    },
    {
      id: 5,
      title: "AI-Powered Theorem Proving Assists Mathematicians",
      content: `OpenAI's latest research shows AI systems can now assist in mathematical theorem proving, recently helping discover new proofs for classic problems. The Pythagorean theorem applications are being explored in modern geometric deep learning.

Mathematical proof is one of the most rigorous forms of logical reasoning. Traditionally, this has been the exclusive domain of human mathematicians. However, AI systems are now becoming valuable collaborators in the proof discovery process.

AI Contributions to Mathematics:
• Automated theorem provers can verify complex proofs faster than humans
• Machine learning models suggest promising proof strategies
• AI has discovered alternative, sometimes more elegant, proofs for known theorems

The Pythagorean theorem, one of the most fundamental results in geometry, is being reexamined through the lens of modern AI. Researchers are using geometric deep learning to understand spatial relationships in high-dimensional spaces, extending Pythagorean concepts to machine learning applications.`,
      source: "internet_fetched",
      sourceUrl: "https://example.com/ai-math-proofs",
      relevanceToUser: "Connects to your study of the Pythagorean theorem and shows how AI is advancing mathematical research.",
      relatedConcepts: ["Pythagorean Theorem"],
      category: "Mathematics",
      publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      readByUser: false,
    },
  ];

  const trendId = params?.id ? parseInt(params.id) : null;
  const trend = mockTrends.find((t) => t.id === trendId);

  if (!trend) {
    return (
      <div className="max-w-4xl mx-auto py-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/trends")}
          className="mb-4"
          data-testid="button-back-to-trends"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Trends
        </Button>
        <p className="text-sm text-muted-foreground">Trend not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="py-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/trends")}
          className="mb-6"
          data-testid="button-back-to-trends"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Trends
        </Button>

        <div className="space-y-4 mb-6">
          <div className="flex items-start gap-3 flex-wrap">
            <Badge variant="secondary">{trend.category}</Badge>
            <span className="text-sm text-muted-foreground">
              {formatDistanceToNow(new Date(trend.publishedAt), { addSuffix: true })}
            </span>
            {trend.source === "internet_fetched" && trend.sourceUrl && (
              <a
                href={trend.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline flex items-center gap-1"
                data-testid="link-external-source"
              >
                View Source <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <h1 className="text-3xl font-semibold">{trend.title}</h1>

          <div className="border-l-2 border-primary pl-4 py-2">
            <p className="text-sm font-medium mb-1">Why This Matters to You</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {trend.relevanceToUser}
            </p>
          </div>
        </div>

        <div className="prose prose-sm max-w-none mb-8">
          <div className="whitespace-pre-line text-sm leading-relaxed">
            {trend.content}
          </div>
        </div>

        {trend.relatedConcepts.length > 0 && (
          <div className="border-t pt-6">
            <h2 className="text-lg font-semibold mb-4">Related Concepts</h2>
            <div className="flex gap-2 flex-wrap">
              {trend.relatedConcepts.map((concept, index) => (
                <Badge key={index} variant="outline" data-testid={`related-concept-${index}`}>
                  {concept}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="border-t pt-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">Next Steps</h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-2 text-sm leading-relaxed">
              <span className="text-primary mt-0.5">→</span>
              <span>Explore how this trend connects to your current learning path</span>
            </li>
            <li className="flex items-start gap-2 text-sm leading-relaxed">
              <span className="text-primary mt-0.5">→</span>
              <span>Consider projects that apply these emerging concepts</span>
            </li>
            <li className="flex items-start gap-2 text-sm leading-relaxed">
              <span className="text-primary mt-0.5">→</span>
              <span>Track developments in this area as you continue learning</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
