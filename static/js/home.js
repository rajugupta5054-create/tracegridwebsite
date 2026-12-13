// Home Page — Short Step Notes

const WORK_STEPS = [
  {
    step: '1. Talk',
    heading: 'Tell us what you need',
    text: 'We have a quick chat about your work and what the software or website should do. Afterward, we share a clear timeline and price.',
  },
  {
    step: '2. Plan',
    heading: 'Agree on screens first',
    text: 'We sketch out the pages and data before coding starts, so you know exactly what is being built.',
  },
  {
    step: '3. Build',
    heading: 'Test real progress early',
    text: 'We write and test the program step by step and share preview links you can click through along the way.',
  },
  {
    step: '4. Support',
    heading: 'Launch and ongoing care',
    text: 'We put everything live, set up backups, and stay on call whenever you need fixes or updates.',
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const btns = document.querySelectorAll('.work-step-btn');
  const box = document.getElementById('work-step-detail');
  if (!box || btns.length === 0) return;

  const render = (i) => {
    const item = WORK_STEPS[i];
    if (!item) return;
    box.innerHTML = `
      <div class="text-xs font-medium text-[#0369a1] mb-1">${item.step}</div>
      <h3 class="font-display text-base font-bold text-[#0b1f3a] mb-1.5">${item.heading}</h3>
      <p class="text-sm text-slate-600 leading-relaxed">${item.text}</p>
    `;
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => {
        b.classList.remove('bg-[#0b1f3a]', 'text-white', 'border-[#0b1f3a]');
        b.classList.add('bg-slate-50', 'text-[#0b1f3a]', 'border-slate-200');
      });
      btn.classList.remove('bg-slate-50', 'text-[#0b1f3a]', 'border-slate-200');
      btn.classList.add('bg-[#0b1f3a]', 'text-white', 'border-[#0b1f3a]');
      render(Number(btn.dataset.step));
    });
  });

  render(0);
});
