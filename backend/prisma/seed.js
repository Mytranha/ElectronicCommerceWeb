import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const initialProducts = [
  {
    id: 'SP01',
    name: 'Bình Gốm Chu Đậu Vẽ Vàng 24K',
    category: 'Gốm sứ cổ truyền',
    tag: 'Gốm sứ',
    village: 'Chu Đậu, Hải Dương',
    artisan: 'NNƯT Trần Độ',
    ocop: 5,
    price: 3450000,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    featured: 1,
    desc: 'Tuyệt tác gốm tâm linh Chu Đậu phục cổ, vẽ vàng kim 24K nguyên chất.'
  },
  {
    id: 'SP02',
    name: 'Bộ Ấm Chén Tử Sa Bát Tràng Bọc Đồng',
    category: 'Gốm sứ cổ truyền',
    tag: 'Gốm sứ',
    village: 'Bát Tràng, Hà Nội',
    artisan: 'Nghệ nhân Vương Mạnh Tuấn',
    ocop: 5,
    price: 1850000,
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
    featured: 2,
    desc: 'Chế tác từ đất tử sa giữ nhiệt và lưu hương trà tuyệt hảo.'
  },
  {
    id: 'SP03',
    name: 'Khăn Lụa Tơ Tằm Vạn Phúc Dệt Hoa Sen',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Vạn Phúc, Hà Đông',
    artisan: 'Nghệ nhân Nguyễn Thị Tâm',
    ocop: 4,
    price: 980000,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    featured: 3,
    desc: 'Dệt từ 100% tơ tằm tự nhiên truyền thống Hà Đông.'
  },
  {
    id: 'SP04',
    name: 'Hộp Trà Sơn Mài Hạ Thái Khảm Trai',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Hạ Thái, Hà Nội',
    artisan: 'Nghệ nhân Vũ Huy Mến',
    ocop: 5,
    price: 2150000,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    featured: 4,
    desc: 'Trải qua 15 công đoạn mài sơn ta và cẩn vỏ trai tự nhiên.'
  },
  {
    id: 'SP05',
    name: 'Trà Shan Tuyết Cổ Thụ Tà Xùa Thượng Hạng',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Tà Xùa, Sơn La',
    artisan: 'HTX Trà Cổ Thụ Tây Bắc',
    ocop: 5,
    price: 1250000,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    featured: 5,
    desc: 'Thu hái từ những cây trà cổ thụ trên 200 năm tuổi ở độ cao 1.800m.'
  },
  {
    id: 'SP06',
    name: 'Tranh Đông Hồ Vinh Hoa Phú Quý Khung Gỗ',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Song Hồ, Bắc Ninh',
    artisan: 'NNƯT Nguyễn Đăng Chế',
    ocop: 4,
    price: 1450000,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
    featured: 6,
    desc: 'In màu tự nhiên từ sỏi son, hoa hòe, lá chàm, vỏ điệp trên giấy dó.'
  },
  {
    id: 'SP07',
    name: 'Nến Thơm Trầm Hương Tự Nhiên Quảng Nam',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Tiên Phước, Quảng Nam',
    artisan: 'Làng nghề Trầm Tiên Cảnh',
    ocop: 5,
    price: 890000,
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    featured: 7,
    desc: 'Chiết xuất tinh dầu trầm hương tự nhiên kết hợp sáp ong hữu cơ.'
  },
  {
    id: 'SP08',
    name: 'Cà Phê Đặc Sản Cầu Đất Rang Mộc Hữu Cơ',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Cầu Đất, Lâm Đồng',
    artisan: 'HTX Nông nghiệp Cầu Đất',
    ocop: 4,
    price: 650000,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    featured: 8,
    desc: '100% hạt Arabica chín đỏ hái tay tại độ cao 1.650m.'
  },
  {
    id: 'SP09',
    name: 'Tranh Khảm Trai Gỗ Gụ Cổ Điển',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Chuyên Mỹ, Hà Nội',
    artisan: 'Nghệ nhân Phạm Văn Khải',
    ocop: 5,
    price: 4800000,
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    featured: 9,
    desc: 'Tinh xảo từng đường nét khảm ốc xà cừ trên nền gỗ gụ mật quý hiếm.'
  },
  {
    id: 'SP10',
    name: 'Bộ Trà Đất Nung Phù Sa Sông Hồng',
    category: 'Gốm sứ cổ truyền',
    tag: 'Gốm sứ',
    village: 'Bát Tràng, Hà Nội',
    artisan: 'Nghệ nhân Trần Văn Hùng',
    ocop: 4,
    price: 1450000,
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80',
    featured: 10,
    desc: 'Chắt lọc phù sa sông Hồng tạo nên sắc màu mộc mạc, bền bỉ.'
  },
  {
    id: 'SP11',
    name: 'Lụa Tơ Tằm Mã Châu Tự Nhiên',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Duy Xuyên, Quảng Nam',
    artisan: 'Hợp tác xã Lụa Mã Châu',
    ocop: 5,
    price: 1650000,
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=800&q=80',
    featured: 11,
    desc: 'Sản phẩm lụa thủ công óng ả, mềm mại mang đậm hồn quê xứ Quảng.'
  },
  {
    id: 'SP12',
    name: 'Trầm Hương Miếng Xông Tự Nhiên Cao Cấp',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Tiên Phước, Quảng Nam',
    artisan: 'Làng nghề Trầm Hương xứ Tiên',
    ocop: 5,
    price: 3200000,
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
    featured: 12,
    desc: 'Trầm hương tự nhiên tích tụ lâu năm, hương thơm thanh tao tịnh tâm.'
  },
  {
    id: 'SP13',
    name: 'Nón Lá Bài Thơ Huế Thêu Hoa Sen',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Vỹ Dạ, Thừa Thiên Huế',
    artisan: 'Nghệ nhân Tôn Nữ Thị Hằng',
    ocop: 4,
    price: 320000,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    featured: 13,
    desc: 'Chiếc nón lá đôi lồng bài thơ xứ Huế kết hợp thêu tay tinh tế.'
  },
  {
    id: 'SP14',
    name: 'Rượu Sâm Ngọc Linh Kon Tum Thượng Hạng',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Nam Trà My, Quảng Nam',
    artisan: 'HTX Dược liệu Tây Nguyên',
    ocop: 5,
    price: 5500000,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80',
    featured: 14,
    desc: 'Ngâm ủ từ củ sâm Ngọc Linh rừng nguyên bản quý giá bậc nhất.'
  },
  {
    id: 'SP15',
    name: 'Giỏ Xách Mây Tre Đan Phượng Vĩ',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Phú Vinh, Hà Nội',
    artisan: 'Nghệ nhân Nguyễn Văn Sử',
    ocop: 4,
    price: 750000,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    featured: 15,
    desc: 'Đan thủ công từ mây tre tự nhiên, kiểu dáng thời trang hiện đại.'
  },
  {
    id: 'SP16',
    name: 'Mật Ong Rừng U Minh Hạ Nguyên Chất',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'U Minh, Cà Mau',
    artisan: 'Làng nghề ăn ong U Minh',
    ocop: 5,
    price: 450000,
    image: 'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=800&q=80',
    featured: 16,
    desc: 'Mật ong hoa tràm nguyên chất khai thác trực tiếp từ rừng tràm U Minh.'
  },
  {
    id: 'SP17',
    name: 'Gạo ST25 Hạt Ngọc Trời Sóc Trăng',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Mỹ Xuyên, Sóc Trăng',
    artisan: 'Anh Hồ Quang Cua & HTX',
    ocop: 5,
    price: 220000,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    featured: 17,
    desc: 'Gạo ngon nhất thế giới, hạt dài, dẻo mềm thơm mùi lá dứa tự nhiên.'
  },
  {
    id: 'SP18',
    name: 'Yến Sào Khánh Hòa Nguyên Chất Tinh Chế',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Nha Trang, Khánh Hòa',
    artisan: 'Công ty Yến sào Khánh Hòa',
    ocop: 5,
    price: 2900000,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    featured: 18,
    desc: 'Tổ yến đảo thiên nhiên nguyên chất, hàm lượng dinh dưỡng vượt trội.'
  },
  {
    id: 'SP19',
    name: 'Quạt Giấy Xưa Chạm Khắc Thủy Mặc',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Vân Đình, Hà Nội',
    artisan: 'Nghệ nhân Lê Văn Đức',
    ocop: 4,
    price: 190000,
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
    featured: 19,
    desc: 'Quạt giấy thủ công vẽ tranh thủy mặc truyền thống đậm chất thư pháp.'
  },
  {
    id: 'SP20',
    name: 'Kẹo Cu Đơ Hà Tĩnh Gừng Mật Sữa',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Cẩm Xuyên, Hà Tĩnh',
    artisan: 'HTX Thủ công Cẩm Xuyên',
    ocop: 4,
    price: 95000,
    image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=800&q=80',
    featured: 20,
    desc: 'Đặc sản giòn rụm thơm ngậy vị lạc rang, mật mía và gừng tươi cay ấm.'
  }
];

