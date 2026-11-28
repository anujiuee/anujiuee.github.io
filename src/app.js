const copyButton = document.querySelector('[data-copy-email]');
const copyStatus = document.querySelector('.copy-status');

if (copyButton instanceof HTMLButtonElement && navigator.clipboard) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copyEmail ?? '');
      copyButton.textContent = 'Email copied';
      if (copyStatus) copyStatus.textContent = 'Email address copied to clipboard.';
    } catch {
      if (copyStatus) copyStatus.textContent = 'Could not copy the email. Use the email link to get in touch.';
      copyButton.textContent = 'Use the email link';
    }
  });
}

const chapterLinks = document.querySelectorAll('[data-chapter-link]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of chapterLinks) {
        const selected = link.getAttribute('data-chapter-link') === entry.target.id;
        if (selected) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-15% 0px -55% 0px' });
  document.querySelectorAll('[data-chapter]').forEach(chapter => observer.observe(chapter));
}
