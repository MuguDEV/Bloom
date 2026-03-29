// Accordion component for FAQ and collapsible sections

const AccordionManager = (() => {
  function init() {
    document.addEventListener('click', (e) => {
      const header = e.target.closest('.accordion-header');
      if (!header) return;

      const item = header.closest('.accordion-item');
      const accordion = item.closest('.accordion');
      const content = item.querySelector('.accordion-content');

      // Check if this is a single-open accordion
      const singleOpen = accordion.dataset.singleOpen === 'true';

      if (singleOpen) {
        // Close all other items
        accordion.querySelectorAll('.accordion-item').forEach(otherItem => {
          if (otherItem !== item && otherItem.classList.contains('open')) {
            otherItem.classList.remove('open');
            const otherContent = otherItem.querySelector('.accordion-content');
            if (otherContent) {
              otherContent.style.maxHeight = '0';
            }
          }
        });
      }

      // Toggle current item
      const isOpen = item.classList.contains('open');
      
      if (isOpen) {
        item.classList.remove('open');
        content.style.maxHeight = '0';
      } else {
        item.classList.add('open');
        content.style.maxHeight = content.scrollHeight + 'px';
      }

      // Announce to screen readers
      if (typeof AccessibilityManager !== 'undefined') {
        AccessibilityManager.announce(
          isOpen ? 'Section collapsed' : 'Section expanded'
        );
      }
    });

    // Set initial max-height for open items
    document.querySelectorAll('.accordion-item.open .accordion-content').forEach(content => {
      content.style.maxHeight = content.scrollHeight + 'px';
    });
  }

  function createAccordion(items, options = {}) {
    const { singleOpen = true, className = '' } = options;
    
    const accordion = document.createElement('div');
    accordion.className = `accordion ${className}`;
    accordion.dataset.singleOpen = singleOpen;

    items.forEach((item, index) => {
      const accordionItem = document.createElement('div');
      accordionItem.className = `accordion-item ${item.open ? 'open' : ''}`;
      
      accordionItem.innerHTML = `
        <button class="accordion-header" aria-expanded="${item.open ? 'true' : 'false'}">
          <span>${item.title}</span>
          <span class="accordion-icon">▼</span>
        </button>
        <div class="accordion-content" style="max-height: ${item.open ? '1000px' : '0'}">
          <div class="accordion-body">${item.content}</div>
        </div>
      `;

      accordion.appendChild(accordionItem);
    });

    return accordion;
  }

  return { init, createAccordion };
})();

window.AccordionManager = AccordionManager;
