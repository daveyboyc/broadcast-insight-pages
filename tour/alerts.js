const links = document.querySelectorAll('[data-alert]');
const preview = document.getElementById('alert-preview');
const full = document.getElementById('alert-full');
for (const link of links) {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    for (const other of links) other.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    preview.title = 'Archived ' + link.textContent + ' broadcast alert';
    preview.src = link.href;
    full.href = link.href;
    full.textContent = 'Open the ' + link.textContent + ' alert in full ↗';
  });
}
