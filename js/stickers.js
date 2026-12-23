// Moving stickers in the About scrapbook, played by Rive (img/stickers/*.riv).
// The player is about 400 kB, so it is fetched only when the board is getting close.

const PLAYER = 'https://cdn.jsdelivr.net/npm/@rive-app/canvas-lite@2.61.0/rive';
const INTEGRITY = 'sha384-vQCvaezmxCLYGgkco8z72adDmYh6/wsUsJRcHnjSqe/mdoesUieUAaRQaVjhB1mf';

const loadPlayer = () => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    Object.assign(script, { src: `${PLAYER}.js`, integrity: INTEGRITY, crossOrigin: 'anonymous', onload: resolve, onerror: reject });
    document.head.append(script);
});

export class Stickers {
    constructor() {
        this.board = document.querySelector('.board');
        if (!this.board) return;
        this.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const near = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            near.disconnect();
            this.start();
        }, { rootMargin: '600px' });
        near.observe(this.board);
    }

    async start() {
        const arts = [...this.board.querySelectorAll('.art')];
        if (this.still) return arts.forEach((art) => this.picture(art));
        try {
            await loadPlayer();
            window.rive.RuntimeLoader.setWasmUrl(`${PLAYER}.wasm`);
            arts.forEach((art) => this.play(art));
        } catch {
            arts.forEach((art) => this.picture(art));
        }
    }

    play(art) {
        const canvas = document.createElement('canvas');
        art.prepend(canvas);
        const player = new window.rive.Rive({
            canvas,
            src: `img/stickers/${art.dataset.sticker}.riv`,
            stateMachine: 'Sticker',
            autoplay: false,
            shouldDisableRiveListeners: true,
            onLoad: () => {
                player.resizeDrawingSurfaceToCanvas();
                new ResizeObserver(() => player.resizeDrawingSurfaceToCanvas()).observe(canvas);
                this.pause(canvas, player);
                this.listen(art, player);
            },
            onLoadError: () => { canvas.remove(); this.picture(art); },
        });
    }

    // a sticker moves only while it can be seen, and its story starts when most of it is in view
    pause(canvas, player) {
        new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio >= 0.6) player.play('Sticker');
            else if (!entry.isIntersecting) player.pause('Sticker');
        }, { threshold: [0, 0.6] }).observe(canvas);
    }

    // .hit has the outline of the figure, so the photos around it still get their own hover
    listen(art, player) {
        const hit = art.querySelector('.hit');
        const hover = player.stateMachineInputs('Sticker').find((input) => input.name === 'hover');
        let leaving;
        hit.addEventListener('pointerenter', () => { clearTimeout(leaving); hover.value = true; });
        hit.addEventListener('pointerleave', (event) => {
            leaving = setTimeout(() => { hover.value = false; }, event.pointerType === 'touch' ? 600 : 0);
        });
    }

    picture(art) {
        const image = new Image();
        image.src = `img/stickers/${art.dataset.sticker}.svg`;
        image.alt = '';
        art.prepend(image);
    }
}
