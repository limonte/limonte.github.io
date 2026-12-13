import { $, $$ } from './utils';

// In SVG file there's only left half of the head, create the symmetrical right half programmatically
const headSymmetry = (svg: HTMLObjectElement) => {
  const width = svg.offsetWidth;
  const svgDoc = svg.contentDocument;
  if (!svgDoc) {
    return;
  }
  const symmetrySource = svgDoc.getElementById('symmetry-source');
  const symmetryTarget = svgDoc.getElementById('symmetry-target');
  if (!symmetrySource || !symmetryTarget || symmetryTarget.children.length > 0) {
    return;
  }

  const elementsToFlip = Array.from(
    symmetrySource.querySelectorAll('path, polygon, line, circle') as NodeListOf<HTMLElement>
  );

  for (let original of elementsToFlip) {
    if (original.id === 'background') {
      continue;
    }

    const flipped = original.cloneNode(true) as HTMLElement;
    if (original.getAttribute('symmetry-id')) {
      flipped.setAttribute('id', original.getAttribute('symmetry-id') as string);
      flipped.removeAttribute('symmetry-id');
      flipped.setAttribute('aria-label', original.getAttribute('symmetry-aria-label') as string);
      flipped.removeAttribute('symmetry-aria-label');
    }

    // flip line
    if (flipped.tagName === 'line') {
      const x1 = width - parseInt(flipped.getAttribute('x1') as string);
      const x2 = width - parseInt(flipped.getAttribute('x2') as string);
      flipped.setAttribute('x1', `${x1}`);
      flipped.setAttribute('x2', `${x2}`);

      // flip circle
    } else if (flipped.tagName === 'circle') {
      const cx = width - parseInt(flipped.getAttribute('cx') as string);
      flipped.setAttribute('cx', `${cx}`);

      // flip path, polygon
    } else {
      const attr = flipped.tagName === 'path' ? 'd' : 'points';

      let points = (flipped.getAttribute(attr) as string).split(' ');
      for (let j = 0; j < points.length; j++) {
        let match = points[j].match(/(\d+),/);
        if (match) {
          const x = width - parseInt(match[1]);
          points[j] = points[j].replace(/\d+,/, x + ',');
        } else {
          continue;
        }
      }
      flipped.setAttribute(attr, points.join(' '));
    }

    symmetryTarget.appendChild(flipped);
  }
};

