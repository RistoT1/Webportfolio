import { playClip } from './albums.js';

// Album intros: pressing a step shows its photo or clip
export class Build {
    constructor(section) {
        const photos = [...section.querySelector('.build-stage').children];
        const steps = [...section.querySelectorAll('ol button')];

        steps.forEach((step, index) => step.addEventListener('click', () => {
            photos.forEach((photo, at) => {
                photo.classList.toggle('on', at === index);
                if (photo.matches('video')) at === index ? playClip(photo) : photo.pause();
            });
            steps.forEach((other) => other.removeAttribute('aria-current'));
            step.setAttribute('aria-current', 'true');
        }));
    }
}
