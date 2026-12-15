import type { TemplateField } from '@/data/templates';

export interface EditorSubsectionGroup {
  id: string;
  title: { id: string; en: string };
  fieldIds: string[];
  slideIndex?: number;
}

export interface EditorPageGroup {
  id: string;
  pageNumber: number;
  title: { id: string; en: string };
  shortTitle: { id: string; en: string };
  subsections: EditorSubsectionGroup[];
}

const SAKURA_PAGES: EditorPageGroup[] = [
  {
    id: 'intro',
    pageNumber: 1,
    title: { id: 'Page 1: Pembuka Kotak Kado', en: 'Page 1: Gift Box Intro' },
    shortTitle: { id: 'Page 1', en: 'Page 1' },
    subsections: [
      {
        id: 'sakura-intro-main',
        title: { id: 'Nama & Pesan Pembuka', en: 'Names & Opening Note' },
        fieldIds: ['recipient_name', 'from_name', 'opening_message'],
      },
    ],
  },
  {
    id: 'menu',
    pageNumber: 2,
    title: { id: 'Page 2: Menu Pilihan Hadiah', en: 'Page 2: Gift Hub Menu' },
    shortTitle: { id: 'Page 2', en: 'Page 2' },
    subsections: [
      {
        id: 'sakura-menu-icons',
        title: { id: 'Ikon 4 Kartu Menu', en: '4 Menu Card Icons' },
        fieldIds: ['menu_icon_1', 'menu_icon_2', 'menu_icon_3', 'menu_icon_4'],
      },
    ],
  },
  {
    id: 'memories',
    pageNumber: 3,
    title: { id: 'Page 3: Kolase Kenangan', en: 'Page 3: Photo Memories' },
    shortTitle: { id: 'Page 3', en: 'Page 3' },
    subsections: [
      {
        id: 'sakura-memories-photos',
        title: { id: '8 Foto Polaroid', en: '8 Polaroid Photos' },
        fieldIds: [
          'memory_photo_1',
          'memory_photo_2',
          'memory_photo_3',
          'memory_photo_4',
          'memory_photo_5',
          'memory_photo_6',
          'memory_photo_7',
          'memory_photo_8',
        ],
      },
      {
        id: 'sakura-memories-caption',
        title: { id: 'Keterangan Kolase', en: 'Collage Caption' },
        fieldIds: ['memories_caption'],
      },
    ],
  },
  {
    id: 'bucket',
    pageNumber: 4,
    title: { id: 'Page 4: Buket Cinta', en: 'Page 4: Love Bouquet' },
    shortTitle: { id: 'Page 4', en: 'Page 4' },
    subsections: [
      {
        id: 'sakura-bucket-center',
        title: { id: 'Foto Buket Tengah', en: 'Center Bouquet Image' },
        fieldIds: ['bucket_flower'],
      },
      {
        id: 'sakura-bucket-msgs',
        title: { id: '8 Balon Ucapan', en: '8 Message Bubbles' },
        fieldIds: [
          'love_msg_1',
          'love_msg_2',
          'love_msg_3',
          'love_msg_4',
          'love_msg_5',
          'love_msg_6',
          'love_msg_7',
          'love_msg_8',
        ],
      },
    ],
  },
  {
    id: 'slides',
    pageNumber: 5,
    title: { id: 'Page 5: Cerita Slide', en: 'Page 5: Story Slides' },
    shortTitle: { id: 'Page 5', en: 'Page 5' },
    subsections: [
      {
        id: 'sakura-slide-1',
        title: { id: 'Slide Cerita 1', en: 'Story Slide 1' },
        fieldIds: ['slide_1_photo', 'slide_1_text'],
        slideIndex: 0,
      },
      {
        id: 'sakura-slide-2',
        title: { id: 'Slide Cerita 2', en: 'Story Slide 2' },
        fieldIds: ['slide_2_photo', 'slide_2_text'],
        slideIndex: 1,
      },
      {
        id: 'sakura-slide-3',
        title: { id: 'Slide Cerita 3', en: 'Story Slide 3' },
        fieldIds: ['slide_3_photo', 'slide_3_text'],
        slideIndex: 2,
      },
    ],
  },
  {
    id: 'song',
    pageNumber: 6,
    title: { id: 'Page 6: Pemutar Lagu', en: 'Page 6: Music Player' },
    shortTitle: { id: 'Page 6', en: 'Page 6' },
    subsections: [
      {
        id: 'sakura-song-media',
        title: { id: 'Judul & File Audio', en: 'Song Title & Audio File' },
        fieldIds: ['song_title', 'song'],
      },
    ],
  },
];

