import { Link } from 'react-router-dom';
import { EmptyState, btn } from '../components/ui.jsx';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <EmptyState
        title="Page not found"
        text="The page you are looking for does not exist."
        action={
          <Link to="/" className={btn.dark}>
            Back to home
          </Link>
        }
      />
    </div>
  );
}