async function main() {
  console.log('🌱 Đang nạp dữ liệu 20 sản phẩm mẫu V-CraftHub vào Database...');

  for (const item of initialProducts) {
    await prisma.product.upsert({
      where: { id: item.id },
      update: item,
      create: item,
    });
  }

  await prisma.order.upsert({
    where: { orderCode: 'VCH-2026-8821' },
    update: {},
    create: {
      orderCode: 'VCH-2026-8821',
      customerName: 'Nguyễn Minh Quân',
      companyName: 'Công ty TNHH Thương Mại Quốc Tế Á Châu (B2B)',
      taxCode: '0316889921',
      totalAmount: 8629200,
      vatAmount: 639200,
      status: 'Đang vận chuyển (Bảo hiểm rơi vỡ 100%)',
      invoiceIssued: true,
      itemsJson: JSON.stringify([
        { id: 'SP01', name: 'Bình Gốm Chu Đậu Vẽ Vàng 24K', qty: 2, price: 3450000 },
        { id: 'SP03', name: 'Khăn Lụa Tơ Tằm Vạn Phúc Dệt Hoa Sen', qty: 1, price: 980000 }
      ])
    }
  });

  console.log('✅ Khởi tạo Database và nạp thành công 20 sản vật OCOP!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi khi seed database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });