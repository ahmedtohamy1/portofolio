
// --- Menu Toggle Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const menuIcon = document.querySelector('.menu-icon');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const mainMenu = document.getElementById('mainMenu');

    if (menuIcon && mainMenu && closeMenuBtn) {
        const openMenu = () => {
            mainMenu.classList.add('open');
            mainMenu.removeAttribute('hidden');
            menuIcon.setAttribute('aria-expanded', 'true');
            closeMenuBtn.focus();
        };

        const closeMenu = () => {
            mainMenu.classList.remove('open');
            mainMenu.setAttribute('hidden', '');
            menuIcon.setAttribute('aria-expanded', 'false');
            menuIcon.focus();
        };

        menuIcon.addEventListener('click', openMenu);
        menuIcon.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openMenu();
            }
        });

        closeMenuBtn.addEventListener('click', closeMenu);
        closeMenuBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                closeMenu();
            }
        });

        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', closeMenu);
        });
    } else {
        console.warn('Menu elements not found. Check HTML IDs.');
    }
});

// --- Custom Cursor Logic (Robust) ---
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

// Check if device is touch/mobile
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// Only initialize cursor on non-touch devices
if (cursorDot && cursorRing && !isTouchDevice) {
    // Coordinates
    let mouseX = -100; // Start off-screen
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isHovering = false;

    // 1. Efficient Mouse Tracking
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Instant Dot Update
        cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

        // Check for hover state using Event Delegation (Better for performance & dynamic items)
        // We check if the target OR any of its parents is clickable
        const target = e.target;
        if (target.closest('a, button, .menu-icon, .social-icon, .menu-close-btn, li, .nav-link')) {
            if (!isHovering) {
                isHovering = true;
                document.body.classList.add('hovering');
            }
        } else {
            if (isHovering) {
                isHovering = false;
                document.body.classList.remove('hovering');
            }
        }
    });

    // 2. Smooth Ring Animation Loop
    function animateCursor() {
        // Linear Interpolation (Lerp) for that smooth delay
        // 0.15 is the speed (lower = slower lag, higher = faster)
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;

        cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;

        requestAnimationFrame(animateCursor);
    }
    animateCursor();
} else {
    // Enable default cursor for touch devices
    if (cursorDot) cursorDot.style.display = 'none';
    if (cursorRing) cursorRing.style.display = 'none';
}

// --- About Section Scroll Effects ---
const aboutSection = document.getElementById('about');
const outlineText = document.querySelector('.outline-text');
const parallaxShape = document.querySelector('.parallax-shape');

window.addEventListener('scroll', () => {
    if (!aboutSection) return;

    const sectionsRect = aboutSection.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    
    // Check if section is in view
    if (sectionsRect.top < windowHeight && sectionsRect.bottom > 0) {
        // Calculate progress (0 to 1 as it enters)
        const distance = windowHeight - sectionsRect.top;
        const totalHeight = windowHeight + sectionsRect.height;
        let progress = distance / totalHeight; // 0 start, 1 end

        // 1. Text Fill Effect (Starts empty, fills up)
        // Background moved from 0% (top/transparent) to 100% (filled)
        // We use percentage logic. 100% is top, 0% is bottom (filled)
        let fillPercentage = Math.max(0, Math.min(100, progress * 130)); // Speed it up slightly
        outlineText.style.backgroundPosition = `0 ${100 - fillPercentage}%`;

        // 2. Parallax Shape Movement
        let shapeMove = progress * 150; // Move 150px down
        parallaxShape.style.transform = `translateY(${shapeMove}px) rotate(${progress * 60}deg)`;
    }
});

// --- Values Tabs Logic (Richer ARIA Accessibility) ---
const tabs = document.querySelectorAll('.value-tab');
const descriptions = document.querySelectorAll('.value-text');

if (tabs.length > 0) {
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
                t.setAttribute('tabindex', '-1');
            });
            descriptions.forEach(d => {
                d.classList.remove('active');
                d.setAttribute('hidden', '');
            });

            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');
            tab.setAttribute('tabindex', '0');
            
            const targetId = tab.getAttribute('data-target');
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
                targetPanel.removeAttribute('hidden');
            }
        });

        tab.addEventListener('keydown', (e) => {
            let index = Array.prototype.indexOf.call(tabs, tab);
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                let next = tabs[index + 1] || tabs[0];
                next.focus();
                next.click();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                let prev = tabs[index - 1] || tabs[tabs.length - 1];
                prev.focus();
                prev.click();
            }
        });
    });
}

