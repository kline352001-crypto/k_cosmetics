export function ProductImage() {
  return (
    <div className="relative bg-gradient-to-b from-secondary to-background">
      <div className="aspect-square max-w-sm mx-auto p-8 flex items-center justify-center">
        {/* Placeholder product image - using CSS for lightweight design */}
        <div className="relative w-48 h-64 bg-card rounded-2xl shadow-lg flex items-center justify-center">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent/30 to-primary/20" />
          <div className="relative text-center p-4">
            <div className="w-20 h-28 mx-auto bg-gradient-to-b from-primary/20 to-primary/40 rounded-lg mb-2" />
            <p className="text-xs text-muted-foreground font-medium">COSRX</p>
            <p className="text-[10px] text-muted-foreground">30ml</p>
          </div>
        </div>
      </div>
      
      {/* Badges */}
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <span className="px-2 py-1 bg-primary text-primary-foreground text-xs font-bold rounded">
          -23% OFF
        </span>
        <span className="px-2 py-1 bg-card text-foreground text-xs font-medium rounded border border-border">
          Best Seller
        </span>
      </div>
    </div>
  );
}
