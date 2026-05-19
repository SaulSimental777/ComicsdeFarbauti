import { StatusCodes } from 'http-status-codes';
import Order from '../Models/orderModel.js';
import User from '../Models/userModel.js';
import Product from '../Models/productModel.js';

// POST /api/v1/orders/checkout
// Crea una orden a partir del carrito del usuario y vacia el carrito
export const createOrder = async (req, res) => {
  const user = await User.findById(req.user.userId).populate('cartData');

  if (!user.cartData || user.cartData.length === 0) {
    return res.status(StatusCodes.BAD_REQUEST).json({ msg: 'El carrito está vacío' });
  }

  // Verificar y descontar stock de cada producto
  for (const product of user.cartData) {
    if (product.stock <= 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({ 
        msg: `"${product.title}" se quedó sin stock` 
      });
    }
    await Product.findByIdAndUpdate(product._id, { $inc: { stock: -1 } });
  }

  const items = user.cartData.map((p) => ({
    product: p._id,
    title: p.title,
    price: p.price,
    category: p.category,
    image: p.image
  }));

  const subtotal = items.reduce((sum, item) => sum + (item.price || 0), 0);
  const total = subtotal; // envío gratis

  const order = await Order.create({
    user: user._id,
    userName: `${user.name} ${user.lastName}`,
    userEmail: user.email,
    items,
    subtotal,
    total
  });

  // Agregar a purchases y vaciar carrito
  user.purchases.push(...user.cartData.map((p) => p._id));
  user.cartData = [];
  await user.save();

  res.status(StatusCodes.CREATED).json({ order });
};


// GET /api/v1/orders/my-orders
// Devuelve todas las facturas del usuario logueado
export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 });
  res.status(StatusCodes.OK).json({ orders });
};

// GET /api/v1/orders/admin/report
// Reporte de ventas para admin con filtros opcionales
// Query params: period (week|month|year), category, startDate, endDate
export const getSalesReport = async (req, res) => {
  const { period, category, startDate, endDate } = req.query;

  // Construir filtro de fecha
  let dateFilter = {};
  const now = new Date();

  if (startDate && endDate) {
    dateFilter = { createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) } };
  } else if (period === 'week') {
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    dateFilter = { createdAt: { $gte: weekAgo } };
  } else if (period === 'month') {
    const monthAgo = new Date(now);
    monthAgo.setMonth(now.getMonth() - 1);
    dateFilter = { createdAt: { $gte: monthAgo } };
  } else if (period === 'year') {
    const yearAgo = new Date(now);
    yearAgo.setFullYear(now.getFullYear() - 1);
    dateFilter = { createdAt: { $gte: yearAgo } };
  }

  // Obtener ordenes con filtro de fecha
  const orders = await Order.find(dateFilter).sort({ createdAt: -1 });

  // Si hay filtro de categoria, filtrar items
  let filteredOrders = orders;
  if (category) {
    filteredOrders = orders
      .map((o) => {
        const filteredItems = o.items.filter((item) => item.category === category);
        if (filteredItems.length === 0) return null;
        return { ...o.toObject(), items: filteredItems };
      })
      .filter(Boolean);
  }

  // Calcular estadisticas agregadas
  const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = filteredOrders.length;
  const totalItemsSold = filteredOrders.reduce((sum, o) => sum + o.items.length, 0);

  // Ventas por categoria
  const salesByCategory = {};
  filteredOrders.forEach((order) => {
    order.items.forEach((item) => {
      const cat = item.category || 'unknown';
      if (!salesByCategory[cat]) salesByCategory[cat] = { count: 0, revenue: 0 };
      salesByCategory[cat].count += 1;
      salesByCategory[cat].revenue += item.price || 0;
    });
  });

  // Ventas por mes (ultimos 12 meses)
  const salesByMonth = {};
  filteredOrders.forEach((order) => {
    const key = `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, '0')}`;
    if (!salesByMonth[key]) salesByMonth[key] = { count: 0, revenue: 0 };
    salesByMonth[key].count += 1;
    salesByMonth[key].revenue += order.total;
  });

  // Top 5 comics mas vendidos
  const comicSales = {};
  filteredOrders.forEach((order) => {
    order.items.forEach((item) => {
      const key = item.title;
      if (!comicSales[key]) comicSales[key] = { title: item.title, category: item.category, count: 0, revenue: 0, image: item.image };
      comicSales[key].count += 1;
      comicSales[key].revenue += item.price || 0;
    });
  });
  const topComics = Object.values(comicSales)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  res.status(StatusCodes.OK).json({
    summary: { totalRevenue, totalOrders, totalItemsSold },
    salesByCategory,
    salesByMonth,
    topComics,
    orders: filteredOrders
  });
};

// GET /api/v1/orders/admin/:orderId
// Devuelve el detalle de una orden para el admin
export const getAdminOrder = async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Orden no encontrada' });
  res.status(StatusCodes.OK).json({ order });
};
