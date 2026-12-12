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
    if (!target.classList.contains('skill') || target.classList.contains('current')) {
      return;
    }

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
      openSkill(e.target as HTMLElement);
    };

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
    if (earpodSvgDoc) {
      earpodSvgDoc.onclick = (e) => {
        const target = e.target as HTMLElement;
        if (!target.classList.contains('earpod')) {
          return;
        }
        const player = $('#music-player') as HTMLAudioElement | null;
        if (!player) {
          return;
        }
        player.volume = 0.5;
        if (player.paused) {
          player.play().catch(() => {});
        } else {
          player.pause();
        }
      };
    }
  };

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init, { once: true });
  }

  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') {
      closeActiveSkillBox();
    }
  });

  Array.from($$('.close-button') as NodeListOf<HTMLElement>).forEach((closeButton) => {
    closeButton.onclick = closeActiveSkillBox;
  });
};
