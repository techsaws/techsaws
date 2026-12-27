export const motionTokens = {
  duration: 0.24,
  stagger: 0.065,
  ease: [0.22, 1, 0.36, 1] as const,
};
export const reveal = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: motionTokens.duration, ease: motionTokens.ease },
  },
};
