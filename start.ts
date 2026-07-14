import { createApp } from '@midwayjs/mock';
import { Framework } from '@midwayjs/koa';

async function main() {
  const app: any = await createApp(process.cwd(), {}, Framework);
  console.log('Server started on port 3001');

  process.on('SIGINT', async () => {
    if (app.close) await app.close();
    process.exit(0);
  });
}

main().catch(console.error);