const STARLIGHT_PAGES: EditorPageGroup[] = [
  {
    id: 'intro',
    pageNumber: 1,
    title: { id: 'Page 1: Hitung Mundur Pembuka', en: 'Page 1: Opening Countdown' },
    shortTitle: { id: 'Page 1', en: 'Page 1' },
    subsections: [
      {
        id: 'sl-intro-main',
        title: { id: 'Teks Layar Pembuka', en: 'Countdown Screen Copy' },
        fieldIds: ['intro_text'],
      },
    ],
  },
  {
    id: 'music',
    pageNumber: 2,
    title: { id: 'Page 2: Sambutan & Musik', en: 'Page 2: Greeting & Music' },
    shortTitle: { id: 'Page 2', en: 'Page 2' },
    subsections: [
      {
        id: 'sl-music-greeting',
        title: { id: 'Sapaan Penerima & Pengirim', en: 'Recipient & Sender Greeting' },
        fieldIds: ['recipient_name', 'opening_subtitle', 'sender_name'],
      },
      {
        id: 'sl-music-track',
        title: { id: 'Lagu Pengiring', en: 'Background Audio' },
        fieldIds: ['song'],
      },
    ],
  },
  {
    id: 'journey',
    pageNumber: 3,
    title: { id: 'Page 3: Our Journey (Polaroid)', en: 'Page 3: Our Journey (Polaroids)' },
    shortTitle: { id: 'Page 3', en: 'Page 3' },
    subsections: [
      {
        id: 'sl-polaroid-1-4',
        title: { id: 'Kartu Polaroid 1-4', en: 'Polaroid Cards 1-4' },
        fieldIds: [
          'photo_1',
          'photo_1_msg',
          'photo_2',
          'photo_2_msg',
          'photo_3',
          'photo_3_msg',
          'photo_4',
          'photo_4_msg',
        ],
      },
      {
        id: 'sl-polaroid-5-8',
        title: { id: 'Kartu Polaroid 5-8', en: 'Polaroid Cards 5-8' },
        fieldIds: [
          'photo_5',
          'photo_5_msg',
          'photo_6',
          'photo_6_msg',
          'photo_7',
          'photo_7_msg',
          'photo_8',
          'photo_8_msg',
        ],
      },
    ],
  },
  {
    id: 'wishes',
    pageNumber: 4,
    title: { id: 'Page 4: 10 Pesan Harapan', en: 'Page 4: 10 Starry Wishes' },
    shortTitle: { id: 'Page 4', en: 'Page 4' },
    subsections: [
      {
        id: 'sl-wishes-1-5',
        title: { id: 'Harapan 1-5', en: 'Wishes 1-5' },
        fieldIds: ['wish_1', 'wish_2', 'wish_3', 'wish_4', 'wish_5'],
      },
      {
        id: 'sl-wishes-6-10',
        title: { id: 'Harapan 6-10', en: 'Wishes 6-10' },
        fieldIds: ['wish_6', 'wish_7', 'wish_8', 'wish_9', 'wish_10'],
      },
    ],
  },
  {
    id: 'finale',
    pageNumber: 5,
    title: { id: 'Page 5: Puncak Perayaan', en: 'Page 5: Grand Finale' },
    shortTitle: { id: 'Page 5', en: 'Page 5' },
    subsections: [
      {
        id: 'sl-finale-main',
        title: { id: 'Judul & Kutipan Penutup', en: 'Finale Headline & Closing Quote' },
        fieldIds: ['finale_title', 'finale_quote'],
      },
    ],
  },
];

export function getTemplateEditorPages(
  templateId: string,
  fields: TemplateField[]
): EditorPageGroup[] {
  if (templateId === 'sakura-gift') return SAKURA_PAGES;
  if (templateId === 'starlight-celebration') return STARLIGHT_PAGES;

  return [
    {
      id: 'main',
      pageNumber: 1,
      title: { id: 'Page 1: Konten Utama', en: 'Page 1: Main Content' },
      shortTitle: { id: 'Page 1', en: 'Page 1' },
      subsections: [
        {
          id: 'default-main',
          title: { id: 'Semua Kolom', en: 'All Fields' },
          fieldIds: fields.map((f) => f.id),
        },
      ],
    },
  ];
}
