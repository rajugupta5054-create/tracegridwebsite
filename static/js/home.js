// Home Page — Simple Interactive Step Notes

const WORK_STEPS = [
  {
    step: '1. Talk it through',
    heading: 'Tell us what is slowing your team down',
    text: 'We start with a straightforward call or chat—no jargon. You walk us through how your business works today and what you want the software or website to do.',
    note: 'You leave the call with a plain-English summary, timeline, and clear cost estimate.',
  },
  {
    step: '2. Sketch & agree',
    heading: 'See screens and structure before coding starts',
    text: 'We map out the pages, user roles, and database fields so you know exactly what is being built and can request changes early.',
    note: 'Everything is confirmed upfront so there are no surprises later.',
  },
  {
    step: '3. Build & test',
    heading: 'Working progress you can actually click',
    text: 'As we write and test the code, we share preview links so you and your staff can try real screens and give feedback along the way.',
    note: 'Tested thoroughly before it ever touches live customers.',
  },
  {
    step: '4. Launch & look after',
    heading: 'Smooth handover plus ongoing care',
    text: 'We deploy the finished site or software, set up backups, show your team how to use it, and stay available whenever you need fixes or updates.',
    note: 'You own 100% of the code and accounts.',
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
      <h3 class="font-display text-lg font-bold text-[#0b1f3a] mb-2">${item.heading}</h3>
      <p class="text-sm text-slate-600 leading-relaxed mb-4">${item.text}</p>
      <p class="text-xs text-slate-500 border-t border-slate-200 pt-3">${item.note}</p>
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
