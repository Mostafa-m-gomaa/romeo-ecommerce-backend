// admin.js
const mongoose = require('mongoose');

let adminInstance;
let routerInstance;

async function initAdmin() {
  if (adminInstance && routerInstance) return { admin: adminInstance, router: routerInstance };

  // ESM imports
  const { default: AdminJS } = await import('adminjs');
  const AdminJSExpress = (await import('@adminjs/express')).default;
  const { Database, Resource } = await import('@adminjs/mongoose');
  AdminJS.registerAdapter({ Database, Resource });

  // استورد موديلاتك (حسب أسماء ملفاتك)
  const Category = require('./models/Category');
  const SubCategory = require('./models/SubCategory');
  const Product = require('./models/Products');   // لو اسم الملف Products.js
  const Order = require('./models/Order');       // لو اسم الملف Orders.js

  adminInstance = new AdminJS({
    rootPath: '/admin',
    branding: { companyName: 'RomeoStore Admin' },
    resources: [
      { resource: Category,    options: { parent: { name: 'Catalog' } } },
      { resource: SubCategory, options: { parent: { name: 'Catalog' } } },
      { resource: Product,     options: { parent: { name: 'Catalog' } } },
      { resource: Order,       options: { parent: { name: 'Sales' }, actions: { new: { isAccessible: false } } } },
    ],
  });

  routerInstance = AdminJSExpress.buildRouter(adminInstance);
  return { admin: adminInstance, router: routerInstance };
}

module.exports = { initAdmin };
