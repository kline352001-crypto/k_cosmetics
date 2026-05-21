"use client";

interface ProductInfoProps {
  product: {
    name: string;
    brand: string;
    price: number;
    originalPrice: number;
    currency: string;
    rating: number;
    reviews: number;
    description: string;
  };
  quantity: number;
  setQuantity: (q: number) => void;
}

export function ProductInfo({ product, quantity, setQuantity }: ProductInfoProps) {
  return (
    <div className="px-4 py-5 bg-card">
      {/* Brand & Name */}
      <p className="text-sm text-muted-foreground font-medium tracking-wide uppercase">
        {product.brand}
      </p>
      <h1 className="text-xl font-semibold text-foreground mt-1 text-balance">
        {product.name}
      </h1>

      {/* Rating */}
      <div className="flex items-center gap-2 mt-2">
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={`w-4 h-4 ${i < Math.floor(product.rating) ? "text-amber-400" : "text-border"}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <span className="text-sm font-medium text-foreground">{product.rating}</span>
        <span className="text-sm text-muted-foreground">({product.reviews.toLocaleString()} reviews)</span>
      </div>

      {/* Price */}
      <div className="flex items-baseline gap-3 mt-4">
        <span className="text-2xl font-bold text-primary">
          {product.currency}{product.price.toLocaleString()}
        </span>
        <span className="text-base text-muted-foreground line-through">
          {product.currency}{product.originalPrice.toLocaleString()}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
        {product.description}
      </p>

      {/* Quantity Selector */}
      <div className="flex items-center gap-4 mt-5">
        <span className="text-sm font-medium text-foreground">Quantity</span>
        <div className="flex items-center border border-border rounded-lg">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="px-3 py-2 text-foreground hover:bg-secondary active:scale-95 transition-all"
            aria-label="Decrease quantity"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <span className="px-4 py-2 text-sm font-medium text-foreground min-w-[40px] text-center">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity(Math.min(10, quantity + 1))}
            className="px-3 py-2 text-foreground hover:bg-secondary active:scale-95 transition-all"
            aria-label="Increase quantity"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Shipping Info */}
      <div className="flex items-center gap-2 mt-5 p-3 bg-secondary rounded-lg">
        <svg className="w-5 h-5 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        </svg>
        <div>
          <p className="text-sm font-medium text-foreground">Free Delivery in Dhaka</p>
          <p className="text-xs text-muted-foreground">Orders above ৳1,500 • 2-3 days delivery</p>
        </div>
      </div>
    </div>
  );
}
