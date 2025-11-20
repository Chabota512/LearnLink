import { TimelineItem } from "@/components/timeline-item";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function History() {
  // TODO: remove mock data
  const items = [
    {
      title: "Newton's Third Law of Motion",
      category: "Physics",
      date: "Today at 2:30 PM",
    },
    {
      title: "Photosynthesis",
      category: "Biology",
      date: "Yesterday at 4:15 PM",
    },
    {
      title: "Pythagorean Theorem",
      category: "Mathematics",
      date: "3 days ago",
    },
    {
      title: "Supply and Demand",
      category: "Economics",
      date: "5 days ago",
    },
    {
      title: "Chemical Bonding",
      category: "Chemistry",
      date: "1 week ago",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="py-6">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <div>
            <h1 className="text-2xl font-semibold mb-1">Learning History</h1>
            <p className="text-sm text-muted-foreground">
              Your journey connecting concepts to problems
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search history..."
            className="pl-6 border-0 border-b rounded-none focus-visible:ring-0 text-sm"
            data-testid="input-search"
          />
        </div>
      </div>

      <div className="py-4">
        {items.map((item, index) => (
          <TimelineItem
            key={index}
            {...item}
            isLast={index === items.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
