export const createBackground = async () => {
  document.body.style.backgroundColor = '#000';

  try {
    const [{ tsParticles }, { loadBasic }, { loadParticlesLinksInteraction }] = await Promise.all([
      // @ts-ignore CDN
      import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/@tsparticles/engine@3.1.0/+esm'),
      // @ts-ignore CDN
      import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/@tsparticles/basic@3.1.0/+esm'),
      // @ts-ignore CDN
      import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/@tsparticles/interaction-particles-links@3.1.0/+esm'),
    ]);

    await loadBasic(tsParticles);
    await loadParticlesLinksInteraction(tsParticles);

    const numParticles = Math.round((window.screen.availWidth * window.screen.availHeight) / 10_000);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    await tsParticles.load({
      id: 'tsparticles',
      options: {
        particles: {
          number: {
            value: numParticles,
          },
          color: {
            value: ['#aa73ff', '#f8c210', '#83d238', '#33b1f8'],
          },
          links: {
            enable: true,
            distance: 150,
            opacity: 0.3,
          },
          shape: {
            type: 'circle',
          },
          opacity: {
            value: 0.3,
          },
          size: {
            value: {
              min: 2,
              max: 4,
            },
          },
          move: {
            enable: !prefersReducedMotion,
            speed: 0.2,
          },
        },
        background: {
          color: '#000',
        },
      },
    });
  } catch (error) {
    console.error('Failed to load particle background:', error);
  }
};
