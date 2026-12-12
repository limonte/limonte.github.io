/** @type {import('tailwindcss').Config} */
export default {
  content: ['./cv/index.html'],
  theme: {
    extend: {
      // the landing page's palette (src/styles.scss)
      colors: {
        accent: '#ffdf4f',
        muted: '#c9c2a0',
      },
    },
  },
  plugins: [],
};
