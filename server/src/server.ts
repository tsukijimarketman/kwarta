import { app } from './app.ts';

const port = 1106;

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
});