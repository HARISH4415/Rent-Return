/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: '#FFFFFF',
        },
        input: 'var(--input)',
        ring: 'var(--ring)',
        primary: {
          DEFAULT: '#5420A8',
          hover: '#43188A',
          light: '#EFE9FA',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#7C3AED',
          light: '#F3EEFF',
          foreground: '#FFFFFF',
        },
        surface: {
          bg: '#F8F7FC',
          card: '#FFFFFF',
        },
        ink: {
          main: '#19152B',
          muted: '#77738A',
        },
        border: {
          DEFAULT: '#EAE6F2',
          subtle: '#EAE6F2',
        },
        status: {
          success: '#16A36A',
          warning: '#F2A93B',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(25, 21, 43, 0.04), 0 8px 24px -6px rgba(25, 21, 43, 0.06)',
        'card-hover': '0 20px 40px -12px rgba(84, 32, 168, 0.16), 0 4px 12px -2px rgba(25, 21, 43, 0.05)',
        float: '0 20px 50px -15px rgba(25, 21, 43, 0.18)',
      },
    },
  },
  plugins: [],
};
