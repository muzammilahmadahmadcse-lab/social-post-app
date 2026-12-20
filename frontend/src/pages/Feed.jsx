import { useCallback, useEffect, useRef, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

const LIMIT = 8;

export default function Feed() {
  const { user, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const sentinel = useRef(null);
  const busy = useRef(false); // guards against duplicate page fetches

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    try {
      const { data } = await api.get(`/posts?page=${page}&limit=${LIMIT}`);
      // de-duplicate in case new posts shifted the pages
      setPosts((prev) => [...prev, ...data.posts.filter((p) => !prev.some((x) => x._id === p._id))]);
      setHasMore(data.hasMore);
      setPage((p) => p + 1);
    } catch (e) {
      setError(errMsg(e));
      setHasMore(false);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [page]);

  // Infinite scroll: load next page when the sentinel enters the viewport
  useEffect(() => {
    if (!hasMore) return;
    const obs = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), { rootMargin: '200px' });
    if (sentinel.current) obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [loadMore, hasMore]);

  const replacePost = (updated) => setPosts((ps) => ps.map((p) => (p._id === updated._id ? updated : p)));

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <h1 className="brand">Social<span>Planet</span></h1>
          <div className="row">
            <span className="muted">@{user.username}</span>
            <button className="link-btn" onClick={logout}>Logout</button>
          </div>
        </div>
      </header>
      <main className="container">
        <CreatePost onCreated={(p) => setPosts((ps) => [p, ...ps])} />
        {posts.map((p) => (
          <PostCard key={p._id} post={p} onChange={replacePost} />
        ))}
        {error && <div className="error center">{error}</div>}
        <div ref={sentinel} className="center muted pad">
          {loading ? 'Loading…' : !hasMore && (posts.length ? "You're all caught up 🎉" : 'No posts yet. Be the first!')}
        </div>
      </main>
    </>
  );
}
