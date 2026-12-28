import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0B1626',
          900: '#0F1E33',
          800: '#162942',
          700: '#1E3656',
        },
        teal: {
          800: '#164149',
          700: '#1E5660',
          600: '#286E7A',
          300: '#9CC3CA',
          100: '#E3ECEE',
        },
        burgundy: {
          800: '#611B27',
          700: '#7A2332',
          600: '#962E40',
          400: '#C4566A',
          100: '#F5E8EA',
        },
        surface: {
          50: '#F6F7F9',
        },
        ink: {
          900: '#111827',
          600: '#4B5563',
          400: '#9CA3AF',
        },
        line: {
          200: '#DCE2E8',
        },
      },
      opacity: {
        12: '0.12',
      },
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', '"Apple SD Gothic Neo"', '"Noto Sans KR"', 'sans-serif'],
        hanja: ['"Noto Sans KR"', '"Apple SD Gothic Neo"', '"Malgun Gothic"', 'sans-serif'],
        latin: ['var(--font-jakarta)', '"Pretendard Variable"', 'Pretendard', '"Noto Sans KR"', 'sans-serif'],
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
