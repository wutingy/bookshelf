/** Width over height of one strip of the sheet, between two creases. */
export const STRIP_RATIO = 1240 / 440;

export interface Strip {
  image: 'top' | 'middle-1' | 'middle-2' | 'bottom';
  /** Turned half round, so a long sheet does not repeat itself. */
  turned: boolean;
}

/** How far a strip may be flattened before its creases look squashed. */
const FLATTEST = 0.65;

/** The strips that make a sheet as tall as its text. Each is stretched or flattened a little, so no blank paper is left below. */
export function stripsFor(textHeight: number, naturalHeight: number): { strips: Strip[]; height: number } {
  const count = Math.max(2, Math.round(textHeight / naturalHeight));
  const height = Math.max(textHeight / count, naturalHeight * FLATTEST);
  const middles = Array.from({ length: count - 2 }, (_, i): Strip => ({ image: i % 2 ? 'middle-2' : 'middle-1', turned: i % 4 > 1 }));
  return { strips: [{ image: 'top', turned: false }, ...middles, { image: 'bottom', turned: false }], height };
}

const EASE = 'cubic-bezier(.4, 0, .2, 1)';
const SIDE_MS = 420;
const STRIP_MS = 380;

export function foldLetter(letter: HTMLDetailsElement) {
  const $ = <T extends HTMLElement>(selector: string) => letter.querySelector<T>(selector)!;
  const [summary, folded, sheet, strips, text] = [$('summary'), $('.letter-folded'), $('.letter-sheet'), $('.letter-strips'), $('.letter-text')] as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;

  function layout() {
    const width = sheet.offsetWidth;
    if (!width) return;
    const { strips: wanted, height } = stripsFor(text.offsetHeight, width / STRIP_RATIO);
    sheet.style.height = `${height * wanted.length}px`;
    if (strips.childElementCount !== wanted.length) {
      strips.replaceChildren(...wanted.map(({ image, turned }, i) => {
        const strip = document.createElement('div');
        strip.className = `letter-strip ${image}`;
        for (const side of i ? ['whole'] : ['left', 'right']) {
          const face = document.createElement('div');
          face.className = `letter-face ${side}`;
          face.classList.toggle('turned', turned);
          strip.append(face);
        }
        return strip;
      }));
    }
    [...strips.children].forEach((strip, i) => {
      (strip as HTMLElement).style.top = `${i * height}px`;
      (strip as HTMLElement).style.height = `${height}px`;
    });
  }

  const loaded = () =>
    Promise.race([
      Promise.allSettled([...letter.querySelectorAll<HTMLImageElement>('.letter-preload img')].map((image) => {
        image.loading = 'eager';
        return image.decode();
      })),
      new Promise((done) => setTimeout(done, 900)),
    ]);

  async function play(direction: 'normal' | 'reverse') {
    const [first, ...rest] = [...strips.children] as HTMLElement[];
    const step = Math.min(240, 900 / rest.length);
    const total = SIDE_MS + step * (rest.length - 1) + STRIP_MS;
    const height = sheet.offsetWidth / STRIP_RATIO;
    const options: KeyframeAnimationOptions = { duration: total, direction, fill: 'both', playbackRate: direction === 'normal' ? 1 : 1.4 };
    const turn = (el: Element, from: string, start: number, length: number) => {
      const [a, b] = [start / total, Math.min(1, (start + length) / total)];
      return el.animate([
        { transform: from, visibility: 'hidden', filter: 'brightness(0.8)', offset: 0 },
        { transform: from, visibility: a ? 'hidden' : 'visible', filter: 'brightness(0.8)', offset: a },
        { transform: from, visibility: 'visible', filter: 'brightness(0.8)', offset: a + 0.001, easing: EASE },
        { transform: 'none', visibility: 'visible', filter: 'brightness(1)', offset: b },
        { transform: 'none', visibility: 'visible', filter: 'brightness(1)', offset: 1 },
      ], options);
    };
    letter.classList.add('moving');
    const running = [
      // The folded letter keeps its own shape, so the first strip grows from that.
      first!.animate([{ transform: `scaleY(${height / first!.offsetHeight})`, offset: 0, easing: EASE }, { transform: 'none', offset: SIDE_MS / total }, { transform: 'none', offset: 1 }], options),
      turn(first!.querySelector('.right')!, 'rotateY(-180deg)', 0, SIDE_MS),
      ...rest.map((strip, i) => turn(strip, 'rotateX(180deg)', SIDE_MS + i * step, STRIP_MS)),
      sheet.animate([
        { height: `${height}px`, offset: 0 },
        { height: `${first!.offsetHeight}px`, offset: SIDE_MS / total, easing: EASE },
        { height: sheet.style.height, offset: 1 },
      ], options),
      text.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.72 }, { opacity: 1, offset: 1 }], options),
    ];
    await Promise.allSettled(running.map((a) => a.finished));
    letter.classList.remove('moving');
    return running;
  }

  summary.addEventListener('click', async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    if (letter.open) {
      const running = calm.matches ? [] : await play('reverse');
      letter.open = false;
      for (const a of running) a.cancel();
      if (folded.getBoundingClientRect().top < 0) letter.scrollIntoView({ block: 'center' });
    } else {
      await loaded();
      letter.open = true;
      layout();
      if (!calm.matches) for (const a of await play('normal')) a.cancel();
    }
    busy = false;
  });

  // Find-in-page can open it without a click.
  letter.addEventListener('toggle', layout);
  new ResizeObserver(() => {
    if (letter.open && !busy) layout();
  }).observe(text);
}
