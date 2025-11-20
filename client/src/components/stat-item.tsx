interface StatItemProps {
  label: string;
  value: string | number;
  subtitle?: string;
}

export function StatItem({ label, value, subtitle }: StatItemProps) {
  return (
    <div className="py-3">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-2xl font-semibold" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>
        {value}
      </p>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
    </div>
  );
}
