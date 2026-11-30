// Registration is stored separately for each revision or test page.
(function () {
  const byId = id => document.getElementById(id);
  const gate = byId('gate');
  const form = byId('sshStudentRegistration') || byId('g11Registration');
  const key = (form.id === 'g11Registration' ? 'ssh:g11-registration:' : 'ssh:student-registration:') + location.pathname;
  const fields = [
    [byId('gName'), byId('sshName') || byId('student') || byId('sname')],
    [byId('gClass'), byId('sshClass') || byId('sclass')],
    [byId('gEmail'), byId('sshEmail')]
  ];
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key) || 'null');
  } catch {}

  function apply(details) {
    fields.forEach(([, target], index) => {
      target.value = details[index];
      target.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  if (Array.isArray(saved) && saved.length === 3 &&
      saved.every(value => typeof value === 'string') && saved[0].trim() && saved[1].trim()) {
    apply(saved);
    return;
  }

  gate.hidden = false;
  gate.showModal();
  document.body.classList.add('gated');
  gate.addEventListener('cancel', event => event.preventDefault());

  form.addEventListener('submit', event => {
    event.preventDefault();
    const details = fields.map(([input]) => input.value.trim());
    const missing = details.slice(0, 2).findIndex(value => !value);
    if (missing !== -1) {
      fields[missing][0].value = '';
      fields[missing][0].reportValidity();
      return;
    }

    apply(details);
    try {
      localStorage.setItem(key, JSON.stringify(details));
    } catch {}
    gate.close();
    gate.hidden = true;
    document.body.classList.remove('gated');
    // Preserve the destination for a direct link to a worksheet section.
    const destination = document.getElementById(location.hash.slice(1));
    if (destination) destination.scrollIntoView();
    if (typeof window.SSH_AFTER_GATE === 'function') window.SSH_AFTER_GATE();
  });
})();
