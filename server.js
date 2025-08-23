const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/static', express.static(path.join(__dirname, 'static')));

// expose snitchPoints to all views via res.locals
app.use((req, res, next) => {
  const pts = parseInt(req.cookies.snitchPoints || '0', 10);
  res.locals.snitchPoints = Number.isNaN(pts) ? 0 : pts;
  // expose selected house (for templates)
  res.locals.house = req.cookies.house || 'Gryffindor';
  next();
});

// In-memory orders: { id: string, name: string, toppings: [string], createdAt }
const orders = [];

function genId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
}

function formatGerman(iso){
  try{
    const d = new Date(iso);
    return d.toLocaleString('de-DE', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });
  }catch(e){
    return iso;
  }
}

app.get('/', (req, res) => {
  res.render('name');
});

app.post('/name', (req, res) => {
  const name = (req.body.name || '').trim();
  const house = (req.body.house || 'Gryffindor').trim();
  if (!name) return res.redirect('/');
  res.cookie('customerName', name, { maxAge: 1000 * 60 * 60 });
  // store chosen house in cookie for later pages/snitch
  res.cookie('house', house, { maxAge: 1000 * 60 * 60 * 24 * 30 });
  // If baker enters their name, send them immediately to /baker
  if (name.toLowerCase() === 'potter') return res.redirect('/baker');
  res.redirect('/order');
});

app.get('/order', (req, res) => {
  const name = req.cookies.customerName;
  if (!name) return res.redirect('/');
  // Potter may not create orders; redirect to baker view
  if (name.toLowerCase() === 'potter') return res.redirect('/baker');

  // If edit query present, try to prefill toppings from lastOrder cookie (uses id)
  const selectedToppings = [];
  let editId = null;
  if (req.query.edit) {
    // prefer explicit orderId query param, fallback to lastOrder cookie
    const orderId = req.query.orderId || req.cookies.lastOrder;
    if (orderId) {
      const ord = orders.find(o => o.id === orderId && o.name === name);
      if (ord) {
        ord.toppings.forEach(t => selectedToppings.push(t));
        editId = ord.id;
      }
    }
  }
  res.render('order', { name, selectedToppings, editId });
});

app.post('/order', (req, res) => {
  const name = req.cookies.customerName;
  if (!name) return res.redirect('/');
  // Prevent Potter from ordering
  if (name.toLowerCase() === 'potter') return res.redirect('/baker');
  const toppings = Array.isArray(req.body.topping) ? req.body.topping : (req.body.topping ? [req.body.topping] : []);
  // If editId provided, update existing order by id
  const editId = req.body.editId;
  if (editId) {
    const i = orders.findIndex(o => o.id === editId && o.name === name);
    if (i !== -1) {
      orders[i] = { id: editId, name, toppings, createdAt: new Date().toISOString() };
      res.cookie('lastOrder', String(editId), { maxAge: 1000 * 60 * 60 });
      return res.redirect('/thanks');
    }
  }

  const id = genId();
  orders.push({ id, name, toppings, createdAt: new Date().toISOString() });
  res.cookie('lastOrder', String(id), { maxAge: 1000 * 60 * 60 });
  res.redirect('/thanks');
});

app.get('/thanks', (req, res) => {
  const name = req.cookies.customerName;
  const lastId = req.cookies.lastOrder;
  const order = lastId ? orders.find(o => o.id === lastId && o.name === name) : null;
  if (order) {
    // pass a shallow copy with formatted time for display
    const display = Object.assign({}, order);
    display.createdAtFormatted = formatGerman(order.createdAt);
    return res.render('thanks', { name, order: display });
  }
  res.render('thanks', { name, order: null });
});

app.get('/baker', (req, res) => {
  const name = (req.cookies.customerName || '').trim();
  if (name.toLowerCase() !== 'potter') return res.status(403).send('Forbidden');
  // provide formatted timestamps for display
  const displayOrders = orders.map(o => Object.assign({}, o, { createdAtFormatted: formatGerman(o.createdAt) }));
  res.render('baker', { orders: displayOrders });
});

// PIN-based baker login: checks PIN and sets cookie to Potter
app.post('/baker-login', (req, res) => {
  const pin = String(req.body.pin || '').trim();
  if (pin === '1234') {
    res.cookie('customerName', 'Potter', { maxAge: 1000 * 60 * 60 });
    return res.redirect('/baker');
  }
  return res.redirect('/');
});

// Increment snitch points (called from client when snitch is clicked)
app.post('/snitch', (req, res) => {
  // parse increment, default 100
  const add = parseInt((req.body && req.body.add) || '100', 10) || 0;
  const current = parseInt(req.cookies.snitchPoints || '0', 10) || 0;
  const next = current + add;
  // set cookie for 30 days
  res.cookie('snitchPoints', String(next), { maxAge: 1000 * 60 * 60 * 24 * 30 });
  // Log to server console which user (by cookie) caught the snitch
  const who = (req.cookies.customerName || 'Unknown').toString();
  const house = (req.cookies.house || 'Gryffindor').toString();
  console.log(`[Snitch] ${who} (${house}) caught the Snitch (+${add}) — total ${next}`);
  res.json({ points: next, house });
});

// Delete a single order by id (Potter only)
app.post('/baker/delete', (req, res) => {
  const name = (req.cookies.customerName || '').trim();
  if (name.toLowerCase() !== 'potter') return res.status(403).send('Forbidden');
  const id = req.body.id;
  if (id) {
    const idx = orders.findIndex(o => o.id === id);
    if (idx !== -1) orders.splice(idx, 1);
  }
  res.redirect('/baker');
});

// Delete all orders (Potter only)
app.post('/baker/deleteAll', (req, res) => {
  const name = (req.cookies.customerName || '').trim();
  if (name.toLowerCase() !== 'potter') return res.status(403).send('Forbidden');
  orders.length = 0;
  res.redirect('/baker');
});

// Reset snitch points to 0 (Potter only)
app.post('/baker/resetSnitch', (req, res) => {
  const name = (req.cookies.customerName || '').trim();
  if (name.toLowerCase() !== 'potter') return res.status(403).send('Forbidden');
  res.cookie('snitchPoints', '0', { maxAge: 1000 * 60 * 60 * 24 * 30 });
  console.log(`[Snitch] Reset to 0 by ${name}`);
  res.redirect('/baker');
});

app.listen(port, () => console.log(`PizzaPotter listening on http://localhost:${port}`));
