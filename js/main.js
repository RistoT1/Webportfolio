export class MainUI {
    constructor(onReady) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init(onReady));
        } else {
            this.init(onReady);
        }
    }

    init(onReady) {
        this.setupMobileMenu();
        this.setupSmoothScroll();
        this.handleScrollParam();
        if (onReady) onReady();
    }

    handleScrollParam() {
        const params = new URLSearchParams(window.location.search);
        const section = params.get('s');
        if (!section) return;

        // Wipe the ?s= param from URL immediately
        history.replaceState(null, '', '/');

        const target = document.querySelector('#' + section);
        if (!target) return;

        // Jump straight there: a long smooth scroll from another page can stop short
        setTimeout(() => {
            target.scrollIntoView({ behavior: 'instant' });
        }, 100);
    }

    setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            const href = link.getAttribute('href');
            if (href === '#') return;

            link.addEventListener('click', (e) => {
                const target = document.querySelector(href);
                if (!target) return;

                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    setupMobileMenu() {
        const mobileToggle = document.getElementById('mobile-toggle');
        const navMenu = document.getElementById('nav-menu');

        if (!mobileToggle || !navMenu) return;

        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            const open = navMenu.classList.toggle('active');
            mobileToggle.setAttribute('aria-expanded', open);
        });

        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }
}
