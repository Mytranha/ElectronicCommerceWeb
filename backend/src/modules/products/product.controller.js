import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Lấy danh sách sản phẩm
export const getAllProducts = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const where = {};

    if (category && category !== 'Tất cả') {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { village: { contains: search } },
        { artisan: { contains: search } }
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { featured: 'asc' }
    });
    res.json({ data: products });
  } catch (error) {
    next(error);
  }
};

// Lấy chi tiết 1 sản phẩm
export const getProductById = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id }
    });
    if (!product) {
      return res.status(404).json({ error: { message: 'Không tìm thấy sản phẩm' } });
    }
    res.json({ data: product });
  } catch (error) {
    next(error);
  }
};

// Thêm sản phẩm mới
export const createProduct = async (req, res, next) => {
  try {
    const { id, name, category, tag, village, artisan, ocop, price, image, featured, desc } = req.body;
    const newProduct = await prisma.product.create({
      data: {
        id: id || `SP${Date.now().toString().slice(-4)}`,
        name,
        category,
        tag: tag || category,
        village,
        artisan,
        ocop: Number(ocop || 5),
        price: Number(price),
        image,
        featured: Number(featured || 99),
        desc
      }
    });
    res.status(201).json({ data: newProduct });
  } catch (error) {
    next(error);
  }
};

// Cập nhật sản phẩm
export const updateProduct = async (req, res, next) => {
  try {
    const { name, category, tag, village, artisan, ocop, price, image, featured, desc } = req.body;
    const updated = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(category !== undefined && { category }),
        ...(tag !== undefined && { tag }),
        ...(village !== undefined && { village }),
        ...(artisan !== undefined && { artisan }),
        ...(ocop !== undefined && { ocop: Number(ocop) }),
        ...(price !== undefined && { price: Number(price) }),
        ...(image !== undefined && { image }),
        ...(featured !== undefined && { featured: Number(featured) }),
        ...(desc !== undefined && { desc })
      }
    });
    res.json({ data: updated });
  } catch (error) {
    next(error);
  }
};

// Xóa sản phẩm
export const deleteProduct = async (req, res, next) => {
  try {
    await prisma.product.delete({
      where: { id: req.params.id }
    });
    res.json({ data: { message: 'Đã xóa sản phẩm thành công' } });
  } catch (error) {
    next(error);
  }
};