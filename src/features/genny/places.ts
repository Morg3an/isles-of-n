import { useCallback, useId } from 'react';

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

type Spot = { perch: string } | { side: boolean; left: number; bottom: number };

/** How much of her shows above the edge she sits behind, as a part of her size. The styles use it too. */
export const SHOWS = { up: 86 / 120, peek: 46 / 120, ears: 20 / 120 } as const;

const perches = new Map<string, { element: HTMLElement; at: number }>();

/** Lets Genny sit behind the top edge of an element: `<Panel ref={usePerch()}>`. `at` is how far along, in %. */
export function usePerch(at = 50) {
  // The id outlives a redraw of the element, so she keeps her place.
  const id = useId();
  return useCallback(
    (element: HTMLElement | null) => {
      if (element) perches.set(id, { element, at });
      return () => void perches.delete(id);
    },
    [id, at],
  );
}

const CONTROLS = 'a[href], button, input, select, textarea, summary, [contenteditable=true], [tabindex="0"]';

const overlap = (a: Box, b: Box) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
const inView = ({ left, top, right, bottom }: Box) => left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;

function coversFocus(area: Box, own: Element) {
  const focused = document.activeElement;
  return Boolean(focused?.matches(CONTROLS) && !own.contains(focused) && overlap(area, focused.getBoundingClientRect()));
}

/** Whether something the player reads or uses is in this area. `own` is Genny herself. */
function covers(area: Box, own: Element) {
  for (const element of document.querySelectorAll(`${CONTROLS}, header, nav`)) {
    if (!own.contains(element) && overlap(area, element.getBoundingClientRect())) return true;
  }
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (texts.nextNode()) {
    const text = texts.currentNode;
    if (!text.nodeValue?.trim() || own.contains(text)) continue;
    range.selectNodeContents(text);
    for (const line of range.getClientRects()) if (overlap(area, line)) return true;
  }
  return false;
}

/** Puts Genny and her speech bubble on the page. `own` holds both. */
export function createStage(own: HTMLElement, genny: HTMLElement, bubble: HTMLElement) {
  let spot: Spot | undefined;
  let ears = false;
  let drawn = '';

  function boxAt(place: Spot): Box | undefined {
    const size = genny.offsetWidth;
    let { left, bottom } = 'perch' in place ? { left: 0, bottom: 0 } : place;
    if ('perch' in place) {
      const perch = perches.get(place.perch);
      if (!perch) return undefined;
      const edge = perch.element.getBoundingClientRect();
      left = Math.max(4, Math.min(innerWidth - size - 4, edge.left + (edge.width * perch.at) / 100 - size / 2));
      bottom = edge.top;
    }
    return { left, right: left + size, top: bottom - size, bottom };
  }

  function areaAt(place: Spot): Box | undefined {
    const box = boxAt(place);
    if (!box || ('side' in place && place.side)) return box;
    const size = box.right - box.left;
    return { left: box.left + size * 0.07, right: box.right - size * 0.07, top: box.bottom - size * SHOWS[ears ? 'ears' : 'up'], bottom: box.bottom };
  }

  /** While she sulks, only a focused control matters: her ears are small, and she has to hide somewhere. */
  function fits(place: Spot, strict = !ears) {
    const area = areaAt(place);
    return Boolean(area && inView(area) && !(strict ? covers(area, own) : coversFocus(area, own)));
  }

  function corner(): Spot | undefined {
    const size = genny.offsetWidth;
    // On phones the bar is at the bottom, and taller when the phone has no home button.
    const corners = [0, 64, 98].flatMap((lift) => [innerWidth - size - 8, 8].map((left) => ({ side: false, left, bottom: innerHeight - lift })));
    return corners.find((place) => fits(place, true));
  }

  function nearest(): Spot | undefined {
    const from = spot && boxAt(spot);
    const distance = (place: Spot) => {
      const to = boxAt(place);
      return to && from ? Math.hypot(to.left - from.left, to.bottom - from.bottom) : 0;
    };
    const wide = [...perches]
      .filter(([, { element }]) => element.offsetWidth >= 200)
      .map(([perch]) => ({ perch }))
      .filter((place) => fits(place))
      .sort((a, b) => distance(a) - distance(b));
    return wide.find((place) => fits(place, true)) ?? wide[0];
  }

  function another(): Spot | undefined {
    const size = genny.offsetWidth;
    const side = { side: true, left: innerWidth - size, bottom: innerHeight * 0.46 + size };
    if (innerWidth >= 1180 && Math.random() < 0.2 && fits(side)) return side;
    const free = [...perches.keys()].map((perch) => ({ perch })).filter((place) => fits(place));
    const current = spot && 'perch' in spot ? spot.perch : undefined;
    const others = free.filter(({ perch }) => perch !== current);
    return others[Math.floor(Math.random() * others.length)] ?? free[0];
  }

  /** On a perch she scrolls with the page. Elsewhere she stays put on the screen. */
  function put(element: HTMLElement, left: number, top: number, position: 'absolute' | 'fixed') {
    element.style.position = position;
    const origin = position === 'absolute' ? element.offsetParent?.getBoundingClientRect() : undefined;
    element.style.transform = `translate(${left - (origin?.left ?? 0)}px, ${top - (origin?.top ?? 0)}px)`;
  }

  const position = () => (spot && 'perch' in spot ? 'absolute' : 'fixed');

  /** Beside her if nothing is covered, or else where at least the focused control is not. If that is everywhere, over the top bar. */
  function placeBubble() {
    const { offsetWidth: width, offsetHeight: height } = bubble;
    const at = (left: number, bottom: number): Box => ({ left, right: left + width, top: bottom - height, bottom });
    const middle = (innerWidth - width) / 2;
    const area = spot && areaAt(spot);
    const beside = area
      ? [
          at(area.right, area.bottom - 8),
          at(area.left - width, area.bottom - 8),
          at(Math.max(8, Math.min(innerWidth - width - 8, (area.left + area.right - width) / 2)), area.top - 4),
        ].filter(inView)
      : [];
    const notOverFocus = [...beside, at(middle, innerHeight - 106), at(middle, height + 72)].filter((box) => !coversFocus(box, own));
    const best = beside.find((box) => !covers(box, own)) ?? notOverFocus[0] ?? at(middle, height);
    put(bubble, best.left, best.top, beside.includes(best) ? position() : 'fixed');
  }

  function draw() {
    const box = spot && boxAt(spot);
    genny.toggleAttribute('data-away', !box);
    genny.toggleAttribute('data-side', Boolean(spot && 'side' in spot && spot.side));
    if (box) put(genny, box.left, box.top, position());
    // A move of her own, not a scroll, so the bubble has to follow.
    const now = genny.style.transform + genny.style.position;
    if (now !== drawn) placeBubble();
    drawn = now;
  }

  function move(to: 'another' | 'nearest') {
    ears = to === 'nearest';
    spot = (ears ? nearest() : another()) ?? corner();
    draw();
  }

  return {
    move,
    draw,
    placeBubble,
    /** Finds her a new place if this one is gone, off the screen, or now covers something. */
    check() {
      // Once she is up again she takes more room than her ears did.
      if (['up', 'peek'].includes(genny.dataset.pose ?? '')) ears = false;
      const area = spot && areaAt(spot);
      // Never pull her away from someone on the keyboard, unless she is out of sight.
      const inUse = own.querySelector(':focus-visible') && area && inView(area);
      if (!inUse && !(spot && fits(spot))) move(ears ? 'nearest' : 'another');
      if (coversFocus(bubble.getBoundingClientRect(), own)) placeBubble();
    },
  };
}
