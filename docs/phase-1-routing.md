# Routing and static output

The current build publishes only the homepage. The other eight tool paths are recorded in the registry but are not published or linked while unfinished. Apache serves existing files and directories directly and returns a real 404 for unknown paths and missing assets; `public/404.html` is the error document. This behavior must be verified on the actual cPanel host.

When a tool is completed, generate a route-specific HTML file at `dist/<route>/index.html` with its own title, description, canonical URL, meaningful content, and application entry point before setting its registry status to released. Extend the build and tests to verify that each released route has matching static output. Do not add a catch-all rewrite that turns missing routes into successful homepage responses.

Vite's development and preview servers can fall back to the application for unknown paths, so they are not a substitute for testing Apache's HTTP status codes. The app shows a not-found message when loaded on an unknown path, but production status handling belongs to the host.

The local font packages use the SIL Open Font License; confirm bundled license files and browser support in the final release review. The app has no external runtime font or script URLs.
