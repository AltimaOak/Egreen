const prisma = require('../utils/prisma');
const AppError = require('../utils/AppError');

const createEnquiry = async (data, userId) => {
  // Honeypot check: if filled, return success without saving
  if (data.website && typeof data.website === 'string' && data.website.trim().length > 0) {
    return {
      id: 0,
      userId: userId || null,
      name: data.name?.trim().slice(0, 100) || '',
      email: data.email?.trim().slice(0, 254) || '',
      phone: data.phone ? data.phone.trim().slice(0, 30) : null,
      companyName: data.companyName ? data.companyName.trim().slice(0, 150) : null,
      productId: data.productId || null,
      message: data.message?.trim().slice(0, 2000) || '',
      status: 'new',
      createdAt: new Date(),
    };
  }

  const { name, email, phone, companyName, productId, message } = data;

  // Validate product exists if productId provided
  if (productId) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new AppError('Product not found', 404);
    }
  }

  const enquiry = await prisma.enquiry.create({
    data: {
      userId: userId || null,
      name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 254),
      phone: phone ? phone.trim().slice(0, 30) : null,
      companyName: companyName ? companyName.trim().slice(0, 150) : null,
      productId: productId || null,
      message: message.trim().slice(0, 2000),
    },
    include: {
      product: { select: { id: true, name: true } },
    },
  });

  return enquiry;
};


const getUserEnquiries = async (userId) => {
  return prisma.enquiry.findMany({
    where: { userId },
    include: {
      product: { select: { id: true, name: true, image: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

module.exports = { createEnquiry, getUserEnquiries };
