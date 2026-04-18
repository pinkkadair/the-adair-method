import { app } from './app';
import { env } from './config/env';

const host = process.env.BIND_HOST ?? '0.0.0.0';
app.listen(env.PORT, host, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend API listening on http://${host}:${env.PORT}`);
});
