import { useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import { CommentIcon, HeartIcon, SendIcon, ShareIcon } from './Icons';

function timeAgo(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

// "Liked by alice, bob and 3 others"
function likedBy(likes) {
  const names = likes.map((l) => l.username);
  if (names.length <= 2) return names.join(' and ');
  return `${names.slice(0, 2).join(', ')} and ${names.length - 2} other${names.length > 3 ? 's' : ''}`;
}

export default function PostCard({ post, onChange }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const liked = post.likes.some((l) => String(l.user) === user.id);

  // Optimistic like: update UI instantly, then sync with the server (roll back on failure)
  const like = async () => {
    onChange({
      ...post,
      likes: liked ? post.likes.filter((l) => String(l.user) !== user.id) : [...post.likes, { user: user.id, username: user.username }]
    });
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
    if (!comment.trim() || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text: comment });
      onChange(data);
      setComment('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  // Native share sheet on mobile, clipboard fallback on desktop
  const share = async () => {
    const data = { title: `${post.username} on SocialPlanet`, text: post.text || 'Check out this post', url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(`${data.text} — ${data.url}`);
        setToast('Link copied!');
        setTimeout(() => setToast(''), 1800);
      }
    } catch { /* user cancelled */ }
  };

  return (
    <article className="card post">
      <div className="post-head">
        <Avatar name={post.username} />
        <div className="post-meta">
          <strong>{post.username}</strong>
          <span className="muted small-text">@{post.username.toLowerCase()} · {timeAgo(post.createdAt)}</span>
        </div>
      </div>

      {post.text && <p className="content">{post.text}</p>}
      {post.image && <img className="post-img" src={post.image} alt={`Post by ${post.username}`} loading="lazy" onDoubleClick={() => !liked && like()} />}

      {post.likes.length > 0 && (
        <p className="liked-by small-text"><HeartIcon filled size={13} className="heart-mini" /> Liked by <b>{likedBy(post.likes)}</b></p>
      )}

      <div className="actions">
        <button className={liked ? 'act liked' : 'act'} onClick={like} aria-pressed={liked}>
          <HeartIcon filled={liked} className={liked ? 'pop' : ''} /> <span>{post.likes.length}</span>
        </button>
        <button className={showComments ? 'act active' : 'act'} onClick={() => setShowComments(!showComments)}>
          <CommentIcon /> <span>{post.comments.length}</span>
        </button>
        <button className="act" onClick={share}>
          <ShareIcon /> <span>{toast || 'Share'}</span>
        </button>
      </div>
      {error && <div className="error">{error}</div>}

      {showComments && (
        <div className="comments">
          {post.comments.length === 0 && <p className="muted small-text center">No comments yet. Start the conversation!</p>}
          {post.comments.map((c) => (
            <div key={c._id} className="comment">
              <Avatar name={c.username} size={30} />
              <div className="bubble">
                <div className="bubble-head"><strong>{c.username}</strong><span className="muted">{timeAgo(c.createdAt)}</span></div>
                <div>{c.text}</div>
              </div>
            </div>
          ))}
          <form className="comment-form" onSubmit={addComment}>
            <Avatar name={user.username} size={30} />
            <div className="comment-input">
              <input placeholder="Write a comment…" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
              <button className="send-btn" disabled={!comment.trim() || sending} aria-label="Send comment"><SendIcon size={18} /></button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}
