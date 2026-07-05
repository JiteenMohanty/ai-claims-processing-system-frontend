import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';
import type { ClaimDocument, UploadDocumentResponse } from '../types';

export const documentsService = {
  upload: async (
    claimId: string,
    file: File,
    onProgress?: (progress: number) => void,
  ): Promise<UploadDocumentResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await axiosInstance.post<UploadDocumentResponse>(
      ENDPOINTS.DOCUMENTS.UPLOAD(claimId),
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(progress);
          }
        },
      },
    );
    return data;
  },

  getByClaimId: async (claimId: string): Promise<ClaimDocument[]> => {
    const { data } = await axiosInstance.get<ClaimDocument[]>(
      ENDPOINTS.DOCUMENTS.LIST_BY_CLAIM(claimId),
    );
    return data;
  },

  download: async (documentId: number, fileName: string): Promise<void> => {
    const { data } = await axiosInstance.get<Blob>(ENDPOINTS.DOCUMENTS.DOWNLOAD(documentId), {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  delete: async (documentId: number): Promise<void> => {
    await axiosInstance.delete(ENDPOINTS.DOCUMENTS.DELETE(documentId));
  },
};
