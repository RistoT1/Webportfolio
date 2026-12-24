// Photo cards circling the title: drag, scroll or let them drift
export class Orbit {
    constructor(section) {
        this.section = section;
        this.cards = [...section.querySelectorAll('.card')];
        this.now = section.querySelector('.orbit-now');
        this.angle = 0;
        this.speed = 0;
        this.drift = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.0011;

        new IntersectionObserver(([entry]) => {
            this.visible = entry.isIntersecting;
            if (this.visible) this.start();
        }).observe(section);

        let lastScroll = window.scrollY;
        window.addEventListener('scroll', () => {
            if (this.drift) this.speed += (window.scrollY - lastScroll) * 0.00006;
            lastScroll = window.scrollY;
        }, { passive: true });

        section.addEventListener('pointerover', (event) => { this.hover = event.pointerType === 'mouse' && !!event.target.closest('.card'); });
        section.addEventListener('pointerleave', () => { this.hover = false; });
        section.addEventListener('focusin', (event) => this.bringForward(event.target));
        section.addEventListener('focusout', () => { this.target = null; });
        this.listenDrag();
        window.addEventListener('resize', () => this.place());
        this.place();
    }

    listenDrag() {
        let startX = null;
        let lastX = 0;
        const { section } = this;

        section.addEventListener('pointerdown', (event) => {
            startX = lastX = event.clientX;
            this.moved = false;
        });
        window.addEventListener('pointermove', (event) => {
            if (startX === null) return;
            if (!this.moved && Math.abs(event.clientX - startX) < 6) return;
            this.moved = true;
            this.target = null;
            section.classList.add('dragging');
            this.speed = (lastX - event.clientX) * 0.0035;
            this.angle += this.speed;
            lastX = event.clientX;
        });
        const stop = () => {
            startX = null;
            section.classList.remove('dragging');
        };
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
        // a drag that ends on a card must not open it
        section.addEventListener('click', (event) => {
            if (!this.moved) return;
            event.preventDefault();
            event.stopPropagation();
            this.moved = false;
        }, true);
    }

    // keyboard: the focused card turns to the front
    bringForward(card) {
        const index = this.cards.indexOf(card);
        if (index < 0 || !card.matches(':focus-visible')) return;
        const turn = Math.PI * 2;
        const goal = Math.PI / 2 - (index * turn) / this.cards.length;
        this.target = goal + Math.round((this.angle - goal) / turn) * turn;
        this.start();
    }

    start() {
        if (this.running) return;
        this.running = true;
        const step = () => {
            if (!this.visible) { this.running = false; return; }
            const dragging = this.section.classList.contains('dragging');
            if (this.target != null) {
                this.angle += (this.target - this.angle) * 0.14;
                this.speed = 0;
            } else if (!dragging) {
                this.speed *= 0.95;
                this.angle += this.speed + (this.hover ? 0 : this.drift);
            }
            this.place();
            requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    place() {
        const { clientWidth: width, clientHeight: height } = this.section;
        const radiusX = Math.min(width * 0.39, 540);
        const radiusY = height * 0.26;
        let front = null;

        this.cards.forEach((card, index) => {
            const a = this.angle + (index * Math.PI * 2) / this.cards.length;
            const near = (Math.sin(a) + 1) / 2;
            const x = Math.cos(a) * radiusX * (0.72 + near * 0.28);
            const y = Math.sin(a) * radiusY;
            const scale = 0.34 + near * 0.72;
            card.style.transform = `translate(${x}px, ${y}px) perspective(900px) rotateY(${Math.cos(a) * -32}deg) rotate(${Math.cos(a) * -9}deg) scale(${scale})`;
            card.style.zIndex = Math.round(near * 100);
            card.style.setProperty('--shade', ((1 - near) * 0.65).toFixed(3));
            if (!front || near > front.near) front = { near, card };
        });

        const name = front.card.querySelector('strong').textContent;
        if (this.now.textContent !== name) this.now.textContent = name;
    }
}
