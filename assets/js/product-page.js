/**
 * Product pages (ShareBook, Weighbridge).
 *
 * Two small things the shared main.js does not cover: clicking a screenshot
 * opens it full size, and the footer year stays current.
 */
(function () {
    'use strict';

    var year = document.getElementById('year');
    if (year) {
        year.textContent = new Date().getFullYear();
    }

    var box = document.getElementById('pp-lightbox');
    if (!box) {
        return;
    }
    var full = box.querySelector('img');

    function open(src, alt) {
        full.src = src;
        full.alt = alt || '';
        box.classList.add('is-open');
        document.body.style.overflow = 'hidden';
    }

    function close() {
        box.classList.remove('is-open');
        document.body.style.overflow = '';
        // Drop the source so a large screenshot is not held in memory.
        full.src = '';
    }

    document.querySelectorAll('.pp-shot img').forEach(function (img) {
        img.addEventListener('click', function () {
            open(img.currentSrc || img.src, img.alt);
        });
    });

    box.addEventListener('click', close);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && box.classList.contains('is-open')) {
            close();
        }
    });
})();
