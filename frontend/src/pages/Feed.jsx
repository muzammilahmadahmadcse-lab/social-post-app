import { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import FeedList from '../components/FeedList';
import Avatar from '../components/Avatar';
import { HomeIcon, LogoutIcon, PlusIcon } from '../components/Icons';

const TABS = [
  { key: 'latest', label: 'All Posts' },
  { key: 'liked', label: 'Most Liked' },
  { key: 'commented', label: 'Most Commented' }
];

export default function Feed() {
  const { user, logout } = useAuth();
  const [sort, setSort] = useState('latest');
  const listRef = useRef(null);
  const composerRef = useRef(null);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const focusComposer = () => {
    scrollTop();
    setTimeout(() => composerRef.current?.focus(), 300);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div>
            <h1 className="topbar-title">Social</h1>
            <p className="topbar-sub">See what everyone is sharing</p>
          </div>
          <div className="topbar-user">
            <Avatar name={user.username} size={36} />
            <span className="hide-sm">{user.username}</span>
            <button className="icon-btn light hide-sm" onClick={logout} title="Log out" aria-label="Log out">
              <LogoutIcon size={18} />
            </button>
          </div>
        </div>
        <nav className="tabs" aria-label="Feed filter">
          {TABS.map((t) => (
            <button key={t.key} className={sort === t.key ? 'tab active' : 'tab'} onClick={() => { setSort(t.key); scrollTop(); }}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="container">
        <CreatePost inputRef={composerRef} onCreated={(p) => (sort === 'latest' ? listRef.current?.addPost(p) : setSort('latest'))} />
        {/* key resets list state (posts, page) whenever the tab changes */}
        <FeedList ref={listRef} key={sort} sort={sort} />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="bottom-nav">
        <button onClick={scrollTop}><HomeIcon /><span>Feed</span></button>
        <button className="fab" onClick={focusComposer} aria-label="Create post"><PlusIcon size={26} /></button>
        <button onClick={logout}><LogoutIcon /><span>Logout</span></button>
      </nav>
    </div>
  );
}
