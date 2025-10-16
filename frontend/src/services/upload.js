import api from "./api";

const uploadService = {
  uploadPostImages: async (files) => {
     const formData = new FormData();

    files.forEach((file) => {
        formData.append('files', file); 
    });

    const response = await api.post('/api/upload/post', formData, {
        headers: {
            'Content-Type': undefined 
        }
    });     

    if (response.data.urls && Array.isArray(response.data.urls) && response.data.urls.length > 0) {
        return { urls: response.data.urls };
    }
  },

  uploadProfileImage: async (file) => {
    const formData = new FormData();

    formData.append('files', file); 

     const response = await api.post('/api/upload/profile', formData, {
        headers: {
            'Content-Type': undefined 
        }
    }); 


    if (response.data.urls && Array.isArray(response.data.urls) && response.data.urls.length > 0) {
        return { urls: response.data.urls };
    }
  },
};

export default uploadService;