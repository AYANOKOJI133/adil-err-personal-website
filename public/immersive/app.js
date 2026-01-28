/**
 * ===================================
 * IMMERSIVE PERSONAL WEBSITE
 * Main Application Logic
 * ===================================
 * 
 * Architecture:
 * - State Management: Centralized state with observer pattern
 * - Chapter Controller: Manages chapter transitions and visibility
 * - Animation Controller: Handles all animations using requestAnimationFrame
 * - Event Controller: Manages user interactions
 * - Accessibility Manager: Ensures WCAG compliance
 * 
 * No external dependencies - Pure Vanilla JavaScript
 */

// ===================================
// STATE MANAGEMENT
// ===================================

/**
 * Centralized state management using the Observer pattern
 * This allows for clean separation of concerns and easy state tracking
 */
class StateManager {
    constructor() {
        this.state = {
            currentChapter: 1,
            totalChapters: 6,
            isJourneyStarted: false,
            skillInteracted: false,
            currentProject: 1,
            totalProjects: 3,
            isTransitioning: false
        };
        
        this.observers = new Set();
    }
    
    /**
     * Subscribe to state changes
     * @param {Function} callback - Function to call when state changes
     * @returns {Function} - Unsubscribe function
     */
    subscribe(callback) {
        this.observers.add(callback);
        
        // Return unsubscribe function
        return () => {
            this.observers.delete(callback);
        };
    }
    
    /**
     * Update state and notify all observers
     * @param {Object} newState - Partial state to update
     */
    setState(newState) {
        const prevState = { ...this.state };
        this.state = { ...this.state, ...newState };
        
        // Notify all observers
        this.observers.forEach(callback => {
            callback(this.state, prevState);
        });
    }
    
    /**
     * Get current state
     * @returns {Object} - Current state
     */
    getState() {
        return { ...this.state };
    }
}

// Create global state instance
const stateManager = new StateManager();

// ===================================
// DOM REFERENCES
// ===================================

/**
 * Centralized DOM element references for better performance
 * Caching elements prevents repeated DOM queries
 */
const DOM = {
    // Navigation elements
    progressNav: null,
    progressFill: null,
    chapterIndicators: null,
    keyboardHint: null,
    
    // Chapter elements
    chapters: [],
    entryChapter: null,
    
    // Entry chapter elements
    typingTexts: [],
    btnBegin: null,
    
    // Identity chapter elements
    animatedName: null,
    timelineItems: [],
    btnNextIdentity: null,
    
    // Skills chapter elements
    skillsCanvas: null,
    skillDetails: null,
    skillName: null,
    skillDescription: null,
    skillExperience: null,
    btnNextSkills: null,
    
    // Projects chapter elements
    projectCards: [],
    projectDots: null,
    btnPrevProject: null,
    btnNextProject: null,
    btnNextProjects: null,
    
    // Mind chapter elements
    mindEntries: [],
    btnNextMind: null,
    
    // Contact chapter elements
    contactTerminal: null,
    terminalOutput: null,
    terminalButton: null,
    contactReveal: null,
    completionMessage: null,
    
    // Background elements
    mouseFollower: null
};

/**
 * Initialize DOM references
 */
