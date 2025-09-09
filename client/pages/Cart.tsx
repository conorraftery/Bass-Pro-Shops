import { useCart } from "@/hooks/use-cart";
import SafeImage from "@/components/common/SafeImage";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";

export default function Cart() {
  const { items, subtotal, updateQuantity, removeItem, clear } = useCart();

  const format = (n: number) => n.toLocaleString(undefined, { style: "currency", currency: "USD" });

  const checkout = () => {
    track("Checkout Initiated", {
      subtotal,
      items: items.map((i) => ({ id: i.id, title: i.title, qty: i.quantity, price: i.price })),
    });
    alert("Checkout flow not implemented yet. We can connect payments next.");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Your Cart</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-muted-foreground">Your cart is empty. Add a cruise from the homepage deals.</p>
      ) : (
        <div className="mt-6 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
                {item.image ? (
                  <SafeImage src={item.image} alt="" className="h-24 w-36 rounded-md object-cover" />
                ) : (
                  <div className="h-24 w-36 rounded-md bg-muted" />
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold leading-snug">{item.title}</h3>
                      {item.nights ? (
                        <p className="text-sm text-muted-foreground">{item.nights} nights</p>
                      ) : null}
                      <p className="text-sm mt-1">{format(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className="h-8 w-8 rounded-md border"
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center">{item.quantity}</span>
                      <button
                        className="h-8 w-8 rounded-md border"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                      <button
                        className="ml-4 text-sm text-destructive underline"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <aside className="h-fit rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Subtotal</span>
              <span className="font-semibold">{format(subtotal)}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Taxes and fees calculated at checkout.</p>
            <div className="mt-4 grid gap-2">
              <Button onClick={checkout}>Checkout</Button>
              <Button variant="ghost" onClick={clear}>Clear cart</Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
