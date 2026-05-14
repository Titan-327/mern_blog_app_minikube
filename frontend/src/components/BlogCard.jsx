import { Heart, MessageCircle, Calendar, ArrowRight, Bookmark, EyeOff, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
// Import the centralized BASE_URL from your new axios file
import { BASE_URL } from '../api/axiosInstance'; 

const BlogCard = ({ blog, onLike, currentUserId }) => {
  const isLiked = blog.likes?.includes(currentUserId);

  /**
   * Helper to resolve image paths.
   * Now uses the imported BASE_URL so you only have to update it in one file.
   */
  const getImageUrl = (imageObj) => {
    if (!imageObj?.url) return null;
    // If the URL starts with /uploads, prefix it with our Minikube backend address
    return imageObj.url.startsWith('/uploads') 
      ? `${BASE_URL}${imageObj.url}` 
      : imageObj.url;
  };

  const authorImage = getImageUrl(blog.user?.profilePic) || 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
  const blogImage = getImageUrl(blog.blogImage);

  return (
    <article className="group bg-white rounded-[2.5rem] border border-gray-100/80 overflow-hidden hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all duration-500 flex flex-col h-full">
      
      {/* Image Container */}
      <div className="relative h-64 overflow-hidden">
        {blogImage ? (
          <img 
            src={blogImage} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" 
            alt={blog.title}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center text-blue-200">
            <Bookmark size={48} />
          </div>
        )}
        
        {/* Visibility Badge */}
        <div className="absolute top-5 left-5 flex gap-2">
          {blog.isPublic ? (
            <span className="bg-green-600/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-[0.1em] px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 border border-white/20">
              <Globe size={12} strokeWidth={3} />
              Public
            </span>
          ) : (
            <span className="bg-orange-600/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-[0.1em] px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 border border-white/20">
              <EyeOff size={12} strokeWidth={3} />
              Private
            </span>
          )}
        </div>
      </div>

      {/* Content Body */}
      <div className="p-8 flex flex-col flex-grow">
        {/* Author Metadata */}
        <div className="flex items-center gap-3 mb-6">
          <img 
            src={authorImage} 
            className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm ring-1 ring-gray-100" 
            alt={blog.user?.name || "Author"} 
          />
          <div>
            <h4 className="text-sm font-black text-gray-900 leading-tight tracking-tight">
              {blog.user?.name || "Anonymous"}
            </h4>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-tighter">
              <Calendar size={12} className="text-gray-300" />
              {new Date(blog.createdAt).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
              })}
            </div>
          </div>
        </div>

        {/* Title and Excerpt */}
        <div className="flex-grow">
          <h2 className="text-2xl font-black text-gray-900 mb-3 leading-[1.2] tracking-tight group-hover:text-blue-600 transition-colors duration-300">
            {blog.title}
          </h2>
          <p className="text-gray-500 text-sm line-clamp-3 mb-8 leading-relaxed font-medium">
            {blog.content}
          </p>
        </div>

        {/* Interaction Footer */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-50">
          <div className="flex items-center gap-5">
            <button 
              onClick={() => onLike(blog._id)}
              className={`flex items-center gap-2 transition-all active:scale-90 ${
                isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
              }`}
            >
              <div className={`p-2 rounded-full transition-colors ${isLiked ? 'bg-red-50' : 'hover:bg-gray-50'}`}>
                <Heart 
                  size={20} 
                  strokeWidth={2.5} 
                  fill={isLiked ? "currentColor" : "none"} 
                  className={isLiked ? "animate-pulse" : ""} 
                />
              </div>
              <span className="font-black text-sm tracking-tighter">{blog.likes?.length || 0}</span>
            </button>

            <div className="flex items-center gap-2 text-gray-400">
              <div className="p-2 rounded-full">
                <MessageCircle size={20} strokeWidth={2.5} />
              </div>
              <span className="font-black text-sm tracking-tighter">
                {blog.comments?.length || 0}
              </span>
            </div>
          </div>
          
          <Link 
            to={`/blog/${blog._id}`} 
            className="flex items-center justify-center w-11 h-11 bg-gray-900 text-white rounded-full hover:bg-blue-600 hover:shadow-xl hover:shadow-blue-200 transition-all duration-300 active:scale-95 group/arrow"
          >
            <ArrowRight size={20} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;