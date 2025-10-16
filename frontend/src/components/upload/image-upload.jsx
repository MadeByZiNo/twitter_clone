import React, { useState, useEffect, useMemo } from 'react';
import { FiX, FiUploadCloud, FiCheckCircle } from 'react-icons/fi';
import useUploadStore from '../../store/uploadStore'; 
import { is } from 'date-fns/locale';

const MAX_POST_FILES = 8; 

const ImageUploadModal = ({ type, onUploadSuccess, onClose }) => {
    const { uploadedUrls, loading, error, startUpload, reset } = useUploadStore();

    const isPostMode = type === 'post';
    const maxFiles = isPostMode ? MAX_POST_FILES : 1; 
    
    const [localFiles, setLocalFiles] = useState([]); 
    
    const isUploadComplete = uploadedUrls.length > 0 && !loading;

    const config = useMemo(() => ({
        title: isPostMode ? '이미지 추가 및 업로드' : '프로필 사진 변경 및 적용',
        maxLimitText: isPostMode ? `(최대 ${maxFiles}개)` : '(1개만 가능)',
        applyButtonText: isPostMode ? '이미지 적용' : '사진 적용',
    }), [isPostMode, maxFiles]);


    useEffect(() => {
        if (error && !loading) {
            setTimeout(() => {
                onClose();
                reset(); 
            }, 2000); 
        }
    }, [error, loading, onClose, reset]);

    
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        
        const filesToUpload = isPostMode 
            ? [...localFiles, ...files].slice(0, maxFiles) 
            : files.slice(0, 1);
        
        if (filesToUpload.length === 0 || filesToUpload.length > maxFiles) {
            useUploadStore.setState({ error: `${maxFiles}개를 초과하여 선택할 수 없습니다.` });
            e.target.value = null; 
            return;
        }

        setLocalFiles(filesToUpload); 
        e.target.value = null; 

        startUpload(filesToUpload, type); 
    
    };
    
    const handleApplyClick = () => {
        if (isUploadComplete) {
            onUploadSuccess(uploadedUrls); 
            
            reset(); 
            onClose();
        }
    };


    const handleRemoveFile = (index) => {
        const remainingFiles = localFiles.filter((_, i) => i !== index);
        setLocalFiles(remainingFiles);
        reset(); 
    };

    const handleClose = () => {
        reset();
        onClose();
    };


    return (
        <div className="fixed inset-0 bg-gray-900/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl w-full max-w-lg p-6 shadow-2xl">
                
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h3 className="text-xl font-bold">{config.title} {config.maxLimitText}</h3>
                    <button onClick={handleClose} className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100">
                        <FiX size={24} />
                    </button>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm font-medium" role="alert">
                        {error}
                    </div>
                )}
                
                <div className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 cursor-pointer transition-all ${loading ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-500'}`}>
                    <input 
                        type="file" 
                        id="file-upload" 
                        className="hidden" 
                        accept="image/*" 
                        multiple={isPostMode} 
                        onChange={handleFileChange}
                        disabled={loading || isUploadComplete} 
                    />
                    <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                        {loading && <div className="animate-spin text-blue-500 mb-2">🌀</div>}
                        {!loading && !isUploadComplete && <FiUploadCloud size={32} className="text-gray-500 mb-2" />}
                        {isUploadComplete && <FiCheckCircle size={32} className="text-green-500 mb-2" />}
                        
                        <span className={`font-semibold ${loading ? 'text-blue-500' : 'text-gray-700'}`}>
                            {loading 
                                ? '이미지 업로드 중입니다...' 
                                : isUploadComplete 
                                    ? '업로드 완료! 적용을 눌러주세요'
                                    : (isPostMode ? '이미지를 선택하세요' : '프로필 사진 선택')}
                        </span>
                        <span className="text-sm text-gray-500 mt-1">파일당 최대 5MB</span>
                    </label>
                </div>
                
                <div className="mt-4">
                    {!loading && localFiles.length > 0 && (
                        <div className={`mt-4 grid gap-2 p-2 border border-gray-200 rounded-lg ${isPostMode ? 'grid-cols-4 max-h-48 overflow-y-auto' : 'flex justify-center'}`}>
                            {localFiles.map((file, index) => (
                                <div key={index} className="relative aspect-square overflow-hidden rounded-md group">
                                    <img 
                                        src={URL.createObjectURL(file)} 
                                        alt={`미리보기 ${index}`} 
                                        className={`w-full h-full object-cover border-2 transition-all ${!isPostMode ? 'rounded-full w-32 h-32' : ''} ${isUploadComplete ? 'border-green-400' : 'border-transparent'}`}
                                        onLoad={() => URL.revokeObjectURL(file)}
                                    />
                                    {isPostMode && !isUploadComplete && (
                                        <button 
                                            onClick={() => handleRemoveFile(index)}
                                            className="absolute top-1 right-1 bg-red-600 bg-opacity-70 text-white rounded-full p-1 hover:bg-opacity-100 transition-all shadow-md"
                                            title="제거"
                                        >
                                            <FiX size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 mt-6">
                        <button
                            onClick={handleClose} 
                            className="px-6 py-2 bg-gray-200 text-gray-800 rounded-full hover:bg-gray-300 font-bold disabled:opacity-50"
                            disabled={loading}
                        >
                            닫기
                        </button>
                        
                        {isUploadComplete && (
                            <button
                                onClick={handleApplyClick} 
                                className="px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 font-bold shadow-lg transition-colors"
                            >
                                {config.applyButtonText}
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ImageUploadModal;