import { Button, Container, Flex } from '@mantine/core';
import { NavLink, useNavigate } from 'react-router-dom';
import UseAuthStore from '../store/UseAuthStore';
import { useQuery } from '@tanstack/react-query';
import { LOGIN } from '../api/API';
import { useEffect } from 'react';

const Header = () => {
  const { isAuth, user, logout, updateUser, setIsAuth } = UseAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const access = localStorage.getItem('access_token');
    const refresh = localStorage.getItem('refresh_token');

    if (access && refresh) {
      setIsAuth();
    }
  }, [setIsAuth]);

  const { data: userData } = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const res = await LOGIN.get('/auth/me');
      return res.data;
    },
    enabled: isAuth,
  });

  useEffect(() => {
    if (userData) {
      updateUser(userData);
    }
  }, [userData, updateUser]);

  return (
    <header
      style={{
        padding: '15px 0',
        borderBottom: '1px solid #0ff',
        background: '#111',
      }}>
      <Container>
        <Flex justify="space-between" align="center">
          <h1
            onClick={() => navigate('/')}
            style={{
              cursor: 'pointer',
              margin: 0,
              color: '#0ff',
              fontWeight: 'bold',
            }}>
            Logo
          </h1>

          <div>
            {isAuth ? (
              <Flex align="center" gap={4}>
                <h1 style={{ color: '#0ff', marginRight: 8 }}>
                  {user?.firstName || 'User'}
                </h1>
                <Button size="xs" onClick={logout} color="red">
                  Logout
                </Button>
              </Flex>
            ) : (
              <NavLink
                to="/login"
                style={{
                  color: '#fff',
                  textDecoration: 'none',
                  padding: '5px 12px',
                  borderRadius: '4px',
                  border: '1px solid #0ff',
                  transition: '0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#0ff';
                  e.currentTarget.style.color = '#111';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#fff';
                }}>
                Login
              </NavLink>
            )}
          </div>
        </Flex>
      </Container>
    </header>
  );
};

export default Header;
