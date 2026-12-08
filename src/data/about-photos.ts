// Photos live on Cloudinary (never in the repo). Crops are explicit so the layout is stable.
const CLD = 'https://res.cloudinary.com/nkbzi14a/image/upload';
export const ABOUT_PHOTOS = {
  shenzhen: `${CLD}/f_auto,q_auto,w_1440/stw/about-shenzhen.jpg`,
  dubai: `${CLD}/f_auto,q_auto,w_840/stw/about-burj-khalifa-2025-08-14.jpg`,
  academy: `${CLD}/c_crop,x_60,y_20,w_1320,h_880/f_auto,q_auto,w_1320/stw/about-scratch-dj-academy.jpg`,
};
