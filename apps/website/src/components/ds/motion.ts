/** DS3 — shared motion presets. No bounce theatre. */
export const mcEase = [0.22, 1, 0.36, 1] as const;

export const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.05 + i * 0.05, duration: 0.4, ease: mcEase },
  }),
};

export const sheetIn = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: mcEase },
  },
};

export const pulseLive = {
  animate: {
    opacity: [0.45, 1, 0.45],
    transition: { duration: 2.2, repeat: Infinity, ease: "easeInOut" as const },
  },
};
