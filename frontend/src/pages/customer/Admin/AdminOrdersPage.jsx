import React, { useEffect, useState } from 'react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // Gọi API lấy tất cả đơn hàng của toàn hệ thống
    fetch('http://localhost:5000/api/v1/orders/admin/all')
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(err => console.error("Error fetching orders:", err));
  }, []);

  const handleUpdateStatus = (orderId, newStatus) => {
    fetch(`http://localhost:5000/api/v1/orders/admin/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        status: newStatus, 
        trackingNote: `Package is currently: ${newStatus}` 
      })
    })
    .then(res => res.json())
    .then(() => {
      alert('Đã cập nhật trạng thái đơn hàng thành công!');
      window.location.reload();
    });
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Portal — Order Management</h1>
      
      <div className="bg-white rounded-xl shadow p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b text-gray-600">
              <th className="py-3 px-4">Mã đơn</th>
              <th className="py-3 px-4">Khách hàng</th>
              <th className="py-3 px-4">Tổng tiền</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4">Thao tác xử lý đơn</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-b hover:bg-gray-50">
                <td className="py-4 px-4 font-mono font-bold text-stone-700">{order.orderCode}</td>
                <td className="py-4 px-4">{order.customerName || 'Khách vãng lai'}</td>
                <td className="py-4 px-4 font-semibold">{order.totalAmount?.toLocaleString()} VNĐ</td>
                <td className="py-4 px-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'Shipping' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {order.status || 'Pending'}
                  </span>
                </td>
                <td className="py-4 px-4 space-x-2">
                  <button 
                    onClick={() => handleUpdateStatus(order.id, 'Shipping')}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 font-medium">
                    Đang giao hàng
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(order.id, 'Delivered')}
                    className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700 font-medium">
                    Đã giao xong
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}