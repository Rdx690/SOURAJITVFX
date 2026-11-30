export const STORAGE_KEY = 'sourajitvfx-content-v1';

export const portfolioContent = {
  profile: {
    fullName: 'Sourajit Sarkar',
    brand: 'SOURAJITVFX',
    dob: '22 December 2010',
    age: '15',
    location: 'Agartala, Tripura, India',
    nationality: 'Indian',
    profession: 'VFX Editor & Web Developer',
    email: 'sourajitvfx@gmail.com',
    instagram: '@sourajitvfx',
    instagramUrl: 'https://instagram.com/sourajitvfx',
    githubUrl: 'https://github.com/Rdx690',
    bio: "I'm Sourajit Sarkar, also known as SOURAJITVFX. I'm passionate about VFX editing, web development, AI and technology.",
  },
  copy: {
    heroRole: 'VFX Editor × Web Developer',
    heroIntro: 'I shape visuals, interfaces and experiments at the intersection of motion, code and curiosity.',
    aboutLede: 'A personal practice built around making things feel sharper, stranger and more alive.',
    focusIntro: 'Four directions I keep returning to — each one a way to turn curiosity into something people can see, use or feel.',
    toolkitIntro: 'The toolkit evolves with every project. This is the current layer — structured so new skills, tools and experiments can be added later without losing the story.',
    contactKicker: 'Have an idea, a frame, or a weird little experiment?',
  },
  disciplines: [
    { number: '01', label: 'VFX / EDITING', title: 'Make the frame hit harder.', copy: 'Visual rhythm, compositing and motion-led edits that turn raw footage into a feeling.', tags: ['Compositing', 'Motion', 'Storytelling'], accent: 'violet' },
    { number: '02', label: 'WEB DEVELOPMENT', title: 'Build ideas people can use.', copy: 'Responsive interfaces with a sharp point of view, from the first wireframe to the final interaction.', tags: ['Frontend', 'UI systems', 'Responsive'], accent: 'cyan' },
    { number: '03', label: 'AI / EXPERIMENTS', title: 'Curiosity is part of the toolkit.', copy: 'Exploring how AI can extend creative workflows, accelerate prototyping and unlock new directions.', tags: ['Prompting', 'Experiments', 'Automation'], accent: 'lime' },
    { number: '04', label: 'TECHNOLOGY', title: 'Stay close to what is next.', copy: 'Learning in public, testing new tools and connecting design thinking with technical craft.', tags: ['Systems', 'Learning', 'Future-facing'], accent: 'orange' },
  ],
  toolkit: [
    { group: 'Creative', items: ['VFX Editing', 'Video Editing', 'Motion Design', 'Compositing'] },
    { group: 'Build', items: ['HTML', 'CSS', 'JavaScript', 'Responsive UI'] },
    { group: 'Explore', items: ['AI Tools', 'Prompt Craft', 'Creative Tech', 'Rapid Prototyping'] },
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
      items: Array.isArray(group?.items) ? group.items.map((item) => String(item)).filter(Boolean) : [],
    })),
  };
}

export function getPortfolioContent() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? normalizeContent(JSON.parse(stored)) : clone(portfolioContent);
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
