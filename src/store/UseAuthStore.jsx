import { create } from 'zustand';

const UseAuthStore = create((set) => ({
  isAuth: false,
  user: null,
  login: (user) => {
    set({
      user,
      isAuth: true,
    });
    localStorage.setItem('access_token', user.accessToken);
    localStorage.setItem('refresh_token', user.refreshToken);
  },
  logout: () => {
    set({
      isAuth: false,
      user: null,
    });
    localStorage.clear();
  },
  updateUser: (user) => {
    set({
      user,
      isAuth: true,
    });
  },
  setIsAuth: () => {
    set({
      isAuth: true,
    });
  },
}));
export default UseAuthStore;
