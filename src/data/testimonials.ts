/**
 * Client testimonials. Add only genuine, attributable quotes with the
 * client's permission. The testimonials section is hidden while empty.
 */
export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export const testimonials: Testimonial[] = [];
