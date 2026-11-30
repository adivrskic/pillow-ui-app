import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  layout('routes/docs-layout.tsx', [
    route('docs/:guide?', 'routes/guide.tsx'),
    route('components/:slug', 'routes/component.tsx'),
  ]),
  route('components', 'routes/components.tsx'),
  route('contours', 'routes/contours.tsx'),
  route('studio', 'routes/studio.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
