import { Button, PasswordInput, Input, Container } from '@mantine/core';
import { useMutation } from '@tanstack/react-query';
import { LOGIN } from '../api/API';
import { notifications } from '@mantine/notifications';
import UseAuthStore from '../store/UseAuthStore';
import { Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';

const Login = () => {
  const { login, isAuth } = UseAuthStore();
  const { mutate: loginMut } = useMutation({
    mutationFn: async (body) => {
      const res = await LOGIN.post('/auth/login', body);
      return res.data;
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: 'emilys',
      password: 'emilyspass',
    },
  });

  if (isAuth) return <Navigate to="/" />;

  const onSubmit = (data) => {
    loginMut(
      { username: data.username, password: data.password },
      {
        onSuccess: (res) => {
          login(res);
        },
        onError: (err) => {
          notifications.show({
            title: err.response?.data?.message || 'Xatolik',
            color: 'red',
          });
        },
      }
    );
  };

  return (
    <Container size="xs" py="md">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Input
          placeholder="Username"
          mb="sm"
          {...register('username', { required: 'Username majburiy' })}
          error={errors.username ? errors.username.message : null}
        />
        <PasswordInput
          placeholder="Password"
          mb="sm"
          {...register('password', { required: 'Password majburiy' })}
          error={errors.password ? errors.password.message : null}
        />
        <Button type="submit" fullWidth>
          Login
        </Button>
      </form>
    </Container>
  );
};

export default Login;
