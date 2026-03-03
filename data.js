// =============================================
// MOCK DATA — INV-DS-v1 Inventory System
// =============================================

const CATEGORIES = ['Frenos', 'Motor', 'Suspensión', 'Eléctrico', 'Transmisión', 'Carrocería', 'Filtros', 'Lubricantes'];
const BRANDS = ['Bosch', 'Monroe', 'ACDelco', 'Moog', 'Mahle', 'Gates', 'Brembo', 'TRW'];
const MODELS = ['Toyota Corolla', 'Honda Civic', 'Chevrolet Cruze', 'Hyundai Tucson', 'Kia Sportage', 'Nissan Sentra', 'Ford Focus', 'VW Jetta'];

const SUPPLIERS = [
    { id: 1, ruc: '20501234567', name: 'AutoPartes Norte S.A.C.', contact: 'Carlos Mendoza', phone: '+51 999 123 456', email: 'ventas@autopartesnorte.com', address: 'Av. Industrial 1240, Lima', categories: ['Frenos', 'Suspensión', 'Motor'], status: 'active', createdAt: '2023-01-15' },
    { id: 2, ruc: '20502345678', name: 'Distribuidora Lima Motors', contact: 'Ana García', phone: '+51 998 234 567', email: 'pedidos@limamotors.pe', address: 'Jr. Los Talleres 890, Callao', categories: ['Motor', 'Filtros', 'Lubricantes'], status: 'active', createdAt: '2023-03-22' },
    { id: 3, ruc: '20503456789', name: 'ImportTec AutoRepuestos', contact: 'Roberto Silva', phone: '+51 997 345 678', email: 'info@importtec.pe', address: 'Calle Las Flores 456, Surco', categories: ['Eléctrico', 'Transmisión'], status: 'active', createdAt: '2023-05-10' },
    { id: 4, ruc: '20504567890', name: 'Repuestos El Mecánico', contact: 'María Torres', phone: '+51 996 456 789', email: 'compras@elmecÁnico.pe', address: 'Av. Argentina 2200, Breña', categories: ['Carrocería', 'Frenos'], status: 'inactive', createdAt: '2022-11-08' },
    { id: 5, ruc: '20505678901', name: 'ProAuto Partes EIRL', contact: 'Luis Quispe', phone: '+51 995 567 890', email: 'ventas@proauto.pe', address: 'Pasaje La Unión 34, SJL', categories: ['Suspensión', 'Transmisión', 'Motor'], status: 'active', createdAt: '2024-01-05' },
];

const PRODUCTS = [
    { id: 1, sku: 'FRE-001', name: 'Pastillas de Freno Delantera', category: 'Frenos', brand: 'Brembo', models: ['Toyota Corolla', 'Honda Civic'], stock: 45, minStock: 10, price: 89.90, location: 'A-01-01', supplierId: 1, status: 'active', image: null },
    { id: 2, sku: 'FRE-002', name: 'Disco de Freno Ventilado', category: 'Frenos', brand: 'TRW', models: ['Chevrolet Cruze', 'Hyundai Tucson'], stock: 8, minStock: 15, price: 145.00, location: 'A-01-02', supplierId: 1, status: 'active', image: null },
    { id: 3, sku: 'MOT-001', name: 'Filtro de Aceite Premium', category: 'Filtros', brand: 'Mahle', models: ['Toyota Corolla', 'Nissan Sentra', 'Ford Focus'], stock: 120, minStock: 30, price: 18.50, location: 'B-02-01', supplierId: 2, status: 'active', image: null },
    { id: 4, sku: 'SUS-001', name: 'Amortiguador Delantero', category: 'Suspensión', brand: 'Monroe', models: ['Kia Sportage', 'Hyundai Tucson'], stock: 3, minStock: 8, price: 220.00, location: 'C-03-01', supplierId: 1, status: 'active', image: null },
    { id: 5, sku: 'SUS-002', name: 'Rótula de Dirección', category: 'Suspensión', brand: 'Moog', models: ['VW Jetta', 'Chevrolet Cruze'], stock: 22, minStock: 5, price: 65.00, location: 'C-03-02', supplierId: 5, status: 'active', image: null },
    { id: 6, sku: 'ELE-001', name: 'Alternador 90A', category: 'Eléctrico', brand: 'Bosch', models: ['Honda Civic', 'Nissan Sentra'], stock: 6, minStock: 4, price: 310.00, location: 'D-04-01', supplierId: 3, status: 'active', image: null },
    { id: 7, sku: 'TRA-001', name: 'Kit de Embrague Completo', category: 'Transmisión', brand: 'Bosch', models: ['VW Jetta', 'Ford Focus'], stock: 10, minStock: 3, price: 420.00, location: 'E-05-01', supplierId: 5, status: 'active', image: null },
    { id: 8, sku: 'LUB-001', name: 'Aceite Motor 5W-30 Sintético', category: 'Lubricantes', brand: 'ACDelco', models: ['Toyota Corolla', 'Honda Civic', 'VW Jetta'], stock: 200, minStock: 50, price: 35.00, location: 'F-06-01', supplierId: 2, status: 'active', image: null },
    { id: 9, sku: 'MOT-002', name: 'Bujía de Encendido NGK', category: 'Motor', brand: 'Bosch', models: ['Toyota Corolla', 'Kia Sportage'], stock: 5, minStock: 20, price: 12.00, location: 'B-02-02', supplierId: 2, status: 'active', image: null },
    { id: 10, sku: 'CAR-001', name: 'Faro Delantero LED', category: 'Carrocería', brand: 'Bosch', models: ['Hyundai Tucson'], stock: 14, minStock: 4, price: 195.00, location: 'G-07-01', supplierId: 3, status: 'inactive', image: null },
    { id: 11, sku: 'FRE-003', name: 'Líquido de Frenos DOT4', category: 'Frenos', brand: 'Gates', models: ['Toyota Corolla', 'Honda Civic', 'Nissan Sentra', 'Ford Focus'], stock: 60, minStock: 20, price: 22.00, location: 'A-01-03', supplierId: 1, status: 'active', image: null },
    { id: 12, sku: 'SUS-003', name: 'Resorte de Suspensión', category: 'Suspensión', brand: 'Monroe', models: ['Chevrolet Cruze', 'Kia Sportage'], stock: 2, minStock: 6, price: 88.00, location: 'C-03-03', supplierId: 1, status: 'active', image: null },
];

