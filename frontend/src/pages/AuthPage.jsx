import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance'; // Use the centralized instance
import { AuthContext } from '../context/AuthContext';
import { Camera } from 'lucide-react';

const AuthPage = ({ isRegister }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let response;
      
      if (isRegister) {
        // Use FormData for registration to support profile image upload
        const data = new FormData();
        
        // Append text fields FIRST (Best practice for Multer parsing)
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('password', formData.password);
        
        // Append file LAST
        if (image) data.append('image', image);

        // No need for BASE_URL or manual Content-Type; Axios handles it
        response = await API.post('/api/users', data);
      } else {
        // Standard JSON for Login
        response = await API.post('/api/users/login', formData);
      }

      login(response.data);
      navigate('/');
    } catch (err) {
      console.error("Auth error:", err);
      alert(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 p-8 bg-white rounded-3xl shadow-2xl border border-gray-100">
      <h2 className="text-3xl font-black mb-6 text-center text-gray-900 tracking-tighter">
        {isRegister ? 'Join Us' : 'Welcome Back'}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        {isRegister && (
          <div className="flex flex-col items-center mb-6">
            <label className="relative cursor-pointer group">
              <div className="w-24 h-24 rounded-full bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden group-hover:border-blue-500 transition-all">
                {preview ? (
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="text-gray-400 group-hover:text-blue-500" size={32} />
                )}
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            </label>
            <span className="text-xs font-black text-gray-400 mt-2 uppercase tracking-widest">Upload Avatar</span>
          </div>
        )}

        {isRegister && (
          <input
            type="text"
            placeholder="Full Name"
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all outline-none font-bold text-gray-700"
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email Address"
          className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all outline-none font-bold text-gray-700"
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all outline-none font-bold text-gray-700"
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gray-900 text-white p-4 rounded-2xl font-black text-lg hover:bg-blue-600 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-gray-200"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Processing...</span>
            </div>
          ) : (
            isRegister ? 'Create Account' : 'Login'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-gray-500 font-medium">
        {isRegister ? 'Already a member?' : 'New here?'}
        <button 
          onClick={() => {
            navigate(isRegister ? '/login' : '/register');
            setPreview(null);
            setImage(null);
          }}
          className="ml-2 text-blue-600 font-black hover:underline"
        >
          {isRegister ? 'Login' : 'Sign Up'}
        </button>
      </p>
    </div>
  );
};

export default AuthPage;