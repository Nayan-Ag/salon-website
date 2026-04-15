export interface SalonConfig {
    features: {
      showThreeJS: boolean;
      showTestimonials: boolean;
      showGallery: boolean;
    };
    contact: {
      whatsappNumber: string;
      whatsappMessage: string;
      bookingEmail: string;
    };
    footer: {
      copyrightName: string;
      email: string;
      phone: string;
    };
    mapUrl: string;
    content: {
      nav: { logoText: string; btnText: string };
      hero: { title: string; subtitle: string; mainCta: string; subCta: string; since: string };
      trustBar: Array<{ metric: string; label: string }>;
      modelLooks: Array<{ gender: string; title: string; image: string; desc: string }>;
      services: {
        Women: Array<{
          subCategory: string;
          items: Array<{ name: string; price: string; description: string }>;
        }>;
        Men: Array<{
          subCategory: string;
          items: Array<{ name: string; price: string; description: string }>;
        }>;
      };
      gallery: string[];
      testimonials: Array<{ name: string; role: string; text: string }>;
    };
  }