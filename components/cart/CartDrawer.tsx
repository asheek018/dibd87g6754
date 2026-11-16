"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  period: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (id: string) => void;
};

export function CartDrawer({ isOpen, onClose, items, onRemoveItem }: Props) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const subtotal = items.reduce((acc, item) => acc + item.price, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-ink-2 p-6 shadow-2xl sm:p-8"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line pb-5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-cream/80" />
                <h3 className="text-xl font-semibold text-cream">Your Cart</h3>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-cream/80">
                  {items.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted hover:border-white/30 hover:bg-white/5 hover:text-cream transition-colors"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto py-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-surface">
                    <ShoppingBag className="h-8 w-8 text-cream/30" />
                  </div>
                  <p className="mt-4 text-base font-medium text-cream">Your cart is empty.</p>
                  <p className="mt-1 text-sm text-muted">
                    Explore our plans to select the right growth package.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4"
                    >
                      <div>
                        <p className="font-medium text-cream">{item.name} Plan</p>
                        <p className="text-xs text-muted">{item.period} billing</p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="mt-2 text-xs text-red-400 hover:text-red-300 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-lg font-semibold text-cream">
                          ${item.price.toFixed(2)}
                        </span>
                        <span className="block text-xs text-subtle">USD</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-line pt-5 space-y-4">
                <div className="flex items-center justify-between text-base font-medium text-cream">
                  <span>Subtotal</span>
                  <span className="font-mono font-semibold">${subtotal.toFixed(2)} USD</span>
                </div>
                <Button
                  href={`/contact?plan=${encodeURIComponent(items.map((i) => `${i.name} (${i.period})`).join(", "))}`}
                  variant="primary" className="w-full justify-between" onClick={onClose}>
                  Continue — book a call
                </Button>
                <p className="text-center text-xs text-subtle">
                  Online payment is coming soon. We&apos;ll confirm your plan on a short call.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
