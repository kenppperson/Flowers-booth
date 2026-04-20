export const db = {
  getOrders: () => JSON.parse(localStorage.getItem('orders') || '[]'),
  saveOrder: (order) => {
    const orders = db.getOrders();
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
  },
  getOrder: (id) => db.getOrders().find(o => o.id === id),

  getTickets: () => JSON.parse(localStorage.getItem('tickets') || '[]'),
  saveTicket: (ticket) => {
    const tickets = db.getTickets();
    tickets.push(ticket);
    localStorage.setItem('tickets', JSON.stringify(tickets));
  },
  getTicket: (id) => db.getTickets().find(t => t.ticket_id === id),
  updateTicket: (id, updates) => {
    const tickets = db.getTickets();
    const index = tickets.findIndex(t => t.ticket_id === id);
    if (index !== -1) {
      tickets[index] = { ...tickets[index], ...updates };
      localStorage.setItem('tickets', JSON.stringify(tickets));
    }
  },

  getMemories: () => JSON.parse(localStorage.getItem('memories') || '[]'),
  saveMemory: (memory) => {
    const memories = db.getMemories();
    memories.push(memory);
    localStorage.setItem('memories', JSON.stringify(memories));
  },
  getMemory: (ticketId) => db.getMemories().find(m => m.ticket_id === ticketId),

  getSettings: () => JSON.parse(localStorage.getItem('settings') || '{"location": "Main School Courtyard, Booth 4", "date": "Friday, October 20", "packages": [{"id": 1, "name": "Basic Flower", "price": 15000}, {"id": 2, "name": "Premium Bouquet", "price": 35000}], "frameColor": "white"}'),
  saveSettings: (settings) => localStorage.setItem('settings', JSON.stringify(settings)),
};

export const generateId = () => Math.random().toString(36).substr(2, 9);
