# Hostinger managed Node.js deployment

Target: learn-vinprep.com. Test on a Hostinger temporary domain first. Existing PHP/HTML sites should not be deleted or modified.

1. In hPanel Websites, create a Web App / managed Node.js application, not a PHP/HTML website. Use Import Git repository, authorize only the required GitHub repository, select learn-vinprep/ELA and branch main.
2. Confirm the Next.js framework preset, Node.js 22.x, application root ./, npm package manager, build script npm run build (or build where the UI asks for a script name). Use npm start if a start command is requested. Let the Next.js preset manage the output and runtime; if an output directory is requested, use .next, not public_html or out. Do not choose static export.
3. Phase 1 does not require any environment variables. Set NEXT_PUBLIC_SITE_URL to the actual test origin if desired. Future secrets must be set in managed environment variables, never in the repository or public frontend bundle.
4. Review deployment build logs. The first install will resolve dependencies from npm; create and commit the reviewed lockfile before production. Check npm audit and current framework security advisories, and update dependencies before public launch.
5. Open /, /preview, all four role preview pages, /access and /api/health. The health endpoint should return HTTP 200 and JSON status ok, app vinprep-learn, version 0.1.0, phase 1. An unknown preview role should return 404. Verify mobile layout, keyboard navigation, HTTPS, and noindex response headers.
6. Once a successful managed runtime deployment is verified, back up the existing learn.vinprep.com PHP/HTML site and coordinate the domain assignment in hPanel. Do not remove other websites. Keep temporary deployment separate until the final domain is available.
7. If automatic deployment is enabled, pushes to main may trigger new deployments. Verify every build and revert a faulty commit rather than force-pushing history.

If you see only Deploys to root directory public_html, stop: that is not the intended managed runtime setup. A successful Git copy is not a successful Next.js build.

## Hostinger Turbopack CSS build failures

The production build script uses `next build --webpack` to avoid the documented Hostinger Next.js 16 Turbopack/PostCSS runtime incompatibility. Keep the hPanel build command `npm run build` so it invokes that script. Node.js 22.x, runtime Node.js, root ./ and output .next stay unchanged. If a new build fails, inspect the first error and full build log rather than changing credentials or recreating the site.

References:
- https://www.hostinger.com/support/how-to-fix-next-js-16-turbopack-build-errors-on-hostinger/
- https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/
- https://www.hostinger.com/support/how-to-select-the-node-js-version-for-your-application/
- https://nextjs.org/docs/app/getting-started/deploying

## Supabase connection foundation

See [SUPABASE.md](SUPABASE.md) for the two public variables and connection smoke test. The application still builds without credentials; account enrollment is not enabled.
