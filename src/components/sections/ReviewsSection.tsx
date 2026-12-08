import { Star } from 'lucide-react';

const reviews = [
  {
    name: 'Sarah Mitchell',
    role: 'CEO, TechStart Inc.',
    initials: 'SM',
    rating: 5,
    review: 'Atherin transformed our online presence. The VPS performance is incredible, and their support team is always there when we need them.',
  },
  {
    name: 'James Rodriguez',
    role: 'Lead Developer, DevFlow',
    initials: 'JR',
    rating: 5,
    review: 'Best hosting experience I\'ve had in 15 years. The deployment process is seamless and the uptime has been flawless.',
  },
  {
    name: 'Emily Chen',
    role: 'Founder, Bloom Studio',
    initials: 'EC',
    rating: 5,
    review: 'The web development team at Atherin built our e-commerce platform perfectly. Clean code, fast delivery, and ongoing support.',
  },
  {
    name: 'Michael Thompson',
    role: 'CTO, DataPulse',
    initials: 'MT',
    rating: 5,
    review: 'We migrated 50+ domains to Atherin. The process was smooth, and we\'ve seen a 40% improvement in site speed.',
  },
  {
    name: 'Lisa Park',
    role: 'Marketing Director, Elevate',
    initials: 'LP',
    rating: 5,
    review: 'Their customer support is top-notch. Any issue we\'ve had was resolved within minutes. Highly recommend!',
  },
  {
    name: 'David Kim',
    role: 'Freelance Designer',
    initials: 'DK',
    rating: 5,
    review: 'Perfect for hosting client websites. The control panel is intuitive, and the pricing is very competitive.',
  },
];

const ReviewsSection = () => {
  return (
    <section id="reviews" className="section-padding relative bg-transparent">
      
      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">
            Trusted by{' '}
            <span className="gradient-text">thousands</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Don't just take our word for it. Here's what our customers say.
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div
              key={review.name}
              className="glass-card-premium p-6 transition-all duration-300 group"
            >
              {/* Header with Avatar and Rating */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-sm transition-transform duration-300 group-hover:scale-105"
                    style={{
                      background: 'var(--gradient-primary)',
                    }}
                  >
                    {review.initials}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{review.name}</h4>
                    <p className="text-sm text-muted-foreground">{review.role}</p>
                  </div>
                </div>
              </div>

              {/* Star Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(review.rating)].map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className="fill-amber-400 text-amber-400"
                  />
                ))}
              </div>

              {/* Review Text */}
              <p className="text-muted-foreground text-sm leading-relaxed">
                "{review.review}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
