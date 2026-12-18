"use client";

import { useEffect, useRef } from "react";

/**
 * Click-and-drag horizontal scrolling for mouse users.
 * Touch devices already scroll natively, so we only listen to mouse pointers.
 */
export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      el.style.scrollBehavior = "auto";
      el.classList.add("cursor-grabbing");
    };

    const onMove = (e: PointerEvent) => {
      if (!isDown) return;
      // Button already released (the "up" happened where we couldn't see it): stop dragging
      if (e.buttons === 0) return onUp();
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      el.scrollLeft = startScroll - dx;
    };

    const onUp = () => {
      if (!isDown) return;
      isDown = false;
      el.style.scrollBehavior = "";
      el.classList.remove("cursor-grabbing");
    };

    // Links and images are natively draggable; a native drag eats the pointerup and
    // leaves us stuck "dragging", which then swallows the next real click
    const onDragStart = (e: DragEvent) => e.preventDefault();

    // Swallow the click that ends a drag so cards don't navigate by accident
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("dragstart", onDragStart);
    el.addEventListener("click", onClick, true);

    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("dragstart", onDragStart);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  return ref;
}
