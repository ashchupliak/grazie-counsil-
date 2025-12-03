/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkClass: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'monospace'],
      },
      colors: {
        dark: {
          bg: {
            primary: '#1E1E1E',
            secondary: '#2D2D2D',
            tertiary: '#3D3D3D',
            hover: '#404040',
          },
          text: {
            primary: '#E8E8E8',
            secondary: '#A0A0A0',
            muted: '#707070',
          },
          border: {
            DEFAULT: '#404040',
            light: '#4D4D4D',
          },
        },
        light: {
          bg: {
            primary: '#FFFFFF',
            secondary: '#F5F5F5',
            tertiary: '#EBEBEB',
            hover: '#E8E8E8',
          },
          text: {
            primary: '#1E1E1E',
            secondary: '#5C5C5C',
            muted: '#8C8C8C',
          },
          border: {
            DEFAULT: '#E0E0E0',
            light: '#D0D0D0',
          },
        },
        accent: {
          blue: '#2D7FF9',
          green: '#18B368',
          red: '#E63946',
          yellow: '#F77F00',
          purple: '#9D4EDD',
        },
        status: {
          running: '#18B368',
          starting: '#2D7FF9',
          stopping: '#F77F00',
          terminated: '#8C8C8C',
          error: '#E63946',
          success: '#18B368',
        },
      },
      animation: {
        'shimmer': 'shimmer 2s infinite',
        'pulse-subtle': 'pulse-subtle 2s infinite',
        'slide-in': 'slide-in 0.3s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
