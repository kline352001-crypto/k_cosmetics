interface CustomerReviewsProps {
  rating: number;
  reviewCount: number;
}

export function CustomerReviews({ rating, reviewCount }: CustomerReviewsProps) {
  const reviews = [
    {
      name: "Fatima R.",
      rating: 5,
      date: "2 days ago",
      comment: "Amazing serum! My skin feels so hydrated and plump. Will definitely repurchase.",
    },
    {
      name: "Nusrat A.",
      rating: 5,
      date: "1 week ago",
      comment: "Best hyaluronic acid serum I have tried. Lightweight and absorbs quickly.",
    },
    {
      name: "Tasnim S.",
      rating: 4,
      date: "2 weeks ago",
      comment: "Good product, fast delivery. My skin looks more glowy now.",
    },
  ];

  return (
    <div className="px-4 py-5 mt-2 bg-card mb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Customer Reviews</h2>
        <div className="flex items-center gap-1">
          <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-sm font-medium text-foreground">{rating}</span>
          <span className="text-sm text-muted-foreground">({reviewCount.toLocaleString()})</span>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {reviews.map((review, index) => (
          <div key={index} className="pb-4 border-b border-border last:border-0 last:pb-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-primary">
                    {review.name.charAt(0)}
                  </span>
                </div>
                <span className="text-sm font-medium text-foreground">{review.name}</span>
              </div>
              <span className="text-xs text-muted-foreground">{review.date}</span>
            </div>
            <div className="flex items-center gap-0.5 mt-2">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className={`w-3.5 h-3.5 ${i < review.rating ? "text-amber-400" : "text-border"}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{review.comment}</p>
          </div>
        ))}
      </div>

      <button className="w-full mt-4 py-2.5 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-primary/5 active:scale-[0.98] transition-all">
        View All Reviews
      </button>
    </div>
  );
}
