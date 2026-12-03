/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],

  /*
   * Safelist — force JIT to pre-generate every custom utility used in
   * @apply directives inside globals.css.  Without this, @apply fails
   * because the CSS is processed before content scanning completes.
   */
  safelist: [
    // ── Text ──────────────────────────────────────────────────────
    'text-ink', 'text-ink-secondary', 'text-ink-muted', 'text-ink-disabled',
    'text-primary', 'text-secondary', 'text-accent', 'text-info', 'text-white',
    'text-success', 'text-success-dark',
    'text-warning', 'text-warning-dark',
    'text-danger',  'text-danger-dark',
    // ── Background ────────────────────────────────────────────────
    'bg-page', 'bg-canvas', 'bg-surface-raised', 'bg-surface-sunken',
    'bg-primary', 'bg-primary-50', 'bg-primary-100', 'bg-primary-200',
    'bg-secondary-light', 'bg-accent-light',
    'bg-success', 'bg-success-light',
    'bg-warning', 'bg-warning-light',
    'bg-danger',  'bg-danger-light',
    'bg-info',    'bg-info-light',
    'bg-line', 'bg-ink',
    // ── Border ────────────────────────────────────────────────────
    'border-line', 'border-line-strong', 'border-line-subtle',
    'border-primary', 'border-primary-200',
    'border-secondary', 'border-secondary-light',
    'border-success', 'border-warning', 'border-danger', 'border-info',
    // ── Shadow ────────────────────────────────────────────────────
    'shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg',
    'shadow-primary', 'shadow-primary-sm',
    // ── Hover variants ────────────────────────────────────────────
    'hover:text-ink', 'hover:text-primary',
    'hover:bg-surface-raised', 'hover:bg-primary-50', 'hover:bg-primary-100',
    'hover:border-line', 'hover:border-line-strong',
    'hover:shadow-md',
    // ── Focus variants ────────────────────────────────────────────
    'focus:border-primary', 'focus-visible:ring-2',
    // ── Active / pressed ─────────────────────────────────────────
    'active:scale-95', 'active:scale-[0.98]',
  ],

  theme: {
    extend: {
      colors: {
        // ── Core Surfaces ──────────────────────────────────────
        page: '#F7F8FC',
        canvas: '#FFFFFF',
        'surface-raised': '#F0F1F9',
        'surface-sunken': '#ECEEF6',

        // ── Brand ─────────────────────────────────────────────
        primary: {
          DEFAULT: '#6558D3',
          50:  '#F0EEFB',
          100: '#E0DCF7',
          200: '#C2BAF0',
          300: '#A397E8',
          400: '#8575DF',
          500: '#6558D3',
          600: '#5346C4',
          700: '#4237A8',
          800: '#32288C',
          900: '#221A70',
        },
        secondary: {
          DEFAULT: '#8B7CF6',
          light: '#EDE9FE',
        },
        accent: {
          DEFAULT: '#38BDF8',
          light: '#E0F5FF',
        },

        // ── Semantic ───────────────────────────────────────────
        success: {
          DEFAULT: '#16A37A',
          light: '#DCFAEF',
          dark:  '#0D7558',
        },
        warning: {
          DEFAULT: '#E9A23B',
          light: '#FEF3DC',
          dark:  '#B87520',
        },
        danger: {
          DEFAULT: '#E45B70',
          light: '#FDE8EC',
          dark:  '#C03050',
        },
        info: {
          DEFAULT: '#3B82F6',
          light: '#DBEAFE',
        },

        // ── Text ──────────────────────────────────────────────
        ink: {
          DEFAULT: '#20243A',
          secondary: '#7B8197',
          muted: '#A0A6BE',
          disabled: '#C8CCDB',
        },

        // ── Borders ───────────────────────────────────────────
        line: {
          DEFAULT: '#E9EAF2',
          strong: '#D5D7E5',
          subtle: '#F2F3F9',
        },

        // ── Priority aliases ──────────────────────────────────
        critical: '#E45B70',
        high:     '#E9A23B',
        medium:   '#3B82F6',
        low:      '#16A37A',
      },

      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },

      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
        xs:   ['0.75rem',  { lineHeight: '1.125rem' }],
        sm:   ['0.875rem', { lineHeight: '1.375rem' }],
        base: ['1rem',     { lineHeight: '1.625rem' }],
        lg:   ['1.125rem', { lineHeight: '1.75rem' }],
        xl:   ['1.25rem',  { lineHeight: '1.875rem' }],
        '2xl':['1.5rem',   { lineHeight: '2rem' }],
        '3xl':['1.875rem', { lineHeight: '2.375rem' }],
      },

      borderRadius: {
        sm:  '6px',
        DEFAULT: '8px',
        md:  '10px',
        lg:  '12px',
        xl:  '16px',
        '2xl': '20px',
        full: '9999px',
      },

      boxShadow: {
        'xs':   '0 1px 2px rgba(32,36,58,0.05)',
        'sm':   '0 1px 3px rgba(32,36,58,0.08), 0 1px 2px rgba(32,36,58,0.04)',
        'md':   '0 4px 8px rgba(32,36,58,0.08), 0 2px 4px rgba(32,36,58,0.04)',
        'lg':   '0 8px 24px rgba(32,36,58,0.10), 0 2px 6px rgba(32,36,58,0.05)',
        'xl':   '0 20px 40px rgba(32,36,58,0.12), 0 4px 10px rgba(32,36,58,0.06)',
        'inner-sm': 'inset 0 1px 2px rgba(32,36,58,0.06)',
        'primary': '0 4px 14px rgba(101,88,211,0.25)',
        'primary-sm': '0 2px 8px rgba(101,88,211,0.20)',
      },

      spacing: {
        '4.5': '1.125rem',
        '13':  '3.25rem',
        '15':  '3.75rem',
        '18':  '4.5rem',
        '22':  '5.5rem',
        '26':  '6.5rem',
      },

      animation: {
        'fade-in':    'fadeIn 0.2s ease-out',
        'slide-up':   'slideUp 0.25s ease-out',
        'slide-right':'slideRight 0.25s ease-out',
        'scale-in':   'scaleIn 0.15s ease-out',
        'pulse-soft': 'pulseSoft 2.5s ease-in-out infinite',
        'shimmer':    'shimmer 1.6s linear infinite',
        'count-up':   'countUp 0.6s ease-out',
      },

      keyframes: {
        fadeIn:    { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp:   { from: { transform: 'translateY(8px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        slideRight:{ from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        scaleIn:   { from: { transform: 'scale(0.96)', opacity: '0' }, to: { transform: 'scale(1)', opacity: '1' } },
        pulseSoft: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.5' } },
        shimmer:   { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        countUp:   { from: { transform: 'translateY(10px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
      },

      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
