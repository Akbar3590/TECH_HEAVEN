// Theme Toggle Functionality
const themeToggleBtn = document.getElementById('theme-toggle');
const body = document.body;
const icon = themeToggleBtn.querySelector('i');

// Check for saved theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    body.setAttribute('data-theme', savedTheme);
    updateIcon(savedTheme);
}

themeToggleBtn.addEventListener('click', () => {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateIcon(newTheme);
});

function updateIcon(theme) {
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// Navbar Scroll Effect
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Stats Counter Animation
const counters = document.querySelectorAll('.counter');
const speed = 200; // The lower the slower

const animateCounters = () => {
    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const inc = target / speed;

            if (count < target) {
                counter.innerText = Math.ceil(count + inc);
                setTimeout(updateCount, 20);
            } else {
                counter.innerText = target + "+"; // Append + for effect
            }
        };
        updateCount();
    });
};

// Intersection Observer to trigger animation when in view
const observerOptions = {
    threshold: 0.5
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target); // Run once
        }
    });
}, observerOptions);

// Observe the stats section (grabbing one counter's parent section)
const statsSection = document.querySelector('.counter').closest('section');
if (statsSection) {
    observer.observe(statsSection);
}

// Scroll Up / Down Buttons
const scrollTopBtn = document.getElementById('scroll-top');
const scrollBottomBtn = document.getElementById('scroll-bottom');

window.addEventListener('scroll', () => {
    // Show/Hide Top Button
    if (window.scrollY > 300) {
        scrollTopBtn.style.opacity = '1';
        scrollTopBtn.style.visibility = 'visible';
    } else {
        scrollTopBtn.style.opacity = '0';
        scrollTopBtn.style.visibility = 'hidden';
    }

    // Show/Hide Bottom Button (Hide when near bottom)
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 100) {
        scrollBottomBtn.style.opacity = '0';
        scrollBottomBtn.style.visibility = 'hidden';
    } else {
        scrollBottomBtn.style.opacity = '1';
        scrollBottomBtn.style.visibility = 'visible';
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

scrollBottomBtn.addEventListener('click', () => {
    window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth'
    });
});

// Services Pagination
const itemsPerPage = 6;
const serviceItems = document.querySelectorAll('.service-item');
const paginationContainer = document.getElementById('pagination-controls');

if (serviceItems.length > 0) {
    const totalPages = Math.ceil(serviceItems.length / itemsPerPage);
    let currentPage = 1;

    // Create persistent structure once
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.classList.add('custom-page-btn');
    prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.classList.add('custom-page-btn');
    nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';

    const numbersContainer = document.createElement('div');
    numbersContainer.classList.add('d-flex');

    paginationContainer.appendChild(prevBtn);
    paginationContainer.appendChild(numbersContainer);
    paginationContainer.appendChild(nextBtn);

    const showPage = (page) => {
        const start = (page - 1) * itemsPerPage;
        const end = start + itemsPerPage;

        // Simply toggle visibility without forcing reflow/animation to act as stable as possible
        serviceItems.forEach((item, index) => {
            if (index >= start && index < end) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });

        updatePaginationControls();
    };

    const updatePaginationControls = () => {
        // Update Previous Button State
        if (currentPage === 1) {
            prevBtn.classList.add('disabled', 'opacity-50');
            prevBtn.style.pointerEvents = 'none';
        } else {
            prevBtn.classList.remove('disabled', 'opacity-50');
            prevBtn.style.pointerEvents = 'auto';
        }

        // Update Next Button State
        if (currentPage === totalPages) {
            nextBtn.classList.add('disabled', 'opacity-50');
            nextBtn.style.pointerEvents = 'none';
        } else {
            nextBtn.classList.remove('disabled', 'opacity-50');
            nextBtn.style.pointerEvents = 'auto';
        }

        // Generate Page Numbers
        numbersContainer.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.type = 'button';
            pageBtn.innerText = i;
            pageBtn.classList.add('custom-page-btn');
            if (i === currentPage) pageBtn.classList.add('active');

            pageBtn.addEventListener('click', (e) => {
                e.preventDefault();
                currentPage = i;
                showPage(currentPage);
            });
            numbersContainer.appendChild(pageBtn);
        }
    };

    // Event Listeners for Static Buttons
    prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage > 1) {
            currentPage--;
            showPage(currentPage);
        }
    });

    nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage < totalPages) {
            currentPage++;
            showPage(currentPage);
        }
    });

    // Initial load
    showPage(1);
}

// Contact Form Handling (AJAX)
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(this);
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;

        // Loading state
        submitBtn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin ms-2"></i>';
        submitBtn.disabled = true;
        formMessage.innerText = '';
        formMessage.className = 'mt-3 text-center fw-bold';

        fetch('send_mail.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.status === 'success') {
                    formMessage.innerText = data.message;
                    formMessage.classList.add('text-success');
                    contactForm.reset();
                } else {
                    formMessage.innerText = data.message;
                    formMessage.classList.add('text-danger');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                formMessage.innerText = "An error occurred. Please try again later.";
                formMessage.classList.add('text-danger');
            })
            .finally(() => {
                // Restore button state
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
            });
    });
}
