document.addEventListener('DOMContentLoaded', () => {
    const trigger = document.getElementById('easterEggTrigger');
    const modal = document.getElementById('terminalModal');
    const closeBtn = document.getElementById('terminalCloseBtn');
    const overlay = document.getElementById('terminalOverlay');
    const input = document.getElementById('terminalInput');
    const output = document.getElementById('terminalOutput');
    const terminalBody = document.getElementById('terminalBody');

    if (!trigger || !modal) return;

    // Open Terminal
    trigger.addEventListener('click', () => {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
            input.focus();
        }, 100);
    });

    // Close Terminal
    const closeTerminal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeTerminal);
    overlay.addEventListener('click', closeTerminal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeTerminal();
        }
    });

    // Keep focus on input when clicking terminal
    terminalBody.addEventListener('click', () => {
        input.focus();
    });

    // Command Handling
    const commands = {
        help: [
            "Available commands:",
            "  whoami       Display user information",
            "  projects     List core projects",
            "  skills       Display technical stack",
            "  contact      Show contact information",
            "  status       Check system status",
            "  clear        Clear terminal output"
        ],
        whoami: [
            "guest@ahmedtohamy-flutter",
            "Role: Senior Flutter Engineer",
            "Location: Cairo, Egypt",
            "Specialization: Flutter, Dart, Clean Architecture, BLoC/Cubit, IoT Telemetry"
        ],
        projects: [
            "1. SeaWise Carbon Tracker [Flutter/Clean Arch]",
            "2. IGotPlans Event Manager [Flutter/BLoC]",
            "3. PulseHub IoT Platform [Flutter/MQTT]",
            "4. Motobox Store Manager [Flutter/Cubit]",
            "... Type 'projects --all' to see more."
        ],
        "projects --all": [
            "Loading all 10+ projects... Too many to list here.",
            "Please check the Portfolio section in the GUI."
        ],
        skills: [
            "<span class='cmd-succ'>Mobile:</span> Flutter, Dart, Android (Kotlin/Java), iOS",
            "<span class='cmd-succ'>State & Logic:</span> BLoC, Cubit, Signals, Provider",
            "<span class='cmd-succ'>Architecture:</span> Clean Architecture, MVVM, SOLID, Feature Modules",
            "<span class='cmd-succ'>Integrations:</span> MQTT, WebSockets, Firebase, REST APIs, payment SDKs",
            "<span class='cmd-succ'>Web & Backend:</span> React, Laravel, Node.js"
        ],
        contact: [
            "Email: 1ahmed.tohamy@gmail.com",
            "Phone: +20 109 348 0689",
            "LinkedIn: /in/ahmedtohamy1",
            "GitHub: /ahmedtohamy1"
        ],
        status: [
            "Checking systems...",
            "[OK] Database connection active",
            "[OK] APIs responding (20ms latency)",
            "[OK] UI rendered with 0 errors",
            "System Uptime: 99.99%",
            "Ready for new challenges."
        ],
        "sudo rm -rf /": [
            "<span class='cmd-err'>[Permission Denied]</span> This incident will be reported.",
            "Nice try, though."
        ]
    };

    function printOutput(lines) {
        if (!Array.isArray(lines)) {
            lines = [lines];
        }
        lines.forEach(line => {
            const p = document.createElement('p');
            
            // Securely parse only predefined span elements (cmd-succ and cmd-err classes)
            // to prevent XSS while allowing styling.
            const regex = /(<span class=['"](?:cmd-succ|cmd-err)['"]>.*?<\/span>)/g;
            const parts = line.split(regex);
            
            parts.forEach(part => {
                if (part.startsWith("<span")) {
                    const classMatch = part.match(/class=['"](cmd-succ|cmd-err)['"]/);
                    const textMatch = part.match(/>(.*?)<\/span>/);
                    if (classMatch && textMatch) {
                        const span = document.createElement('span');
                        span.className = classMatch[1];
                        span.textContent = textMatch[1];
                        p.appendChild(span);
                        return;
                    }
                }
                if (part) {
                    p.appendChild(document.createTextNode(part));
                }
            });
            
            output.appendChild(p);
        });
        terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = input.value.trim();
            input.value = '';
            
            if (cmd === '') return;

            // Echo command (safe from XSS)
            const cmdEcho = document.createElement('p');
            const promptSpan = document.createElement('span');
            promptSpan.className = 'prompt';
            promptSpan.textContent = 'guest@ahmedtohamy-flutter:~$ ';
            cmdEcho.appendChild(promptSpan);
            cmdEcho.appendChild(document.createTextNode(cmd));
            output.appendChild(cmdEcho);

            // Execute command
            if (cmd === 'clear') {
                output.innerHTML = '';
            } else if (commands[cmd]) {
                printOutput(commands[cmd]);
            } else {
                const errP = document.createElement('p');
                const errSpan = document.createElement('span');
                errSpan.className = 'cmd-err';
                errSpan.textContent = 'Command not found: ' + cmd;
                errP.appendChild(errSpan);
                errP.appendChild(document.createTextNode(". Type 'help' for a list of commands."));
                output.appendChild(errP);
                terminalBody.scrollTop = terminalBody.scrollHeight;
            }
        }
    });

    // Initial greeting
    setTimeout(() => {
        printOutput([
            "Establishing secure connection to portfolio...",
            "<span class='cmd-succ'>Connection established.</span>"
        ]);
    }, 500);
});
