import API from './api';

export const login = async (email, password) => {
  const { data } = await API.post('/auth/login', { email, password });
  localStorage.setItem('pn_token', data.token);
  localStorage.setItem('pn_user', JSON.stringify(data.user));
  return data;
};

export const register = async (name, email, password, role) => {
  const { data } = await API.post('/auth/register', { name, email, password, role });
  localStorage.setItem('pn_token', data.token);
  localStorage.setItem('pn_user', JSON.stringify(data.user));
  return data;
};

export const logout = () => {
  localStorage.removeItem('pn_token');
  localStorage.removeItem('pn_user');
};

export const getStoredUser = () => {
  try {
    const u = localStorage.getItem('pn_user');
    return u ? JSON.parse(u) : null;
  } catch { return null; }
};

export const getToken = () => localStorage.getItem('pn_token');
