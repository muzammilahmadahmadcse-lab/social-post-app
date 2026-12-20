import { useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

function timeAgo(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(d).toLocaleDateString();
}

export default function PostCard({ post, onChange }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [showLikes, setShowLikes] = useState(false);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const liked = post.likes.some((l) => l.user === user.id);

  // Optimistic like: update UI instantly, roll back on failure
  const like = async () => {
    const optimistic = {
      ...post,
      likes: liked ? post.likes.filter((l) => l.user !== user.id) : [...post.likes, { user: user.id, username: user.username }]
    };
    onChange(optimistic);
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      onChange(data);
    } catch (e) {
      onChange(post);
      setError(errMsg(e));
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text: comment });
      onChange(data);
      setComment('');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <article className="card">
      <div className="row">
        <Avatar name={post.username} />
        <div>
          <strong>{post.username}</strong>
          <div className="muted small-text">{timeAgo(post.createdAt)}</div>
        </div>
      </div>
      {post.text && <p className="content">{post.text}</p>}
      {post.image && <img className="post-img" src={post.image} alt="post" loading="lazy" />}

      <div className="stats muted small-text">
        <span className="clickable" onClick={() => post.likes.length && setShowLikes(!showLikes)}>{post.likes.length} likes</span>
        <span className="clickable" onClick={() => setShowComments(!showComments)}>{post.comments.length} comments</span>
      </div>
      {showLikes && <div className="muted small-text">Liked by: {post.likes.map((l) => l.username).join(', ')}</div>}

      <div className="actions">
        <button className={liked ? 'act on' : 'act'} onClick={like}>{liked ? '❤️' : '🤍'} Like</button>
        <button className="act" onClick={() => setShowComments(!showComments)}>💬 Comment</button>
      </div>
      {error && <div className="error">{error}</div>}

      {showComments && (
        <div className="comments">
          {post.comments.map((c) => (
            <div key={c._id} className="comment">
              <strong>{c.username}</strong> {c.text}
            </div>
          ))}
          <form className="row" onSubmit={addComment}>
            <input placeholder="Write a comment…" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
            <button className="btn small">Send</button>
          </form>
        </div>
      )}
    </article>
  );
}
