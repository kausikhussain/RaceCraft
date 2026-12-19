"use client";

import React, { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BIKES_BY_ID } from "@/data/bikes";
import { formatInr } from "@/lib/formatInr";
import { scrollDirector } from "@/lib/scrollDirector";
import {
  openBikeWithSlats,
  openEnquiryModal,
  removeFromCart,
  setCartOpen,
  useShowroomStore,
} from "@/state/showroomStore";
import { Odometer } from "@/components/text/Odometer";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import "./CartDrawer.css";

export function CartDrawer() {
  const pathname = usePathname();
  const router = useRouter();
  const cartOpen = useShowroomStore((s) => s.cartOpen);
  const cartItems = useShowroomStore((s) => s.cartItems);
  const closeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!cartOpen) return;
    scrollDirector.lockScroll("cart");
    requestAnimationFrame(() => {
      closeRef.current?.querySelector("button")?.focus({ preventScroll: true });
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      scrollDirector.unlockScroll("cart");
    };
  }, [cartOpen]);

  if (!cartOpen) return null;

  const totalInr = cartItems.reduce((sum, item) => sum + BIKES_BY_ID[item.bikeId].priceInr, 0);

  return (
    <div
      className="ktm-cart-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <aside className="ktm-cart-drawer" role="dialog" aria-modal="true" aria-label="Saved Garage Configurations">
        <div className="ktm-cart-head">
          <h2 className="ktm-cart-title">Your Garage</h2>
          <div ref={closeRef}>
            <IconButton job="close" tone="dark" label="Close garage cart" onClick={() => setCartOpen(false)}>
              ✕
            </IconButton>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="ktm-cart-empty">
            <p style={{ margin: 0, color: "var(--bone)", fontSize: 16 }}>
              Your garage basket is empty. Inspect any KTM motorcycle and save your preferred model view.
            </p>
            <Button
              label="Explore showroom"
              variant="orange"
              onClick={() => {
                setCartOpen(false);
                if (pathname === "/") scrollDirector.scrollTo("bikes");
                else router.push("/models");
              }}
            />
          </div>
        ) : (
          <>
            <ul className="ktm-cart-items">
              {cartItems.map((entry) => {
                const bike = BIKES_BY_ID[entry.bikeId];
                const variant =
                  bike.gallery.find((g) => g.id === entry.variantId) ?? bike.gallery[0];
                return (
                  <li key={entry.key} className="ktm-cart-item">
                    <div className="ktm-cart-thumb">
                      <span
                        className="ktm-cart-swatch-dot"
                        style={{ backgroundColor: variant.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="ktm-cart-numeral">{bike.numeral}</span>
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 16 }}>{bike.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--bone)", marginTop: 2 }}>
                        <span>{variant.label}</span>
                      </div>
                      <div style={{ fontWeight: 700, color: "var(--orange)", marginTop: 4 }}>
                        {formatInr(bike.priceInr)}
                      </div>
                      <div className="ktm-cart-item-actions">
                        <button
                          type="button"
                          className="ktm-cart-action-btn"
                          onClick={(e) => {
                            if (pathname !== "/") {
                              setCartOpen(false);
                              router.push(`/?bike=${bike.id}&view=${variant.id}#bikes`);
                              return;
                            }
                            openBikeWithSlats(
                              entry.bikeId,
                              () => scrollDirector.scrollTo("bikes", { immediate: true }),
                              { variantId: variant.id, triggerEl: e.currentTarget }
                            );
                          }}
                        >
                          Inspect View
                        </button>
                        <button
                          type="button"
                          className="ktm-cart-action-btn"
                          onClick={() => removeFromCart(entry.key)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="ktm-cart-foot">
              <div className="ktm-cart-total-row">
                <span style={{ color: "var(--bone)", fontSize: 14 }}>Ex-showroom subtotal (est.)</span>
                <span className="ktm-cart-total">
                  <Odometer value={formatInr(totalInr)} animateOnMount={false} />
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: "var(--steel)" }}>
                Saved configuration basket only — request an official dealer quote or test ride below.
              </p>
              <Button
                label="Request dealer quote"
                variant="orange"
                onClick={() =>
                  openEnquiryModal("price-quote", {
                    bikeId: cartItems[0]?.bikeId,
                    variantId: cartItems[0]?.variantId,
                  })
                }
              />
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
