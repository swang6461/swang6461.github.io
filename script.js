const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

revealElements.forEach((element) => observer.observe(element));

const filters = document.querySelectorAll(".filter");
const projectCards = document.querySelectorAll(".project-card");

filters.forEach((filter) => {
    filter.addEventListener("click", () => {
        filters.forEach((button) => button.classList.remove("active"));
        filter.classList.add("active");

        const selectedCategory = filter.dataset.filter;
        projectCards.forEach((card) => {
            const shouldShow = selectedCategory === "all" || card.dataset.category === selectedCategory;
            card.classList.toggle("hidden", !shouldShow);
        });
    });
});
