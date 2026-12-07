/** Read resolved tokens once on the scoped shell; Motion durations use seconds. */
export function getMotionConfig(element) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const styles = getComputedStyle(element);
  const duration = (name) => {
    const value = styles.getPropertyValue(name).trim();
    return reduced
      ? 0
      : Number.parseFloat(value) / (value.endsWith("ms") ? 1000 : 1);
  };
  const ease = styles
    .getPropertyValue("--motion-ease")
    .match(/[\d.]+/g)
    ?.map(Number);
  return {
    fast: { duration: duration("--motion-fast"), ease },
    standard: { duration: duration("--motion-standard"), ease },
    enter: { duration: duration("--motion-enter"), ease },
    phraseHold: duration("--motion-phrase-hold"),
    reducedMotion: reduced,
  };
}
