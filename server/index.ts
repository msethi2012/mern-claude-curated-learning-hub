import { createLearningHubApp } from "./app.ts";

const port = Number(process.env.PORT ?? 4008);
const { server } = createLearningHubApp();
server.listen(port, () => console.log(`MERN Claude Curated Learning Hub on http://localhost:${port}`));
