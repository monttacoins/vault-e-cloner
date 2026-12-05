/** Parse a Redis URI or redis-cli command without exposing credentials in errors. */
export function parseRedisConnection(input: string): Record<string, string> {
  const match = input.trim().match(/^(?:redis-cli\s+-u\s+)?["']?(rediss?:\/\/[^\s"']+)["']?\s*$/i);
  if (!match) throw new Error('Conexão Redis inválida.');

  try {
    const url = new URL(match[1]);
    const database = url.pathname.replace(/^\//, '') || '0';
    if (!url.hostname || !/^\d+$/.test(database) || url.search || url.hash) {
      throw new Error('Invalid URI');
    }
    const port = url.port || '6379';
    if (Number(port) < 1 || Number(port) > 65535) throw new Error('Invalid port');

    return {
      user_redis: decodeURIComponent(url.username) || 'default',
      senha_redis: decodeURIComponent(url.password),
      host_redis: url.hostname,
      port_redis: port,
      database_number_redis: database,
      ssl: url.protocol === 'rediss:' ? 'true' : 'false',
    };
  } catch {
    throw new Error('Conexão Redis inválida.');
  }
}