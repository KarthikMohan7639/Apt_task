require('dotenv').config();

const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { PrismaClient } = require('./generated/prisma');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function emitOrderChange(operation, data) {
  io.emit('db_change', {
    operation,
    data,
    receivedAt: new Date().toISOString(),
  });
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter }).$extends({
  query: {
    order: {
      async create({ args, query }) {
        const result = await query(args);
        emitOrderChange('create', result);
        return result;
      },

      async update({ args, query }) {
        const result = await query(args);
        emitOrderChange('update', result);
        return result;
      },

      async delete({ args, query }) {
        const result = await query(args);
        emitOrderChange('delete', result);
        return result;
      },

      async upsert({ args, query }) {
        const result = await query(args);
        emitOrderChange('upsert', result);
        return result;
      },
    },
  },
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

app.post('/orders', async (req, res) => {
  try {
    const { customer_name, product_name, status = 'pending' } = req.body;

    const order = await prisma.order.create({
      data: { customer_name, product_name, status },
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.put('/orders/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });

    res.json(order);
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

app.delete('/orders/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const order = await prisma.order.delete({
      where: { id },
    });

    res.json(order);
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('Real-time updates are enabled via Socket.io and Prisma query extensions.');
});