function initializeDOM() {
    // Navigation
    DOM.progressNav = document.querySelector('.progress-nav');
    DOM.progressFill = document.getElementById('progressFill');
    DOM.chapterIndicators = document.getElementById('chapterIndicators');
    DOM.keyboardHint = document.querySelector('.keyboard-hint');
    
    // Chapters
    DOM.chapters = Array.from(document.querySelectorAll('.chapter'));
    DOM.entryChapter = document.querySelector('.chapter-entry');
    
    // Entry chapter
    DOM.typingTexts = Array.from(document.querySelectorAll('.typing-text'));
    DOM.btnBegin = document.getElementById('btnBegin');
    
    // Identity chapter
    DOM.animatedName = document.querySelector('.animated-name');
    DOM.timelineItems = Array.from(document.querySelectorAll('.timeline-item'));
    DOM.btnNextIdentity = document.getElementById('btnNextIdentity');
    
    // Skills chapter
    DOM.skillsCanvas = document.getElementById('skillsCanvas');
    DOM.skillDetails = document.getElementById('skillDetails');
    DOM.skillName = document.getElementById('skillName');
    DOM.skillDescription = document.getElementById('skillDescription');
    DOM.skillExperience = document.getElementById('skillExperience');
    DOM.btnNextSkills = document.getElementById('btnNextSkills');
    
    // Projects chapter
    DOM.projectCards = Array.from(document.querySelectorAll('.project-card'));
    DOM.projectDots = document.getElementById('projectDots');
    DOM.btnPrevProject = document.getElementById('btnPrevProject');
    DOM.btnNextProject = document.getElementById('btnNextProject');
    DOM.btnNextProjects = document.getElementById('btnNextProjects');
    
    // Mind chapter
    DOM.mindEntries = Array.from(document.querySelectorAll('.mind-entry'));
    DOM.btnNextMind = document.getElementById('btnNextMind');
    
    // Contact chapter
    DOM.contactTerminal = document.getElementById('contactTerminal');
    DOM.terminalOutput = document.getElementById('terminalOutput');
    DOM.terminalButton = document.getElementById('terminalButton');
    DOM.contactReveal = document.getElementById('contactReveal');
    DOM.completionMessage = document.getElementById('completionMessage');
    
    // Background
    DOM.mouseFollower = document.querySelector('.mouse-follower');
}

// ===================================
// CHAPTER CONTROLLER
// ===================================

/**
 * Manages chapter transitions and visibility
 * Ensures only one chapter is visible at a time
 */
const ChapterController = {
    /**
     * Navigate to a specific chapter
     * @param {number} chapterNum - Target chapter number
     */
    goToChapter(chapterNum) {
        const state = stateManager.getState();
        
        // Validate chapter number
        if (chapterNum < 1 || chapterNum > state.totalChapters) return;
        if (state.isTransitioning) return;
        
        // Set transitioning state
        stateManager.setState({ isTransitioning: true });
        
        // Hide current chapter
        const currentChapterEl = DOM.chapters[state.currentChapter - 1];
        if (currentChapterEl) {
            currentChapterEl.classList.remove('active');
        }
        
        // Show new chapter after brief delay for smooth transition
        setTimeout(() => {
            stateManager.setState({ 
                currentChapter: chapterNum,
                isTransitioning: false
            });
            
            const newChapterEl = DOM.chapters[chapterNum - 1];
            if (newChapterEl) {
                newChapterEl.classList.add('active');
            }
            
            // Trigger chapter-specific animations
            this.onChapterEnter(chapterNum);
            
            // Update progress indicator
            ProgressController.update();
            
            // Update chapter indicators
            this.updateChapterIndicators();
        }, 300);
    },
    
    /**
     * Go to next chapter
     */
    nextChapter() {
        const state = stateManager.getState();
        if (state.currentChapter < state.totalChapters) {
            this.goToChapter(state.currentChapter + 1);
        }
    },
    
    /**
     * Go to previous chapter
     */
    prevChapter() {
        const state = stateManager.getState();
        if (state.currentChapter > 1) {
            this.goToChapter(state.currentChapter - 1);
        }
    },
    
    /**
     * Handle chapter enter events for animations
     * @param {number} chapterNum - Chapter number
     */
    onChapterEnter(chapterNum) {
        switch (chapterNum) {
            case 2:
                IdentityController.animate();
                break;
            case 3:
                SkillsController.init();
                break;
            case 4:
                ProjectsController.showProject(1);
                break;
            case 5:
                MindController.animate();
                break;
        }
    },
    
    /**
     * Update chapter indicators in progress nav
     */
    updateChapterIndicators() {
        const state = stateManager.getState();
        const indicators = DOM.chapterIndicators.children;
        
        Array.from(indicators).forEach((indicator, index) => {
            if (index + 1 === state.currentChapter) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        });
    }
};

