"use client";

import { useState } from "react";
import Link from "next/link";

export default function CheckoutPage() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const product = {
    name: "Hydra Glow Serum",
    brand: "COSRX",
    price: 1850,
    currency: "৳",
    quantity: 1,
  };

  const deliveryFee = 0; // Free delivery
  const total = product.price * product.quantity + deliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate order submission
    setTimeout(() => {
      alert("Order placed successfully! You will receive a confirmation call shortly.");
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-background pb-6">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link
            href="/"
            className="p-2 -ml-2 hover:bg-secondary rounded-lg active:scale-95 transition-all"
            aria-label="Go back"
          >
            <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-lg font-semibold text-foreground">Quick Checkout</h1>
        </div>
      </header>

      {/* Order Summary */}
      <div className="px-4 py-4 bg-card mt-2">
        <h2 className="text-sm font-semibold text-foreground mb-3">Order Summary</h2>
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 bg-secondary rounded-lg flex items-center justify-center">
            <div className="w-8 h-12 bg-gradient-to-b from-primary/20 to-primary/40 rounded" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">{product.brand}</p>
            <p className="text-sm font-medium text-foreground">{product.name}</p>
            <p className="text-sm font-semibold text-primary mt-1">
              {product.currency}{product.price.toLocaleString()} × {product.quantity}
            </p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-foreground">{product.currency}{(product.price * product.quantity).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Delivery (Dhaka)</span>
            <span className="text-green-600 font-medium">Free</span>
          </div>
          <div className="flex justify-between text-base font-semibold pt-2 border-t border-border">
            <span className="text-foreground">Total</span>
            <span className="text-primary">{product.currency}{total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Delivery Form */}
      <form onSubmit={handleSubmit} className="px-4 py-4 bg-card mt-2">
        <h2 className="text-sm font-semibold text-foreground mb-4">Delivery Information</h2>

        <div className="space-y-4">
          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1.5">
              Phone Number <span className="text-destructive">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              required
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-base"
            />
          </div>

          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
              Full Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              id="name"
              required
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-base"
            />
          </div>

          {/* Area Selection */}
          <div>
            <label htmlFor="area" className="block text-sm font-medium text-foreground mb-1.5">
              Area <span className="text-destructive">*</span>
            </label>
            <select
              id="area"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-base appearance-none"
            >
              <option value="">Select your area</option>
              <option value="dhaka-north">Dhaka North</option>
              <option value="dhaka-south">Dhaka South</option>
              <option value="gulshan">Gulshan</option>
              <option value="banani">Banani</option>
              <option value="dhanmondi">Dhanmondi</option>
              <option value="mirpur">Mirpur</option>
              <option value="uttara">Uttara</option>
              <option value="mohammadpur">Mohammadpur</option>
              <option value="other">Outside Dhaka (+৳60)</option>
            </select>
          </div>

          {/* Address */}
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-foreground mb-1.5">
              Full Address <span className="text-destructive">*</span>
            </label>
            <textarea
              id="address"
              required
              rows={3}
              placeholder="House no, Road no, Area"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-base resize-none"
            />
          </div>
        </div>

        {/* Payment Method */}
        <div className="mt-6 p-3 bg-secondary rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-card rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Cash on Delivery</p>
              <p className="text-xs text-muted-foreground">Pay when you receive your order</p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-6 py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-base active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Placing Order..." : `Confirm Order • ${product.currency}${total.toLocaleString()}`}
        </button>

        <p className="text-xs text-center text-muted-foreground mt-4">
          By placing this order, you agree to our Terms & Conditions
        </p>
      </form>
    </main>
  );
}
