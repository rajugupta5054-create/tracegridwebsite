// Home Page — Interactive "Understand -> Plan -> Develop -> Deliver" Workflow Guide

const WORK_STEPS = [
  {
    code: 'STEP 01 · UNDERSTAND',
    title: 'Understand',
    subtitle: 'Listen closely before writing code.',
    description:
      'We begin by walking through what you need, who will use the software or website, and what problems need fixing first. No jargon, and no assumptions about features you have not asked for.',
    focus: ['Problem & goal clarity', 'User & device expectations', 'Practical constraints'],
  },
  {
    code: 'STEP 02 · PLAN',
    title: 'Plan',
    subtitle: 'Structure screens, data, and milestones cleanly.',
    description:
      'Before full development starts, we outline the page structure, database tables, user flows, and realistic delivery milestones so you know exactly what is being built.',
    focus: ['Plain-language scope notes', 'Screen & data structure', 'Realistic timeline'],
  },
  {
    code: 'STEP 03 · DEVELOP',
    title: 'Develop',
    subtitle: 'Write maintainable code and review along the way.',
    description:
      'We build iteratively in clean modules—frontend, backend, and database—testing on both mobile and desktop screens so layout or functional issues are resolved early.',
    focus: ['Clean frontend & backend code', 'Cross-device responsiveness', 'Honest progress previews'],
  },
  {
    code: 'STEP 04 · DELIVER',
    title: 'Deliver',
    subtitle: 'Launch smoothly and stay reachable afterward.',
    description:
      'Once everything works as expected, we help put your website or software live cleanly, share handover details, and remain available for fixes, updates, and maintenance.',
    focus: ['Live deployment verification', 'Documentation & handover', 'Post-launch support readiness'],
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const stepButtons = document.querySelectorAll('.process-step-btn');
  const panel = document.getElementById('work-step-panel');
  if (!panel || stepButtons.length === 0) return;

  const renderStep = (index) => {
    const step = WORK_STEPS[index];
    if (!step) return;

    panel.innerHTML = `
      <div class="flex items-center justify-between gap-4 pb-4 border-b border-[#dceaf3]">
        <span class="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#075985]">
          <span class="inline-block w-1.5 h-1.5 rounded-full bg-[#38bdf8] mr-1.5 align-middle"></span>${step.code}
        </span>
        <span class="text-xs font-medium text-[#64748b]">${step.subtitle}</span>
      </div>
      <h3 class="font-display text-2xl sm:text-3xl font-bold text-[#172b3a]">${step.title}</h3>
      <p class="text-base text-[#172b3a] leading-relaxed">${step.description}</p>
      <div class="pt-4 border-t border-[#dceaf3]">
        <div class="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b] mb-3">What Matters Here</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          ${step.focus
            .map(
              (item) => `
              <div class="p-3 rounded-[4px] bg-[#ffffff] border border-[#dceaf3] text-xs font-medium text-[#075985]">
                ${item}
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `;
  };

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stepButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderStep(Number(btn.dataset.step));
    });
  });

  renderStep(0);
});
