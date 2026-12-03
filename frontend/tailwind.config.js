/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // NexusOps design tokens
        surface: {
          base: '#080E1A',
          elevated: '#0F1829',
          overlay: '#16213A',
          border: '#1E2D47',
          'border-subtle': '#152038',
        },
        accent: {
          cyan: '#06B6D4',
          'cyan-dim': '#0E7490',
          violet: '#8B5CF6',
          'violet-dim': '#6D28D9',
          blue: '#3B82F6',
        },
        status: {
          critical: '#EF4444',
          'critical-dim': '#7F1D1D',
          high: '#F97316',
          'high-dim': '#7C2D12',
          medium: '#F59E0B',
          'medium-dim': '#78350F',
          low: '#10B981',
          'low-dim': '#064E3B',
          info: '#3B82F6',
        },
        text: {
          primary: '#F1F5F9',
          secondary: '#94A3B8',
          muted: '#475569',
          dim: '#334155',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(6, 182, 212, 0.15)',
        'glow-violet': '0 0 20px rgba(139, 92, 246, 0.15)',
        'card': '0 1px 3px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.2s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(-8px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
