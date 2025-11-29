import { Button, PasswordInput, Input, Container } from '@mantine/core';
import { useMutation } from '@tanstack/react-query';
import { LOGIN } from '../api/API';
import { notifications } from '@mantine/notifications';
import UseAuthStore from '../store/UseAuthStore';
import { Navigate } from 'react-router-dom';
const Login = () => {
  const { login, isAuth } = UseAuthStore();
  const { mutate: loginMut } = useMutation({
    mutationFn: async (body) => {
      const res = await LOGIN.post('/auth/login', body);
      return res.data;
    },
  });
  if (isAuth) return <Navigate to="/" />;
  const handleSubmit = (e) => {
    e.preventDefault();
    const body = {
      username: e.target[0].value,
      password: e.target[1].value,
    };
    loginMut(body, {
      onSuccess: (res) => {
        login(res);
      },
      onError: (err) => {
        notifications.show({
          title: err.response?.data?.message || 'Xatolik',
          color: 'red',
        });
      },
    });
  };
  return (
    <>
      <Container>
        <form onSubmit={handleSubmit}>
          <Input
            type="text"
            name="username"
            placeholder="Username"
            defaultValue="emilys"
          />
          <PasswordInput placeholder="Password" defaultValue="emilyspass" />
          <Button type="submit">Login</Button>
        </form>
      </Container>
    </>
  );
};

export default Login;
