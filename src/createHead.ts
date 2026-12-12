import './components/my-skill.ts';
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
  const defaultHint = hint?.textContent ?? '';

  const showHint = (label?: string) => {
    if (!hint) {
      return;
    }
    if (label) {
      hint.textContent = label;
      hint.classList.add('is-label');
      hint.classList.remove('is-hidden');
    } else if (hasOpenedSkill) {
      hint.classList.remove('is-label');
      hint.classList.add('is-hidden');
    } else {
      hint.textContent = defaultHint;
      hint.classList.remove('is-label', 'is-hidden');
    }
  };

  const closeActiveSkillBox = () => {
    const activeBox = $('.skill-box.active') as HTMLElement | null;
    if (!activeBox) {
      return;
    }
    activeBox.classList.remove('active');
    activeBox.style.height = '1px';
    activeBox.style.opacity = '0';
    activeBox.style.top = '400px';
    headSvgDoc?.querySelector('.current')?.classList.remove('current');
    $('#head')?.classList.remove('skillbox-open');
    $('#earpod-container')?.classList.remove('skillbox-open');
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
    showHint();

    headSvgDoc?.querySelector('.current')?.classList.remove('current');
    target.classList.add('current');

    const skillName = target.getAttribute('id') as string;
    const skillBoxes = $$('.skill-box') as NodeListOf<HTMLElement>;
    Array.from(skillBoxes).forEach((box) => {
      box.classList.remove('active');
      box.style.height = '1px';
      box.style.opacity = '0';
      box.style.top = '400px';
      if (box.classList.contains(skillName)) {
        box.classList.add('active');
        box.style.height = 'auto';
        box.style.top = '430px';
        box.style.opacity = '1';
      }
    });
    $('#head')?.classList.add('skillbox-open');
    $('#earpod-container')?.classList.add('skillbox-open');
  };

  const init = () => {
    const head = $('#head') as HTMLObjectElement | null;
    if (!head?.contentDocument) {
      return;
    }
    headSymmetry(head);

    headSvgDoc = head.contentDocument;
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
      if (target.classList?.contains('skill')) {
        showHint(target.getAttribute('aria-label') ?? undefined);
      }
    });

    headSvgDoc.addEventListener('focusout', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList?.contains('skill')) {
        showHint();
      }
    });

    headSvgDoc.onkeyup = (e) => {
      const target = e.target as HTMLElement;
      if (e.key === 'Enter' || e.key === ' ') {
        if (target.tagName === 'polygon' && target.classList.contains('skill')) {
          openSkill(target);
        }
      }
      if (e.key === 'Escape') {
        closeActiveSkillBox();
      }
    };

    const earpod = $('#earpod') as HTMLObjectElement | null;
    const earpodSvgDoc = earpod?.contentDocument;
    const player = $('#music-player') as HTMLAudioElement | null;
    if (earpodSvgDoc && player) {
      const earpodPath = earpodSvgDoc.querySelector('.earpod');
      const syncPlayingState = () => {
        const isPlaying = !player.paused;
        earpodPath?.classList.toggle('playing', isPlaying);
        earpodPath?.setAttribute('aria-pressed', String(isPlaying));
      };
      const toggleMusic = () => {
        player.volume = 0.5;
        if (player.paused) {
          player.play().catch(() => {});
        } else {
          player.pause();
        }
      };

      player.addEventListener('play', syncPlayingState);
      player.addEventListener('pause', syncPlayingState);
      player.addEventListener('ended', syncPlayingState);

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

      const showAudioHint = () => showHint(player.paused ? 'Play music' : 'Pause music');
      earpodSvgDoc.addEventListener('mouseover', (e) => {
        if ((e.target as HTMLElement).classList?.contains('earpod')) {
          showAudioHint();
        }
      });
      earpodSvgDoc.addEventListener('mouseout', () => showHint());
      earpodSvgDoc.addEventListener('focusin', (e) => {
        if ((e.target as HTMLElement).classList?.contains('earpod')) {
          showAudioHint();
        }
      });
      earpodSvgDoc.addEventListener('focusout', () => showHint());
    }
  };

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init, { once: true });
  }

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest('.skill-box, .printable-cv-link')) {
      closeActiveSkillBox();
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') {
      closeActiveSkillBox();
    }
  });

  Array.from($$('.close-button') as NodeListOf<HTMLElement>).forEach((closeButton) => {
    closeButton.onclick = closeActiveSkillBox;
  });
};
