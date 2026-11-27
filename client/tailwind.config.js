/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F3FF',
          100: '#E4E8FE',
          200: '#CAD3FD',
          300: '#A3B3FC',
          400: '#6F87F9',
          500: '#435DF6',
          600: '#364BEB',
          700: '#2B3AD4',
          800: '#2631AB',
          900: '#232D86',
        },
        surface: {
          bg: '#FAFAFA',
          subtle: '#F4F4F6',
          sidebar: '#FBFBFC',
          card: '#FFFFFF',
          border: '#E8E8EC',
          borderLight: '#F0F0F3',
        },
        ink: {
          primary: '#18181B',
          secondary: '#71717A',
          tertiary: '#A1A1AA',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        'modal': '0 8px 30px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'dropdown': '0 4px 16px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.02)',
      },
      borderRadius: {
        'sm': '6px',
        'DEFAULT': '8px',
        'md': '10px',
        'lg': '12px',
        'xl': '14px',
        '2xl': '16px',
      }
    },
  },
  plugins: [],
}
