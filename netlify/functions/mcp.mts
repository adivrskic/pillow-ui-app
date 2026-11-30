import { createPillowMcp } from '@adivrskic/pillow/mcp';

const mcp = createPillowMcp({ origins: [process.env.URL, process.env.DEPLOY_PRIME_URL].filter((o): o is string => Boolean(o)) });

export default (request: Request) => mcp.handle(request);

export const config = {
  path: '/mcp',
  // Public and without accounts, so each address gets a share.
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
