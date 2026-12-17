/** First paint stays still. The rise class is added only after the browser paints. */
export function headlineInnerClass(motionReady: boolean) {
  return motionReady ? "hx-word__in" : undefined;
}