// ===================================
// PROGRESS CONTROLLER
// ===================================

/**
 * Manages the progress indicator
 */
const ProgressController = {
    /**
     * Initialize progress indicators
     */
    init() {
        const state = stateManager.getState();
        
        // Create chapter indicators
        for (let i = 1; i <= state.totalChapters; i++) {
            const indicator = document.createElement('button');
            indicator.className = 'chapter-indicator';
            indicator.setAttribute('aria-label', `Go to chapter ${i}`);
            indicator.addEventListener('click', () => {
                const currentState = stateManager.getState();
                if (currentState.isJourneyStarted) {
                    ChapterController.goToChapter(i);
                }
            });
            DOM.chapterIndicators.appendChild(indicator);
        }
        
        this.update();
    },
    
    /**
     * Update progress bar
     */
    update() {
        const state = stateManager.getState();
        const progress = ((state.currentChapter - 1) / (state.totalChapters - 1)) * 100;
        DOM.progressFill.style.width = `${progress}%`;
    },
    
    /**
     * Show progress navigation
     */
    show() {
        DOM.progressNav.classList.add('visible');
        DOM.keyboardHint.classList.add('visible');
    }
};

// ===================================
// ENTRY CONTROLLER
// ===================================

/**
 * Manages the Entry chapter animations
 */
const EntryController = {
    animationStarted: false,
    
    /**
     * Start entry animations
     */
    start() {
        if (this.animationStarted) return;
        this.animationStarted = true;
        
        // Start typing animation for each text element
        DOM.typingTexts.forEach((textElement, index) => {
            setTimeout(() => {
                textElement.classList.add('typing');
            }, index * 600);
        });
        
        // Show begin button after animations
        setTimeout(() => {
            DOM.btnBegin.classList.add('visible');
        }, DOM.typingTexts.length * 600 + 500);
    },
    
    /**
     * Initialize entry chapter
     */
    init() {
        DOM.btnBegin.addEventListener('click', () => {
            this.beginJourney();
        });
    },
    
    /**
     * Begin the journey
     */
    beginJourney() {
        stateManager.setState({ isJourneyStarted: true });
        ProgressController.show();
        ChapterController.nextChapter();
    }
};

// ===================================
// IDENTITY CONTROLLER
// ===================================

/**
 * Manages the Identity chapter animations
 */
const IdentityController = {
    animated: false,
    
    /**
     * Animate identity elements
     */
    animate() {
        if (this.animated) return;
        this.animated = true;
        
        // Animate name
        this.animateName();
        
        // Animate timeline items
        this.animateTimeline();
        
        // Show continue button
        setTimeout(() => {
            DOM.btnNextIdentity.classList.add('visible');
        }, 2000);
    },
    
    /**
     * Animate the name with typing effect
     */
    animateName() {
        const name = DOM.animatedName.dataset.name;
        DOM.animatedName.textContent = '';
        let charIndex = 0;
        
        const typeChar = () => {
            if (charIndex < name.length) {
                DOM.animatedName.textContent += name.charAt(charIndex);
                charIndex++;
                requestAnimationFrame(typeChar);
            } else {
                // Remove cursor blink animation after typing completes
                setTimeout(() => {
                    DOM.animatedName.style.animation = 'none';
                    DOM.animatedName.style.borderRight = 'none';
                }, 1000);
            }
        };
        
        setTimeout(typeChar, 500);
    },
    
    /**
     * Animate timeline items sequentially
     */
    animateTimeline() {
        DOM.timelineItems.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add('visible');
            }, 1000 + (index * 600));
        });
    }
};

// ===================================
// SKILLS CONTROLLER
// ===================================

/**
 * Manages the Skills chapter with interactive constellation
 */
