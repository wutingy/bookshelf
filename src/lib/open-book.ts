import { flowPassages, pagesOn, spreadCount } from './passages';

const HALF = { width: 491, height: 674 };
const OPEN_MS = 1300;
const CLOSE_MS = 1000;
/** Where pulling out ends and where the cover starts to open, as parts of OPEN_MS. */
const PULLED = 0.19;
const FACING = 0.54;

export function openBook(dialog: HTMLDialogElement, shelves: HTMLElement) {
  const $ = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const book = $('.ob-book');
  const [spineFace, front, cover, dim, name, reader] = ['.ob-spine', '.ob-front', '.ob-cover', '.ob-dim', '.ob-name', '.ob-reader'].map((s) => $(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const [leftText, rightText] = [$('.ob-left .ob-text'), $('.ob-right .ob-text')];
  const [next, previous] = [$<HTMLButtonElement>('.ob-next'), $<HTMLButtonElement>('.ob-previous')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let link: HTMLAnchorElement | null = null;
  let passages: HTMLElement[] = [];
  let spread = 0;
  let spreads = 1;
  let single = false;
  let pageWidth = 0;
  let busy = false;

  function setSize() {
    single = innerWidth <= 760;
    const width = single ? HALF.width : HALF.width * 2;
    const u = Math.min(1, (innerWidth - (single ? 32 : 80)) / width, (innerHeight - 150) / HALF.height);
    dialog.classList.toggle('single', single);
    dialog.style.setProperty('--u', String(u));
    return u;
  }

  function setText(u: number, big: boolean) {
    const size = single ? (big ? 17 : 16) : big ? Math.max(17, 20 * u) : Math.max(15, 17 * u);
    const pitch = Math.round(size * 1.95);
    const chars = Math.max(4, Math.floor(((single ? 510 : 472) * u) / (size * 1.3)));
    const perPage = Math.max(1, Math.floor(((single ? 345 : 372) * u) / pitch));
    pageWidth = perPage * pitch;
    dialog.style.setProperty('--size', `${size}px`);
    dialog.style.setProperty('--pitch', `${pitch}px`);
    dialog.style.setProperty('--text-width', `${pageWidth}px`);
    dialog.style.setProperty('--text-height', `${Math.ceil(chars * size * 1.3) + 1}px`);

    const flow = document.createElement('div');
    flow.className = 'ob-flow';
    const blocks = passages.map((p) => {
      const block = document.createElement('div');
      const text = document.createElement('p');
      text.textContent = p.textContent!.trim();
      block.append(text);
      if (p.dataset['page']) {
        const folio = document.createElement('span');
        folio.className = 'ob-folio';
        folio.innerText = `第\n${p.dataset['page']}\n頁`;
        block.append(folio);
      }
      flow.append(block);
      return block;
    });
    leftText.replaceChildren(flow);
    const { gaps, pages } = flowPassages(blocks.map((b) => Math.round(b.offsetWidth / pitch)), perPage);
    blocks.forEach((b, i) => (b.style.marginBlockStart = `${gaps[i]! * pitch}px`));
    rightText.replaceChildren(flow.cloneNode(true));
    return pages;
  }

  function layout() {
    const u = setSize();
    let pages = setText(u, passages.length === 1);
    if (passages.length === 1 && pages > 1) pages = setText(u, false);
    spreads = spreadCount(pages, single);
    spread = Math.min(spread, spreads - 1);
    showSpread();
  }

  function showSpread() {
    const { left, right } = pagesOn(spread, single);
    const show = (el: HTMLElement, page: number) => ((el.firstElementChild as HTMLElement).style.right = `${-page * pageWidth}px`);
    show(leftText, left);
    if (right !== undefined) show(rightText, right);
    dialog.classList.toggle('first', spread === 0);
    next.hidden = spread >= spreads - 1;
    previous.hidden = spread === 0;
  }

  async function turn(by: number) {
    const to = spread + by;
    if (busy || to < 0 || to >= spreads) return;
    busy = true;
    const texts = [leftText, rightText];
    const fade = (from: number, end: number, duration: number) => Promise.all(texts.map((t) => t.animate({ opacity: [from, end] }, { duration, fill: 'both', easing: 'ease-out' }).finished));
    const focused = dialog.contains(document.activeElement) ? document.activeElement : null;
    if (!calm.matches) await fade(1, 0, 130);
    spread = to;
    showSpread();
    if ((focused === next && next.hidden) || (focused === previous && previous.hidden)) (next.hidden ? previous : next).focus();
    if (!calm.matches) await fade(0, 1, 220);
    for (const t of texts) for (const a of t.getAnimations()) a.cancel();
    busy = false;
  }

  /** The book's place on the shelf, as a transform of the closed book seen from its spine. */
  function onShelf(spine: HTMLElement): (lift: number) => string {
    const box = spine.getBoundingClientRect();
    const [w, h] = [parseFloat(spine.style.width), parseFloat(spine.style.height)];
    const lean = spine.closest('.lean') && getComputedStyle(spine.closest('a')!).transform !== 'none' ? -7 : 0;
    const angle = (lean * Math.PI) / 180;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const height = box.height / (cos + (Math.abs(sin) * w) / h);
    const width = (height * w) / h;
    const x = box.left + box.width / 2 - (cos * width - sin * height) / 2;
    const y = box.top + box.height / 2 - (sin * width + cos * height) / 2;
    const home = book.getBoundingClientRect();
    const scale = height / home.height;
    return (lift) => `translate(${x - home.right}px, ${y - home.top - lift}px) rotate(${lean}deg) scale3d(${scale}, ${scale}, ${scale}) rotateY(-90deg)`;
  }

  async function play(direction: 'normal' | 'reverse') {
    const spine = link!.querySelector<HTMLElement>('.spine')!;
    const at = onShelf(spine);
    const centred = single ? 0 : book.offsetWidth / 2;
    const flat = (x: number) => `translate(${x}px, 0px) rotate(0deg) scale3d(1, 1, 1) rotateY(0deg)`;
    dialog.classList.add('moving');
    const options: KeyframeAnimationOptions = { duration: direction === 'normal' ? OPEN_MS : CLOSE_MS, direction, fill: 'both' };
    const hiddenThenShown = [
      { visibility: 'hidden', offset: 0 }, { visibility: 'hidden', offset: PULLED },
      { visibility: 'visible', offset: PULLED + 0.02 }, { visibility: 'visible', offset: 1 },
    ];
    const running = [
      book.animate([
        { transform: at(0), offset: 0, easing: 'ease-out' },
        { transform: at(22), offset: PULLED, easing: 'cubic-bezier(.45, 0, .2, 1)' },
        { transform: flat(centred), offset: FACING, easing: 'cubic-bezier(.45, 0, .2, 1)' },
        { transform: flat(0), offset: 1 },
      ], options),
      cover.animate([
        { transform: 'rotateY(0deg)', offset: 0 }, { transform: 'rotateY(0deg)', offset: FACING, easing: 'cubic-bezier(.45, 0, .2, 1)' }, { transform: 'rotateY(180deg)', offset: 1 },
      ], options),
      ...[$('.ob-left'), cover].map((el) => el.animate(hiddenThenShown, options)),
      dim.animate([{ opacity: 0, offset: 0 }, { opacity: 0.24, offset: PULLED }, { opacity: 0.74, offset: FACING }, { opacity: 1, offset: 1 }], options),
      ...[leftText, name, next, previous, $('.ob-actions')].map((el) => el.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1, offset: 1 }], options)),
    ];
    link!.style.visibility = 'hidden';
    await Promise.allSettled(running.map((a) => a.finished));
    if (direction === 'normal') {
      dialog.classList.remove('moving');
      for (const a of running) a.cancel();
    }
    return running;
  }

  /** Slow connections still open the book. The pictures then appear when they arrive. */
  const loaded = () => {
    const images = [...dialog.querySelectorAll('img')];
    for (const image of images) image.loading = 'eager';
    return Promise.race([Promise.allSettled(images.map((image) => image.decode())), new Promise((done) => setTimeout(done, 900))]);
  };

  async function open(from: HTMLAnchorElement, source: HTMLTemplateElement) {
    busy = true;
    link = from;
    spread = 0;
    const content = source.content.cloneNode(true) as DocumentFragment;
    passages = [...content.querySelectorAll<HTMLElement>('p')];
    const { title, name: label, href } = source.dataset as { title: string; name: string; href: string };
    dialog.setAttribute('aria-label', `《${title}》裡喜歡的段落`);
    name.textContent = label;
    $<HTMLAnchorElement>('.ob-more').href = href;
    front.replaceChildren(content.querySelector('.cover > :first-child')!);
    reader.replaceChildren(...passages.map((p) => {
      const copy = document.createElement('p');
      copy.textContent = p.textContent!.trim() + (p.dataset['page'] ? `（第 ${p.dataset['page']} 頁）` : '');
      return copy;
    }));
    const spine = from.querySelector<HTMLElement>('.spine')!;
    const face = spine.cloneNode(true) as HTMLElement;
    spineFace.replaceChildren(face);

    dialog.classList.add('waiting');
    dialog.showModal();
    layout();
    face.style.scale = String(book.offsetHeight / parseFloat(spine.style.height));
    await loaded();
    dialog.classList.remove('waiting');
    if (dialog.open && !calm.matches) await play('normal');
    busy = false;
  }

  async function close() {
    if (busy || !dialog.open) return;
    busy = true;
    const running = calm.matches ? [] : await play('reverse');
    if (link) link.style.visibility = '';
    dialog.close();
    for (const a of running) a.cancel();
    dialog.classList.remove('moving');
    busy = false;
  }

  const sourceOf = (e: Event) => {
    const from = (e.target as Element).closest<HTMLAnchorElement>('a[data-book]');
    const source = from && (document.getElementById(`passages-${from.dataset['book']}`) as HTMLTemplateElement | null);
    return source ? { from: from!, source } : null;
  };

  shelves.addEventListener('pointerover', (e) => {
    if (!sourceOf(e)) return;
    for (const image of dialog.querySelectorAll('img')) image.loading = 'eager';
  });
  shelves.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const found = sourceOf(e);
    if (!found) return;
    e.preventDefault();
    if (!busy && !dialog.open) void open(found.from, found.source);
  });
  next.addEventListener('click', () => turn(1));
  previous.addEventListener('click', () => turn(-1));
  $('.ob-close').addEventListener('click', close);
  dialog.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.ob-book, .ob-actions')) void close();
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    void close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') void turn(1);
    if (e.key === 'ArrowRight') void turn(-1);
  });
  // The browser may close the dialog itself, for example on a second Escape.
  dialog.addEventListener('close', () => {
    if (link) link.style.visibility = '';
  });
  addEventListener('resize', () => {
    if (dialog.open && !busy) layout();
  });
  // Coming back from the book's own page should show the shelf, not the open book.
  addEventListener('pagehide', () => {
    if (dialog.open) dialog.close();
  });
}
