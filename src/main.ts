import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import emailjs from '@emailjs/browser';
import {
    createIcons,
    Sparkles,
    Mail,
    MessageCircle,
    MapPin,
    FolderOpen,
    ArrowUpRight,
    Briefcase,
    GraduationCap,
    Terminal,
    Award,
    Layers,
    Sun,
    Moon,
    X,
    Send
} from 'lucide';
import { createId } from "@paralleldrive/cuid2";
import { trackEvent, trackPageView } from './analytics';

class PortfolioController {
    private lenis: Lenis | null = null;

    constructor() {
        this.visitor();
        this.initIcons();
        this.initSmoothScroll();
        this.initTheme();
        this.setCurrentYear();
        this.initContactModal();
        this.initAnalytics();
    }

    private visitor() {
        const VISITOR_KEY = import.meta.env.VITE_VISITOR_KEY
        const VISITOR_URL = import.meta.env.VITE_VISITOR_URL
        if (!VISITOR_KEY || !VISITOR_URL) return
        let visitorId = localStorage.getItem(VISITOR_KEY)

        if (!visitorId) {
            const clientId = createId()
            localStorage.setItem(VISITOR_KEY, clientId)
            visitorId = clientId
        }

        fetch(VISITOR_URL + visitorId)
        .then(() => null)
        .catch(() => null)
    }

    private initAnalytics() {
        trackPageView();

        const calendly = import.meta.env.VITE_CALENDLY_URL as string | undefined;
        const wa = import.meta.env.VITE_WHATSAPP_URL as string | undefined;
        const book = document.getElementById('book-call-link') as HTMLAnchorElement | null;
        const waLink = document.getElementById('whatsapp-link') as HTMLAnchorElement | null;
        if (book && calendly) book.href = calendly;
        if (waLink && wa) waLink.href = wa;

        const connectBtn = document.getElementById('connect-btn');
        connectBtn?.addEventListener('click', () => {
            trackEvent({ name: 'cta_contact_click', props: { source: 'hero_connect' } });
        });

        document.querySelectorAll<HTMLAnchorElement>('a[data-track]').forEach((el) => {
            el.addEventListener('click', () => {
                trackEvent({
                    name: el.dataset.track || 'cta_click',
                    props: { source: el.dataset.trackSource || 'unknown', target: el.href }
                });
            });
        });
    }

    private initIcons() {
        createIcons({
            icons: {
                Sparkles,
                Mail,
                MessageCircle,
                MapPin,
                FolderOpen,
                ArrowUpRight,
                Briefcase,
                GraduationCap,
                Terminal,
                Award,
                Layers,
                Sun,
                Moon,
                X,
                Send
            }
        });
    }