const REQUESTS = [
    {
        id: 'SOL-2024-001', date: '2024-12-15', supplierId: 1, supplierName: 'AutoPartes Norte S.A.C.', status: 'received', total: 2890.00, notes: 'Entrega urgente requerida',
        items: [
            { productId: 2, productName: 'Disco de Freno Ventilado', qty: 10, price: 145.00, supplierId: 1 },
            { productId: 4, productName: 'Amortiguador Delantero', qty: 5, price: 220.00, supplierId: 1 },
            { productId: 12, productName: 'Resorte de Suspensión', qty: 4, price: 88.00, supplierId: 1 },
        ]
    },
    {
        id: 'SOL-2024-002', date: '2024-12-20', supplierId: 2, supplierName: 'Distribuidora Lima Motors', status: 'approved', total: 1150.00, notes: '',
        items: [
            { productId: 3, productName: 'Filtro de Aceite Premium', qty: 50, price: 18.50, supplierId: 2 },
            { productId: 8, productName: 'Aceite Motor 5W-30 Sintético', qty: 10, price: 35.00, supplierId: 2 },
        ]
    },
    {
        id: 'SOL-2025-001', date: '2025-01-05', supplierId: 3, supplierName: 'ImportTec AutoRepuestos', status: 'pending', total: 930.00, notes: 'Verificar disponibilidad previa',
        items: [
            { productId: 6, productName: 'Alternador 90A', qty: 3, price: 310.00, supplierId: 3 },
        ]
    },
    {
        id: 'SOL-2025-002', date: '2025-01-18', supplierId: 1, supplierName: 'AutoPartes Norte S.A.C.', status: 'pending', total: 1430.00, notes: '',
        items: [
            { productId: 1, productName: 'Pastillas de Freno Delantera', qty: 10, price: 89.90, supplierId: 1 },
            { productId: 11, productName: 'Líquido de Frenos DOT4', qty: 20, price: 22.00, supplierId: 1 },
        ]
    },
    {
        id: 'SOL-2025-003', date: '2025-02-01', supplierId: 5, supplierName: 'ProAuto Partes EIRL', status: 'pending', total: 5050.00, notes: 'Pedido mensual',
        items: [
            { productId: 5, productName: 'Rótula de Dirección', qty: 15, price: 65.00, supplierId: 5 },
            { productId: 7, productName: 'Kit de Embrague Completo', qty: 10, price: 420.00, supplierId: 5 },
        ]
    },
];

// Derived stats
const LOW_STOCK_PRODUCTS = PRODUCTS.filter(p => p.stock <= p.minStock && p.status === 'active');
const TOTAL_INVENTORY_VALUE = PRODUCTS.reduce((sum, p) => sum + p.price * p.stock, 0);
const PENDING_REQUESTS = REQUESTS.filter(r => r.status === 'pending').length;
