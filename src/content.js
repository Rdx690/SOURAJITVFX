export const STORAGE_KEY = 'sourajitvfx-content-v1';

export const portfolioContent = {
  profile: {
    fullName: 'Sourajit Sarkar',
    brand: 'SOURAJITVFX',
    dob: '22 December 2010',
    age: '15',
    location: 'Agartala, Tripura, India',
    nationality: 'Indian',
    profession: 'VFX Editor & Full-Stack Developer',
    email: 'sourajitvfx@gmail.com',
    instagram: '@sourajitvfx',
    instagramUrl: 'https://instagram.com/sourajitvfx',
    githubUrl: 'https://github.com/Rdx690',
    bio: "I'm Sourajit Sarkar, also known as SOURAJITVFX. I'm passionate about VFX editing, web development, AI and technology.",
  },
  copy: {
    heroRole: 'VFX Editor × Full-Stack Developer',
    heroIntro: 'I shape visuals, interfaces and experiments at the intersection of motion, code and curiosity.',
    aboutLede: 'A personal practice built around making things feel sharper, stranger and more alive.',
    focusIntro: 'Four directions I keep returning to — each one a way to turn curiosity into something people can see, use or feel.',
    toolkitIntro: 'The toolkit evolves with every project. This is the current layer — structured so new skills, tools and experiments can be added later without losing the story.',
    contactKicker: 'Have an idea, a frame, or a weird little experiment?',
  },
  disciplines: [
    { number: '01', label: 'VFX / EDITING', title: 'Make the frame hit harder.', copy: 'Visual rhythm, compositing and motion-led edits that turn raw footage into a feeling.', tags: ['Compositing', 'Motion', 'Storytelling'], accent: 'violet' },
    { number: '02', label: 'FULL-STACK DEVELOPMENT', title: 'Build ideas people can use.', copy: 'Responsive interfaces, APIs and product systems with a sharp point of view from the first wireframe to the final interaction.', tags: ['Frontend', 'Backend', 'APIs'], accent: 'cyan' },
    { number: '03', label: 'AI / IMAGE EDITING', title: 'Make every pixel more intentional.', copy: 'Exploring AI image enhancement, photo editing prompts and creative workflows that turn an idea into a finished visual.', tags: ['Prompting', 'Photo Editing', 'Experiments'], accent: 'lime' },
    { number: '04', label: 'TECHNOLOGY', title: 'Stay close to what is next.', copy: 'Learning in public, testing new tools and connecting design thinking with technical craft.', tags: ['Systems', 'Learning', 'Future-facing'], accent: 'orange' },
  ],
  toolkit: [
    { group: 'Creative', items: [
      { name: 'VFX Editing', url: 'https://www.adobe.com/products/aftereffects.html', logoUrl: 'https://cdn.simpleicons.org/adobeaftereffects' },
      { name: 'Video Editing', url: 'https://www.adobe.com/products/premiere.html', logoUrl: 'https://cdn.simpleicons.org/adobepremierepro' },
      { name: 'Motion Design', url: '', logoUrl: '' },
      { name: 'Compositing', url: '', logoUrl: '' },
    ] },
    { group: 'Build', items: [
      { name: 'HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', logoUrl: 'https://cdn.simpleicons.org/html5' },
      { name: 'CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', logoUrl: 'https://cdn.simpleicons.org/css3' },
      { name: 'JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', logoUrl: 'https://cdn.simpleicons.org/javascript' },
      { name: 'Responsive UI', url: '', logoUrl: '' },
      { name: 'React', url: 'https://react.dev', logoUrl: 'https://cdn.simpleicons.org/react' },
      { name: 'Node.js', url: 'https://nodejs.org', logoUrl: 'https://cdn.simpleicons.org/nodedotjs' },
      { name: 'APIs', url: 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Client-side_web_APIs/Introduction', logoUrl: '' },
      { name: 'Databases', url: '', logoUrl: '' },
    ] },
    { group: 'Explore', items: [
      { name: 'AI Tools', url: '', logoUrl: '' },
      { name: 'Prompt Craft', url: '', logoUrl: '' },
      { name: 'Pixora AI Studio', url: 'https://sourajitvfxpanel.site.je', logoUrl: 'https://i.ibb.co/Xr9B0Yyh/file-00000000800881f89916acc289547a30.png' },
      { name: 'Creative Tech', url: '', logoUrl: '' },
      { name: 'Rapid Prototyping', url: '', logoUrl: '' },
    ] },
  ],
};

const clone = (value) => JSON.parse(JSON.stringify(value));

export function normalizeContent(value) {
  const incoming = value && typeof value === 'object' ? value : {};
  const incomingDisciplines = Array.isArray(incoming.disciplines) ? incoming.disciplines : portfolioContent.disciplines;
  const incomingToolkit = Array.isArray(incoming.toolkit) ? incoming.toolkit : portfolioContent.toolkit;
  return {
    profile: { ...clone(portfolioContent.profile), ...(incoming.profile || {}) },
    copy: { ...clone(portfolioContent.copy), ...(incoming.copy || {}) },
    disciplines: incomingDisciplines.map((item, index) => ({
      number: String(item?.number || String(index + 1).padStart(2, '0')),
      label: String(item?.label || 'NEW DIRECTION'),
      title: String(item?.title || 'A new direction.'),
      copy: String(item?.copy || 'Describe the capability here.'),
      tags: Array.isArray(item?.tags) ? item.tags.map((tag) => String(tag)).filter(Boolean) : [],
      accent: String(item?.accent || 'violet'),
    })),
    toolkit: incomingToolkit.map((group) => ({
      group: String(group?.group || 'New Group'),
      items: Array.isArray(group?.items) ? group.items.map((item) => typeof item === 'string' ? ({ name: item, url: '', logoUrl: '' }) : ({
        name: String(item?.name || 'New Item'),
        url: String(item?.url || ''),
        logoUrl: String(item?.logoUrl || ''),
      })).filter((item) => item.name) : [],
    })),
  };
}

function migrateLegacyContent(value) {
  const next = normalizeContent(value);
  if (next.profile.profession === 'VFX Editor & Web Developer') next.profile.profession = portfolioContent.profile.profession;
  if (next.copy.heroRole === 'VFX Editor × Web Developer') next.copy.heroRole = portfolioContent.copy.heroRole;
  if (next.disciplines[1]?.label === 'WEB DEVELOPMENT') {
    next.disciplines[1] = clone(portfolioContent.disciplines[1]);
  }
  if (next.disciplines[2]?.label === 'AI / EXPERIMENTS') {
    next.disciplines[2] = clone(portfolioContent.disciplines[2]);
  }
  const buildGroup = next.toolkit.find((group) => group.group === 'Build');
  if (buildGroup && buildGroup.items.some((item) => item.name === 'Responsive UI')) {
    const hasLegacyOnlyItems = buildGroup.items.every((item) => !item.url && !item.logoUrl);
    if (hasLegacyOnlyItems && buildGroup.items.length < portfolioContent.toolkit[1].items.length) {
      buildGroup.items = clone(portfolioContent.toolkit[1].items);
    }
  }
  const exploreGroup = next.toolkit.find((group) => group.group === 'Explore');
  if (exploreGroup && !exploreGroup.items.some((item) => item.name === 'Pixora AI Studio')) {
    exploreGroup.items.push({ name: 'Pixora AI Studio', url: 'https://sourajitvfxpanel.site.je', logoUrl: 'https://i.ibb.co/Xr9B0Yyh/file-00000000800881f89916acc289547a30.png' });
  }
  return next;
}

export function getPortfolioContent() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? migrateLegacyContent(JSON.parse(stored)) : clone(portfolioContent);
  } catch {
    return clone(portfolioContent);
  }
}

export function savePortfolioContent(value) {
  const normalized = normalizeContent(value);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function resetPortfolioContent() {
  window.localStorage.removeItem(STORAGE_KEY);
  return getPortfolioContent();
}
