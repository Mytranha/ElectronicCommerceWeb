// Lấy toàn bộ đơn hàng cho trang Admin quản lý
router.get('/admin/all', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Admin cập nhật trạng thái đơn hàng và tiến trình vận chuyển
router.patch('/admin/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, trackingNote } = req.body;
    
    const updatedOrder = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status, trackingNote }
    });
    res.json({ message: "Status updated successfully", updatedOrder });
  } catch (error) {
    res.status(500).json({ error: "Failed to update order status" });
  }
});