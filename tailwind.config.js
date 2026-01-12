/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--bg-main)",
                panel: "var(--bg-panel)",
                accent: "var(--accent-primary)",
                "accent-secondary": "var(--accent-secondary)",
                muted: "var(--text-muted)",
            },
            fontFamily: {
                sans: ['var(--font-sans)'],
                serif: ['var(--font-serif)'],
                display: ['var(--font-display)'],
            },
            boxShadow: {
                soft: "var(--shadow-soft)",
                glow: "var(--effect-glow)",
            },
            transitionTimingFunction: {
                soft: "var(--ease-soft)",
                strong: "var(--ease-strong)",
                elastic: "var(--ease-elastic)",
            }
        },
    },
    plugins: [],
};