const SkillsController = {
    canvas: null,
    ctx: null,
    skills: [],
    nodes: [],
    connections: [],
    hoveredNode: null,
    animationId: null,
    initialized: false,
    
    /**
     * Initialize skills constellation
     */
    init() {
        if (this.initialized) return;
        this.initialized = true;
        
        this.canvas = DOM.skillsCanvas;
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas size
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Define skills data
        this.skills = [
            { name: 'JavaScript', description: 'Building interactive web experiences with modern ES6+ features', experience: '5+ years', category: 'frontend' },
            { name: 'TypeScript', description: 'Type-safe development with advanced type system', experience: '4+ years', category: 'frontend' },
            { name: 'React', description: 'Component-based architecture with hooks and context', experience: '4+ years', category: 'frontend' },
            { name: 'Node.js', description: 'Server-side JavaScript and API development', experience: '3+ years', category: 'backend' },
            { name: 'Python', description: 'Data processing, automation, and ML applications', experience: '2+ years', category: 'backend' },
            { name: 'CSS', description: 'Modern styling with animations and responsive design', experience: '5+ years', category: 'frontend' },
            { name: 'GraphQL', description: 'Efficient data fetching and API design', experience: '2+ years', category: 'backend' },
            { name: 'Testing', description: 'Unit, integration, and E2E testing strategies', experience: '3+ years', category: 'quality' },
            { name: 'DevOps', description: 'CI/CD pipelines and cloud infrastructure', experience: '2+ years', category: 'infrastructure' },
            { name: 'UI/UX', description: 'User-centered design and accessibility', experience: '4+ years', category: 'design' }
        ];
        
        // Create nodes
        this.createNodes();
        
        // Create connections
        this.createConnections();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start animation loop
        this.animate();
    },
    
    /**
     * Resize canvas to fit container
     */
    resizeCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        
        // Recalculate node positions if already initialized
        if (this.nodes.length > 0) {
            this.createNodes();
            this.createConnections();
        }
    },
    
    /**
     * Create skill nodes in a constellation pattern
     */
    createNodes() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const maxRadius = Math.min(centerX, centerY) * 0.8;
        
        this.nodes = this.skills.map((skill, index) => {
            // Use golden angle for even distribution
            const angle = index * 2.39996; // Golden angle in radians
            const radius = maxRadius * (0.3 + (index * 0.07));
            
            return {
                x: centerX + Math.cos(angle) * radius,
                y: centerY + Math.sin(angle) * radius,
                baseX: centerX + Math.cos(angle) * radius,
                baseY: centerY + Math.sin(angle) * radius,
                radius: 25 + (skill.experience.charAt(0) * 2),
                skill: skill,
                hovered: false,
                pulsePhase: Math.random() * Math.PI * 2
            };
        });
    },
    
    /**
     * Create connections between related skills
     */
    createConnections() {
        this.connections = [];
        
        // Connect skills in the same category
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const nodeA = this.nodes[i];
                const nodeB = this.nodes[j];
                
                // Connect if same category or adjacent in index
                if (nodeA.skill.category === nodeB.skill.category || 
                    Math.abs(i - j) <= 2) {
                    this.connections.push({
                        nodeA: nodeA,
                        nodeB: nodeB,
                        opacity: 0.2
                    });
                }
            }
        }
    },
    
    /**
     * Setup canvas event listeners
     */
    setupEventListeners() {
        // Mouse move for hover effect
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // Check if hovering over any node
            this.hoveredNode = null;
            this.nodes.forEach(node => {
                const dx = mouseX - node.x;
                const dy = mouseY - node.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                node.hovered = distance < node.radius;
                if (node.hovered) {
                    this.hoveredNode = node;
                }
            });
            
            this.canvas.style.cursor = this.hoveredNode ? 'pointer' : 'crosshair';
        });
        
        // Click for skill selection
        this.canvas.addEventListener('click', () => {
            if (this.hoveredNode) {
                this.selectSkill(this.hoveredNode);
            }
        });
        
        // Touch support
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const touch = e.touches[0];
            const touchX = touch.clientX - rect.left;
            const touchY = touch.clientY - rect.top;
            
            this.nodes.forEach(node => {
                const dx = touchX - node.x;
                const dy = touchY - node.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < node.radius) {
                    this.selectSkill(node);
                }
            });
        }, { passive: false });
    },
    
    /**
     * Select and display skill details
     * @param {Object} node - Selected skill node
     */
    selectSkill(node) {
        // Update skill details
        DOM.skillName.textContent = node.skill.name;
        DOM.skillDescription.textContent = node.skill.description;
        DOM.skillExperience.textContent = node.skill.experience;
        
        // Show details panel
        DOM.skillDetails.hidden = false;
        
        // Enable continue button
        DOM.btnNextSkills.disabled = false;
        
        // Mark skill as interacted
        stateManager.setState({ skillInteracted: true });
    },
    
    /**
     * Animation loop for constellation
     */
    animate() {
        const time = Date.now() / 1000;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw connections
        this.connections.forEach(conn => {
            this.ctx.beginPath();
            this.ctx.moveTo(conn.nodeA.x, conn.nodeA.y);
            this.ctx.lineTo(conn.nodeB.x, conn.nodeB.y);
            
            // Increase opacity if either node is hovered
            const opacity = (conn.nodeA.hovered || conn.nodeB.hovered) ? 0.6 : 0.2;
            this.ctx.strokeStyle = `rgba(225, 29, 72, ${opacity})`;
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        });
        
        // Draw and update nodes
        this.nodes.forEach(node => {
            // Gentle floating animation
            node.x = node.baseX + Math.sin(time + node.pulsePhase) * 3;
            node.y = node.baseY + Math.cos(time + node.pulsePhase) * 3;
            
            // Draw node glow
            const glowRadius = node.hovered ? node.radius * 1.5 : node.radius * 1.2;
            const glowGradient = this.ctx.createRadialGradient(
                node.x, node.y, 0,
                node.x, node.y, glowRadius
            );
            glowGradient.addColorStop(0, 'rgba(225, 29, 72, 0.3)');
            glowGradient.addColorStop(1, 'rgba(225, 29, 72, 0)');
            
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2);
            this.ctx.fillStyle = glowGradient;
            this.ctx.fill();
            
            // Draw node
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
            
            if (node.hovered) {
                this.ctx.fillStyle = '#e11d48';
            } else {
                const gradient = this.ctx.createRadialGradient(
                    node.x, node.y, 0,
                    node.x, node.y, node.radius
                );
                gradient.addColorStop(0, '#e11d48');
                gradient.addColorStop(1, '#be123c');
                this.ctx.fillStyle = gradient;
            }
            
            this.ctx.fill();
            
            // Draw node border
            this.ctx.strokeStyle = node.hovered ? '#ffffff' : '#e11d48';
            this.ctx.lineWidth = node.hovered ? 3 : 2;
            this.ctx.stroke();
            
            // Draw skill name
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = `${node.hovered ? 'bold' : 'normal'} ${node.radius * 0.4}px sans-serif`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(node.skill.name.substring(0, 3), node.x, node.y);
        });
        
        // Continue animation loop
        this.animationId = requestAnimationFrame(() => this.animate());
    }
};

