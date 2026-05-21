interface ProductFeaturesProps {
  benefits: string[];
  ingredients: string;
}

export function ProductFeatures({ benefits, ingredients }: ProductFeaturesProps) {
  return (
    <div className="px-4 py-5 mt-2 bg-card">
      {/* Benefits */}
      <h2 className="text-base font-semibold text-foreground">Key Benefits</h2>
      <ul className="mt-3 space-y-2.5">
        {benefits.map((benefit, index) => (
          <li key={index} className="flex items-start gap-2.5">
            <svg
              className="w-5 h-5 text-primary flex-shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm text-foreground">{benefit}</span>
          </li>
        ))}
      </ul>

      {/* Ingredients */}
      <div className="mt-5 pt-5 border-t border-border">
        <h2 className="text-base font-semibold text-foreground">Key Ingredients</h2>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{ingredients}</p>
      </div>

      {/* How to Use */}
      <div className="mt-5 pt-5 border-t border-border">
        <h2 className="text-base font-semibold text-foreground">How to Use</h2>
        <ol className="mt-3 space-y-2">
          {[
            "Cleanse and tone your face",
            "Apply 2-3 drops to your palm",
            "Gently pat onto face and neck",
            "Follow with moisturizer",
          ].map((step, index) => (
            <li key={index} className="flex items-start gap-2.5 text-sm text-foreground">
              <span className="flex-shrink-0 w-5 h-5 bg-secondary text-primary text-xs font-bold rounded-full flex items-center justify-center">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
