import { useState, useContext, useEffect } from 'react';
import API, { BASE_URL } from '../api/axiosInstance'; // Using centralized networking
import { AuthContext } from '../context/AuthContext';
import { Camera, Save, User, Mail, Loader2 } from 'lucide-react';

const Profile = () => {
  const { user, login } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  /**
   * Helper to resolve profile picture path.
   * Prefixes local /uploads paths with BASE_URL from axiosInstance.
   */
  const [preview, setPreview] = useState(() => {
    if (!user?.profilePic?.url) return 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
    return user.profilePic.url.startsWith('/uploads') 
      ? `${BASE_URL}${user.profilePic.url}` 
      : user.profilePic.url;
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    return () => {
      if (image && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [image, preview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData();
    // TEXT FIELD FIRST (Multer best practice)
    formData.append('name', name);
    // FILE LAST
    if (image) formData.append('image', image);

    try {
      /**
       * The API interceptor automatically handles the Bearer token 
       * and base URL. No manual 'config' headers required.
       */
      const { data } = await API.put('/api/users/profile', formData);
      
      login(data); // Syncs global AuthContext and localStorage
      setMessage('Profile updated successfully!');
    } catch (err) {
      console.error("Profile update error:", err);
      setMessage(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-4">
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-100/50 border border-gray-50 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-500"></div>
        
        <form onSubmit={handleSubmit} className="px-8 pb-12 -mt-16 text-center">
          {/* Avatar Upload */}
          <div className="relative inline-block group">
            <img 
              src={preview} 
              alt="Profile" 
              className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-xl bg-white"
            />
            <label className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full cursor-pointer shadow-lg hover:bg-blue-700 transition-all group-hover:scale-110">
              <Camera size={20} />
              <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
            </label>
          </div>

          <h2 className="mt-4 text-2xl font-black text-gray-900">{user?.name}</h2>
          <p className="text-gray-400 font-medium flex items-center justify-center gap-1 mb-8">
            <Mail size={14} /> {user?.email}
          </p>

          {message && (
            <div className={`mb-6 p-4 rounded-2xl font-bold text-sm animate-in fade-in slide-in-from-top-2 ${
              message.includes('successfully') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
            }`}>
              {message}
            </div>
          )}

          <div className="space-y-6 text-left">
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                <input 
                  type="text" 
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none font-bold text-gray-700"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-lg shadow-xl shadow-gray-200 hover:bg-blue-600 hover:shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {loading ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;