// --- Stats Counter Animation ---
const statsSection = document.querySelector('.stats-section');
const statNumbers = document.querySelectorAll('.stat-number');
let started = false;

window.addEventListener('scroll', () => {
    if(!statsSection) return;
    const sectionPos = statsSection.getBoundingClientRect().top;
    const screenPos = window.innerHeight / 1.3;

    if (sectionPos < screenPos && !started) {
        started = true;
        statNumbers.forEach(num => {
            const target = +num.getAttribute('data-target');
            const speed = 200; // fast
            
            const suffix = num.getAttribute('data-suffix') || '';
            const updateCount = () => {
                const count = +num.innerText.replace('+','').replace('%','').replace('K','');
                const inc = target / speed;
                
                if (count < target) {
                    const currentVal = Math.ceil(count + inc);
                    num.innerText = '+' + currentVal + suffix;
                    setTimeout(updateCount, 15);
                } else {
                    num.innerText = '+' + target + suffix;
                }
            };
            updateCount();
        });
    }
});

// --- Scroll To Top Logic ---
const scrollBtn = document.getElementById('scrollTopBtn');

if(scrollBtn) {
    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };
    scrollBtn.addEventListener('click', scrollToTop);
    scrollBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            scrollToTop();
        }
    });
}

// --- Language Toggle (LTR / RTL) ---
const langSwitch = document.getElementById('langSwitch');
const htmlTag = document.documentElement;

function updateContent(lang) {
    const tr = window.translations || (typeof translations !== 'undefined' ? translations : null);
    if (!tr) return;

    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (tr[lang] && tr[lang][key] !== undefined) {
            element.textContent = tr[lang][key];
        }
    });
}

if (langSwitch) {
    langSwitch.addEventListener('click', () => {
        const currentLang = htmlTag.getAttribute('lang') || 'en';

        if (currentLang === 'en') {
            htmlTag.setAttribute('lang', 'ar');
            htmlTag.setAttribute('dir', 'rtl');
            langSwitch.innerText = 'EN';
            document.body.classList.add('rtl-mode');
            updateContent('ar');
        } else {
            htmlTag.setAttribute('lang', 'en');
            htmlTag.setAttribute('dir', 'ltr');
            langSwitch.innerText = 'AR';
            document.body.classList.remove('rtl-mode');
            updateContent('en');
        }
    });
}

// --- IDE Theme Toggle ---
const themeSwitch = document.getElementById('themeSwitch');
if (themeSwitch) {
    themeSwitch.addEventListener('click', () => {
        document.body.classList.toggle('cyan-mode');
        const isCyan = document.body.classList.contains('cyan-mode');
        
        const icon = themeSwitch.querySelector('i');
        if (icon) {
            if (isCyan) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        }
        themeSwitch.style.color = isCyan ? 'var(--primary-cyan)' : '#fff';
    });
}

// --- Background Code Animation ---
function initCodeBackground() {
    const container = document.getElementById('codeBg');
    if (!container) return;

    // Check if device is mobile - reduce animation intensity
    const isMobile = window.innerWidth <= 768;
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    // Skip animation on mobile/touch devices for better performance
    if (isMobile || isTouchDevice) {
        return;
    }

    const snippets = [
        'if(true)', 'return null;', 'console.log()', 'async await',
        'function()', '=>', '{}', '[]', 'import', 'export',
        'const', 'let', 'var', 'React', 'Angular', 'Vue',
        '<div>', 'CSSGrid', 'API', 'JSON', '404', '200 OK'
    ];

    const spawnSnippet = () => {
        const span = document.createElement('span');
        span.classList.add('bg-code-snippet');
        span.innerText = snippets[Math.floor(Math.random() * snippets.length)];

        // Random Position
        span.style.left = Math.random() * 95 + '%';

        // Random Size
        const size = Math.random() * 1 + 0.8; // 0.8rem to 1.8rem
        span.style.fontSize = size + 'rem';

        // Random Duration
        const duration = Math.random() * 10 + 5; // 5s to 15s
        span.style.animationDuration = duration + 's';

        container.appendChild(span);

        // Remove after animation to prevent memory leak
        setTimeout(() => {
            span.remove();
        }, duration * 1000);
    };

    // Use IntersectionObserver to spawn only when visible, preventing memory leak
    let snippetInterval = null;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (!snippetInterval) {
                    snippetInterval = setInterval(spawnSnippet, 600);
                }
            } else {
                if (snippetInterval) {
                    clearInterval(snippetInterval);
                    snippetInterval = null;
                }
            }
        });
    }, { threshold: 0.1 });
    observer.observe(container);
}

