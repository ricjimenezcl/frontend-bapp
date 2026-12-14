/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts,scss}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        'bapp-bg': 'var(--bapp-bg-page)',
        'bapp-card': 'var(--bapp-bg-card)',
        'bapp-raised': 'var(--bapp-bg-card-raised)',
        'bapp-primary': 'var(--bapp-color-primary)',
        'bapp-text': 'var(--bapp-text-primary)',
        'bapp-muted': 'var(--bapp-text-secondary)',
      },
      borderRadius: {
        'bapp-sm': 'var(--bapp-radius-sm)',
        'bapp-md': 'var(--bapp-radius-md)',
        'bapp-lg': 'var(--bapp-radius-lg)',
      },
      spacing: {
        'bapp-page': 'var(--bapp-page-padding)',
      },
    },
  },
  plugins: [],
};
