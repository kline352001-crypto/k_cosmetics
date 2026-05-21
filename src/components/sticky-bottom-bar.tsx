"use client";

import Link from "next/link";

interface StickyBottomBarProps {
  price: number;
  currency: string;
}

export function StickyBottomBar({ price, currency }: StickyBottomBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex items-center gap-3 px-4 py-3 max-w-lg mx-auto">
        {/* Price Display */}
        <div className="flex-1">
          <p className="text-xs text-muted-foreground">Total Price</p>
          <p className="text-lg font-bold text-foreground">
            {currency}{price.toLocaleString()}
          </p>
        </div>

        {/* Add to Cart - Secondary */}
        <button
          className="px-4 py-3 border border-primary text-primary rounded-lg font-medium text-sm active:scale-95 transition-transform"
          aria-label="Add to cart"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </button>

        {/* Buy Now - Primary CTA */}
        <Link
          href="/checkout"
          className="flex-1 py-3.5 bg-primary text-primary-foreground text-center rounded-lg font-semibold text-sm active:scale-95 transition-transform"
        >
          Buy Now
        </Link>
      </div>
    </div>
  );
}
