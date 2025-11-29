// Footer.jsx
import { Container, Flex, Text } from '@mantine/core';

const Footer = () => {
  return (
    <footer
      style={{
        padding: '20px 0',
        marginTop: 'auto',
        borderTop: '1px solid #0ff', // subtle neon
        background: '#111', // jiddiy fon
      }}>
      <Container>
        <Flex justify="center" align="center">
          <Text
            style={{
              color: '#fff',
              fontWeight: '500',
            }}>
            © 2025 Your Company. All rights reserved.
          </Text>
        </Flex>
      </Container>
    </footer>
  );
};

export default Footer;
