import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/scene/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        carbon: '#1A1A1A',
        navy: '#05193B',
        cream: '#FFF7DC',
        lime: '#C6FE33',
        orange: '#FD6021',
        pureBlack: '#000000',
        pureWhite: '#FFFFFF',
      },
      fontFamily: {
        display: [
          'Tek Arabic Condensed',
          'var(--font-display)',
          'Barlow Condensed',
          'sans-serif',
        ],
        mono: ['var(--font-mono)', 'Fira Code', 'monospace'],
        sans: ['var(--font-body)', 'Bai Jamjuree', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        bta: '24px',
      },
      gridTemplateColumns: {
        16: 'repeat(16, minmax(0, 1fr))',
      },
    },
  },
  plugins: [],
};

export default config;
