"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { usePointerFine, useReducedMotion } from "@/components/motion";

/**
 * Custom cursor: a wine dot that follows the mouse on a spring and grows over
 * links and buttons (with an optional label from data-cursor="…").
 * data-cursor-plain keeps the small dot over an element with its own hover
 * look (the home work wall's "See all work" moon), so it never covers its label.
 * Only on a precise pointer and when motion is allowed; touch keeps the
 * normal cursor.
 */
export const KineticCursor = () => {
  const pointerFine = usePointerFine();
  const reducedMotion = useReducedMotion();
  if (!pointerFine || reducedMotion) return null;
  return <Cursor />;
};

const springConfig = { damping: 25, stiffness: 200 };

function Cursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [cursorText, setCursorText] = useState("");
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const moveMouse = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
    };

    const handleHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const interactive = target.closest("button, a, input, textarea, select, [data-cursor]");
      setIsHovering(Boolean(interactive) && !interactive?.hasAttribute("data-cursor-plain"));
      setCursorText(interactive?.getAttribute("data-cursor") ?? "");
    };

    const hide = () => setVisible(false);

    window.addEventListener("mousemove", moveMouse);
    window.addEventListener("mouseover", handleHover);
    document.documentElement.addEventListener("mouseleave", hide);

    return () => {
      window.removeEventListener("mousemove", moveMouse);
      window.removeEventListener("mouseover", handleHover);
      document.documentElement.removeEventListener("mouseleave", hide);
    };
  }, [mouseX, mouseY]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-9999 flex items-center justify-center rounded-full bg-wine/85 transition-opacity duration-300"
      style={{
        x: cursorX,
        y: cursorY,
        translateX: "-50%",
        translateY: "-50%",
        opacity: visible ? 1 : 0,
      }}
      animate={{
        width: isHovering ? 120 : 12,
        height: isHovering ? 120 : 12,
      }}
    >
      {isHovering && cursorText && (
        <span className="text-[10px] font-bold uppercase tracking-widest font-body text-ivory">
          {cursorText}
        </span>
      )}
    </motion.div>
  );
}
