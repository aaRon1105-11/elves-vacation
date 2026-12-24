/** Links inside the site. It may live in a folder, such as someone.github.io/elves-vacation. */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const to = (path: string) => `${base}${path}`;
