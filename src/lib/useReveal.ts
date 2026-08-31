import { useEffect, useRef } from "react";

/**
 * Attaches an IntersectionObserver to the returned ref. When the element
 * enters the viewport it receives the `in-view` class, which CSS uses to
 * animate opacity/transform (see .reveal in index.css). Runs once per
 * element then disconnects, so it stays cheap on long pages.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}
