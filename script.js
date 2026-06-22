document.addEventListener('DOMContentLoaded', () => {

    /* -------------------------------------------------------------
       1. Preloader Fade-out
    ------------------------------------------------------------- */
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        setTimeout(() => {
            preloader.classList.add('fade-out');
        }, 800); // Slight delay for the animation bar to finish smoothly
    });

    /* -------------------------------------------------------------
       2. Canvas Particle Background
    ------------------------------------------------------------- */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    const particleCount = 60;
    let mouse = { x: null, y: null, radius: 120 };

    // Resize canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track mouse positioning
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle Class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2.5 + 0.5;
            this.baseX = this.x;
            this.baseY = this.y;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.density = (Math.random() * 30) + 10;
            // Palette matches medical blue and wellness green
            this.color = Math.random() > 0.5 ? 'rgba(2, 132, 199, 0.35)' : 'rgba(16, 185, 129, 0.35)';
        }

        update() {
            // Drift movement
            this.x += this.speedX;
            this.y += this.speedY;

            // Wrap around edges
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;

            // Interactive mouse repulsion
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    let force = (mouse.radius - distance) / mouse.radius;
                    let directionX = dx / distance;
                    let directionY = dy / distance;
                    
                    // Push particles away
                    this.x -= directionX * force * 2;
                    this.y -= directionY * force * 2;
                }
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Init Particle System
    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    // Animation Loop
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });

        // Optionally draw faint connections between close particles
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 100) {
                    let alpha = (100 - distance) / 100 * 0.08;
                    ctx.strokeStyle = `rgba(2, 132, 199, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    /* -------------------------------------------------------------
       3. Interactive 3D Perspective Tilt (data-tilt)
    ------------------------------------------------------------- */
    const tiltElements = document.querySelectorAll('[data-tilt]');

    tiltElements.forEach(element => {
        element.addEventListener('mousemove', (e) => {
            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left; // x coordinate within element
            const y = e.clientY - rect.top;  // y coordinate within element
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate tilt degrees (max 8 deg)
            const rotateX = ((centerY - y) / centerY) * 8;
            const rotateY = ((x - centerX) / centerX) * 8;

            element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        element.addEventListener('mouseleave', () => {
            element.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)`;
        });
    });

    /* -------------------------------------------------------------
       4. Card Spotlight Hover Effect (Features Section)
    ------------------------------------------------------------- */
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    /* -------------------------------------------------------------
       5. Live Countdown Timer
    ------------------------------------------------------------- */
    // Set Target Date: 30 days into the future by default
    const countdownTarget = new Date().getTime() + (30 * 24 * 60 * 60 * 1000);

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    function updateCountdown() {
        const now = new Date().getTime();
        const difference = countdownTarget - now;

        if (difference <= 0) {
            clearInterval(countdownInterval);
            daysEl.innerText = "00";
            hoursEl.innerText = "00";
            minutesEl.innerText = "00";
            secondsEl.innerText = "00";
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        // Render with leading zero helper
        daysEl.innerText = String(days).padStart(2, '0');
        hoursEl.innerText = String(hours).padStart(2, '0');
        minutesEl.innerText = String(minutes).padStart(2, '0');
        secondsEl.innerText = String(seconds).padStart(2, '0');
    }

    // Run immediately and then start interval
    updateCountdown();
    const countdownInterval = setInterval(updateCountdown, 1000);

    /* -------------------------------------------------------------
       6. Email Subscription & Success Animation
    ------------------------------------------------------------- */
    const subscribeForm = document.getElementById('subscribe-form');
    const subscriberEmail = document.getElementById('subscriber-email');
    const subscribeBtn = subscribeForm.querySelector('.subscribe-btn');
    const btnSpinner = subscribeForm.querySelector('.btn-spinner');
    const successBox = document.getElementById('subscribe-success');

    subscribeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = subscriberEmail.value.trim();
        if (!email) return;

        // Visual loading feedback
        subscribeBtn.disabled = true;
        subscriberEmail.disabled = true;
        btnSpinner.classList.remove('hidden');
        subscribeBtn.querySelector('span').innerText = 'Processing...';

        // Simulate secure API/DB request
        setTimeout(() => {
            // Hide Form, Show Success Card
            subscribeForm.classList.add('hidden');
            btnSpinner.classList.add('hidden');
            successBox.classList.remove('hidden');

            // Trigger success particles
            triggerSuccessExplosion(subscribeForm.getBoundingClientRect());
        }, 1500);
    });

    function triggerSuccessExplosion(formRect) {
        // Create 30 little confetti/star elements around the success area
        const container = document.querySelector('.subscribe-card');
        const centerX = container.clientWidth / 2;
        const centerY = container.clientHeight / 2;

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'confetti-spark';
            
            // Random styling matching medical blue and wellness green
            const color = Math.random() > 0.5 ? '#0284c7' : '#10b981';
            const size = Math.random() * 6 + 4;
            
            particle.style.position = 'absolute';
            particle.style.left = `${centerX}px`;
            particle.style.top = `${centerY}px`;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.backgroundColor = color;
            particle.style.borderRadius = '50%';
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '10';
            particle.style.boxShadow = `0 0 10px ${color}`;
            
            container.appendChild(particle);

            // Animate using Javascript Web Animations API
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 100 + 50;
            const destinationX = Math.cos(angle) * velocity;
            const destinationY = Math.sin(angle) * velocity;

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${destinationX}px, ${destinationY}px) scale(0)`, opacity: 0 }
            ], {
                duration: Math.random() * 800 + 400,
                easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)',
                fill: 'forwards'
            });

            // Cleanup
            setTimeout(() => {
                particle.remove();
            }, 1200);
        }
    }

    /* -------------------------------------------------------------
       7. Intersection Observer for Scroll Fade-in Reveal
    ------------------------------------------------------------- */
    const revealItems = document.querySelectorAll('.reveal-item');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target); // Reveal once
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px' // Triggers slightly before element reaches viewport
    });

    revealItems.forEach(item => {
        revealObserver.observe(item);
    });

});
