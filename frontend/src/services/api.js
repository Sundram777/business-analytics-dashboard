import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
export const uploadCsv = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/upload', formData, { onUploadProgress });
};
