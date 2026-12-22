(() => {
  'use strict';

  const projects = window.portfolioProjects || [];
  const grid = document.querySelector('#project-grid');
  const count = document.querySelector('#project-count');
  const expandButton = document.querySelector('#show-all');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const dialog = document.querySelector('#project-dialog');
  const dialogContent = document.querySelector('#dialog-content');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  let filter = 'all';
  let expanded = false;
  let lastProjectButton = null;
  let toastTimer;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function tags(items, className) {
    const list = element('div', className);
    items.forEach(item => list.append(element('span', '', item)));
    return list;
  }

  function projectImage(project, className) {
    const visual = element('div', className);
    const image = element('img');
    image.src = project.image;
    image.alt = '';
    image.width = 900;
    image.height = 560;
    image.loading = 'lazy';
    visual.append(image, element('span', 'concept-label', 'INTERFACE CONCEPT'));
    return visual;
  }

  function renderProjects() {
    const visible = projects.filter(project => filter === 'all' ? expanded || project.featured : project.category === filter);
    const fragment = document.createDocumentFragment();
    visible.forEach(project => {
      const card = element('article', 'project-card' + (project.image ? '' : ' project-card-compact'));
      const button = element('button', 'project-open');
      button.type = 'button';
      button.dataset.project = project.slug;
      button.setAttribute('aria-label', `View ${project.name} project details`);
      button.setAttribute('aria-haspopup', 'dialog');
      if (project.image) {
        button.append(projectImage(project, 'project-visual'));
      } else {
        const art = element('div', 'project-abstract');
        art.setAttribute('aria-hidden', 'true');
        art.append(element('span', 'abstract-code', String(projects.indexOf(project) + 1).padStart(2, '0')), element('span', 'abstract-title', project.discipline));
        button.append(art);
      }
      const info = element('div', 'project-info');
      const arrow = element('span', 'project-arrow', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      info.append(element('p', 'project-category', project.discipline), element('h3', 'project-title', project.name), element('p', 'project-description', project.oneLine), tags(project.stack.slice(0, 3), 'project-tags'), arrow);
      button.append(info);
      card.append(button);
      fragment.append(card);
    });
    grid.replaceChildren(fragment);
    count.textContent = `${String(visible.length).padStart(2, '0')} ${filter === 'all' && !expanded ? 'FEATURED ' : ''}PROJECT${visible.length === 1 ? '' : 'S'}`;
    expandButton.hidden = filter !== 'all';
    expandButton.setAttribute('aria-expanded', String(expanded));
    expandButton.setAttribute('aria-controls', 'project-grid');
    expandButton.replaceChildren(document.createTextNode(expanded ? 'Show featured projects ' : `Explore all ${projects.length} projects `));
    const arrow = element('span', '', expanded ? '↑' : '↗');
    arrow.setAttribute('aria-hidden', 'true');
    expandButton.append(arrow);
  }

  function openProject(slug, trigger) {
    const project = projects.find(item => item.slug === slug);
    if (!project) return;
    lastProjectButton = trigger;
    const fragment = document.createDocumentFragment();
    if (project.image) fragment.append(projectImage(project, 'dialog-hero'));
    const body = element('div', 'dialog-body');
    const title = element('h2', '', project.name);
    title.id = 'dialog-title';
    body.append(element('p', 'eyebrow', project.discipline), title, element('p', 'dialog-intro', project.description), element('h3', '', 'My contribution'));
    const list = element('ul');
    project.contributions.forEach(item => list.append(element('li', '', item)));
    body.append(list, element('h3', '', 'Built with'), tags(project.stack, 'skill-tags'));
    if (project.github) {
      const source = element('a', 'button button-lime', 'View on GitHub ↗');
      source.href = project.github;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      body.append(source);
    } else {
      body.append(element('p', 'dialog-note', 'Project overview · Contact me for more context.'));
      const contact = element('a', 'text-link', 'Talk about this project ↗');
      contact.href = `mailto:ghaithsheibani@gmail.com?subject=${encodeURIComponent(`Let's talk about ${project.name}`)}`;
      body.append(contact);
    }
    fragment.append(body);
    dialogContent.replaceChildren(fragment);
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('modal-open');
  }

  grid.addEventListener('click', event => {
    const trigger = event.target.closest('[data-project]');
    if (trigger) openProject(trigger.dataset.project, trigger);
  });
  filters.forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    renderProjects();
  }));
  expandButton.addEventListener('click', () => {
    expanded = !expanded;
    renderProjects();
    if (!expanded) document.querySelector('.work-toolbar').scrollIntoView({block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  let backdropPressed = false;
  dialog.addEventListener('pointerdown', event => { backdropPressed = event.target === dialog; });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (backdropPressed && event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
    backdropPressed = false;
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (lastProjectButton?.isConnected) lastProjectButton.focus({preventScroll: true});
  });

  function setMenu(open, restoreFocus = false) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    mobileNav.hidden = !open;
    if (restoreFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => setMenu(mobileNav.hidden));
  mobileNav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileNav.hidden) setMenu(false, true); });
  document.addEventListener('click', event => { if (!mobileNav.hidden && !event.target.closest('.site-header')) setMenu(false); });
  const desktop = window.matchMedia('(min-width: 641px)');
  desktop.addEventListener('change', event => { if (event.matches) setMenu(false); });

  function toast(message) {
    const node = document.querySelector('#toast');
    clearTimeout(toastTimer);
    node.textContent = message;
    node.classList.add('visible');
    toastTimer = setTimeout(() => node.classList.remove('visible'), 4000);
  }
  document.querySelector('#copy-email').addEventListener('click', async () => {
    const email = 'ghaithsheibani@gmail.com';
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(email); copied = true; } catch { /* Try the local-file-compatible fallback. */ }
    }
    if (!copied) {
      const field = element('textarea');
      field.value = email;
      field.setAttribute('aria-label', 'Email address to copy');
      field.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.append(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      field.remove();
      document.querySelector('#copy-email').focus({preventScroll: true});
    }
    toast(copied ? 'Email address copied.' : `Please copy: ${email}`);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll('[data-nav]').forEach(link => {
          const active = link.dataset.nav === entry.target.id;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, {rootMargin: '-15% 0px -65% 0px', threshold: 0});
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }
  document.querySelector('#year').textContent = String(new Date().getFullYear());
  renderProjects();
})();
