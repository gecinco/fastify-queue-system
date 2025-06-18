import { FastifyInstance } from 'fastify';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter.js';
import { FastifyAdapter } from '@bull-board/fastify';
import { allQueues } from '../queues/index.js';

export const registerBullBoard = async (fastify: FastifyInstance) => {
  const serverAdapter = new FastifyAdapter();
  serverAdapter.setBasePath('/admin/queues');

  createBullBoard({
    queues: allQueues.map((queue) => new BullMQAdapter(queue)),
    serverAdapter,
  });

  await fastify.register(serverAdapter.registerPlugin(), {
    basePath: '/admin/queues',
    prefix: '/admin/queues',
  });
};