export const createHead = () => {
  let headSvgDoc: Document | null = null;
  let hasOpenedSkill = false;
  const hint = $('#skill-hint') as HTMLElement | null;
  const hintText = hint?.querySelector('span');
  const stepButtons = Array.from(hint?.querySelectorAll('button') ?? []);
  // a touch screen is tapped, not clicked
  if (hintText && matchMedia('(hover: none)').matches) {
    hintText.textContent = hintText.textContent.replace('Click', 'Tap');
  }
  const defaultHint = hintText?.textContent ?? '';

  // Shows the given label, else the open skill's name with the previous/next buttons, else the intro hint
  const showHint = (label?: string) => {
    if (!hint || !hintText) {
      return;
    }
    const current = headSvgDoc?.querySelector('.current');
    const text = label ?? current?.getAttribute('aria-label') ?? (hasOpenedSkill ? '' : defaultHint);
    if (text) {
      hintText.textContent = text;
    }
    hint.classList.toggle('is-label', Boolean(label ?? current));
    hint.classList.toggle('is-hidden', !text);
    stepButtons.forEach((button) => {
      button.hidden = !current;
    });
  };

  const closeActiveSkillBox = () => {
    const activeBox = $('.skill-box.active') as HTMLElement | null;
    if (!activeBox) {
      return;
    }
    const current = headSvgDoc?.querySelector('.current') as HTMLElement | null;
    const hadFocus = Boolean(document.activeElement?.closest('.skill-box, .skill-hint'));
    activeBox.classList.remove('active');
    current?.classList.remove('current');
    current?.removeAttribute('aria-expanded');
    $('#head')?.classList.remove('skillbox-open');
    $('#earpod-container')?.classList.remove('skillbox-open');
    showHint();
    // hand keyboard focus back to the facet that opened the box
    // preventScroll: WebKit scrolls the page sideways to "reveal" a facet in the mirrored half
    if (hadFocus) {
      current?.focus({ preventScroll: true });
    }
  };

  const openSkill = (target: HTMLElement) => {
    if (!target.classList.contains('skill')) {
      return;
    }

    if (target.classList.contains('current')) {
      closeActiveSkillBox();
      return;
    }

    hasOpenedSkill = true;

    const previous = headSvgDoc?.querySelector('.current');
    previous?.classList.remove('current');
    previous?.removeAttribute('aria-expanded');
    target.classList.add('current');
    target.setAttribute('aria-expanded', 'true');
    showHint();

    const skillName = target.getAttribute('id') as string;
    const skillBoxes = $$('.skill-box') as NodeListOf<HTMLElement>;
    Array.from(skillBoxes).forEach((box) => {
      box.classList.toggle('active', box.classList.contains(skillName));
    });
    $('#head')?.classList.add('skillbox-open');
    $('#earpod-container')?.classList.add('skillbox-open');

    // The box sits in another document than the facet, far away in tab order: move focus into it
    const activeBox = $('.skill-box.active') as HTMLElement | null;
    if (activeBox) {
      activeBox.tabIndex = -1;
      activeBox.setAttribute('role', 'region');
      activeBox.setAttribute('aria-label', target.getAttribute('aria-label') ?? '');
      activeBox.focus({ preventScroll: true });
    }
  };

  const stepSkill = (step: number) => {
    const skills = Array.from(headSvgDoc?.querySelectorAll('.skill') ?? []) as HTMLElement[];
    const current = skills.findIndex((skill) => skill.classList.contains('current'));
    if (current !== -1) {
      openSkill(skills[(current + step + skills.length) % skills.length]);
    }
  };

  const initHead = (head: HTMLObjectElement, doc: Document) => {
    headSymmetry(head);

    headSvgDoc = doc;
    // a replaced document has lost the mark of the open skill
    const activeBox = $('.skill-box.active');
    const current =
      activeBox && Array.from(doc.querySelectorAll('.skill')).find((s) => activeBox.classList.contains(s.id));
    current?.classList.add('current');
    current?.setAttribute('aria-expanded', 'true');

    headSvgDoc.onclick = (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('skill')) {
        openSkill(target);
      } else {
        closeActiveSkillBox();
      }
    };

    headSvgDoc.addEventListener('mouseover', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList?.contains('skill')) {
        showHint(target.getAttribute('aria-label') ?? undefined);
      }
    });

    headSvgDoc.addEventListener('mouseout', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList?.contains('skill')) {
        showHint();
      }
    });

    headSvgDoc.addEventListener('focusin', (e) => {
      const target = e.target as HTMLElement;
      // keyboard focus only: closing a box with the mouse also hands focus back to its facet
      if (target.classList?.contains('skill') && target.matches(':focus-visible')) {
        showHint(target.getAttribute('aria-label') ?? undefined);
      }
    });

    headSvgDoc.addEventListener('focusout', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList?.contains('skill')) {
        showHint();
      }
    });

    // keydown, not keyup: closing a box hands focus back to its facet while Enter is still held,
    // and the keyup that follows must not reopen it
    headSvgDoc.onkeydown = (e) => {
      const target = e.target as HTMLElement;
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && target.classList?.contains('skill')) {
        e.preventDefault();
        openSkill(target);
      }
    };

    headSvgDoc.onkeyup = (e) => {
      if (e.key === 'Escape') {
        closeActiveSkillBox();
      }
    };
  };

  const player = $('#music-player') as HTMLAudioElement | null;
  let earpodPath: Element | null = null;
  let audioHintShown = false;
  const showAudioHint = (shown: boolean) => {
    audioHintShown = shown;
    showHint(shown ? (player?.paused ? 'Play music' : 'Pause music') : undefined);
  };
  const syncPlayingState = () => {
    const isPlaying = Boolean(player && !player.paused);
    earpodPath?.classList.toggle('playing', isPlaying);
    earpodPath?.setAttribute('aria-pressed', String(isPlaying));
    // a tap hovers the earpod before it toggles the music, and nothing moves off it afterwards
    if (audioHintShown) {
      showAudioHint(true);
    }
  };
  player?.addEventListener('play', syncPlayingState);
  player?.addEventListener('pause', syncPlayingState);
  player?.addEventListener('ended', syncPlayingState);

  const initEarpod = (_earpod: HTMLObjectElement, earpodSvgDoc: Document) => {
    if (player) {
      earpodPath = earpodSvgDoc.querySelector('.earpod');
      syncPlayingState();
      const toggleMusic = () => {
        player.volume = 0.5;
        if (player.paused) {
          player.play().catch(() => {});
        } else {
          player.pause();
        }
      };

      earpodSvgDoc.onclick = (e) => {
        if ((e.target as HTMLElement).classList?.contains('earpod')) {
          toggleMusic();
        }
      };

      earpodSvgDoc.onkeyup = (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).classList?.contains('earpod')) {
          toggleMusic();
        }
      };

      earpodSvgDoc.addEventListener('mouseover', (e) => {
        if ((e.target as HTMLElement).classList?.contains('earpod')) {
          showAudioHint(true);
        }
      });
      earpodSvgDoc.addEventListener('mouseout', () => showAudioHint(false));
      earpodSvgDoc.addEventListener('focusin', (e) => {
        if ((e.target as HTMLElement).classList?.contains('earpod')) {
          showAudioHint(true);
        }
      });
      earpodSvgDoc.addEventListener('focusout', () => showAudioHint(false));
    }
  };

  // The browser can replace an <object>'s document after the page has loaded: Chromium refetches the head
  // when a stylesheet is appended to <head>, as browser extensions do. So set each one up on every load.
  const onObjectLoad = (selector: string, setup: (object: HTMLObjectElement, doc: Document) => void) => {
    const object = $(selector) as HTMLObjectElement | null;
    const done = new WeakSet<Document>();
    const run = () => {
      const doc = object?.contentDocument;
      if (object && doc?.readyState === 'complete' && doc.documentElement.localName === 'svg' && !done.has(doc)) {
        done.add(doc);
        setup(object, doc);
      }
    };
    object?.addEventListener('load', run);
    run();
  };
  onObjectLoad('#head', initHead);
  onObjectLoad('#earpod', initEarpod);

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest('.skill-box, .skill-hint, .printable-cv-link')) {
      closeActiveSkillBox();
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') {
      closeActiveSkillBox();
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      stepSkill(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  stepButtons.forEach((button, index) => {
    button.onclick = () => {
      stepSkill(index === 0 ? -1 : 1);
      button.focus(); // openSkill moved focus into the box; stay on the button for repeated presses
    };
  });

  Array.from($$('.close-button') as NodeListOf<HTMLElement>).forEach((closeButton) => {
    closeButton.onclick = closeActiveSkillBox;
  });
};
