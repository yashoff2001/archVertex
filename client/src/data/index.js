/**
 * Static content for the deployed site.
 *
 * The public pages read from here by default, so the site builds and deploys
 * with no backend. The .NET API in ../../server is still the source of this
 * content and can be reattached by setting VITE_USE_API=true — see lib/api.js.
 *
 * To change what the live site shows, edit these files and push. Netlify
 * rebuilds automatically.
 */
export { projects } from './projects'
export { services } from './services'
export { team } from './team'
export { journal } from './journal'
