import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useContext, useEffect } from 'react';
import { AuthContext } from './context/AuthContext';

// Components & Pages
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AuthPage from './pages/AuthPage';
import CreateBlog from './pages/CreateBlog';
import BlogDetails from './pages/BlogDetails';
import EditBlog from './pages/EditBlog';
import Profile from './pages/Profile';
import MyBlogs from './pages/MyBlogs'; // NEW: Import the My Blogs page

function App() {
  const { user } = useContext(AuthContext);
  const { pathname } = useLocation();

  // Scroll to top on every route change - essential for long blog posts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] selection:bg-blue-100 selection:text-blue-900 transition-colors duration-500">
      <Navbar />
      
      {/* Main Content Area */}
      <main className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!user ? <AuthPage isRegister={false} /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <AuthPage isRegister={true} /> : <Navigate to="/" />} />
          <Route path="/blog/:id" element={<BlogDetails />} />

          {/* Protected Routes */}
          {/* Using a ternary check: if user exists, show page; else redirect to login */}
          <Route 
            path="/create" 
            element={user ? <CreateBlog /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/edit/:id" 
            element={user ? <EditBlog /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/profile" 
            element={user ? <Profile /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/my-blogs" 
            element={user ? <MyBlogs /> : <Navigate to="/login" />} 
          />

          {/* 404 Fallback - Enhanced UI */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="relative">
                <h1 className="text-[12rem] font-black text-gray-100 leading-none">404</h1>
                <p className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl font-bold text-gray-800 w-full">
                  Oops! This story doesn't exist.
                </p>
              </div>
              <button 
                onClick={() => window.history.back()}
                className="mt-8 bg-gray-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-600 transition-all active:scale-95 shadow-xl shadow-gray-200"
              >
                Go Back Home
              </button>
            </div>
          } />
        </Routes>
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-gray-100 py-10 text-center">
        <p className="text-sm text-gray-400 font-medium">
          &copy; {new Date().getFullYear()} BLOGIFY — Crafted with Passion.
        </p>
      </footer>
    </div>
  );
}

export default App;