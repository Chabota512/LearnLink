import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { TrendingUp } from "lucide-react";

interface Trend {
  id: number;
  title: string;
}

const mockTrends: Trend[] = [
  {
    id: 1,
    title: "Machine Learning Applications in Physics Simulations Trending +23%",
  },
  {
    id: 2,
    title: "Quantum Computing Breakthroughs in Chemical Bonding Analysis",
  },
  {
    id: 3,
    title: "Photosynthesis Efficiency Improvements in Bioengineering",
  },
  {
    id: 4,
    title: "New Mathematical Framework for Supply Chain Optimization",
  },
  {
    id: 5,
    title: "AI-Powered Theorem Proving Assists Mathematicians",
  },
];

export function RotatingTrendHeadline() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % mockTrends.length);
        setIsTransitioning(false);
      }, 300);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const currentTrend = mockTrends[currentIndex];

  const handleClick = () => {
    setLocation(`/trends/${currentTrend.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="border-l-2 border-primary pl-4 py-3 cursor-pointer hover-elevate transition-all duration-300"
      data-testid="rotating-trend-headline"
    >
      <div className="flex items-start gap-2">
        <TrendingUp className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground mb-1">Latest Trend</p>
          <h3
            className={`text-sm font-medium leading-snug transition-opacity duration-300 ${
              isTransitioning ? "opacity-0" : "opacity-100"
            }`}
          >
            {currentTrend.title}
          </h3>
        </div>
      </div>
      <div className="mt-2 flex gap-1">
        {mockTrends.map((_, index) => (
          <div
            key={index}
            className={`h-1 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? "bg-primary w-4"
                : "bg-muted w-1"
            }`}
            data-testid={`trend-indicator-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
