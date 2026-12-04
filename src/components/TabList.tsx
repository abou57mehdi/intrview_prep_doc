import { NavLink } from 'react-router';
import type { TabMeta } from '../lib/content';

export default function TabList({
  tabs,
  onNavigate,
}: {
  tabs: TabMeta[];
  onNavigate?: () => void;
}) {
  return (
    <nav className="tab-list" aria-label="Document tabs">
      {tabs.map((t) => (
        <NavLink
          key={t.id}
          to={`/t/${t.slug}`}
          className={({ isActive }) => 'tab-item' + (isActive ? ' active' : '')}
          onClick={onNavigate}
        >
          {t.title}
        </NavLink>
      ))}
    </nav>
  );
}
