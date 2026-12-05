import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import EditableServiceCard from './EditableServiceCard';
import { tableConfigs } from '@/lib/tableSchema';

describe('Redis connection import', () => {
  it('preenche os dados de acesso e preserva os demais campos', async () => {
    const config = tableConfigs.find((item) => item.table === 'redis');
    if (!config) throw new Error('Redis config missing');
    let current: Record<string, string> = {};
    function Harness() {
      const [values, setValues] = useState({ email_redis: 'test@example.com', webhook: 'https://example.com/hook', nome_da_credencial: 'Cliente' });
      current = values;
      return <EditableServiceCard {...config} values={values} onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))} />;
    }
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: /Redis/ }));
    fireEvent.change(screen.getByLabelText('Colar String de Conexão'), {
      target: { value: 'redis-cli -u redis://default:example-password@redis.example.com:14430' },
    });
    await waitFor(() => expect(current).toEqual({
      email_redis: 'test@example.com', webhook: 'https://example.com/hook', nome_da_credencial: 'Cliente',
      user_redis: 'default', senha_redis: 'example-password', host_redis: 'redis.example.com',
      port_redis: '14430', database_number_redis: '0', ssl: 'false',
    }));
    fireEvent.change(screen.getByLabelText('Colar String de Conexão'), { target: { value: 'invalid' } });
    expect(current.host_redis).toBe('redis.example.com');
  });
});