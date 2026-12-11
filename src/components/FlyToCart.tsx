"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/providers/CartProvider";
import { FALLBACK_PRODUCT_IMAGE, resolveMediaUrl } from "@/lib/api";

type FlyingItem = {
  id: number;
  src: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  active: boolean;
};

export default function FlyToCart() {
  const { flyEvent } = useCart();
  const [flying, setFlying] = useState<FlyingItem | null>(null);

  useEffect(() => {
    if (!flyEvent) return;

    const cartBtn = document.getElementById("navbar-cart-button");
    const cartRect = cartBtn?.getBoundingClientRect();

    const endX = cartRect ? cartRect.left + cartRect.width / 2 : window.innerWidth - 60;
    const endY = cartRect ? cartRect.top + cartRect.height / 2 : 32;

    const item: FlyingItem = {
      id: flyEvent.id,
      src: resolveMediaUrl(flyEvent.src) || FALLBACK_PRODUCT_IMAGE,
      startX: flyEvent.startX,
      startY: flyEvent.startY,
      endX,
      endY,
      active: false,
    };

    setFlying(item);

    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlying((prev) => (prev && prev.id === item.id ? { ...prev, active: true } : prev));
      });
    });

    const timer = setTimeout(() => {
      setFlying((prev) => (prev && prev.id === item.id ? null : prev));
    }, 700);

    return () => {
      cancelAnimationFrame(raf1);
      clearTimeout(timer);
    };
  }, [flyEvent]);

  if (!flying) return null;

  const size = 56;
  const tx = flying.active ? flying.endX - flying.startX : 0;
  const ty = flying.active ? flying.endY - flying.startY : 0;

  return (
    <div
      className="pointer-events-none fixed z-[9999] overflow-hidden rounded-2xl border-2 border-[#0d9488] bg-white shadow-2xl"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        left: `${flying.startX - size / 2}px`,
        top: `${flying.startY - size / 2}px`,
        transform: flying.active
          ? `translate3d(${tx}px, ${ty}px, 0) scale(0.22) rotate(14deg)`
          : "translate3d(0, 0, 0) scale(1) rotate(0deg)",
        opacity: flying.active ? 0.15 : 1,
        transition:
          "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease-in",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={flying.src}
        alt=""
        className="h-full w-full object-cover"
      />
    </div>
  );
}
