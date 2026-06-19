import { Router } from 'express'
import { Order } from '../models/Order.js'
import { User } from '../models/User.js'
import { Subscriber } from '../models/Subscriber.js'
import { Product } from '../models/Product.js'
import { ContactMessage } from '../models/ContactMessage.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

function dayKey(d) {
  const dt = new Date(d)
  return dt.toISOString().slice(0, 10)
}

router.get('/', requireAdmin, async (req, res) => {
  const days = Math.max(1, Math.min(365, Number(req.query.days) || 30))
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const [orders, prevOrders, statusCounts, topProducts, users, subs, recentOrders, recentMessages] =
    await Promise.all([
      Order.find({ createdAt: { $gte: since } }).lean(),
      Order.find({
        createdAt: {
          $gte: new Date(since.getTime() - days * 24 * 60 * 60 * 1000),
          $lt: since,
        },
      }).lean(),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            name: { $first: '$items.name' },
            qty: { $sum: '$items.qty' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 8 },
      ]),
      User.find({ createdAt: { $gte: since } }).lean(),
      Subscriber.find({ createdAt: { $gte: since } }).lean(),
      Order.find().sort({ createdAt: -1 }).limit(8).lean(),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
    ])

  const series = {}
  for (let i = 0; i < days; i++) {
    const k = dayKey(new Date(since.getTime() + i * 24 * 60 * 60 * 1000))
    series[k] = { date: k, revenue: 0, orders: 0, users: 0, subscribers: 0 }
  }
  for (const o of orders) {
    const k = dayKey(o.createdAt)
    if (series[k]) {
      series[k].revenue += o.total
      series[k].orders += 1
    }
  }
  for (const u of users) {
    const k = dayKey(u.createdAt)
    if (series[k]) series[k].users += 1
  }
  for (const s of subs) {
    const k = dayKey(s.createdAt)
    if (series[k]) series[k].subscribers += 1
  }

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0)
  const prevRevenue = prevOrders.reduce((s, o) => s + o.total, 0)
  const avgOrder = orders.length ? totalRevenue / orders.length : 0

  const totalProducts = await Product.countDocuments()
  const totalUsers = await User.countDocuments()
  const totalSubs = await Subscriber.countDocuments()
  const allOrdersCount = await Order.countDocuments()

  res.json({
    range: { days, since },
    cards: {
      revenue: totalRevenue,
      prevRevenue,
      orders: orders.length,
      prevOrders: prevOrders.length,
      avgOrder: Math.round(avgOrder),
      newUsers: users.length,
      newSubscribers: subs.length,
      totalProducts,
      totalUsers,
      totalSubs,
      totalOrders: allOrdersCount,
    },
    series: Object.values(series),
    statusBreakdown: statusCounts.map((s) => ({ status: s._id, count: s.count })),
    topProducts,
    recentOrders,
    recentMessages,
  })
})

export default router
