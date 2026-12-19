
(() => {
    function initMascot() {

        if (document.getElementById('pixel-mascot')) return;

        // ==========================================
        // CONFIGURATION
        // ==========================================

        const WIDTH = 64;
        const HEIGHT = 80;
        const LEFT_MARGIN = 10;
        const TOP_MARGIN = 80;
        const BOTTOM_MARGIN = 10;
        const SPEED = 0.05;

        // ==========================================
        // CREATE MASCOT
        // ==========================================

        const pet = document.createElement('canvas');

        pet.id = 'pixel-mascot';
        pet.width = 32;
        pet.height = 40;

        pet.setAttribute(
            'aria-label',
            'Draggable pixel tech girl'
        );

        Object.assign(pet.style, {
            width: `${WIDTH}px`,
            height: `${HEIGHT}px`,
            imageRendering: 'pixelated',
            cursor: 'grab',
            touchAction: 'none',
            userSelect: 'none'
        });

        // Prevent conflicting CSS animations

        const fixedStyles = {
            position: 'fixed',
            left: `${LEFT_MARGIN}px`,
            right: 'auto',
            bottom: 'auto',
            margin: '0',
            transform: 'none',
            translate: 'none',
            rotate: 'none',
            scale: 'none',
            transition: 'none',
            animation: 'none',
            'offset-path': 'none',
            'z-index': '9998'
        };

        for (const [property, value] of Object.entries(fixedStyles)) {
            pet.style.setProperty(property, value, 'important');
        }

        document.body.appendChild(pet);

        const ctx = pet.getContext('2d');

        // ==========================================
        // SHOW / HIDE BUTTON
        // ==========================================

        const toggle = document.createElement('button');

        toggle.id = 'mascot-toggle';
        toggle.type = 'button';
        toggle.textContent = 'Hide mascot';
        toggle.setAttribute('aria-pressed', 'true');

        Object.assign(toggle.style, {
            position: 'fixed',
            bottom: '12px',
            right: '12px',
            zIndex: '9999',
            padding: '5px 10px',
            borderRadius: '6px',
            border: '1px solid #ded5df',
            background: '#faf7f2',
            color: '#714e83',
            fontSize: '10px',
            fontFamily: 'system-ui, sans-serif',
            cursor: 'pointer',
            opacity: '0.85'
        });

        document.body.appendChild(toggle);

        // ==========================================
        // CHARACTER COLORS
        // ==========================================

        const hair = '#49303a';
        const highlight = '#79505a';
        const skin = '#ffd4b3';
        const shade = '#e9a98c';
        const purple = '#b59ad4';
        const dark = '#57435e';
        const ink = '#302237';

        // ==========================================
        // MOVEMENT VARIABLES
        // ==========================================

        let y = TOP_MARGIN;
        let movingDown = true;
        let dragging = false;
        let hidden = false;

        let offsetY = 0;
        let frame = 0;
        let lastTime = 0;
        let idleTime = 0;

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        );

        // ==========================================
        // DRAWING HELPER
        // ==========================================

        function rect(x, y, w, h, color) {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, w, h);
        }

        // ==========================================
        // DRAW PIXEL GIRL
        // ==========================================

        function draw(sitting) {

            ctx.clearRect(0, 0, 32, 40);

            // Long dark hair

            rect(7, 5, 18, 25, hair);
            rect(5, 9, 22, 18, hair);
            rect(9, 2, 14, 3, hair);
            rect(7, 4, 18, 3, hair);

            rect(9, 5, 4, 12, highlight);
            rect(23, 9, 2, 17, highlight);

            // Face

            rect(9, 11, 14, 12, skin);
            rect(7, 15, 2, 5, skin);
            rect(23, 15, 2, 5, skin);
            rect(11, 22, 10, 2, shade);

            // Hair fringe

            rect(10, 8, 5, 6, hair);
            rect(15, 7, 5, 4, hair);
            rect(20, 8, 4, 5, hair);
            rect(9, 10, 3, 6, hair);

            // Glasses and eyes

            for (const a of [9, 17]) {

                rect(a, 14, 7, 1, ink);
                rect(a, 15, 1, 5, ink);
                rect(a + 6, 15, 1, 5, ink);
                rect(a, 20, 7, 1, ink);

                rect(a + 2, 16, 3, 4, '#624352');
                rect(a + 2, 16, 1, 1, '#fffdfa');
            }

            // Glasses bridge

            rect(16, 16, 1, 1, ink);

            // Rosy cheeks

            rect(10, 21, 3, 1, '#ef9c9d');
            rect(21, 21, 3, 1, '#ef9c9d');

            // Smile

            rect(15, 22, 3, 1, '#9f5962');

            // Neck

            rect(15, 24, 3, 2, skin);

            // Lavender hoodie

            rect(10, 25, 13, 9, purple);
            rect(8, 26, 3, 7, purple);
            rect(23, 26, 3, 7, purple);

            // Hands

            rect(8, 32, 3, 2, skin);
            rect(23, 32, 3, 2, skin);

            // Hoodie strings

            rect(12, 25, 2, 3, '#e8d8f4');
            rect(20, 25, 2, 3, '#e8d8f4');

            // Trousers

            rect(11, 33, 11, 2, dark);

            // Walking animation

            const step = sitting
                ? 0
                : Math.floor(frame / 8) % 2;

            rect(11, 35, 4, step ? 3 : 4, dark);
            rect(18, 35, 4, step ? 4 : 3, dark);

            // Shoes

            rect(10, step ? 38 : 39, 6, 1, '#fffdfa');
            rect(18, step ? 39 : 38, 6, 1, '#fffdfa');

            // Laptop when resting

            if (sitting) {

                rect(9, 29, 15, 9, '#665b70');
                rect(10, 30, 13, 6, '#84768c');
                rect(8, 37, 17, 1, ink);
                rect(15, 32, 3, 2, '#eee5f2');
            }
        }

        // ==========================================
        // SCREEN BOUNDARIES
        // ==========================================

        function getTop() {

            return Math.min(
                TOP_MARGIN,
                Math.max(0, window.innerHeight - HEIGHT)
            );
        }

        function getBottom() {

            return Math.max(
                getTop(),
                window.innerHeight - HEIGHT - BOTTOM_MARGIN
            );
        }

        function keepInBounds() {

            y = Math.max(
                getTop(),
                Math.min(getBottom(), y)
            );
        }

        // ==========================================
        // STRICT LEFT-EDGE POSITIONING
        // ==========================================

        function updatePosition() {

            keepInBounds();

            pet.style.setProperty(
                'left',
                `${LEFT_MARGIN}px`,
                'important'
            );

            pet.style.setProperty(
                'top',
                `${y}px`,
                'important'
            );

            pet.style.setProperty(
                'transform',
                'none',
                'important'
            );
        }

        // ==========================================
        // VERTICAL MOVEMENT ONLY
        // ==========================================

        function animate(time) {

            const dt = Math.min(
                40,
                time - lastTime || 16
            );

            lastTime = time;

            if (!hidden) {

                if (!dragging && !reducedMotion.matches) {

                    if (idleTime > 0) {

                        idleTime = Math.max(
                            0,
                            idleTime - dt
                        );

                    } else {

                        const top = getTop();
                        const bottom = getBottom();

                        if (movingDown) {

                            // Move down

                            y += dt * SPEED;

                            if (y >= bottom) {

                                y = bottom;
                                movingDown = false;
                                idleTime = 3000;
                            }

                        } else {

                            // Move up

                            y -= dt * SPEED;

                            if (y <= top) {

                                y = top;
                                movingDown = true;
                                idleTime = 3000;
                            }
                        }

                        frame++;
                    }
                }

                updatePosition();

                const sitting =
                    idleTime > 0 || reducedMotion.matches;

                draw(sitting);
            }

            requestAnimationFrame(animate);
        }

        // ==========================================
        // VERTICAL DRAGGING ONLY
        // ==========================================

        pet.addEventListener('pointerdown', event => {

            if (event.button !== 0) return;

            dragging = true;
            offsetY = event.clientY - y;

            pet.setPointerCapture(event.pointerId);
            pet.style.cursor = 'grabbing';

            event.preventDefault();
        });

        pet.addEventListener('pointermove', event => {

            if (!dragging) return;

            y = event.clientY - offsetY;

            updatePosition();
        });

        function release() {

            if (!dragging) return;

            dragging = false;
            pet.style.cursor = 'grab';

            idleTime = 1500;
        }

        pet.addEventListener('pointerup', release);
        pet.addEventListener('pointercancel', release);
        pet.addEventListener('lostpointercapture', release);

        // ==========================================
        // SHOW / HIDE MASCOT
        // ==========================================

        toggle.addEventListener('click', () => {

            hidden = !hidden;

            pet.style.display = hidden
                ? 'none'
                : 'block';

            toggle.textContent = hidden
                ? 'Show mascot'
                : 'Hide mascot';

            toggle.setAttribute(
                'aria-pressed',
                String(!hidden)
            );
        });

        // ==========================================
        // HANDLE WINDOW RESIZE
        // ==========================================

        window.addEventListener('resize', () => {
            updatePosition();
        });

        // ==========================================
        // START MASCOT
        // ==========================================

        updatePosition();
        draw(false);

        requestAnimationFrame(animate);
    }

    // Initialize after page loads

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initMascot
        );

    } else {

        initMascot();
    }

})();