    private initSmoothScroll() {
        this.lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5,
        });

        const raf = (time: number) => {
            this.lenis?.raf(time);
            requestAnimationFrame(raf);
        };

        requestAnimationFrame(raf);
    }

    private initTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        if (!themeToggle) return;

        themeToggle.addEventListener('click', (e: MouseEvent) => {
            const isDark = document.documentElement.classList.contains('dark');

            const toggleTheme = () => {
                if (isDark) {
                    document.documentElement.classList.remove('dark');
                    localStorage.setItem('theme', 'light');
                } else {
                    document.documentElement.classList.add('dark');
                    localStorage.setItem('theme', 'dark');
                }
            };

            // Circular View Transition if supported
            if ((document as any).startViewTransition) {
                const rect = themeToggle.getBoundingClientRect();
                const x = e.clientX || rect.left + rect.width / 2;
                const y = e.clientY || rect.top + rect.height / 2;

                document.documentElement.style.setProperty('--x', `${x}px`);
                document.documentElement.style.setProperty('--y', `${y}px`);

                (document as any).startViewTransition(() => {
                    toggleTheme();
                });
            } else {
                toggleTheme();
            }
        });
    }

    private setCurrentYear() {
        const currentYearElement = document.getElementById('current-year');
        if (currentYearElement) {
            currentYearElement.textContent = new Date().getFullYear().toString();
        }
    }

    private initContactModal() {
        const connectBtn = document.getElementById('connect-btn');
        const modal = document.getElementById('contact-modal');
        const backdrop = document.getElementById('modal-backdrop');
        const closeBtn = document.getElementById('modal-close');
        const form = document.getElementById('contact-form') as HTMLFormElement;
        const errorZone = document.getElementById('modal-error-zone');

        const stateDefault = document.getElementById('btn-state-default');
        const stateLoading = document.getElementById('btn-state-loading');
        const stateSuccess = document.getElementById('btn-state-success');

        if (!connectBtn || !modal || !form) return;

        const publicKey = import.meta.env.VITE_EMAIL_PUBLIC_KEY as string | undefined;
        const serviceId = import.meta.env.VITE_EMAIL_SERVICE_ID as string | undefined;
        const templateId = import.meta.env.VITE_EMAIL_TEMPLATE_ID as string | undefined;
        const rollBackAddress = import.meta.env.VITE_ROLLBACK_ADDRESS as string | undefined;
        const contactEmail = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'hello@example.com';
        const fallbackLink = document.getElementById('contact-fallback-mail') as HTMLAnchorElement | null;
        if (fallbackLink) {
            fallbackLink.href = `mailto:${contactEmail}`;
            fallbackLink.textContent = contactEmail;
        }

        // Initialize EmailJS with client-side rate limiting/throttle configurations
        if (publicKey) {
            emailjs.init({
                publicKey,
                limitRate: {
                    id: 'contact-form',
                    throttle: 10000 // 10s throttle
                }
            });
        }

        let lastSubmitTime = 0;
        const THROTTLE_DELAY = 10000; // 10s throttle between emails

        const openModal = (e: Event) => {
            e.preventDefault();
            form.reset();
            if (errorZone) {
                errorZone.classList.add('hidden');
            }
            modal.classList.add('active');
        };

        const closeModal = () => {
            modal.classList.remove('active');
        };

        connectBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (backdrop) backdrop.addEventListener('click', closeModal);

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Client-side throttle check to avoid email spam/cascades
            const now = Date.now();
            if (now - lastSubmitTime < THROTTLE_DELAY) {
                const waitTime = Math.ceil((THROTTLE_DELAY - (now - lastSubmitTime)) / 1000);
                if (errorZone) {
                    errorZone.textContent = `Veuillez patienter ${waitTime} seconde(s) avant d'envoyer un autre message.`;
                    errorZone.classList.remove('hidden');
                }
                return;
            }

            const nameInput = document.getElementById('form-name') as HTMLInputElement;
            const emailInput = document.getElementById('form-email') as HTMLInputElement;
            const subjectInput = document.getElementById('form-subject') as HTMLInputElement;
            const messageInput = document.getElementById('form-message') as HTMLTextAreaElement;
            const honeypotInput = document.getElementById('form-website') as HTMLInputElement | null;

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const subject = subjectInput.value.trim();
            const message = messageInput.value.trim();
            const honeypot = (honeypotInput?.value || '').trim();

            if (honeypot) {
                form.reset();
                closeModal();
                return;
            }

            if (!name || !email || !message) return;

            if (!publicKey || !serviceId || !templateId) {
                trackEvent({ name: 'contact_form_error', props: { reason: 'missing_emailjs_config' } });
                if (errorZone) {
                    errorZone.textContent = `Le formulaire n'est pas configuré. Écrivez-moi directement à ${contactEmail}.`;
                    errorZone.classList.remove('hidden');
                }
                return;
            }

            // Form inputs to disable
            const formElements = form.querySelectorAll('input, textarea, button') as NodeListOf<HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>;

            // Disable all fields
            formElements.forEach(el => el.disabled = true);
            if (closeBtn) (closeBtn as HTMLButtonElement).disabled = true;

            // Hide error banner and show loading state
            if (errorZone) errorZone.classList.add('hidden');
            if (stateDefault) stateDefault.classList.add('hidden');
            if (stateLoading) stateLoading.classList.remove('hidden');
            trackEvent({ name: 'contact_form_submit', props: { source: 'contact_modal' } });

            try {
                // Concatenate subject and message
                const concatenatedMessage = `Sujet : ${subject || "Sans sujet"}\n\nMessage :\n${message}`;

                // Send email using EmailJS send mode
                const sendMail = emailjs.send(serviceId, templateId, {
                    name: name,
                    email: email,
                    message: concatenatedMessage
                });

                // Reply to sender (optional)
                if (rollBackAddress) {
                    fetch(rollBackAddress, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, email })
                    }).then(() => null).catch(() => null);
                }

                await sendMail;
                trackEvent({ name: 'contact_form_success', props: { source: 'contact_modal' } });
                
                // Update throttle timestamp on success
                lastSubmitTime = Date.now();

                // Show success state
                if (stateLoading) stateLoading.classList.add('hidden');
                if (stateSuccess) stateSuccess.classList.remove('hidden');

                // Clear the form
                form.reset();

                // Wait 2 seconds, then reset state and close modal
                setTimeout(() => {
                    closeModal();
                    // Re-enable and reset button
                    formElements.forEach(el => el.disabled = false);
                    if (closeBtn) (closeBtn as HTMLButtonElement).disabled = false;
                    if (stateSuccess) stateSuccess.classList.add('hidden');
                    if (stateDefault) stateDefault.classList.remove('hidden');
                }, 2000);

            } catch (error: any) {
                trackEvent({ name: 'contact_form_error', props: { reason: 'emailjs_send_failed' } });
                // Show error message
                if (errorZone) {
                    errorZone.textContent = `Un problème est survenu lors de l'envoi. Réessayez ou écrivez-moi directement à ${contactEmail}.`;
                    errorZone.classList.remove('hidden');
                }

                // Re-enable all fields and restore default button state
                formElements.forEach(el => el.disabled = false);
                if (closeBtn) (closeBtn as HTMLButtonElement).disabled = false;
                if (stateLoading) stateLoading.classList.add('hidden');
                if (stateDefault) stateDefault.classList.remove('hidden');
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PortfolioController();
});