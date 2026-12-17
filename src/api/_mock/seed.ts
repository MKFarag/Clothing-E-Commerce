import {
  DiscountType,
  NotificationType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../../constants';
import type {
  Category,
  EmailLog,
  Notification,
  Offer,
  Order,
  Product,
  User,
} from '../../types';
import { formatPrice, toArabicDigits } from '../../utils/format';

export interface StoredUser extends User {
  password: string;
}

function daysFromNowIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function createSeedUsers(): StoredUser[] {
  return [
    {
      id: 'user-admin',
      name: 'مدير النظام',
      email: 'admin@demo.com',
      phone: '01000000001',
      role: UserRole.ADMIN,
      password: 'Demo@123',
    },
    {
      id: 'user-owner',
      name: 'سلمى محمود',
      email: 'owner@demo.com',
      phone: '01000000002',
      role: UserRole.OWNER,
      password: 'Demo@123',
    },
    {
      id: 'user-customer',
      name: 'مريم أحمد',
      email: 'customer@demo.com',
      phone: '01012345678',
      role: UserRole.CUSTOMER,
      password: 'Demo@123',
    },
    {
      id: 'user-hana',
      name: 'هنا طارق',
      email: 'hana@example.com',
      phone: '01123456789',
      role: UserRole.CUSTOMER,
      password: 'Demo@123',
    },
  ];
}

export function createSeedCategories(): Category[] {
  return [
    {
      id: 'cat-hoodies',
      name: 'هودي وسويت شيرت',
      slug: 'hoodies-sweatshirts',
      description: 'قطع دافئة ومريحة بقصات واسعة مناسبة للجامعة والخروجات اليومية.',
    },
    {
      id: 'cat-jeans',
      name: 'بناطيل وجينز',
      slug: 'pants-jeans',
      description: 'جينز وبناطيل قطنية بخصر مريح وتفاصيل عصرية.',
    },
    {
      id: 'cat-tops',
      name: 'توبات',
      slug: 'tops',
      description: 'توبات وتيشيرتات قطنية خفيفة تناسب كل تنسيقات الكاجوال.',
    },
    {
      id: 'cat-dresses',
      name: 'فساتين',
      slug: 'dresses',
      description: 'فساتين كاجوال ناعمة بأقمشة عملية وألوان هادية.',
    },
    {
      id: 'cat-accessories',
      name: 'إكسسوارات',
      slug: 'accessories',
      description: 'شنط يومية وإكسسوارات شعر تكمل إطلالتك البسيطة.',
    },
  ];
}

export function createSeedProducts(): Product[] {
  return [
    {
      id: 'prod-1',
      name: 'هودي أوفر سايز',
      description:
        'هودي قطن ناعم بقصة أوفر سايز مريحة، مناسب للجامعة والأيام الباردة مع جيب أمامي واسع.',
      categoryId: 'cat-hoodies',
      price: 850,
      images: [
        'هودي أوفر سايز — أمامي',
        'هودي أوفر سايز — تفصيلة القماش',
        'هودي أوفر سايز — إطلالة جانبية',
      ],
      variants: [
        { size: 'S', color: 'كريمي', stock: 8 },
        { size: 'M', color: 'كريمي', stock: 12 },
        { size: 'L', color: 'وردي هادي', stock: 6 },
        { size: 'M', color: 'أسود', stock: 9 },
      ],
      isActive: true,
    },
    {
      id: 'prod-2',
      name: 'سويت شيرت بياقة دائرية',
      description:
        'سويت شيرت خفيف الوزن بياقة دائرية وتطريز بسيط، سهل التنسيق مع الجينز أو البنطلون القماش.',
      categoryId: 'cat-hoodies',
      price: 620,
      images: [
        'سويت شيرت بياقة دائرية — أمامي',
        'سويت شيرت بياقة دائرية — خلفي',
        'سويت شيرت بياقة دائرية — قريب',
      ],
      variants: [
        { size: 'S', color: 'بيج', stock: 10 },
        { size: 'M', color: 'بيج', stock: 7 },
        { size: 'L', color: 'رمادي فاتح', stock: 5 },
      ],
      isActive: true,
    },
    {
      id: 'prod-3',
      name: 'هودي بسحاب خفيف',
      description:
        'هودي بسحاب أمامي عملي وخامة قطنية متوسطة السماكة تناسب الأجواء المتقلبة.',
      categoryId: 'cat-hoodies',
      price: 780,
      images: [
        'هودي بسحاب خفيف — مفتوح',
        'هودي بسحاب خفيف — مغلق',
      ],
      variants: [
        { size: 'M', color: 'زيتوني', stock: 6 },
        { size: 'L', color: 'زيتوني', stock: 4 },
        { size: 'M', color: 'كريمي', stock: 8 },
      ],
      isActive: true,
    },
    {
      id: 'prod-4',
      name: 'جينز واسع',
      description:
        'بنطلون جينز بقصة واسعة وخصر مرتفع يمنحك راحة وحركة سهلة طوال اليوم.',
      categoryId: 'cat-jeans',
      price: 650,
      images: [
        'جينز واسع — إطلالة كاملة',
        'جينز واسع — تفصيلة الخصر',
        'جينز واسع — قماش الدنيم',
      ],
      variants: [
        { size: '36', color: 'أزرق فاتح', stock: 9 },
        { size: '38', color: 'أزرق فاتح', stock: 11 },
        { size: '40', color: 'أزرق ثلجي', stock: 7 },
        { size: '42', color: 'أزرق ثلجي', stock: 4 },
      ],
      isActive: true,
    },
    {
      id: 'prod-5',
      name: 'بنطلون كارجو قطن',
      description:
        'بنطلون كارجو بجيوب جانبية عملية وقصة مستقيمة تناسب الخروجات السريعة.',
      categoryId: 'cat-jeans',
      price: 590,
      images: [
        'بنطلون كارجو قطن — أمامي',
        'بنطلون كارجو قطن — الجيوب الجانبية',
        'بنطلون كارجو قطن — خلفي',
      ],
      variants: [
        { size: '36', color: 'بيج رملي', stock: 6 },
        { size: '38', color: 'بيج رملي', stock: 8 },
        { size: '40', color: 'زيتوني', stock: 5 },
      ],
      isActive: true,
    },
    {
      id: 'prod-6',
      name: 'بنطلون قماش مريح',
      description:
        'بنطلون قماش ناعم بخصر مطاطي وأرجل واسعة مثالي للارتداء اليومي والمحاضرات.',
      categoryId: 'cat-jeans',
      price: 540,
      images: [
        'بنطلون قماش مريح — أمامي',
        'بنطلون قماش مريح — تفصيلة الخصر',
      ],
      variants: [
        { size: '36', color: 'أسود', stock: 10 },
        { size: '38', color: 'أسود', stock: 9 },
        { size: '40', color: 'بني دافئ', stock: 6 },
      ],
      isActive: true,
    },
    {
      id: 'prod-7',
      name: 'توب كروب قطن',
      description:
        'توب كروب أساسي من القطن الصافي بملمس ناعم وقصة أنيقة تحت الجاكيت أو بمفرده.',
      categoryId: 'cat-tops',
      price: 280,
      images: [
        'توب كروب قطن — أمامي',
        'توب كروب قطن — تفصيلة الياقة',
      ],
      variants: [
        { size: 'S', color: 'أبيض', stock: 15 },
        { size: 'M', color: 'وردي هادي', stock: 12 },
        { size: 'L', color: 'أسود', stock: 10 },
      ],
      isActive: true,
    },
    {
      id: 'prod-8',
      name: 'بلوزة قطنية بأزرار',
      description:
        'بلوزة صيفية باردة بأزرار أمامية وأكمام مريحة تمنحك مظهراً مرتباً ببساطة.',
      categoryId: 'cat-tops',
      price: 460,
      images: [
        'بلوزة قطنية بأزرار — أمامي',
        'بلوزة قطنية بأزرار — تفصيلة الأزرار',
        'بلوزة قطنية بأزرار — إطلالة كاملة',
      ],
      variants: [
        { size: 'S', color: 'أبيض كريمي', stock: 7 },
        { size: 'M', color: 'أبيض كريمي', stock: 10 },
        { size: 'L', color: 'أزرق سماوي', stock: 6 },
      ],
      isActive: true,
    },
    {
      id: 'prod-9',
      name: 'تيشيرت أوفر سايز سادة',
      description:
        'تيشيرت قطن مصري عالي الجودة بقصة أوفر سايز وأكتاف منسدلة لراحة طوال اليوم.',
      categoryId: 'cat-tops',
      price: 340,
      images: [
        'تيشيرت أوفر سايز — أمامي',
        'تيشيرت أوفر سايز — خلفي',
        'تيشيرت أوفر سايز — نسيج القطن',
      ],
      variants: [
        { size: 'S', color: 'كريمي', stock: 14 },
        { size: 'M', color: 'كريمي', stock: 11 },
        { size: 'L', color: 'رمادي فحمي', stock: 8 },
      ],
      isActive: true,
    },
    {
      id: 'prod-10',
      name: 'فستان ميدي كتان',
      description:
        'فستان ميدي بقصة انسيابية من مزيج الكتان والقطن البارد مناسب لخروجات النهار.',
      categoryId: 'cat-dresses',
      price: 890,
      images: [
        'فستان ميدي كتان — إطلالة أمامية',
        'فستان ميدي كتان — إطلالة جانبية',
        'فستان ميدي كتان — تفصيلة الكتف',
        'فستان ميدي كتان — نسيج الكتان',
      ],
      variants: [
        { size: 'S', color: 'بيج', stock: 6 },
        { size: 'M', color: 'بيج', stock: 8 },
        { size: 'L', color: 'وردي هادي', stock: 5 },
      ],
      isActive: true,
    },
    {
      id: 'prod-11',
      name: 'فستان قميص كاجوال',
      description:
        'فستان بتصميم القميص الطويل مع حزام خصر اختياري وجيوب جانبية عملية.',
      categoryId: 'cat-dresses',
      price: 820,
      images: [
        'فستان قميص كاجوال — أمامي',
        'فستان قميص كاجوال — بالحزام',
        'فستان قميص كاجوال — تفصيلة الكم',
      ],
      variants: [
        { size: 'S', color: 'أزرق فاتح', stock: 5 },
        { size: 'M', color: 'أزرق فاتح', stock: 9 },
        { size: 'L', color: 'أبيض', stock: 4 },
      ],
      isActive: true,
    },
    {
      id: 'prod-12',
      name: 'فستان صيفي برباط خصر',
      description:
        'فستان خفيف بأكمام قصيرة ورباط خصر يبرز البساطة والنعومة في كل تفصيلة.',
      categoryId: 'cat-dresses',
      price: 760,
      images: [
        'فستان صيفي برباط خصر — أمامي',
        'فستان صيفي برباط خصر — خلفي',
        'فستان صيفي برباط خصر — تفصيلة الخصر',
      ],
      variants: [
        { size: 'S', color: 'زيتوني', stock: 6 },
        { size: 'M', color: 'كريمي', stock: 7 },
        { size: 'L', color: 'كريمي', stock: 5 },
      ],
      isActive: true,
    },
    {
      id: 'prod-13',
      name: 'شنطة كتف صغيرة',
      description:
        'شنطة كتف بتصميم مينيمال ومقاس مناسب للموبايل والمحفظة مع حزام قابل للتعديل.',
      categoryId: 'cat-accessories',
      price: 390,
      images: [
        'شنطة كتف صغيرة — أمامي',
        'شنطة كتف صغيرة — من الداخل',
        'شنطة كتف صغيرة — مع الإطلالة',
      ],
      variants: [
        { size: 'مقاس موحد', color: 'بيج', stock: 12 },
        { size: 'مقاس موحد', color: 'أسود', stock: 10 },
        { size: 'مقاس موحد', color: 'وردي هادي', stock: 7 },
      ],
      isActive: true,
    },
    {
      id: 'prod-14',
      name: 'طقم مشابك وتوك شعر',
      description:
        'طقم من أربع قطع مشابك وتوك شعر بألوان دافئة متناسقة للاستخدام اليومي.',
      categoryId: 'cat-accessories',
      price: 160,
      images: [
        'طقم مشابك شعر — المجموعة كاملة',
        'طقم مشابك شعر — تفصيلة الخامة',
      ],
      variants: [
        { size: 'مقاس موحد', color: 'عاجي', stock: 18 },
        { size: 'مقاس موحد', color: 'بني دافئ', stock: 14 },
      ],
      isActive: true,
    },
  ];
}

export function createSeedOffers(): Offer[] {
  return [
    {
      id: 'offer-1',
      title: 'خصم ٢٠٪ على الجينز والفساتين',
      discountType: DiscountType.PERCENT,
      value: 20,
      startDate: daysFromNowIso(-7),
      endDate: daysFromNowIso(45),
      productIds: ['prod-4', 'prod-5', 'prod-10'],
    },
    {
      id: 'offer-2',
      title: 'خصم ١٠٠ ج.م على الهوديز المختارة',
      discountType: DiscountType.AMOUNT,
      value: 100,
      startDate: daysFromNowIso(-5),
      endDate: daysFromNowIso(30),
      productIds: ['prod-1', 'prod-3'],
    },
  ];
}

export function createSeedOrders(): Order[] {
  return [
    {
      id: 'ord-1',
      number: '1001',
      customerId: 'user-customer',
      items: [
        {
          productId: 'prod-7',
          productName: 'توب كروب قطن',
          size: 'S',
          color: 'أبيض',
          unitPrice: 280,
          effectiveUnitPrice: 280,
          quantity: 1,
          lineTotal: 280,
        },
        {
          productId: 'prod-13',
          productName: 'شنطة كتف صغيرة',
          size: 'مقاس موحد',
          color: 'بيج',
          unitPrice: 390,
          effectiveUnitPrice: 390,
          quantity: 1,
          lineTotal: 390,
        },
      ],
      subtotal: 670,
      discountTotal: 0,
      total: 670,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      paymentStatus: PaymentStatus.PAID,
      status: OrderStatus.DELIVERED,
      shippingAddress: {
        name: 'مريم أحمد',
        phone: '01012345678',
        governorate: 'القاهرة',
        city: 'مدينة نصر',
        address: '١٢ شارع مكرم عبيد، الدور الرابع',
      },
      shippingCompany: 'بوسطة',
      trackingNumber: 'BST-849201',
      createdAt: daysFromNowIso(-10),
    },
    {
      id: 'ord-2',
      number: '1002',
      customerId: 'user-customer',
      items: [
        {
          productId: 'prod-4',
          productName: 'جينز واسع',
          size: '38',
          color: 'أزرق فاتح',
          unitPrice: 650,
          effectiveUnitPrice: 520,
          quantity: 1,
          lineTotal: 520,
        },
      ],
      subtotal: 650,
      discountTotal: 130,
      total: 520,
      paymentMethod: PaymentMethod.INSTAPAY,
      paymentStatus: PaymentStatus.PAID,
      status: OrderStatus.SHIPPED,
      shippingAddress: {
        name: 'مريم أحمد',
        phone: '01012345678',
        governorate: 'القاهرة',
        city: 'مدينة نصر',
        address: '١٢ شارع مكرم عبيد، الدور الرابع',
      },
      shippingCompany: 'أرامكس',
      trackingNumber: 'ARX-551034',
      paymentProofName: 'instapay-receipt-1002.jpg',
      createdAt: daysFromNowIso(-5),
    },
    {
      id: 'ord-3',
      number: '1003',
      customerId: 'user-hana',
      items: [
        {
          productId: 'prod-1',
          productName: 'هودي أوفر سايز',
          size: 'M',
          color: 'كريمي',
          unitPrice: 850,
          effectiveUnitPrice: 750,
          quantity: 1,
          lineTotal: 750,
        },
        {
          productId: 'prod-14',
          productName: 'طقم مشابك وتوك شعر',
          size: 'مقاس موحد',
          color: 'عاجي',
          unitPrice: 160,
          effectiveUnitPrice: 160,
          quantity: 1,
          lineTotal: 160,
        },
      ],
      subtotal: 1010,
      discountTotal: 100,
      total: 910,
      paymentMethod: PaymentMethod.VODAFONE_CASH,
      paymentStatus: PaymentStatus.PAID,
      status: OrderStatus.PREPARING,
      shippingAddress: {
        name: 'هنا طارق',
        phone: '01123456789',
        governorate: 'الجيزة',
        city: 'الدقي',
        address: '٢٤ شارع مصدق، بجوار محطة المترو',
      },
      paymentProofName: 'vodafone-cash-1003.png',
      createdAt: daysFromNowIso(-3),
    },
    {
      id: 'ord-4',
      number: '1004',
      customerId: 'user-customer',
      items: [
        {
          productId: 'prod-10',
          productName: 'فستان ميدي كتان',
          size: 'M',
          color: 'بيج',
          unitPrice: 890,
          effectiveUnitPrice: 712,
          quantity: 1,
          lineTotal: 712,
        },
      ],
      subtotal: 890,
      discountTotal: 178,
      total: 712,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      paymentStatus: PaymentStatus.UNPAID,
      status: OrderStatus.CONFIRMED,
      shippingAddress: {
        name: 'مريم أحمد',
        phone: '01012345678',
        governorate: 'القاهرة',
        city: 'المعادي',
        address: '٧ شارع ٩، المعادي الجديدة',
      },
      createdAt: daysFromNowIso(-1),
    },
    {
      id: 'ord-5',
      number: '1005',
      customerId: 'user-hana',
      items: [
        {
          productId: 'prod-2',
          productName: 'سويت شيرت بياقة دائرية',
          size: 'S',
          color: 'بيج',
          unitPrice: 620,
          effectiveUnitPrice: 620,
          quantity: 1,
          lineTotal: 620,
        },
        {
          productId: 'prod-9',
          productName: 'تيشيرت أوفر سايز سادة',
          size: 'S',
          color: 'كريمي',
          unitPrice: 340,
          effectiveUnitPrice: 340,
          quantity: 2,
          lineTotal: 680,
        },
      ],
      subtotal: 1300,
      discountTotal: 0,
      total: 1300,
      paymentMethod: PaymentMethod.INSTAPAY,
      paymentStatus: PaymentStatus.AWAITING_VERIFICATION,
      status: OrderStatus.PENDING,
      shippingAddress: {
        name: 'هنا طارق',
        phone: '01123456789',
        governorate: 'الإسكندرية',
        city: 'سموحة',
        address: '١٨ شارع فوزي معاذ، الدور السادس',
      },
      paymentProofName: 'instapay-1005.jpg',
      createdAt: daysFromNowIso(0),
    },
  ];
}

export function createSeedNotifications(): Notification[] {
  return [
    {
      id: 'notif-1',
      type: NotificationType.NEW_ORDER,
      message: `طلب جديد #${toArabicDigits('1004')} بقيمة ${formatPrice(712)}`,
      orderId: 'ord-4',
      isRead: true,
      createdAt: daysFromNowIso(-1),
    },
    {
      id: 'notif-2',
      type: NotificationType.NEW_ORDER,
      message: `طلب جديد #${toArabicDigits('1005')} بقيمة ${formatPrice(1300)}`,
      orderId: 'ord-5',
      isRead: false,
      createdAt: daysFromNowIso(0),
    },
  ];
}

export function createSeedEmailLogs(): EmailLog[] {
  return [
    {
      id: 'email-1',
      to: 'owner@demo.com',
      subject: 'طلب جديد #1005',
      body: `تم استلام طلب جديد رقم #${toArabicDigits('1005')} من هنا طارق بقيمة ${formatPrice(1300)} (بدون رسوم الشحن).`,
      createdAt: daysFromNowIso(0),
    },
  ];
}
