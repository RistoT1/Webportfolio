const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// a clip the browser refuses to start gets its own play button
export function playClip(clip) {
    if (still) return;
    clip.play().catch((error) => { if (error.name === 'NotAllowedError') clip.controls = true; });
}

// Buttons on the About page open their album; the browser's back button closes it
export class Albums {
    constructor() {
        document.addEventListener('click', (event) => {
            const button = event.target.closest('[data-album]');
            if (button) {
                if (!button.closest('.album')) this.opener = button;
                this.open(button.dataset.album);
            }
            else if (event.target.closest('.album-close')) history.back();
        });

        for (const album of document.querySelectorAll('.album')) {
            album.addEventListener('cancel', (event) => { event.preventDefault(); history.back(); });
        }

        window.addEventListener('popstate', () => this.show(history.state?.album));
        this.show(history.state?.album);
        this.watchClips();
    }

    open(name) {
        // moving from one album to another keeps a single step back to the page
        if (history.state?.album) history.replaceState({ album: name }, '');
        else history.pushState({ album: name }, '');
        this.show(name);
    }

    show(name) {
        const before = document.querySelector('.album[open]');
        before?.close();
        const album = name && document.getElementById(`album-${name}`);
        if (!album) {
            if (before) this.opener?.focus({ preventScroll: true });
            return;
        }
        album.showModal();
        album.scrollTop = 0;
    }

    // clips are loaded and played only while they are on screen
    watchClips() {
        const clips = document.querySelectorAll('.album video');
        if (still) return clips.forEach((clip) => { clip.controls = true; });

        const observer = new IntersectionObserver((entries) => {
            for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) target.pause();
                else if (!target.matches('.build-stage :not(.on)')) playClip(target);
            }
        });
        clips.forEach((clip) => observer.observe(clip));
    }
}
