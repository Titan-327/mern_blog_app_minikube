import { useState } from 'react';
import API from '../api/axiosInstance'; // Use your centralized API instance

const CommentSection = ({ blogId, comments, user, onCommentAdded }) => {
  const [text, setText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("Login to comment");
    
    try {
      /**
       * Note: No need to pass 'config' or 'headers' manually.
       * The API interceptor handles the Bearer token automatically.
       */
      const { data } = await API.post(`/api/blogs/${blogId}/comment`, { text });
      
      onCommentAdded(data);
      setText('');
    } catch (err) {
      console.error("Comment post error:", err);
      alert(err.response?.data?.message || "Failed to post comment");
    }
  };

  return (
    <div className="mt-12 pt-12 border-t border-gray-100">
      <h3 className="text-2xl font-black mb-8 text-gray-900 tracking-tight">
        Comments ({comments.length})
      </h3>
      
      {user && (
        <form onSubmit={handleSubmit} className="mb-10">
          <textarea 
            className="w-full p-5 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-blue-500 focus:bg-white outline-none transition-all resize-none font-medium text-gray-700"
            placeholder="What are your thoughts?"
            rows="3"
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          <button className="mt-4 bg-gray-900 text-white px-10 py-3.5 rounded-xl font-black hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-gray-200">
            Post Comment
          </button>
        </form>
      )}

      <div className="space-y-6">
        {comments.map((c, i) => (
          <div key={i} className="flex gap-4 p-6 bg-white border border-gray-50 rounded-[1.5rem] shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center font-black text-blue-600 shrink-0 border border-blue-100">
              {c.name ? c.name[0].toUpperCase() : '?'}
            </div>
            <div>
              <p className="font-black text-sm text-gray-900 tracking-tight">
                {c.name || "Anonymous"}
              </p>
              <p className="text-gray-500 mt-1 leading-relaxed font-medium">
                {c.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection;