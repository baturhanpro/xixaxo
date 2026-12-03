export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        t: {
          bg: 'var(--bg)',
          fg: 'var(--fg)',
          hover: 'var(--hover)',
          accent: 'var(--accent)',
          on: 'var(--on)',
        },
      },
    },
  },
  plugins: [],
}