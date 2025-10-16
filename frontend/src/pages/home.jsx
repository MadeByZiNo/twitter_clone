import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import usePostStore from "../store/postStore";
import MainLayout from "../components/layout/MainLayout";
import Header from "../components/layout/Header";
import BottomNavigation from "../components/layout/BottomNavigation";
import Loading from "../components/common/Loading";
import PostList from "../components/post/PostList";
import CreatePost from "../components/post/CreatePost";

const Home = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { posts, loading, fetchPosts, hasMore, page, incrementPage } = usePostStore();

  const [activeTab, setActiveTab] = useState("home");
  const [showCreatePost, setShowCreatePost] = useState(false);

  const observerTarget = useRef(null);
  const observerRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === "profile") {
      navigate(`/profile/${user?.username}`);
    }
  };

  const handleObserver = useCallback((entries) => {
    const target = entries[0];
    if (target.isIntersecting && !loading && hasMore) {
      incrementPage(); 
    }
  }, [loading, hasMore, incrementPage]);

  useEffect(() => {
    fetchPosts(0);
  }, []);

  useEffect(() => {
    if (page > 0) { 
      fetchPosts(page);
    }
  }, [page, fetchPosts]);

  useEffect(() => {
    if (observerRef.current) {
        observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(handleObserver, { threshold: 1.0 });

    if (observerTarget.current) {
      observerRef.current.observe(observerTarget.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [handleObserver]);

  

  return (
    <MainLayout>
      <Header onCreatePost={() => setShowCreatePost(true)} onLogout={handleLogout} />

      <main className="pt-16 pb-20">
        <div className="p-4">
          <PostList posts={posts} />

          {hasMore && (
            <div ref={observerTarget} className="text-center py-4">
              <Loading />
            </div>
          )}        
        </div>
      </main>

      <BottomNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onCreatePost={() => setShowCreatePost(true)}
        user={user}
      />

      {showCreatePost && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <CreatePost onClose={() => setShowCreatePost(false)} />
        </div>
      )}
    </MainLayout>
  );
};

export default Home;