// Run on load
document.addEventListener('DOMContentLoaded', initCodeBackground);

// --- Translation Function ---
function updateLanguage(lang) {
    updateContent(lang);
}

// --- Observe Language Change for Translation ---
const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'lang') {
            const newLang = document.documentElement.getAttribute('lang');
            updateLanguage(newLang);
        }
    });
});

observer.observe(document.documentElement, { attributes: true });

// --- Preloader Logic (Enhanced) ---
// Add preloading class immediately to prevent scrolling
document.body.classList.add('preloading');

window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const statusText = document.querySelector('.loader-status');
    const statusBar = document.querySelector('.status-bar');
    const loaderPercent = document.querySelector('.loader-percent');
    const bgVideo = document.getElementById('bg-video');
    
    // Prevent background video loading on mobile screens
    const isMobile = window.innerWidth <= 768;
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (bgVideo) {
        if (isMobile || isTouchDevice) {
            bgVideo.remove();
        } else {
            bgVideo.src = '90775389.mp4';
            bgVideo.load();
        }
    }

    if (!preloader) {
        document.body.classList.remove('preloading');
        return;
    }

    const statusMessages = [
        "Initializing Core Modules...",
        "Establishing Secure Handshake...",
        "Loading Neural Assets...",
        "Optimizing UX Engine...",
        "Injecting Liquid Design...",
        "Systems Ready."
    ];

    let progress = 0;
    let messageIndex = 0;
    let finished = false;

    const updateStatus = () => {
        if (statusText) {
            statusText.innerText = statusMessages[messageIndex];
            messageIndex = (messageIndex + 1) % (statusMessages.length - 1);
        }
    };

    const statusInterval = setInterval(updateStatus, 800);

    const interval = setInterval(() => {
        progress += Math.random() * 12;
        if (progress >= 99) {
            progress = 99;
            clearInterval(interval);
        }
        if (statusBar) statusBar.style.width = progress + '%';
        if (loaderPercent) loaderPercent.innerText = Math.floor(progress) + '%';
    }, 120);

    const finishLoading = () => {
        if (finished) return;
        finished = true;

        clearInterval(interval);
        clearInterval(statusInterval);

        if (statusBar) statusBar.style.width = '100%';
        if (loaderPercent) loaderPercent.innerText = '100%';
        if (statusText) statusText.innerText = 'Systems Ready';

        // Explicitly trigger play for autoplay-blocked browsers
        if (bgVideo) {
            bgVideo.play().catch(e => console.warn("Video autoplay was prevented or failed:", e));
            
            // Interaction fallback to start playback on click/scroll/touch
            const forcePlay = () => {
                if (bgVideo.paused) {
                    bgVideo.play().catch(err => console.warn("Force play failed:", err));
                }
                document.removeEventListener('click', forcePlay);
                document.removeEventListener('touchstart', forcePlay);
                document.removeEventListener('scroll', forcePlay);
            };
            document.addEventListener('click', forcePlay);
            document.addEventListener('touchstart', forcePlay);
            document.addEventListener('scroll', forcePlay);
        }

        setTimeout(() => {
            preloader.classList.add('fade-out');
            document.body.classList.remove('preloading');
        }, 800);
    };

    // Fail-safe: maximum 4 seconds then show page regardless
    setTimeout(finishLoading, 4000);

    if (bgVideo) {
        if (bgVideo.readyState >= 3) {
            setTimeout(finishLoading, 300);
        } else {
            bgVideo.addEventListener('canplaythrough', finishLoading);
            // Also handle video errors - don't let video failure break the page
            bgVideo.addEventListener('error', () => {
                console.warn('Background video failed to load. Continuing without it.');
                setTimeout(finishLoading, 500);
            });
        }
    } else {
        setTimeout(finishLoading, 1500);
    }
});

