import { $ } from './utils';

const FALLBACK_STARS = '18k+';

export const getSweetAlert2Stars = () => {
  const starsContainer = $('#sweetalert2-stars-count') as HTMLElement | null;
  if (!starsContainer) {
    return;
  }

  fetch('https://api.github.com/repos/sweetalert2/sweetalert2')
    .then((response) => {
      if (!response.ok) {
        throw new Error(`GitHub API responded with ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      starsContainer.innerText = data.stargazers_count
        ? new Intl.NumberFormat().format(data.stargazers_count)
        : FALLBACK_STARS;
    })
    .catch(() => {
      starsContainer.innerText = FALLBACK_STARS;
    });
};
