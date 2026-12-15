/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts,scss}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      /* ── COLORES ── */
      colors: {
        // Colores del sistema BAPP (nuevos)
        'bapp-primary': 'var(--bapp-color-primary)',      // Naranja #FFA05C
        'bapp-dark': 'var(--bapp-color-dark)',            // Naranja oscuro #F06500
        'bapp-bg': 'var(--bapp-bg-page)',                 // #161512
        'bapp-card': 'var(--bapp-bg-card)',               // #1F1E1A
        'bapp-raised': 'var(--bapp-bg-card-raised)',      // #2A2925
        'bapp-text': 'var(--bapp-text-primary)',          // #FFFFFF
        'bapp-muted': 'var(--bapp-text-secondary)',       // #A1A1AA
        'bapp-disabled': 'var(--bapp-text-tertiary)',     // #71717A
        'bapp-success': 'var(--bapp-color-success)',      // #10B981
        'bapp-warning': 'var(--bapp-color-warning)',      // #F59E0B
        'bapp-error': 'var(--bapp-color-danger)',         // #EF4444
        'bapp-info': 'var(--bapp-color-info)',            // #3B82F6
        'bapp-accent': 'var(--bapp-color-accent)',        // #3B82F6
      },
      
      /* ── BORDER RADIUS ── */
      borderRadius: {
        'bapp-sm': 'var(--bapp-radius-sm)',               // 8px
        'bapp-md': 'var(--bapp-radius-md)',               // 12px
        'bapp-lg': 'var(--bapp-radius-lg)',               // 16px
        'bapp-pill': 'var(--bapp-radius-full)',           // 9999px
      },
      
      /* ── ESPACIADOS ── */
      spacing: {
        'bapp-page': 'var(--bapp-page-padding)',          // 16px
        'bapp-xs': 'var(--bapp-space-xs)',                // 4px
        'bapp-sm': 'var(--bapp-space-sm)',                // 8px
        'bapp-md': 'var(--bapp-space-md)',                // 12px
        'bapp-lg': 'var(--bapp-space-lg)',                // 16px
        'bapp-xl': 'var(--bapp-space-xl)',                // 24px
        'bapp-2xl': 'var(--bapp-space-8)',                // 32px
      },
      
      /* ── SOMBRAS ── */
      boxShadow: {
        'bapp-sm': 'var(--bapp-shadow-sm)',
        'bapp-md': 'var(--bapp-shadow-md)',
        'bapp-lg': 'var(--bapp-shadow-lg)',
        'bapp-xl': 'var(--bapp-shadow-xl)',
        'bapp-card': 'var(--bapp-shadow-card)',
        'bapp-modal': 'var(--bapp-shadow-modal)',
      },
      
      /* ── TIPOGRAFÍA ── */
      fontSize: {
        'bapp-xs': 'var(--bapp-text-xs)',                 // 12px
        'bapp-sm': 'var(--bapp-text-sm)',                 // 14px
        'bapp-base': 'var(--bapp-text-md)',               // 16px
        'bapp-lg': 'var(--bapp-text-lg)',                 // 18px
        'bapp-xl': 'var(--bapp-text-xl)',                 // 20px
        'bapp-2xl': 'var(--bapp-text-2xl)',               // 24px
        'bapp-3xl': 'var(--bapp-text-3xl)',               // 30px
      },
      
      /* ── TRANSICIONES ── */
      transitionDuration: {
        'bapp-fast': 'var(--bapp-duration-fast)',         // 120ms
        'bapp-base': 'var(--bapp-duration-normal)',       // 200ms
        'bapp-slow': 'var(--bapp-duration-slow)',         // 300ms
      },
      
      /* ── ANIMACIONES CUSTOMIZADAS ── */
      animation: {
        'spin': 'spin 1s linear infinite',
        'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce': 'bounce 1s infinite',
        'shimmer': 'shimmer 2s infinite',
        'slide-in-up': 'slideInUp 300ms ease-out',
        'scale-in': 'scaleIn 200ms ease-out',
        'fade-in': 'fadeIn 200ms ease-out',
      },
      
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        slideInUp: {
          'from': {
            transform: 'translateY(10px)',
            opacity: '0',
          },
          'to': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },
        scaleIn: {
          'from': {
            transform: 'scale(0.95)',
            opacity: '0',
          },
          'to': {
            transform: 'scale(1)',
            opacity: '1',
          },
        },
        fadeIn: {
          'from': {
            opacity: '0',
          },
          'to': {
            opacity: '1',
          },
        },
      },
      
      /* ── GRADIENTES ── */
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #FFA05C 0%, #F06500 100%)',
        'gradient-primary-radial': 'radial-gradient(circle at center, #EA8945 0%, #161512 100%)',
        'gradient-dark': 'linear-gradient(135deg, #353A40 0%, #121416 100%)',
        'gradient-hero': 'linear-gradient(135deg, #FFA05C 0%, #F06500 100%)',
      },
      
      /* ── SOMBRAS ENHANCED ── */
      boxShadow: {
        'bapp-sm': 'var(--bapp-shadow-sm)',
        'bapp-md': 'var(--bapp-shadow-md)',
        'bapp-lg': 'var(--bapp-shadow-lg)',
        'bapp-xl': 'var(--bapp-shadow-xl)',
        'bapp-card': 'var(--bapp-shadow-card)',
        'bapp-modal': 'var(--bapp-shadow-modal)',
        'bapp-primary': '0 4px 16px rgba(255, 160, 92, 0.3)',
        'bapp-primary-lg': '0 6px 24px rgba(255, 160, 92, 0.4)',
        'bapp-primary-xl': '0 8px 32px rgba(234, 137, 69, 0.3)',
        'bapp-inset': 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        'bapp-inset-strong': 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
      
      /* ── Z-INDEX ── */
      zIndex: {
        'bapp-base': '0',
        'bapp-raised': '10',
        'bapp-dropdown': '100',
        'bapp-sticky': '200',
        'bapp-overlay': '300',
        'bapp-modal': '400',
        'bapp-toast': '500',
        'bapp-tooltip': '600',
      },
    },
  },
  plugins: [],
};
