import { create } from "zustand";
import postService from "../services/post";
import { is } from "date-fns/locale";

const usePostStore = create((set, get) => ({
  posts: [],
  userPosts: [],
  userPostCount: 0,
  loading: false,
  page: 0,
  hasMore: true,
  error: null,

  incrementPage: () => set(state => ({ page: state.page + 1 })),

  createPost: async (postData) => {
    set({ loading: true, error: null });
    try {
      const newPost = await postService.createPost(postData);
      set((state) => ({
        posts: [newPost, ...state.posts],
        loading: false,
      }));
    } catch (err) {
      set({
        error: err.response?.data.message || "Failed to create tweet",
        loading: false,
      });
      throw err;
    }
  },

  fetchPosts: async (page = 0) => {
    const { loading, hasMore } = get();
    if (loading || !hasMore) return;

    set({ loading: true, error: null });

    try {
      const response = await postService.getAllPosts(page);

      const newPosts = response.content ? response.content : [];
      const isLastPage = response.last ?? false;

      set(state => ({
        posts: page === 0 ? newPosts : [...state.posts, ...newPosts],
        loading: false,
        hasMore: !isLastPage,
      }));
    } catch (err) {
      set(state => ({
        ...state,
        error: err.response?.data.message || "Failed to fetch tweets",
        loading: false,
        hasMore: false,
      }));
      throw err;
    }
  },


 getUserPosts: async (page = 0, userId) => {
    const { loading, hasMore } = get();
    if (loading || !hasMore) return;

    set({ loading: true, error: null });
    try {
      const response = await postService.getUserPosts(userId, page);

      const newPosts = response.content ? response.content : [];
      const isLastPage = response.last ?? false;
      
      set(state => {
        let updatedPosts;

        // 1. Page 0 요청이면 무조건 덮어쓰기
        if (page === 0) {
          updatedPosts = newPosts;
        } 
        // 2. Page > 0 이면 기존 목록에 새 데이터를 추가 (중복 제거 필수)
        else {
          // 기존 목록 ID와 새 목록의 ID를 비교하여 중복을 제거합니다.
          const existingIds = new Set(state.userPosts.map(post => post.id));
          const uniqueNewPosts = newPosts.filter(post => !existingIds.has(post.id));

          updatedPosts = [...state.userPosts, ...uniqueNewPosts];
        }

        return {
          userPosts: updatedPosts,
          loading: false,
          hasMore: !isLastPage,
        };
      });

    } catch (err) {
      set(state => ({
        ...state,
        error: err.response?.data.message || "Failed to fetch tweets",
        loading: false,
        hasMore: false,
      }));
      throw err;
    }
  },

  getUserPostCount: async (userId) => {
    set({ loading: true, error: null });
    try {
      const count = await postService.getUserPostCount(userId);

      set({
        userPostCount: count,
        loading: false,
      });
    } catch (err) {
      set({
        error: err.response?.data.message || "Failed to get user tweet count",
        loading: false,
      });
      throw err;
    }
  },

  updatePost: async (postId, postData) => {
    set({ loading: true, error: null });
    try {
      const updatedPost = await postService.updatePost(postId, postData);
      set((state) => ({
        posts: state.posts.map((p) => (p.id === postId ? updatedPost : p)),
        userPosts: state.userPosts.map((p) => (p.id === postId ? updatedPost : p)),
        loading: false,
      }));
      return updatedPost;
    } catch (err) {
      set({
        error: err.response?.data.message || "Failed to update tweet",
        loading: false,
      });
      throw err;
    }
  },

  deletePost: async (postId) => {
    set({ loading: true, error: null });
    try {
      await postService.deletePost(postId);
      set((state) => ({
        posts: state.posts.filter((p) => p.id !== postId),
        userPosts: state.userPosts.filter((p) => p.id !== postId),
        loading: false,
      }));
    } catch (err) {
      set({
        error: err.response?.data.message || "Failed to delete tweet",
        loading: false,
      });
      throw err;
    }
  },

  resetProfileState: () => {    
    set({ 
        userPosts: [],
        userPostCount: 0,
        page: 0,
        hasMore: true,
        loading: false, 
        error: null,
    });
},
}));

export default usePostStore;