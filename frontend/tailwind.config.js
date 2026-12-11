/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'dark-brown': '#593D2B',
        'warm-brown': '#A67C52',
        'ivory-white': '#F5F0E8',
        'pure-white': '#FFFFFF',
        'sand-beige': '#D8C5AF',
        charcoal: '#29231F',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.18em',
        refined: '0.08em',
      },
      boxShadow: {
        subtle: '0 8px 30px rgba(41, 35, 31, 0.06)',
        card: '0 4px 20px rgba(89, 61, 43, 0.07)',
      },
    },
  },
  plugins: [],
};
