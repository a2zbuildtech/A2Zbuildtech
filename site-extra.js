/* FILE: site-extra.js  (GitHub par isi naam se upload karein)
   Public website ke liye aapki apni jaankari. Yahan sirf ASLI cheezein likhein - jo yahan nahi hai wo website par dikhegi hi nahi.
   Fayda: phone dene par website par neeche "Call" aur "WhatsApp" ke floating button apne-aap aa jaate hain.

   phone     : aapka business number, jaise '9876543210' (10 ank, bina +91 ke)
   whatsapp  : WhatsApp wala number (khali chhodein to phone hi use hoga)
   reviews   : asli customer ki raay (unki ijazat se). Jaise:
               { name: 'Ramesh Verma', place: 'Maihar', text: 'Kaam samay par aur saaf hua.' }
   gallery   : asli kaam ki photo. Photo ko web/gallery/ folder me daalein (jpg, kam size, 200 KB ke aas-paas), fir:
               { src: 'gallery/boundary-wall.jpg', cap: 'Boundary wall, Maihar' }
   Galat / jhooti raay ya photo kabhi na daalein. */
window.A2Z_SITE = {
  phone: '',
  whatsapp: '',
  reviews: [],
  gallery: []
};