// ===================================
// PROJECTS CONTROLLER
// ===================================

/**
 * Manages the Projects chapter with project carousel
 */
const ProjectsController = {
    initialized: false,
    
    /**
     * Initialize projects controller
     */
    init() {
        if (this.initialized) return;
        this.initialized = true;
        
        // Create project dots
        const state = stateManager.getState();
        for (let i = 1; i <= state.totalProjects; i++) {
            const dot = document.createElement('button');
            dot.className = 'project-dot';
            dot.setAttribute('aria-label', `View project ${i}`);
            dot.addEventListener('click', () => this.showProject(i));
            DOM.projectDots.appendChild(dot);
        }
        
        // Setup navigation buttons
        DOM.btnPrevProject.addEventListener('click', () => {
            this.prevProject();
        });
        
        DOM.btnNextProject.addEventListener('click', () => {
            this.nextProject();
        });
    },
    
    /**
     * Show a specific project
     * @param {number} projectNum - Project number to show
     */
    showProject(projectNum) {
        const state = stateManager.getState();
        
        // Hide current project
        DOM.projectCards[state.currentProject - 1].classList.remove('active');
        
        // Show new project
        DOM.projectCards[projectNum - 1].classList.add('active');
        
        // Update dots
        this.updateDots(projectNum);
        
        // Update state
        stateManager.setState({ currentProject: projectNum });
        
        // Update button states
        DOM.btnPrevProject.disabled = projectNum === 1;
        DOM.btnNextProject.disabled = projectNum === state.totalProjects;
    },
    
    /**
     * Show next project
     */
    nextProject() {
        const state = stateManager.getState();
        if (state.currentProject < state.totalProjects) {
            this.showProject(state.currentProject + 1);
        }
    },
    
    /**
     * Show previous project
     */
    prevProject() {
        const state = stateManager.getState();
        if (state.currentProject > 1) {
            this.showProject(state.currentProject - 1);
        }
    },
    
    /**
     * Update project dots
     * @param {number} activeProject - Currently active project
     */
    updateDots(activeProject) {
        const dots = DOM.projectDots.children;
        Array.from(dots).forEach((dot, index) => {
            if (index + 1 === activeProject) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
};

// ===================================
// MIND CONTROLLER
// ===================================

/**
 * Manages the Mind chapter animations
 */
const MindController = {
    animated: false,
    
    /**
     * Animate mind entries
     */
    animate() {
        if (this.animated) return;
        this.animated = true;
        
        // Animate each mind entry
        DOM.mindEntries.forEach((entry, index) => {
            setTimeout(() => {
                entry.classList.add('visible');
            }, 500 + (index * 800));
        });
    }
};

// ===================================
// CONTACT CONTROLLER
// ===================================

/**
 * Manages the Contact chapter with terminal-style reveal
 */
const ContactController = {
    terminalLines: [
        { text: '> Decrypting contact information...', type: 'normal' },
        { text: '> Verifying access permissions...', type: 'normal' },
        { text: '> Access granted.', type: 'success' },
        { text: '> Contact channels unlocked.', type: 'success' }
    ],
    
    /**
     * Initialize contact controller
     */
    init() {
        DOM.terminalButton.addEventListener('click', () => {
            this.unlockContact();
        });
    },
    
    /**
     * Unlock contact information with terminal animation
     */
    unlockContact() {
        // Disable button
        DOM.terminalButton.disabled = true;
        
        // Animate terminal lines
        let delay = 0;
        this.terminalLines.forEach((line, index) => {
            setTimeout(() => {
                this.addTerminalLine(line.text, line.type);
            }, delay);
            delay += 600;
        });
        
        // Show contact reveal after terminal animation
        setTimeout(() => {
            DOM.contactReveal.hidden = false;
            DOM.completionMessage.hidden = false;
            
            // Scroll completion message into view
            DOM.completionMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, delay + 500);
    },
    
    /**
     * Add a line to the terminal output
     * @param {string} text - Line text
     * @param {string} type - Line type (normal, success, error)
     */
    addTerminalLine(text, type = 'normal') {
        const line = document.createElement('p');
        line.className = `terminal-line ${type === 'success' ? 'terminal-success' : ''}`;
        line.textContent = text;
        line.style.animationDelay = '0ms';
        DOM.terminalOutput.appendChild(line);
        
        // Scroll to bottom
        DOM.terminalOutput.scrollTop = DOM.terminalOutput.scrollHeight;
    }
};

// ===================================
// MOUSE FOLLOWER
// ===================================

/**
 * Manages the mouse follower effect
 */
const MouseFollower = {
    mouseX: 0,
    mouseY: 0,
    followerX: 0,
    followerY: 0,
    animationId: null,
    
    /**
     * Initialize mouse follower
     */
    init() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        
        // Start animation loop
        this.animate();
    },
    
    /**
     * Animation loop for smooth mouse following
     */
    animate() {
        // Smooth easing
        this.followerX += (this.mouseX - this.followerX) * 0.1;
        this.followerY += (this.mouseY - this.followerY) * 0.1;
        
        // Update position
        DOM.mouseFollower.style.left = `${this.followerX}px`;
        DOM.mouseFollower.style.top = `${this.followerY}px`;
        
        // Continue animation loop
        this.animationId = requestAnimationFrame(() => this.animate());
    }
};

// ===================================
// KEYBOARD NAVIGATION
// ===================================

/**
 * Manages keyboard navigation
 */
const KeyboardController = {
    /**
     * Initialize keyboard navigation
     */
    init() {
        document.addEventListener('keydown', (e) => {
            const state = stateManager.getState();
            
            // Only allow navigation after journey has started
            if (!state.isJourneyStarted) return;
            
            switch (e.key) {
                case 'ArrowRight':
                case 'ArrowDown':
                    e.preventDefault();
                    ChapterController.nextChapter();
                    break;
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    ChapterController.prevChapter();
                    break;
                case 'Home':
                    e.preventDefault();
                    ChapterController.goToChapter(1);
                    break;
                case 'End':
                    e.preventDefault();
                    ChapterController.goToChapter(state.totalChapters);
                    break;
            }
        });
    }
};

// ===================================
// ACCESSIBILITY MANAGER
// ===================================

/**
 * Ensures WCAG compliance and accessibility
 */
const AccessibilityManager = {
    /**
     * Initialize accessibility features
     */
    init() {
        this.setupFocusManagement();
        this.setupAriaLiveRegions();
        this.setupReducedMotion();
    },
    
    /**
     * Setup focus management for keyboard navigation
     */
    setupFocusManagement() {
        // Ensure focus is visible
        document.querySelectorAll('button, a').forEach(el => {
            el.addEventListener('focus', () => {
                el.style.outline = '2px solid #e11d48';
                el.style.outlineOffset = '2px';
            });
            el.addEventListener('blur', () => {
                el.style.outline = '';
            });
        });
    },
    
    /**
     * Setup ARIA live regions for dynamic content
     */
    setupAriaLiveRegions() {
        // Project showcase already has aria-live="polite"
        // Skills constellation has aria-label
        // Terminal output is static until button click
    },
    
    /**
     * Setup reduced motion preference
     */
    setupReducedMotion() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (prefersReducedMotion.matches) {
            // Disable animations for users who prefer reduced motion
            document.body.classList.add('reduced-motion');
        }
    }
};

// ===================================
// APPLICATION INITIALIZATION
// ===================================

/**
 * Initialize the application
 */
function init() {
    // Initialize DOM references
    initializeDOM();
    
    // Initialize controllers
    ProgressController.init();
    EntryController.init();
    IdentityController.init();
    ProjectsController.init();
    ContactController.init();
    MouseFollower.init();
    KeyboardController.init();
    AccessibilityManager.init();
    
    // Start entry animations after a brief delay
    setTimeout(() => {
        EntryController.start();
    }, 500);
    
    // Add event listeners for navigation buttons
    DOM.btnNextIdentity.addEventListener('click', () => ChapterController.nextChapter());
    DOM.btnNextSkills.addEventListener('click', () => ChapterController.nextChapter());
    DOM.btnNextProjects.addEventListener('click', () => ChapterController.nextChapter());
    DOM.btnNextMind.addEventListener('click', () => ChapterController.nextChapter());
    
    // Set initial chapter as active
    DOM.entryChapter.classList.add('active');
    
    console.log('Immersive Personal Website initialized successfully');
}

/**
 * Run initialization when DOM is ready
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ===================================
// CLEANUP (for potential hot reload scenarios)
// ===================================

/**
 * Cleanup function for potential hot reload
 */
function cleanup() {
    // Cancel any running animations
    if (SkillsController.animationId) {
        cancelAnimationFrame(SkillsController.animationId);
    }
    if (MouseFollower.animationId) {
        cancelAnimationFrame(MouseFollower.animationId);
    }
}

// Export cleanup for potential use
window.cleanupWebsite = cleanup;
