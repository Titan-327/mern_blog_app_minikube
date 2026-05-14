import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API, { BASE_URL } from '../api/axiosInstance'; // Centralized instance
import { AuthContext } from '../context/AuthContext';
import { Image as ImageIcon, X, RefreshCw, ArrowLeft, CheckCircle2, History } from 'lucide-react';

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        // Updated to use centralized API instance
        const { data } = await API.get(`/api/blogs/${id}`);
        setTitle(data.title);
        setContent(data.content);
        
        const existingUrl = data.blogImage?.url;
        if (existingUrl) {
          // Resolve existing image path using the imported BASE_URL
          setPreview(existingUrl.startsWith('/uploads') ? `${BASE_URL}${existingUrl}` : existingUrl);
        }
      } catch (err) {
        console.error("Failed to load blog", err);
      }
    };
    fetchBlog();
  }, [id]);

  useEffect(() => {
    return () => {
      if (image && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [image, preview]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    
    // Using 'image' to match your backend's Multer setup
    if (image) formData.append('image', image);

    try {
      /**
       * No manual headers or Bearer tokens needed.
       * The API interceptor handles the logic automatically.
       */
      await API.put(`/api/blogs/${id}`, formData);
      navigate(`/blog/${id}`);
    } catch (err) {
      console.error("Update error:", err);
      alert(err.response?.data?.message || "Update failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* Navigation & Context */}
      <div className="flex items-center justify-between mb-10">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-gray-400 hover:text-black font-bold transition-all"
        >
          <ArrowLeft size={18} /> Exit Editor
        </button>
        <div className="flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-widest">
          <History size={14} /> Revision Mode
        </div>
      </div>

      <form onSubmit={handleUpdate} className="space-y-10">
        {/* Title Editor */}
        <input 
          className="w-full text-5xl md:text-7xl font-black bg-transparent outline-none border-none placeholder-gray-200 text-gray-900 tracking-tighter"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Blog Title"
        />

        {/* Toolbar */}
        <div className="flex items-center gap-4 py-6 border-y border-gray-50">
          <label className="flex items-center gap-2 cursor-pointer bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600 px-5 py-2.5 rounded-full font-bold transition-all border border-gray-100 hover:border-blue-100">
            <ImageIcon size={18} />
            <span className="text-sm">Change Cover Image</span>
            <input type="file" className="hidden" onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                setImage(file);
                setPreview(URL.createObjectURL(file));
              }
            }} />
          </label>
          {image && (
            <div className="flex items-center gap-2 text-xs font-black text-orange-500 uppercase tracking-widest animate-in fade-in slide-in-from-left-2">
              <CheckCircle2 size={14} /> New image staged
            </div>
          )}
        </div>

        {/* Dynamic Preview Container */}
        {preview && (
          <div className="relative group rounded-[3rem] overflow-hidden shadow-2xl shadow-blue-100/40">
            <img 
              src={preview} 
              className="w-full h-[400px] md:h-[550px] object-cover transition-transform duration-700 group-hover:scale-105" 
              alt="Preview" 
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button 
                type="button" 
                onClick={() => {setImage(null); setPreview('');}} 
                className="bg-white/90 backdrop-blur-md p-4 rounded-full text-red-500 hover:bg-white transition-all shadow-xl active:scale-90"
              >
                <X size={24} />
              </button>
            </div>
          </div>
        )}

        {/* Body Editor */}
        <textarea 
          className="w-full min-h-[500px] text-2xl bg-transparent outline-none border-none resize-none leading-relaxed placeholder-gray-200 text-gray-800 font-medium"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Continue your story..."
        />

        {/* Persistent Save Button */}
        <div className="fixed bottom-10 right-10 z-[100]">
          <button 
            disabled={loading} 
            className="group flex items-center gap-3 bg-gray-900 text-white px-10 py-5 rounded-[2rem] font-black text-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] hover:bg-blue-600 hover:shadow-blue-200/50 transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="animate-spin" size={24} />
            ) : (
              <CheckCircle2 size={24} className="group-hover:scale-110 transition-transform" />
            )}
            {loading ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditBlog;