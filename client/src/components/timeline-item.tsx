import { Badge } from "@/components/ui/badge";

interface TimelineItemProps {
  title: string;
  category: string;
  date: string;
  isLast?: boolean;
}

export function TimelineItem({ title, category, date, isLast }: TimelineItemProps) {
  return (
    <div className="flex gap-4 pb-6">
      <div className="flex flex-col items-center">
        <div className="h-2.5 w-2.5 rounded-full bg-primary mt-1" />
        {!isLast && <div className="flex-1 w-px bg-border mt-2" />}
      </div>
      <div className="flex-1 pt-0">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-1">
          <h3 className="font-medium text-sm" data-testid="text-title">
            {title}
          </h3>
          <Badge variant="secondary" className="text-xs" data-testid="badge-category">
            {category}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{date}</p>
      </div>
    </div>
  );
}
