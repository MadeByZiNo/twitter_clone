import { create } from 'zustand';
import uploadService from '../services/upload'; 

const MAX_POST_FILES = 8;
const MAX_FILE_SIZE_MB = 5;

const validateFile = (file) => {
    if (!file.type.startsWith('image/')) {
        return '이미지 파일만 선택 가능합니다.';
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        return `파일 크기는 ${MAX_FILE_SIZE_MB}MB를 초과할 수 없습니다.`;
    }
    return null; 
};

const storeSetup = (set, get) => ({
    uploadedUrls: [],
    loading: false,
    error: null,
    
    startUpload: async (filesToUpload, type) => {
        const isPostMode = type === 'post';
        const maxFiles = isPostMode ? MAX_POST_FILES : 1;

        set({ loading: true, error: null, uploadedUrls: [] }); 
        
        if (filesToUpload.length === 0) {
             set({ loading: false });
             return false;
        }

        if (filesToUpload.length > maxFiles) {
            set({ error: `${maxFiles}개를 초과하여 선택할 수 없습니다.`, loading: false });
            return false;
        }
        
        for (const file of filesToUpload) {
            const validationError = validateFile(file);
            if (validationError) {
                set({ error: validationError, loading: false });
                return false;
            }
        }

        try {
            let resultUrls = [];
            
            if (isPostMode) {
                resultUrls = await uploadService.uploadPostImages(filesToUpload);
            } else {
                const file = filesToUpload[0];
                resultUrls = await uploadService.uploadProfileImage(file);
            }
            
            const finalUrls = resultUrls && resultUrls.urls ? resultUrls.urls : resultUrls;

            set({ uploadedUrls: finalUrls, loading: false });
            return true; 
            
        } catch (err) {
            console.error("Upload failed:", err);
            const errorMessage = isPostMode 
                ? '이미지 업로드 중 오류가 발생했습니다.' 
                : '프로필 이미지 업로드에 실패했습니다.';
            set({ error: errorMessage, loading: false });
            return false;
        }
    },
        
    reset: () => set({ uploadedUrls: [], loading: false, error: null }),
});

const useUploadStore = create(storeSetup);

export default useUploadStore;