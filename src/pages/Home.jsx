import { useMutation, useQuery } from '@tanstack/react-query';
import { FAQS } from '../api/API';
import {
  Container,
  Accordion,
  Input,
  Button,
  Flex,
  Card,
  Text,
  Modal,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { queryClient } from '../main';
import { useState } from 'react';
import UseAuthStore from '../store/UseAuthStore';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';

const Home = () => {
  const { isAuth } = UseAuthStore();
  const navigate = useNavigate();

  const authCheck = () => {
    if (!isAuth) {
      navigate('/login');
      return false;
    }
    return true;
  };

  const [editingFaq, setEditingFaq] = useState(null);
  const [addModalOpened, setAddModalOpened] = useState(false);
  const [editModalOpened, setEditModalOpened] = useState(false);

  const { data: faqs = [] } = useQuery({
    queryKey: ['faqs'],
    queryFn: async () => {
      const res = await FAQS.get('/faqs');
      return res.data.data;
    },
  });

  const { mutate: createFaq } = useMutation({
    mutationKey: ['create'],
    mutationFn: async (body) => {
      const res = await FAQS.post('/faqs', body);
      return res.data;
    },
  });

  const { mutate: deleteFaq } = useMutation({
    mutationFn: async (id) => {
      const res = await FAQS.delete(`/faqs/${id}`);
      return res.data;
    },
  });

  const { mutate: updateFaq } = useMutation({
    mutationFn: async ({ id, body }) => {
      const res = await FAQS.put(`/faqs/${id}`, body);
      return res.data;
    },
  });

  const {
    register: registerAdd,
    handleSubmit: handleSubmitAdd,
    formState: { errors: errorsAdd },
    reset: resetAdd,
  } = useForm();

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    formState: { errors: errorsEdit },
    reset: resetEdit,
    setValue,
  } = useForm();

  const handleAdd = (data) => {
    if (!authCheck()) return;

    createFaq(
      { question: data.question, answer: data.answer },
      {
        onSuccess: () => {
          resetAdd();
          setAddModalOpened(false);
          queryClient.invalidateQueries({ queryKey: ['faqs'] });
          notifications.show({ title: 'Yaratildi', color: 'green' });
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

  const handleUpdate = (data) => {
    if (!authCheck() || !editingFaq) return;

    updateFaq(
      {
        id: editingFaq.id,
        body: { question: data.question, answer: data.answer },
      },
      {
        onSuccess: () => {
          resetEdit();
          setEditingFaq(null);
          setEditModalOpened(false);
          queryClient.invalidateQueries({ queryKey: ['faqs'] });
          notifications.show({ title: 'Tahrirlandi', color: 'blue' });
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

  const handleDelete = (id) => {
    if (!authCheck()) return;

    deleteFaq(id, {
      onSuccess: () => {
        notifications.show({ title: "O'chirildi", color: 'green' });
        queryClient.invalidateQueries({ queryKey: ['faqs'] });
      },
      onError: (err) => {
        notifications.show({
          title: err.response?.data?.message || 'Xatolik',
          color: 'red',
        });
      },
    });
  };

  const handleEdit = (faq) => {
    if (!authCheck()) return;

    setEditingFaq(faq);
    setValue('question', faq.question);
    setValue('answer', faq.answer);
    setEditModalOpened(true);
  };

  if (!isAuth) {
    return (
      <Container size="sm" py="md">
        <Card
          shadow="sm"
          padding="lg"
          radius="md"
          withBorder
          style={{
            background: '#f8f9fa',
            border: '1px solid #ccc',
            textAlign: 'center',
            color: '#333',
          }}>
          <Text size="lg" mb="md">
            FAQ'larni ko‘rish uchun avval login qiling
          </Text>
          <Button
            size="md"
            onClick={() => navigate('/login')}
            style={{ background: '#e0e0e0', color: '#333' }}>
            Login sahifasiga o‘tish
          </Button>
        </Card>
      </Container>
    );
  }

  return (
    <Container size="sm" py="md">
      {isAuth && (
        <Card
          shadow="sm"
          padding="lg"
          mb="md"
          radius="md"
          withBorder
          style={{
            background: '#f8f9fa',
            color: '#333',
            border: '1px solid #ccc',
            textAlign: 'center',
          }}>
          <Button
            size="md"
            color="gray"
            onClick={() => setAddModalOpened(true)}
            style={{ background: '#e0e0e0', color: '#333' }}>
            + Qo'shish
          </Button>
        </Card>
      )}

      <Accordion variant="filled" radius="md" multiple>
        {faqs.map((faq, index) => (
          <Accordion.Item
            key={faq.id}
            value={faq.question}
            style={{
              background: '#fff',
              border: '1px solid #ccc',
              marginBottom: '8px',
              color: '#333',
            }}>
            <Accordion.Control>
              <Flex justify="space-between" align="center" w="100%">
                <Text weight={500}>
                  {index + 1}. {faq.question}
                </Text>
                <Flex gap="sm">
                  <Button
                    size="xs"
                    color="yellow"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(faq);
                    }}>
                    Tahrirlash
                  </Button>
                  <Button
                    size="xs"
                    color="red"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(faq.id);
                    }}>
                    O'chirish
                  </Button>
                </Flex>
              </Flex>
            </Accordion.Control>
            <Accordion.Panel>
              <Text>{faq.answer}</Text>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>

      <Modal
        opened={addModalOpened}
        onClose={() => {
          setAddModalOpened(false);
          resetAdd();
        }}
        title="Yangi FAQ Qo'shish"
        overlayBlur={2}
        overlayColor="#000"
        overlayOpacity={0.3}>
        <form onSubmit={handleSubmitAdd(handleAdd)}>
          <Input
            placeholder="Savol"
            mb="sm"
            {...registerAdd('question', { required: 'Savol majburiy' })}
            error={errorsAdd.question ? errorsAdd.question.message : null}
          />
          <Input
            placeholder="Javob"
            mb="sm"
            {...registerAdd('answer', { required: 'Javob majburiy' })}
            error={errorsAdd.answer ? errorsAdd.answer.message : null}
          />
          <Button type="submit" fullWidth color="gray">
            Qo'shish
          </Button>
        </form>
      </Modal>

      <Modal
        opened={editModalOpened}
        onClose={() => {
          setEditModalOpened(false);
          resetEdit();
          setEditingFaq(null);
        }}
        title="FAQ Tahrirlash"
        overlayBlur={2}
        overlayColor="#000"
        overlayOpacity={0.3}>
        <form onSubmit={handleSubmitEdit(handleUpdate)}>
          <Input
            placeholder="Savol"
            mb="sm"
            {...registerEdit('question', { required: 'Savol majburiy' })}
            error={errorsEdit.question ? errorsEdit.question.message : null}
          />
          <Input
            placeholder="Javob"
            mb="sm"
            {...registerEdit('answer', { required: 'Javob majburiy' })}
            error={errorsEdit.answer ? errorsEdit.answer.message : null}
          />
          <Button type="submit" fullWidth color="gray">
            Saqlash
          </Button>
        </form>
      </Modal>
    </Container>
  );
};

export default Home;
