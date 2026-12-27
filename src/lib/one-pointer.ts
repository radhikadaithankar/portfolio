type Pointer = { pointerId: number };

/**
 * Lets one pointer at a time own a gesture, so a second finger can neither
 * join a drawing nor end it.
 */
export function onePointer() {
  let owner: number | null = null;
  return {
    /** True when the gesture was free and now belongs to this pointer. */
    take(event: Pointer) {
      if (owner !== null) return false;
      owner = event.pointerId;
      return true;
    },
    has: (event: Pointer) => owner === event.pointerId,
    /** True when this pointer owned the gesture and has now let go of it. */
    drop(event: Pointer) {
      if (owner !== event.pointerId) return false;
      owner = null;
      return true;
    },
  };
}