// --- Lazy Load Iframes using Intersection Observer ---
document.addEventListener("DOMContentLoaded", () => {
    const lazyIframes = document.querySelectorAll('.lazy-iframe');
    
    if ('IntersectionObserver' in window) {
        const iframeObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const iframe = entry.target;
                    const dataSrc = iframe.getAttribute('data-src');
                    if (dataSrc) {
                        iframe.src = dataSrc;
                        iframe.removeAttribute('data-src');
                    }
                    observer.unobserve(iframe);
                }
            });
        }, {
            rootMargin: "0px 0px 300px 0px", // Load 300px before it enters viewport
            threshold: 0.01 // Trigger as soon as 1% is visible/in margin
        });

        lazyIframes.forEach(iframe => {
            iframeObserver.observe(iframe);
        });
    } else {
        // Fallback for older browsers: load all immediately
        lazyIframes.forEach(iframe => {
            const dataSrc = iframe.getAttribute('data-src');
            if (dataSrc) {
                iframe.src = dataSrc;
                iframe.removeAttribute('data-src');
            }
        });
    }
});

// --- Project Details Modal Logic ---
document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById('projectModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalTechStack = document.getElementById('modalTechStack');
    const modalChallenge = document.getElementById('modalChallenge');
    const modalSolution = document.getElementById('modalSolution');
    const modalLiveLink = document.getElementById('modalLiveLink');
    const modalGallery = document.getElementById('modalGallery');
    const modalGallerySection = document.getElementById('modalGallerySection');
    const closeBtn = document.getElementById('modalCloseBtn');
    const overlay = document.getElementById('modalOverlay');

    if (!modal) return;

    // Gallery mapping for real-world project screenshots (restored original structure)
    const projectGalleries = {
        'motobox-manager': [
            'motobox-manager/motobox-manager-1.png',
            'motobox-manager/motobox-manager-2.png',
            'motobox-manager/motobox-manager-3.png'
        ],
        'motobox-cust': [
            'motobox-cust/motobox-cust-1.png',
            'motobox-cust/motobox-cust-2.png',
            'motobox-cust/motobox-cust-3.png'
        ],
        'motobox-dlvry': [
            'motobox-dlvry/motobox-dlvry-1.png',
            'motobox-dlvry/motobox-dlvry-2.png',
            'motobox-dlvry/motobox-dlvry-3.png',
            'motobox-dlvry/motobox-dlvry-4.png'
        ],
        'negoom': [
            'negoom/negoom-1.png',
            'negoom/negoom-2.png',
            'negoom/negoom-3.png',
            'negoom/negoom-4.png',
            'negoom/negoom-5.jpeg',
            'negoom/negoom-6.png'
        ],
        'qurani': [
            'qurani/qurani-1.png',
            'qurani/qurani-2.png',
            'qurani/qurani-3.png',
            'qurani/qurani-4.png',
            'qurani/qurani-5.png',
            'qurani/qurani-6.png'
        ],
        'sleep-manager': [],
        'cloudmate': [
            'cloudmate/cloudmate-1.png',
            'cloudmate/cloudmate-2.png',
            'cloudmate/cloudmate-3.png',
            'cloudmate/cloudmate-4.png',
            'cloudmate/cloudmate-5.png',
            'cloudmate/cloudmate-6.png'
        ],
        'projectshub': [
            'projectshub/projectshub-1.png',
            'projectshub/projectshub-2.png',
            'projectshub/projectshub-3.png',
            'projectshub/projectshub-4.png',
            'projectshub/projectshub-5.png',
            'projectshub/projectshub-6.png',
            'projectshub/projectshub-7.png',
            'projectshub/projectshub-8.png'
        ],
        'delta-tables': [
            'delta-tables/delta-tables-1.png',
            'delta-tables/delta-tables-2.png'
        ],
        'igotplans': []
    };

    const openModalBtns = document.querySelectorAll('.open-modal-btn');
    
    openModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const projectCard = btn.closest('.browser-window');
            if (!projectCard) return;

            const projectId = projectCard.getAttribute('data-project');
            const projectLink = projectCard.getAttribute('data-project-link') || '#';
            const projectName = projectCard.querySelector('.project-name').innerText;
            const techStackRaw = projectCard.querySelector('.tech-stack').innerText;

            // Set Title and Link
            modalTitle.innerText = projectName;
            modalLiveLink.href = projectLink;
            
            // Set Tech Stack Badges
            modalTechStack.innerHTML = '';
            techStackRaw.split('+').forEach(tech => {
                const s = document.createElement('span');
                s.innerText = tech.trim();
                modalTechStack.appendChild(s);
            });

            // Set Dynamic Translation Keys for Challenge and Solution
            modalChallenge.setAttribute('data-i18n', projectId + '_challenge');
            modalSolution.setAttribute('data-i18n', projectId + '_solution');

            // Populate Gallery Screenshots
            if (modalGallery) {
                modalGallery.innerHTML = '';
                const images = projectGalleries[projectId];
                if (images && images.length > 0) {
                    if (modalGallerySection) modalGallerySection.style.display = 'block';
                    images.forEach(imgSrc => {
                        const img = document.createElement('img');
                        img.src = imgSrc;
                        img.alt = projectName + " Screenshot";
                        img.loading = "lazy";
                        
                        img.addEventListener('click', () => {
                            window.open(imgSrc, '_blank');
                        });
                        
                        modalGallery.appendChild(img);
                    });
                } else {
                    if (modalGallerySection) modalGallerySection.style.display = 'none';
                }
            }

            // Force language update to populate text immediately based on current Lang
            const currentLang = document.documentElement.getAttribute('lang') || 'en';
            if (typeof updateContent === 'function') {
                updateContent(currentLang);
            }

            // Show Modal
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        });
    });

    const closeModal = () => {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Restore background scrolling
    };

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);
    
    // Close on Esc key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // ==========================================
    // --- Redesigned IDE Services Section Logic ---
    // ==========================================

    const fileItems = document.querySelectorAll('.file-item');
    const editorTabs = document.querySelectorAll('.editor-tab');
    const codePanels = document.querySelectorAll('.code-panel');
    const screenViews = document.querySelectorAll('.screen-view');
    const terminalCmd = document.getElementById('terminalCmd');
    const terminalLog = document.getElementById('terminalLog');
    const ideHotReload = document.getElementById('ideHotReload');
    const ideRun = document.getElementById('ideRun');
    const simulatorRefresh = document.getElementById('simulatorRefresh');
    const ideToggleSwitch = document.getElementById('ideToggleSwitch');
    const toggleVisual = document.getElementById('toggleVisual');
    const toggleCode = document.getElementById('toggleCode');
    const ideWrapper = document.querySelector('.ide-wrapper');

    // Terminal log templates for each service
    const serviceLogs = {
        'app-eng': {
            cmd: 'flutter run app_engineering.dart',
            log: 'Loading Flutter App Engineering compiler...\nInitializing Clean Architecture modules...\nHot reload ready.\nStatus: ACTIVE (100% Operational)'
        },
        'iot': {
            cmd: 'flutter run iot_realtime.dart',
            log: 'Connecting to MQTT Broker at broker.hivemq.com:1883...\nSubscribing to telemetry streams...\nStatus: ACTIVE (Receiving telemetry)'
        },
        'mkt': {
            cmd: 'flutter run marketplace.dart',
            log: 'Loading payment integrations...\nInitializing Motobox store API wrapper...\nStatus: STANDBY (Ready for secure payment)'
        },
        'firebase': {
            cmd: 'flutter run backend_bridge.dart',
            log: 'Initializing Firebase client app...\nConnecting Firestore & Cloud Messaging...\nStatus: ONLINE (Data synchronized)'
        },
        'arch': {
            cmd: 'flutter run architecture_review.dart',
            log: 'Loading Dart Analyzer & Linter...\nReading dependency graphs...\nStatus: STANDBY (Ready to scan codebase)'
        },
        'mentor': {
            cmd: 'flutter run mentorship.dart',
            log: 'Connecting to Academy live server...\nStatus: ONLINE (Classroom channel open)'
        }
    };

    function switchService(serviceId) {
        // Update File Items
        fileItems.forEach(item => {
            if (item.getAttribute('data-service') === serviceId) {
                item.classList.add('active');
                item.setAttribute('aria-selected', 'true');
                item.setAttribute('tabindex', '0');
            } else {
                item.classList.remove('active');
                item.setAttribute('aria-selected', 'false');
                item.setAttribute('tabindex', '-1');
            }
        });

        // Update Tabs
        editorTabs.forEach(tab => {
            if (tab.getAttribute('data-service') === serviceId) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // Update Code Panels
        codePanels.forEach(panel => {
            if (panel.id === `code-${serviceId}`) {
                panel.classList.add('active');
                panel.removeAttribute('hidden');
            } else {
                panel.classList.remove('active');
                panel.setAttribute('hidden', '');
            }
        });

        // Update Simulator Screen View
        screenViews.forEach(view => {
            if (view.getAttribute('data-service') === serviceId) {
                view.classList.add('active');
            } else {
                view.classList.remove('active');
            }
        });

        // Update Terminal Content
        const serviceLog = serviceLogs[serviceId];
        if (serviceLog) {
            terminalCmd.textContent = serviceLog.cmd;
            terminalLog.textContent = serviceLog.log;
        }
    }

    // Set up click handlers for sidebar files
    fileItems.forEach(item => {
        item.addEventListener('click', () => {
            const serviceId = item.getAttribute('data-service');
            switchService(serviceId);
        });

        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const serviceId = item.getAttribute('data-service');
                switchService(serviceId);
            }
        });
    });

    // Set up click handlers for editor tabs
    editorTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const serviceId = tab.getAttribute('data-service');
            switchService(serviceId);
        });
    });

    // Screen flash helper for runs and reloads
    function flashMockPhone() {
        const phone = document.querySelector('.mockup-phone');
        if (phone) {
            phone.style.transition = 'none';
            phone.style.boxShadow = '0 0 30px rgba(0, 229, 255, 0.8)';
            setTimeout(() => {
                phone.style.transition = 'box-shadow 0.6s ease';
                phone.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.6)';
            }, 100);
        }
    }

    // Hot Reload click handler
    if (ideHotReload) {
        ideHotReload.addEventListener('click', () => {
            flashMockPhone();
            const originalLog = terminalLog.textContent;
            terminalLog.textContent = `[System] Performing Hot Reload...\nState preserved. Hot reload done in 84ms.\n\n${originalLog}`;
        });
    }

    // Run click handler
    if (ideRun) {
        ideRun.addEventListener('click', () => {
            flashMockPhone();
            const originalLog = terminalLog.textContent;
            terminalLog.textContent = `[System] Hot Restarting app...\nState reset. App compiled and launched.\n\n${originalLog}`;
        });
    }

    // Simulator Refresh handler
    if (simulatorRefresh) {
        simulatorRefresh.addEventListener('click', () => {
            flashMockPhone();
            const activeView = document.querySelector('.screen-view.active');
            if (activeView) {
                const serviceId = activeView.getAttribute('data-service');
                switchService(serviceId);
            }
        });
    }

    // Toggle Visual / Code Views Switcher
    if (ideToggleSwitch && ideWrapper) {
        ideToggleSwitch.addEventListener('click', () => {
            const isCodeMode = ideWrapper.classList.toggle('show-code');
            ideToggleSwitch.classList.toggle('code-active', isCodeMode);
            ideToggleSwitch.setAttribute('aria-checked', isCodeMode.toString());
            
            const originalLog = terminalLog ? terminalLog.textContent : '';
            if (isCodeMode) {
                if (toggleCode) toggleCode.classList.add('active');
                if (toggleVisual) toggleVisual.classList.remove('active');
                if (terminalLog) {
                    terminalLog.textContent = `[System] Mode switched: Code View enabled.\n${originalLog}`;
                }
            } else {
                if (toggleVisual) toggleVisual.classList.add('active');
                if (toggleCode) toggleCode.classList.remove('active');
                if (terminalLog) {
                    terminalLog.textContent = `[System] Mode switched: Visual View enabled.\n${originalLog}`;
                }
            }
        });
        
        // Also make labels clickable to toggle
        if (toggleVisual && toggleCode) {
            toggleVisual.addEventListener('click', () => {
                if (ideWrapper.classList.contains('show-code')) {
                    ideToggleSwitch.click();
                }
            });
            toggleCode.addEventListener('click', () => {
                if (!ideWrapper.classList.contains('show-code')) {
                    ideToggleSwitch.click();
                }
            });
        }
    }

    // IoT Telemetry ticker interval
    setInterval(() => {
        const telemetryVal = document.getElementById('telemetryValue');
        const activeView = document.querySelector('.screen-view.active');
        if (telemetryVal && activeView && activeView.getAttribute('data-service') === 'iot') {
            const randomVal = (42.0 + Math.random() * 6.0).toFixed(1);
            telemetryVal.innerText = randomVal;
        }
    }, 1000);

    // Interactive Phone Checkout trigger
    function bindCheckoutBtn() {
        const mockPayBtn = document.getElementById('mockPayBtn');
        if (mockPayBtn) {
            mockPayBtn.addEventListener('click', () => {
                const screenContent = mockPayBtn.closest('.screen-content');
                if (!screenContent) return;

                const originalHTML = screenContent.innerHTML;
                screenContent.innerHTML = `
                    <div class="sync-status" style="margin-top: 50px; text-align: center; display: flex; flex-direction: column; align-items: center;">
                        <i class="fa-solid fa-circle-check" style="font-size: 3rem; color: #00ff88; filter: drop-shadow(0 0 10px rgba(0, 255, 136, 0.4)); animation: scaleUp 0.4s ease-out; margin-bottom: 12px;"></i>
                        <span style="font-size: 0.85rem; font-weight: bold; color: #fff;">Payment Successful</span>
                        <span style="font-size: 0.65rem; color: #555; margin-top: 4px;">Tx ID: TXN-89304910</span>
                        <button class="mock-action-btn" id="payReset" style="margin-top: 30px; width: 80%;">Reset Demo</button>
                    </div>
                `;
                
                const payReset = document.getElementById('payReset');
                if (payReset) {
                    payReset.addEventListener('click', () => {
                        screenContent.innerHTML = originalHTML;
                        bindCheckoutBtn();
                    });
                }
            });
        }
    }
    bindCheckoutBtn();

    // Scan Code Analyzer trigger
    const scanTrigger = document.querySelector('.arch-trigger');
    if (scanTrigger) {
        scanTrigger.addEventListener('click', () => {
            const originalText = scanTrigger.innerHTML;
            scanTrigger.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Scanning...';
            scanTrigger.disabled = true;

            const originalLog = terminalLog.textContent;
            terminalLog.textContent = `[Linter] Auditing project architecture...\nChecking clean architecture constraints...\nRunning BLoC state validator...\n\n${originalLog}`;

            setTimeout(() => {
                scanTrigger.innerHTML = '<i class="fa-solid fa-check"></i> Clean!';
                scanTrigger.style.borderColor = '#00ff88';
                scanTrigger.style.color = '#00ff88';
                
                terminalLog.textContent = `[Linter] 0 errors, 0 warnings.\nCodebase health: 98% clean.\n\n${terminalLog.textContent}`;

                setTimeout(() => {
                    scanTrigger.innerHTML = originalText;
                    scanTrigger.disabled = false;
                    scanTrigger.style.borderColor = '';
                    scanTrigger.style.color = '';
                }, 2000);
            }, 1500);
        });
    }

    // Classroom enrollment trigger
    const registerTrigger = document.querySelector('.register-trigger');
    if (registerTrigger) {
        registerTrigger.addEventListener('click', () => {
            const originalText = registerTrigger.textContent;
            registerTrigger.textContent = 'Enrolled!';
            registerTrigger.style.backgroundColor = '#00ff88';
            registerTrigger.style.color = '#000';
            registerTrigger.disabled = true;

            setTimeout(() => {
                registerTrigger.textContent = originalText;
                registerTrigger.style.backgroundColor = '';
                registerTrigger.style.color = '';
                registerTrigger.disabled = false;
            }, 2500);
        });
    }

    // App engineering widget trigger
    const appEngTrigger = document.querySelector('.app-eng-trigger');
    if (appEngTrigger) {
        appEngTrigger.addEventListener('click', () => {
            flashMockPhone();
            const originalLog = terminalLog.textContent;
            terminalLog.textContent = `[Widget] Button triggered!\nRebuilding active modules UI...\nState preserved.\n\n${originalLog}`;
        });
    }
});

