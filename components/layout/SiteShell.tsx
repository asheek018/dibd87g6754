"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CartDrawer, type CartItem } from "@/components/cart/CartDrawer";
import { Footer, type FooterServiceLink } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { trackEvent } from "@/lib/analytics";
import type { BrandContent } from "@/lib/content/types";

type CartContextValue = { selectPlan: (plan: CartItem) => void };

const CartContext = createContext<CartContextValue>({ selectPlan: () => {} });

/** Lets any section (e.g. pricing) add a plan to the cart drawer. */
export function useCart() {
  return useContext(CartContext);
}

/** Header, footer and cart shared by every public page. */
export function SiteShell({
  brand,
  services,
  children,
}: {
  brand: BrandContent;
  services: FooterServiceLink[];
  children: React.ReactNode;
}) {
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const selectPlan = useCallback((plan: CartItem) => {
    // One plan at a time: choosing another plan (or billing period) replaces it.
    setCartItems([plan]);
    setCartOpen(true);
    trackEvent("select_item", { item_id: plan.id, item_name: plan.name, value: plan.price, billing: plan.period });
  }, []);
  const removeItem = useCallback((id: string) => setCartItems((prev) => prev.filter((item) => item.id !== id)), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const value = useMemo(() => ({ selectPlan }), [selectPlan]);

  return (
    <CartContext.Provider value={value}>
      <div className="relative min-h-screen bg-ink text-cream selection:bg-brand-500 selection:text-cream">
        <Header brandName={brand.name} cartCount={cartItems.length} onOpenCart={() => setCartOpen(true)} />
        <main id="main" className="relative z-10">
          {children}
        </main>
        <Footer brand={brand} services={services} />
        <CartDrawer isOpen={cartOpen} onClose={closeCart} items={cartItems} onRemoveItem={removeItem} />
      </div>
    </CartContext.Provider>
  );
}
