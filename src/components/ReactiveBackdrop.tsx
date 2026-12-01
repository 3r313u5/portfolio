"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

export function ReactiveBackdrop() {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (prefersReduced) return;
    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mouseX, mouseY, prefersReduced]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="bg-grid-pattern absolute inset-0 opacity-45" />

      {/* Ambient gradient orbs */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 40, -25, 0],
                y: [0, -30, 20, 0],
                scale: [1, 1.08, 0.96, 1],
              }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full bg-sky-500/15 blur-[130px]"
      />
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, -45, 30, 0],
                y: [0, 35, -20, 0],
                scale: [1, 0.94, 1.06, 1],
              }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-32 top-1/4 h-[480px] w-[480px] rounded-full bg-rose-500/12 blur-[130px]"
      />
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 25, -35, 0],
                y: [0, -25, 30, 0],
              }
        }
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-0 left-1/3 h-[440px] w-[440px] rounded-full bg-violet-500/12 blur-[130px]"
      />

      {/* Reactive pointer spotlight */}
      {/* Siempre en el árbol (mismo HTML en servidor y cliente); con movimiento
          reducido se oculta por CSS y no se registra el listener de puntero. */}
      <motion.div
        style={{
          left: smoothX,
          top: smoothY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        className="fixed h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.11)_0%,rgba(167,139,250,0.05)_38%,transparent_70%)] motion-reduce:hidden"
      />
    </div>
  );
}
