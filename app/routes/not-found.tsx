import { NotFound } from '../ui/NotFound.tsx';

export const meta = () => [{ title: 'Not found | Pillow UI' }, { name: 'robots', content: 'noindex' }];

export default function NotFoundPage() {
  return <NotFound />;
}
