
(() => {
    function initMascot() {

        if (document.getElementById('pixel-mascot')) return;

        // Create mascot
        const pet = document.createElement('canvas');
        pet.id = 'pixel-mascot';
        pet.width = 32;
        pet.height = 40;
        pet.setAttribute('aria-label', 'Draggable pixel tech girl');

        Object.assign(pet.style, {
            position: 'fixed',
            left: '0',
            top: '0',
            width: '64px',
            height: '80px',
            imageRendering: 'pixelated',
            cursor: 'grab',
            touchAction: 'none',
            userSelect: 'none',
            zIndex: '9998'
        });

        document.body.appendChild(pet);

        const ctx = pet.getContext('2d');

        // Show / hide control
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

        // Character colors
        const hair = '#49303a';
        const highlight = '#79505a';
        const skin = '#ffd4b3';
        const shade = '#e9a98c';
        const purple = '#b59ad4';
        const dark = '#57435e';
        const ink = '#302237';

        let x = 20;
        let y = Math.max(0, window.innerHeight - 120);

        let direction = 1;
        let dragging = false;
        let hidden = false;

        let offsetX = 0;
        let offsetY = 0;

        let targetX = 0;
        let targetY = 0;

        let frame = 0;
        let lastTime = 0;
        let idleTime = 0;

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        );

        function rect(x, y, w, h, color) {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, w, h);
        }

        // Draw pixel-art character
        function draw(sitting) {

            ctx.clearRect(0, 0, 32, 40);
            ctx.save();

            if (direction < 0) {
                ctx.translate(32, 0);
                ctx.scale(-1, 1);
            }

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

            // Fringe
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

            // Laptop when idle
            if (sitting) {
                rect(9, 29, 15, 9, '#665b70');
                rect(10, 30, 13, 6, '#84768c');
                rect(8, 37, 17, 1, ink);
                rect(15, 32, 3, 2, '#eee5f2');
            }

            ctx.restore();
        }

        // Choose a random destination
        function chooseDestination() {

            const maxX = Math.max(
                0, window.innerWidth - 64
            );

            const maxY = Math.max(
                0, window.innerHeight - 80
            );

            targetX = Math.random() * maxX;
            targetY = Math.random() * maxY;
        }

        // Keep character inside the screen
        function keepInBounds() {

            x = Math.max(
                0,
                Math.min(window.innerWidth - 64, x)
            );

            y = Math.max(
                0,
                Math.min(window.innerHeight - 80, y)
            );
        }

        // Animation loop
        function animate(time) {

            const dt = Math.min(
                40, time - lastTime || 16
            );

            lastTime = time;

            if (!hidden) {

                const sitting =
                    idleTime > 0 || reducedMotion.matches;

                if (!dragging && !reducedMotion.matches) {

                    if (idleTime > 0) {

                        idleTime -= dt;

                    } else {

                        const dx = targetX - x;
                        const dy = targetY - y;
                        const distance = Math.hypot(dx, dy);

                        if (distance < 3) {

                            // Work on laptop for a few seconds
                            idleTime = 3000 + Math.random() * 3000;

                            chooseDestination();

                        } else {

                            direction = dx >= 0 ? 1 : -1;

                            const speed = 0.035;

                            x += (dx / distance) * dt * speed;
                            y += (dy / distance) * dt * speed;

                            frame++;
                        }
                    }
                }

                keepInBounds();

                pet.style.transform =
                    `translate(${x}px, ${y}px)`;

                draw(sitting);
            }

            requestAnimationFrame(animate);
        }

        // Pick up the character
        pet.addEventListener('pointerdown', event => {

            if (event.button !== 0) return;

            dragging = true;

            offsetX = event.clientX - x;
            offsetY = event.clientY - y;

            pet.setPointerCapture(event.pointerId);
            pet.style.cursor = 'grabbing';

            event.preventDefault();
        });

        // Drag around the screen
        pet.addEventListener('pointermove', event => {

            if (!dragging) return;

            x = event.clientX - offsetX;
            y = event.clientY - offsetY;

            keepInBounds();
        });

        // Release the character
        function release() {

            if (!dragging) return;

            dragging = false;
            pet.style.cursor = 'grab';

            idleTime = 1500;

            chooseDestination();
        }

        pet.addEventListener('pointerup', release);
        pet.addEventListener('pointercancel', release);
        pet.addEventListener('lostpointercapture', release);

        // Show or hide mascot
        toggle.addEventListener('click', () => {

            hidden = !hidden;

            pet.style.display = hidden ? 'none' : 'block';

            toggle.textContent = hidden
                ? 'Show mascot'
                : 'Hide mascot';

            toggle.setAttribute(
                'aria-pressed',
                String(!hidden)
            );
        });

        // Adjust when browser is resized
        window.addEventListener('resize', () => {

            keepInBounds();
            chooseDestination();
        });

        // Start animation
        chooseDestination();
        requestAnimationFrame(animate);
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded', initMascot
        );
    } else {
        initMascot();
    }
})();
