import api from './axios';

export const getPost = () => api.get('/post');

export const storePost = (data) => api.post('/post', data);
