// Add the verified phone, booking fee, UPI ID and account name for each service.
// Keep an entry empty until its details have been confirmed.
export const services = [
  {
    id: 'fabrication',
    name: 'Fabrication & Welding',
    description: 'All types of welding and fabrication for gates, grills, railings, sheds and repairs for homes and offices.',
    image: '/images/fabrication.jpg',
    phone: '+918217586157',
    bookingFee: 149,
    upiId: '8217586157-2@ybl',
    upiName: 'Mohammad Gouse Peer Basha',
  },
  {
    id: 'electrical',
    name: 'Electrical Services',
    description: 'Electrical wiring, fittings, repairs and installations for homes, shops, offices and industrial spaces.',
    image: '/images/electrical.jpg',
    phone: ' +91 9880134676',
    bookingFee: 149,
    upiId: 'imtiyaz.intu.k@ybl',
    upiName: 'Imtiyaz K',
  },
  {
    id: 'technology',
    name: 'Tech & Online Solutions',
    description: 'Mobile and computer repair, data recovery, online help and tech consultancy.',
    image: '/images/technology.jpg',
    phone: '+91 7483198580',
    bookingFee: 149,
    upiId: 'masalaoats69@axl',
    upiName: 'K Mohammed Thoukeer',
  },
];

// Add verified shop details here. Booking requires its own complete payment configuration.
export const electricalShop = {
  id: 'shop',
  name: 'M.H. Electricals',
  image: '/images/mh-electricals.jpg',
  address: {
    en: 'Opp. Old KEB, Beside Vegetable Market, Hosapete – 583201.',
    hi: 'पुराने KEB के सामने, सब्ज़ी मंडी के पास, होसपेटे – 583201।',
    kn: 'ಹಳೆಯ KEB ಎದುರು, ತರಕಾರಿ ಮಾರುಕಟ್ಟೆ ಪಕ್ಕದಲ್ಲಿ, ಹೊಸಪೇಟೆ – 583201.',
  },
  hours: '',
  phone: '+91 9535194779',
  bookingFee: null,
  upiId: '',
  upiName: '',
};
