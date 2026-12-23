export class Animations {
    constructor() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        this.reveal();
        this.typeSubtitle();
    }

    // Content is visible by default; only blocks below the fold get hidden first
    reveal() {
        const blocks = document.querySelectorAll(
            '.section h2, .jobs li, .feature, .card, .skills > div, .about, .theme, .contact-form'
        );

        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add('shown');
                observer.unobserve(entry.target);
            }
        }, { rootMargin: '0px 0px -40px 0px' });

        for (const el of blocks) {
            if (el.getBoundingClientRect().top < window.innerHeight) continue;
            el.classList.add('reveal');
            observer.observe(el);
        }
    }

    typeSubtitle() {
        const el = document.querySelector('.hero-subtitle');
        if (!el) return;

        const text = el.textContent;
        el.setAttribute('aria-label', text);
        let i = 0;
        const step = () => {
            el.textContent = text.slice(0, ++i);
            if (i < text.length) setTimeout(step, 90);
        };
        setTimeout(step, 400);
    }
}
