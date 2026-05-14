import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API, { BASE_URL } from '../api/axiosInstance'; // Use centralized API and BASE_URL
import { AuthContext } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import { Heart, Edit3, Trash2, Calendar, ArrowLeft, Clock } from 'lucide-react';

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [blog, setBlog] = useState(null);
  const [isLiking, setIsLiking] = useState(false);

  /**
   * Helper to resolve local Kubernetes storage paths.
   * Now uses the centralized BASE_URL from your axiosInstance.
   */
  const getImageUrl = (imageObj) => {
    if (!imageObj?.url) return null;
    return imageObj.url.startsWith('/uploads') 
      ? `${BASE_URL}${imageObj.url}` 
      : imageObj.url;
  };

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        // Updated to use centralized API instance
        const { data } = await API.get(`/api/blogs/${id}`);
        setBlog(data);
      } catch (err) {
        console.error("Error fetching blog", err);
      }
    };
    fetchBlog();
  }, [id]);

  const handleLike = async () => {
    if (!user) return alert("Please login to like this story");
    if (isLiking) return;

    try {
      setIsLiking(true);
      // No need for config or headers; the API interceptor handles the token
      const { data } = await API.put(`/api/blogs/${id}/like`);
      setBlog({ ...blog, likes: data });
    } catch (err) {
      console.error("Like error", err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Delete this story forever?")) {
      try {
        // Updated to use centralized API instance
        await API.delete(`/api/blogs/${id}`);
        navigate('/');
      } catch (err) {
        console.error("Delete error", err);
        alert("Failed to delete the story. Please try again.");
      }
    }
  };

  if (!blog) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const isOwner = user?._id === blog.user?._id;
  const hasLiked = blog.likes?.includes(user?._id);
  const authorImg = getImageUrl(blog.user?.profilePic) || 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
  const featuredImg = getImageUrl(blog.blogImage);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* Back Navigation */}
      <button 
        onClick={() => navigate(-1)} 
        className="group flex items-center gap-2 text-gray-400 hover:text-black font-bold mb-12 transition-all"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> 
        Back to Feed
      </button>

      {/* Header Section */}
      <header className="mb-16">
        <h1 className="text-5xl md:text-6xl font-black text-gray-900 leading-tight mb-8 tracking-tighter">
          {blog.title}
        </h1>

        <div className="flex items-center justify-between py-8 border-y border-gray-100">
          <div className="flex items-center gap-4">
            <img 
              src={authorImg} 
              className="w-14 h-14 rounded-full object-cover ring-4 ring-gray-50 shadow-sm" 
              alt={blog.user?.name} 
            />
            <div>
              <p className="font-black text-gray-900 text-lg leading-none mb-1.5">{blog.user?.name}</p>
              <div className="flex items-center gap-3 text-gray-400 font-bold text-xs uppercase tracking-widest">
                <span className="flex items-center gap-1">
                  <Calendar size={14}/> {new Date(blog.createdAt).toLocaleDateString()}
                </span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span className="flex items-center gap-1"><Clock size={14}/> 5 min read</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isOwner && (
              <div className="flex gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
                <Link to={`/edit/${blog._id}`} className="p-2 text-blue-600 hover:bg-white hover:shadow-sm rounded-xl transition-all">
                  <Edit3 size={18} />
                </Link>
                <button onClick={handleDelete} className="p-2 text-red-500 hover:bg-white hover:shadow-sm rounded-xl transition-all cursor-pointer">
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Image */}
      {featuredImg && (
        <div className="mb-16">
          <img 
            src={featuredImg} 
            className="w-full h-[450px] md:h-[600px] object-cover rounded-[3rem] shadow-2xl shadow-blue-100/30" 
            alt="featured" 
          />
        </div>
      )}

      {/* Blog Body */}
      <article className="prose prose-2xl prose-blue max-w-none text-gray-800 leading-relaxed font-medium mb-16 selection:bg-blue-100 whitespace-pre-wrap">
        {blog.content}
      </article>

      {/* Interaction Bar */}
      <div className="flex items-center justify-center py-12 border-t border-gray-100 mb-12">
        <button 
          onClick={handleLike}
          disabled={isLiking}
          className={`flex items-center gap-3 px-8 py-4 rounded-full font-black text-lg transition-all active:scale-95 shadow-xl ${
            hasLiked 
            ? 'bg-red-50 text-red-500 shadow-red-100' 
            : 'bg-gray-900 text-white shadow-gray-200 hover:bg-blue-600'
          }`}
        >
          <Heart 
            size={24} 
            fill={hasLiked ? "currentColor" : "none"} 
            strokeWidth={2.5}
            className={hasLiked ? "animate-pulse" : ""} 
          />
          <span>{hasLiked ? "Liked" : "Appreciate"} • {blog.likes?.length || 0}</span>
        </button>
      </div>

      {/* Comments Section */}
      <section className="pb-24">
        <CommentSection 
          blogId={blog._id} 
          comments={blog.comments} 
          user={user} 
          onCommentAdded={(newComments) => setBlog({...blog, comments: newComments})} 
        />
      </section>
    </div>
  );
};

export default BlogDetails;