import type { Variants } from "framer-motion";

export const adminPageTransitionVariants: Variants = {
  initial: {
    opacity: 0,
    y: 12,
    scale: 0.992,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.32,
      ease: "easeOut",
    },
  },
};

export const adminStaggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.035,
      staggerChildren: 0.055,
    },
  },
};

export const adminStaggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: "easeOut",
    },
  },
};
