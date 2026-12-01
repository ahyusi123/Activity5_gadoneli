import React, { useEffect, useState } from 'react';
import { getPost, storePost } from '../../api/post';
import './style/post.css';
import PostCard from './PostCard';

export default function Post() {
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    let active = true;
    getPost()
      .then((response) => {
        const result = response.data?.data ?? response.data;
        if (active) setPosts(Array.isArray(result) ? result : []);
      })
      .catch((err) => {
        console.error('Failed to load posts:', err);
        if (active) setError('Unable to load posts. Check that the Laravel API is running.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!message.trim()) {
      setError('Please write a message before posting.');
      return;
    }

    setProcessing(true);
    setError('');
    try {
      const response = await storePost({ message: message.trim() });
      const created = response.data?.data ?? response.data;
      setPosts((current) => [created, ...current]);
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to share your post. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="post-container">
      <div className="post-card">
        <form onSubmit={submit} className="post-form">
          <label className="composer-label" htmlFor="post-message">Share an update</label>
          <textarea
            id="post-message"
            value={message}
            placeholder="What is happening?"
            className="post-textarea"
            onChange={(event) => { setMessage(event.target.value); if (error) setError(''); }}
            disabled={processing}
            maxLength={2000}
          />
          <div className="post-footer">
            <span className="character-count">{message.length}/2000</span>
            <button type="submit" className="post-submit-btn" disabled={processing || !message.trim()}>
              {processing ? 'Posting…' : 'Share post'}
            </button>
          </div>
          {error && <div className="post-error" role="alert">{error}</div>}
        </form>
      </div>

      <div className="feed-title"><h3>Recent posts</h3><span>{posts.length} {posts.length === 1 ? 'post' : 'posts'}</span></div>
      <div className="post-feed-list">
        {loading ? (
          <div className="post-empty-state">Loading community posts…</div>
        ) : posts.length ? (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="post-empty-state">No posts yet. Be the first to share an update!</div>
        )}
      </div>
    </div>
  );
}
