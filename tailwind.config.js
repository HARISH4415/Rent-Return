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
          DEFAULT: '#EAB308',
          hover: '#CA8A04',
          light: '#FEF9C3',
          foreground: '#1C1917',
        },
        secondary: {
          DEFAULT: '#FACC15',
          light: '#FEFCE8',
          foreground: '#1C1917',
        },
        surface: {
          bg: '#FFFDF5',
          card: '#FFFFFF',
        },
        ink: {
          main: '#1C1917',
          muted: '#6B6559',
        },
        border: {
          DEFAULT: '#EFE9D5',
          subtle: '#EFE9D5',
        },
        status: {
          success: '#16A36A',
          warning: '#D97706',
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
        card: '0 1px 2px rgba(28, 25, 23, 0.04), 0 8px 24px -6px rgba(28, 25, 23, 0.06)',
        'card-hover': '0 20px 40px -12px rgba(234, 179, 8, 0.22), 0 4px 12px -2px rgba(28, 25, 23, 0.05)',
        float: '0 20px 50px -15px rgba(28, 25, 23, 0.18)',
      },
    },
  },
  plugins: [],
};
