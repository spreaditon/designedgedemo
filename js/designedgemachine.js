class DesignEdgeMachine {

    constructor() {

        // nav
        this.navItems = null;
        this.mobileMenuToggle = null;
        this.dropdownLinks = null;
        
        // contact form
        this.contactForm = null;
        this.contactDialog = null;
        this.contactDialogClose = null;
        this.contactDialogCloseX = null;
        this.contactFormContainer = null;
        this.homeLink = null;
        this.csrfDummy = null;
        
        this.init();

    }

    init() {

        // nav
        this.navItems = document.querySelector('.nav-items');
        this.mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        this.dropdownLinks = document.querySelectorAll('.main-nav .dropdown > a');
        
        // contact form
        this.contactForm = document.querySelector("#contact-form");
        this.contactDialog = document.querySelector(".contact-dialog-container");
        this.contactDialogClose = document.getElementById("contact-dialog-close");
        this.contactDialogCloseX = document.getElementById("contact-dialog-close-x");
        this.contactFormContainer = document.querySelector(".contact-form-container");
        this.homeLink = document.querySelector(".home-link");
        this.csrfDummy = document.querySelector("#csrf-token");
        
        this.bindEvents();
        this.initializeContactForm();

    }

    bindEvents() {

        // nav
        if (this.mobileMenuToggle) {
            this.mobileMenuToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMobileMenu();
            });
        }

        this.dropdownLinks.forEach(link => {
            link.addEventListener('click', (event) => {
                this.toggleDropdown(event, link);
            });
        });

        window.addEventListener('resize', () => this.handleResize());

        // contact form
        if (this.contactForm) {
            this.contactForm.addEventListener("submit", (e) => this.submitContactForm(e));
        }
        
        if (this.contactDialogClose) {
            this.contactDialogClose.addEventListener("click", () => this.closeContactDialog());
        }
        
        if (this.contactDialogCloseX) {
            this.contactDialogCloseX.addEventListener("click", () => this.closeContactDialog());
        }
    }

    initializeContactForm() {
        if (this.csrfDummy) {
            this.csrfDummy.value = crypto.randomUUID();
        }
    }

    // nav
    toggleMobileMenu() {

        if (this.navItems) {
            const isActive = this.navItems.classList.toggle('active');
            
            if (this.mobileMenuToggle) {
                this.mobileMenuToggle.setAttribute('aria-expanded', isActive);
            }
        }

    }

    toggleDropdown(event, element) {

        if (window.innerWidth <= 768) {
            event.preventDefault();

            const currentDropdown = element.parentElement;
            const allDropdowns = document.querySelectorAll('.main-nav .dropdown');
            const isCurrentlyActive = currentDropdown.classList.contains('active');

            allDropdowns.forEach(dropdown => {
                if (dropdown !== currentDropdown) {
                    dropdown.classList.remove('active');

                    const dropdownLink = dropdown.querySelector('a');
                    if (dropdownLink) {
                        dropdownLink.setAttribute('aria-expanded', 'false');
                    }
                }
            });

            currentDropdown.classList.toggle('active');
            
            const newState = !isCurrentlyActive;
            element.setAttribute('aria-expanded', newState);
        }

    }

    handleResize() {

        if (window.innerWidth > 768) {
            const allDropdowns = document.querySelectorAll('.main-nav .dropdown');
            allDropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');

                const dropdownLink = dropdown.querySelector('a');
                if (dropdownLink) {
                    dropdownLink.setAttribute('aria-expanded', 'false');
                }
            });
            
            if (this.navItems) {
                this.navItems.classList.remove('active');
            }
            
            if (this.mobileMenuToggle) {
                this.mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        }

    }

    // contact form
    submitContactForm(e) {

        e.preventDefault();

        const submitButton = this.contactForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        
        submitButton.textContent = "Sending...";
        submitButton.disabled = true;

        fetch(this.contactForm.action, {
            method: "POST",
            body: new FormData(this.contactForm),
            headers: {
                "Accept": "application/json"
            },
            credentials: "same-origin",
        }).then(response => {
            if (response.ok) {
                this.populateContactDialog();
                
                if (this.contactFormContainer) {
                    this.contactFormContainer.classList.add("fade");
                }
                
                setTimeout(() => {
                    if (this.contactDialog) {
                        this.contactDialog.classList.remove("hidden");
                    }
                    if (this.homeLink) {
                        this.homeLink.classList.remove("hidden");
                    }
                    if (this.contactDialogClose) {
                        this.contactDialogClose.focus();
                    }
                }, 400);
            }
            else
            {
                submitButton.textContent = originalText;
                submitButton.disabled = false;
                console.error("Form submission failed.");
            }
        }).catch(error => {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
            console.error("Error:", error);
        });

    }

    // DEMO PURPOSES ONLY!!!
    populateContactDialog() {

        if (!this.contactForm) return;
        
        const formData = new FormData(this.contactForm);
        
        const name = formData.get('name') || '';
        const nameElement = document.getElementById('contact-dialog-name');
        if (nameElement) nameElement.textContent = name;
        
        const email = formData.get('email') || '';
        const emailElement = document.getElementById('contact-dialog-email');
        if (emailElement) emailElement.textContent = email;
        
        const servicesValue = formData.get('services') || '';
        const servicesSelect = this.contactForm.querySelector('#services');
        const selectedOption = servicesSelect ? servicesSelect.querySelector(`option[value="${servicesValue}"]`) : null;
        const servicesText = selectedOption ? selectedOption.textContent : '';
        const servicesElement = document.getElementById('contact-dialog-services');
        if (servicesElement) servicesElement.textContent = servicesText;
        
        const date = formData.get('date') || '';
        const formattedDate = date ? this.formatDate(date) : '';
        const dateElement = document.getElementById('contact-dialog-date');
        if (dateElement) dateElement.textContent = formattedDate;
        
        const time = formData.get('time') || '';
        const formattedTime = time ? this.formatTime(time) : '';
        const timeElement = document.getElementById('contact-dialog-time');
        if (timeElement) timeElement.textContent = formattedTime;
        
        const message = formData.get('message') || '';
        const messageElement = document.getElementById('contact-dialog-message');
        if (messageElement) messageElement.textContent = message;

    }

    formatDate(dateString) {

        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

    }

    formatTime(timeString) {

        if (!timeString) return '';
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });

    }

    closeContactDialog() {

        if (this.contactDialog) {
            this.contactDialog.classList.add('hidden');
        }
        if (this.contactForm) {
            this.contactForm.reset();
        }

        location.reload();

    }

    destroy() {

        if (this.mobileMenuToggle) {
            this.mobileMenuToggle.removeEventListener('click', this.toggleMobileMenu);
        }

        this.dropdownLinks.forEach(link => {
            link.removeEventListener('click', this.toggleDropdown);
        });

        window.removeEventListener('resize', this.handleResize);

        if (this.contactForm) {
            this.contactForm.removeEventListener("submit", this.submitContactForm);
        }
        
        if (this.contactDialogClose) {
            this.contactDialogClose.removeEventListener("click", this.closeContactDialog);
        }
        
        if (this.contactDialogCloseX) {
            this.contactDialogCloseX.removeEventListener("click", this.closeContactDialog);
        }

    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.designEdgeMachine = new DesignEdgeMachine();
});