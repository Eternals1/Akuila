import { Language, LocalizedString } from '../types';

export const translations: Record<string, LocalizedString> = {
  // Navigation
  'nav.home': { id: 'Beranda', en: 'Home' },
  'nav.catalog': { id: 'Katalog', en: 'Catalog' },
  'nav.dashboard': { id: 'Dasbor', en: 'Dashboard' },
  'nav.login': { id: 'Masuk', en: 'Login' },
  'nav.register': { id: 'Daftar', en: 'Register' },
  'nav.logout': { id: 'Keluar', en: 'Logout' },

  // Auth
  'auth.login.title': { id: 'Masuk ke Akun Anda', en: 'Sign In to Your Account' },
  'auth.login.email': { id: 'Alamat Email', en: 'Email Address' },
  'auth.login.password': { id: 'Kata Sandi', en: 'Password' },
  'auth.login.submit': { id: 'Masuk', en: 'Sign In' },
  'auth.login.noAccount': { id: 'Belum punya akun?', en: "Don't have an account?" },
  'auth.login.forgotPassword': { id: 'Lupa kata sandi?', en: 'Forgot password?' },
  'auth.register.title': { id: 'Buat Akun Baru', en: 'Create New Account' },
  'auth.register.name': { id: 'Nama Lengkap', en: 'Full Name' },
  'auth.register.confirmPassword': { id: 'Konfirmasi Kata Sandi', en: 'Confirm Password' },
  'auth.register.submit': { id: 'Daftar Sekarang', en: 'Register Now' },
  'auth.register.hasAccount': { id: 'Sudah punya akun?', en: 'Already have an account?' },
  'auth.forgot.title': { id: 'Lupa Kata Sandi', en: 'Forgot Password' },
  'auth.forgot.description': { id: 'Masukkan email Anda dan kami akan mengirimkan tautan untuk mereset kata sandi.', en: "Enter your email and we'll send you a link to reset your password." },
  'auth.forgot.submit': { id: 'Kirim Tautan Reset', en: 'Send Reset Link' },
  'auth.forgot.success': { id: 'Tautan reset telah dikirim ke email Anda!', en: 'Reset link has been sent to your email!' },
  'auth.forgot.backToLogin': { id: 'Kembali ke halaman masuk', en: 'Back to login' },

  // Landing
  'landing.hero.title': { id: 'Hadiah digital personal dengan foto, musik, dan QR.', en: 'Personal digital gifts with photos, music, and QR.' },
  'landing.hero.subtitle': { id: 'Pilih template sesuai momen Anda, edit foto, pesan, serta lagu dalam hitungan menit.', en: 'Choose a template for your special moment, edit photos, messages, and music in minutes.' },
  'landing.hero.cta': { id: 'Make Your Surprise', en: 'Make Your Surprise' },
  'landing.hero.explore': { id: 'Lihat Daftar Harga', en: 'View Pricing' },

  // Catalog
  'catalog.title': { id: 'Katalog Template', en: 'Template Catalog' },
  'catalog.subtitle': { id: 'Pilih template untuk momen spesial Anda — semua dalam satu harga transparan Rp 38.000', en: 'Pick a template for your special moment — one transparent Rp 38,000 flat price' },
  'catalog.all': { id: 'Semua', en: 'All' },
  'catalog.wedding': { id: 'Pernikahan', en: 'Wedding' },
  'catalog.greeting': { id: 'Kartu Ucapan', en: 'Greeting Card' },
  'catalog.gift': { id: 'Hadiah', en: 'Gift' },
  'catalog.search': { id: 'Cari template...', en: 'Search templates...' },
  'catalog.choose': { id: 'Pilih Template', en: 'Choose Template' },
  'catalog.preview': { id: 'Pratinjau', en: 'Preview' },

  // Customize
  'customize.title': { id: 'Kustomisasi', en: 'Customize' },
  'customize.subtitle': { id: 'Sesuaikan template sesuai keinginan Anda', en: 'Personalize the template to your liking' },
  'customize.uploadPhoto': { id: 'Unggah Foto', en: 'Upload Photo' },
  'customize.dragDrop': { id: 'Seret & lepas atau klik untuk mengunggah', en: 'Drag & drop or click to upload' },
  'customize.chooseAudio': { id: 'Pilih Lagu', en: 'Choose Song' },
  'customize.colorScheme': { id: 'Skema Warna', en: 'Color Scheme' },
  'customize.font': { id: 'Jenis Huruf', en: 'Font' },
  'customize.next': { id: 'Lanjutkan', en: 'Continue' },
  'customize.back': { id: 'Kembali', en: 'Back' },
  'customize.preview': { id: 'Pratinjau', en: 'Preview' },

  // Personalize
  'personalize.title': { id: 'Personalisasi', en: 'Personalization' },
  'personalize.urlSlug': { id: 'Tautan Kustom', en: 'Custom Link' },
  'personalize.urlPlaceholder': { id: 'nama-unik-anda', en: 'your-unique-name' },
  'personalize.urlAvailable': { id: 'Tautan tersedia!', en: 'Link is available!' },
  'personalize.urlTaken': { id: 'Tautan sudah digunakan', en: 'Link is already taken' },
  'personalize.qrCode': { id: 'QR Code', en: 'QR Code' },
  'personalize.qrShape': { id: 'Bentuk QR', en: 'QR Shape' },
  'personalize.qrColor': { id: 'Warna QR', en: 'QR Color' },
  'personalize.download': { id: 'Unduh QR Code', en: 'Download QR Code' },

  // Preview
  'preview.title': { id: 'Pratinjau Langsung', en: 'Live Preview' },
  'preview.desktop': { id: 'Desktop', en: 'Desktop' },
  'preview.tablet': { id: 'Tablet', en: 'Tablet' },
  'preview.mobile': { id: 'Mobile', en: 'Mobile' },
  'preview.edit': { id: 'Edit', en: 'Edit' },
  'preview.proceed': { id: 'Lanjut ke Pembayaran', en: 'Proceed to Payment' },

  // Payment
  'payment.title': { id: 'Pembayaran', en: 'Payment' },
  'payment.orderSummary': { id: 'Ringkasan Pesanan', en: 'Order Summary' },
  'payment.method': { id: 'Metode Pembayaran', en: 'Payment Method' },
  'payment.qris': { id: 'QRIS', en: 'QRIS' },
  'payment.bankTransfer': { id: 'Transfer Bank', en: 'Bank Transfer' },
  'payment.ewallet': { id: 'E-Wallet', en: 'E-Wallet' },
  'payment.creditCard': { id: 'Kartu Kredit', en: 'Credit Card' },
  'payment.pay': { id: 'Bayar Sekarang', en: 'Pay Now' },
  'payment.processing': { id: 'Memproses...', en: 'Processing...' },
  'payment.total': { id: 'Total', en: 'Total' },
  'payment.expires': { id: 'Batas waktu pembayaran', en: 'Payment expires in' },

  // Success
  'success.title': { id: 'Pembayaran Berhasil!', en: 'Payment Successful!' },
  'success.subtitle': { id: 'Website Anda telah dipublikasikan dan siap dibagikan', en: 'Your website has been published and is ready to share' },
  'success.yourLink': { id: 'Tautan Website Anda', en: 'Your Website Link' },
  'success.copyLink': { id: 'Salin Tautan', en: 'Copy Link' },
  'success.copied': { id: 'Tersalin!', en: 'Copied!' },
  'success.downloadQR': { id: 'Unduh QR Code', en: 'Download QR Code' },
  'success.share': { id: 'Bagikan', en: 'Share' },
  'success.dashboard': { id: 'Ke Dasbor', en: 'Go to Dashboard' },

  // Dashboard
  'dashboard.title': { id: 'Dasbor Saya', en: 'My Dashboard' },
  'dashboard.createNew': { id: 'Buat Baru', en: 'Create New' },
  'dashboard.mySites': { id: 'Website Saya', en: 'My Websites' },
  'dashboard.noSites': { id: 'Anda belum membuat website. Mulai sekarang!', en: "You haven't created any websites yet. Start now!" },
  'dashboard.views': { id: 'Dilihat', en: 'Views' },
  'dashboard.status.draft': { id: 'Draf', en: 'Draft' },
  'dashboard.status.pending': { id: 'Menunggu Pembayaran', en: 'Pending Payment' },
  'dashboard.status.published': { id: 'Terpublikasi', en: 'Published' },
  'dashboard.actions.edit': { id: 'Edit', en: 'Edit' },
  'dashboard.actions.preview': { id: 'Pratinjau', en: 'Preview' },
  'dashboard.actions.share': { id: 'Bagikan', en: 'Share' },
  'dashboard.actions.delete': { id: 'Hapus', en: 'Delete' },

  // Common
  'common.loading': { id: 'Memuat...', en: 'Loading...' },
  'common.save': { id: 'Simpan', en: 'Save' },
  'common.cancel': { id: 'Batal', en: 'Cancel' },
  'common.delete': { id: 'Hapus', en: 'Delete' },
  'common.confirm': { id: 'Konfirmasi', en: 'Confirm' },
  'common.or': { id: 'atau', en: 'or' },

  // Pricing (Flat Uniform Price)
  'pricing.title': { id: 'Satu Harga untuk Semua Template', en: 'One Price for Every Template' },
  'pricing.subtitle': { id: 'Rp 38.000 per template — sekali bayar, seluruh fitur aktif', en: 'Rp 38,000 per template — one-time payment, all features unlocked' },
  'pricing.flat.price': { id: 'Rp 38.000', en: 'Rp 38,000' },
};

export const getTranslation = (key: string, lang: Language): string => {
  if (translations[key]) {
    return translations[key][lang] || key;
  }
  return key;
};

export const t = (key: string, lang: Language = 'en'): string => {
  return getTranslation(key, lang);
};
