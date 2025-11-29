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

const Home = () => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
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

  const handleAdd = (e) => {
    e.preventDefault();
    if (!question || !answer) return;

    createFaq(
      { question, answer },
      {
        onSuccess: () => {
          setQuestion('');
          setAnswer('');
          setAddModalOpened(false);
          queryClient.invalidateQueries({ queryKey: ['faqs'] });
          notifications.show({
            title: 'Yaratildi',
            color: 'green',
          });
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

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!question || !answer || !editingFaq) return;

    updateFaq(
      { id: editingFaq.id, body: { question, answer } },
      {
        onSuccess: () => {
          setQuestion('');
          setAnswer('');
          setEditingFaq(null);
          setEditModalOpened(false);
          queryClient.invalidateQueries({ queryKey: ['faqs'] });
          notifications.show({
            title: 'Tahrirlandi',
            color: 'blue',
          });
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
    deleteFaq(id, {
      onSuccess: () => {
        notifications.show({
          title: "O'chirildi",
          color: 'green',
        });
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
    setEditingFaq(faq);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setEditModalOpened(true);
  };

  return (
    <Container size="sm" py="md">
      <Card
        shadow="xl"
        padding="lg"
        mb="md"
        radius="md"
        withBorder
        style={{
          background: 'linear-gradient(135deg, #0ff, #f0f)',
          color: '#fff',
          boxShadow: '0 0 20px #0ff, 0 0 40px #f0f',
          border: '1px solid #0ff',
          textAlign: 'center',
        }}>
        <Button
          size="md"
          color="cyan"
          onClick={() => setAddModalOpened(true)}
          style={{ background: '#0ff', color: '#000' }}>
          + Qo'shish
        </Button>
      </Card>

      <Accordion variant="filled" radius="md" multiple>
        {faqs.map((faq, index) => (
          <Accordion.Item
            key={faq.id}
            value={faq.question}
            style={{
              background: 'rgba(0,0,0,0.7)',
              border: '1px solid #0ff',
              marginBottom: '8px',
              color: '#fff',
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
          setQuestion('');
          setAnswer('');
        }}
        title="Yangi FAQ Qo'shish"
        overlayBlur={3}
        overlayColor="#000"
        overlayOpacity={0.55}>
        <form onSubmit={handleAdd}>
          <Input
            placeholder="Savol"
            mb="sm"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <Input
            placeholder="Javob"
            mb="sm"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <Button type="submit" fullWidth color="green">
            Qo'shish
          </Button>
        </form>
      </Modal>

      <Modal
        opened={editModalOpened}
        onClose={() => {
          setEditModalOpened(false);
          setEditingFaq(null);
          setQuestion('');
          setAnswer('');
        }}
        title="FAQ Tahrirlash"
        overlayBlur={3}
        overlayColor="#000"
        overlayOpacity={0.55}>
        <form onSubmit={handleUpdate}>
          <Input
            placeholder="Savol"
            mb="sm"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <Input
            placeholder="Javob"
            mb="sm"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <Button type="submit" fullWidth color="blue">
            Saqlash
          </Button>
        </form>
      </Modal>
    </Container>
  );
};

export default Home;
