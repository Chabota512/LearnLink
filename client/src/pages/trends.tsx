import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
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

export default function Trends() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const mockTrends: Trend[] = [
    {
      id: 1,
      title: "Machine Learning Applications in Physics Simulations Trending +23%",
      content: "Recent advances in machine learning have revolutionized how we approach physics simulations. Neural networks are now being used to predict complex molecular dynamics, optimize control systems, and even solve partial differential equations faster than traditional numerical methods...",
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
      content: "IBM and Google have announced new quantum algorithms that can accurately predict chemical bonding patterns in complex molecules. This development could accelerate drug discovery and materials science research by several orders of magnitude...",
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
      content: "Scientists at MIT have successfully engineered plants with 40% improved photosynthesis efficiency by modifying key enzymes in the Calvin cycle. This breakthrough could revolutionize agriculture and carbon capture technologies...",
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
      content: "Researchers have developed a novel mathematical approach combining graph theory and optimization algorithms to solve supply chain problems. Major retailers are already implementing these methods to reduce costs by 15-20%...",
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
      content: "OpenAI's latest research shows AI systems can now assist in mathematical theorem proving, recently helping discover new proofs for classic problems. The Pythagorean theorem applications are being explored in modern geometric deep learning...",
      source: "internet_fetched",
      sourceUrl: "https://example.com/ai-math-proofs",
      relevanceToUser: "Connects to your study of the Pythagorean theorem and shows how AI is advancing mathematical research.",
      relatedConcepts: ["Pythagorean Theorem"],
      category: "Mathematics",
      publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      readByUser: false,
    },
  ];

  const categories = useMemo(() => {
    return Array.from(new Set(mockTrends.map((t) => t.category)));
  }, [mockTrends]);

  const filteredTrends = useMemo(() => {
    let filtered = mockTrends;

    if (selectedCategory) {
      filtered = filtered.filter((t) => t.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.content.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [mockTrends, selectedCategory, searchQuery]);

  const handleTrendClick = (trendId: number) => {
    setLocation(`/trends/${trendId}`);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="py-6">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold mb-1">Learning Trends</h1>
            <p className="text-sm text-muted-foreground">
              Stay updated with the latest developments in what you're learning
            </p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search trends..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-6 border-0 border-b rounded-none focus-visible:ring-0 text-sm"
            data-testid="input-search-trends"
          />
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          <Badge
            variant={selectedCategory === null ? "default" : "outline"}
            className="cursor-pointer hover-elevate"
            onClick={() => setSelectedCategory(null)}
            data-testid="badge-category-all"
          >
            All
          </Badge>
          {categories.map((category) => (
            <Badge
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              className="cursor-pointer hover-elevate"
              onClick={() => setSelectedCategory(category)}
              data-testid={`badge-category-${category.toLowerCase()}`}
            >
              {category}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-6 py-4">
        {filteredTrends.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6">No trends found.</p>
        ) : (
          filteredTrends.map((trend) => (
            <div
              key={trend.id}
              onClick={() => handleTrendClick(trend.id)}
              className="border-l-2 border-primary pl-4 cursor-pointer hover-elevate py-2"
              data-testid={`trend-item-${trend.id}`}
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <h2 className="text-lg font-semibold">{trend.title}</h2>
                {!trend.readByUser && (
                  <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-2" data-testid={`unread-indicator-${trend.id}`} />
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-3 leading-relaxed line-clamp-2">
                {trend.content}
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                <Badge variant="secondary" className="text-xs">
                  {trend.category}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(trend.publishedAt), { addSuffix: true })}
                </span>
                {trend.source === "internet_fetched" && (
                  <Badge variant="outline" className="text-xs">
                    External
                  </Badge>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
