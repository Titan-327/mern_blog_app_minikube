import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance'; // Use centralized API instance
import { AuthContext } from '../context/AuthContext';
import { Image as ImageIcon, X, Sparkles, Send, Eye, EyeOff } from 'lucide-react';

const CreateBlog = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Clean up object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) return;
    setLoading(true);

    const formData = new FormData();
    
    // Append text fields FIRST for consistent Multer parsing
    formData.append('title', title);
    formData.append('content', content);
    formData.append('isPublic', String(isPublic));
    
    // Append the file LAST
    if (image) formData.append('image', image);

    try {
      /**
       * No need for BASE_URL, config, or Authorization headers.
       * The API interceptor handles the token automatically.
       */
      await API.post('/api/blogs', formData);
      
      navigate('/');
    } catch (err) {
      console.error("Publishing error:", err);
      alert(err.response?.data?.message || 'Failed to publish your story.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex items-center gap-2 text-blue-600 mb-4 animate-pulse">
        <Sparkles size={18} />
        <span className="text-xs font-black uppercase tracking-[0.2em]">Drafting Mode</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        <input
          type="text"
          placeholder="New Story Title..."
          className="w-full text-5xl md:text-7xl font-black bg-transparent border-none outline-none placeholder-gray-200 text-gray-900 tracking-tighter"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-6 py-6 border-y border-gray-50">
          <div className="flex items-center gap-6">
            <label className="group flex items-center gap-2 cursor-pointer bg-gray-50 hover:bg-blue-50 px-5 py-2.5 rounded-full transition-all border border-gray-100 hover:border-blue-100">
              <ImageIcon size={20} className="text-gray-400 group-hover:text-blue-600" />
              <span className="text-sm font-bold text-gray-500 group-hover:text-blue-600">Add Cover</span>
              <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
            </label>

            <div className="flex items-center gap-3 bg-gray-50 px-5 py-2.5 rounded-full border border-gray-100">
              {isPublic ? <Eye size={18} className="text-green-500" /> : <EyeOff size={18} className="text-orange-500" />}
              <span className="text-sm font-bold text-gray-600">{isPublic ? 'Public' : 'Private'}</span>
              <button 
                type="button"
                onClick={() => setIsPublic(!isPublic)}
                className={`w-10 h-5 rounded-full relative transition-all ${isPublic ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${isPublic ? 'right-0.5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>

          <div className="text-xs font-bold text-gray-300 uppercase tracking-widest hidden md:block">
            {content.split(/\s+/).filter(x => x).length} words
          </div>
        </div>

        {preview && (
          <div className="relative rounded-[3rem] overflow-hidden group shadow-2xl shadow-blue-100/50">
            <img src={preview} alt="preview" className="w-full h-[400px] md:h-[550px] object-cover" />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button 
                type="button"
                onClick={() => { setImage(null); setPreview(null); }}
                className="bg-white/90 backdrop-blur-md p-4 rounded-full text-red-500 hover:bg-white transition-all shadow-xl active:scale-90"
              >
                <X size={24} />
              </button>
            </div>
          </div>
        )}

        <textarea
          placeholder="Tell your story..."
          className="w-full min-h-[500px] text-2xl bg-transparent border-none outline-none resize-none placeholder-gray-200 text-gray-800 leading-relaxed font-medium"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />

        <div className="fixed bottom-10 right-10 z-50">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-3 bg-gray-900 text-white px-10 py-5 rounded-[2rem] font-black text-xl hover:bg-blue-600 transition-all shadow-2xl shadow-gray-400 hover:shadow-blue-200 active:scale-95 disabled:opacity-50 group"
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                Publish Story
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBlog;