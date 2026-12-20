import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import api, { errMsg } from '../api';
import PostCard from './PostCard';

const LIMIT = 8;

// Placeholder card shown while the first page loads
const Skeleton = () => (
  <div className="card skeleton">
    <div className="row"><div className="sk sk-avatar" /><div className="sk sk-line w40" /></div>
    <div className="sk sk-line" /><div className="sk sk-line w70" />
  </div>
);

// Paginated feed with infinite scroll for one sort order.
// Exposes addPost() via ref so the composer can prepend a new post instantly.
const FeedList = forwardRef(function FeedList({ sort }, ref) {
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
    setError('');
    try {
      const { data } = await api.get('/posts', { params: { page, limit: LIMIT, sort } });
      // de-duplicate in case new posts shifted the pages
      setPosts((prev) => [...prev, ...data.posts.filter((p) => !prev.some((x) => x._id === p._id))]);
      setHasMore(data.hasMore);
      setPage((p) => p + 1);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [page, sort]);

  // Load the next page when the sentinel scrolls into view
  useEffect(() => {
    if (!hasMore || error) return;
    const obs = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), { rootMargin: '300px' });
    if (sentinel.current) obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [loadMore, hasMore, error]);

  useImperativeHandle(ref, () => ({
    addPost: (post) => setPosts((ps) => (ps.some((p) => p._id === post._id) ? ps : [post, ...ps]))
  }));

  const replacePost = (updated) => setPosts((ps) => ps.map((p) => (p._id === updated._id ? updated : p)));

  return (
    <>
      {posts.map((p) => <PostCard key={p._id} post={p} onChange={replacePost} />)}

      {loading && posts.length === 0 && <><Skeleton /><Skeleton /></>}

      {error && (
        <div className="card center">
          <p className="error">{error}</p>
          <button className="btn btn-outline" onClick={loadMore}>Try again</button>
        </div>
      )}

      {!loading && !hasMore && posts.length === 0 && (
        <div className="empty">
          <div className="empty-emoji">📝</div>
          <h3>No posts yet</h3>
          <p className="muted">Be the first one to share something!</p>
        </div>
      )}

      <div ref={sentinel} className="feed-end muted">
        {loading && posts.length > 0 && <span className="spinner" />}
        {!hasMore && posts.length > 0 && "You're all caught up 🎉"}
      </div>
    </>
  );
});

export default FeedList;
