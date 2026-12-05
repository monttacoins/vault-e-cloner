import { describe, expect, it } from 'vitest';
import { parseRedisConnection } from './redisConnection';

describe('parseRedisConnection', () => {
  it('preenche os seis campos a partir de um comando redis-cli', () => {
    expect(parseRedisConnection('redis-cli -u redis://default:example-password@redis.example.com:14430')).toEqual({
      user_redis: 'default', senha_redis: 'example-password', host_redis: 'redis.example.com',
      port_redis: '14430', database_number_redis: '0', ssl: 'false',
    });
  });

  it('ativa SSL para rediss e mantém o banco informado', () => {
    expect(parseRedisConnection('rediss://reader:secret@redis.example.com:6380/3')).toMatchObject({
      ssl: 'true', database_number_redis: '3', port_redis: '6380',
    });
  });

  it('decodifica credenciais e usa usuário e porta padrão quando ausentes', () => {
    expect(parseRedisConnection('redis://:p%40ss%3Aword@redis.example.com')).toMatchObject({
      user_redis: 'default', senha_redis: 'p@ss:word', port_redis: '6379',
    });
  });

  it('aceita a URL entre aspas no comando', () => {
    expect(parseRedisConnection('redis-cli -u "redis://default:secret@redis.example.com:14430"').host_redis)
      .toBe('redis.example.com');
  });

  it.each(['https://redis.example.com', 'redis://', 'redis://host/abc', 'redis://host:70000', 'redis://host?password=secret'])('rejeita entradas inválidas sem revelar o conteúdo: %s', (input) => {
    expect(() => parseRedisConnection(input)).toThrow('Conexão Redis inválida.');
  });
});