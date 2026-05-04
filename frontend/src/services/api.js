import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_URL,
});

export const compressText = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  // Using /text/compress as it matches the FastAPI router prefix='/text' and path='/compress'
  const response = await api.post('/text/compress', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const textService = {
  compress: compressText,
  decompress: async (data) => {
    const response = await api.post('/text/decompress', data);
    return response.data;
  },
};

export const imageService = {
  compress: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/image/compress', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  decompress: async (data) => {
    const response = await api.post('/image/decompress', data);
    return response.data;
  },
};

export const audioService = {
  compress: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/audio/compress', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  decompress: async (data) => {
    const response = await api.post('/audio/decompress', data);
    return response.data;
  },
};

export const visualizeService = {
  getTree: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/visualize/tree', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
