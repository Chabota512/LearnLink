export default function Insights() {
  // TODO: remove mock data
  const patterns = [
    {
      pattern: "Problem-Solving Focus",
      insight: "You consistently ask 'what problem does this solve?' - showing strong real-world thinking.",
    },
    {
      pattern: "Cross-Disciplinary Connections",
      insight: "You've linked physics concepts to biology and engineering, demonstrating systems thinking.",
    },
    {
      pattern: "Implementation Curiosity",
      insight: "You frequently explore the 'how' through pseudocode and technical implementation.",
    },
  ];

  const suggestions = [
    "Explore economics to understand how scientific principles drive market decisions",
    "Connect biology concepts to environmental engineering challenges",
    "Investigate mathematical principles underpinning physics",
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="py-6">
        <h1 className="text-2xl font-semibold mb-1">Learning Insights</h1>
        <p className="text-sm text-muted-foreground">
          Understand your learning patterns and problem-solving approach
        </p>
      </div>

      <div className="space-y-8 py-4">
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Learning Profile</h2>
          <div className="space-y-6">
            {patterns.map((item, index) => (
              <div key={index} className="border-l-2 border-primary pl-4">
                <h3 className="font-medium text-sm mb-1">{item.pattern}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.insight}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-8">
          <h2 className="text-lg font-semibold mb-4">Personalized Suggestions</h2>
          <ul className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-2 text-sm leading-relaxed">
                <span className="text-primary mt-0.5">→</span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t pt-8">
          <h2 className="text-lg font-semibold mb-4">Subject Distribution</h2>
          <div className="space-y-4">
            {[
              { subject: "Physics", count: 8, percent: 40 },
              { subject: "Biology", count: 7, percent: 35 },
              { subject: "Mathematics", count: 5, percent: 25 },
            ].map((item) => (
              <div key={item.subject}>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-sm font-medium">{item.subject}</span>
                  <span className="text-xs text-muted-foreground">{item.count} concepts</span>
                </div>
                <div className="h-1 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
