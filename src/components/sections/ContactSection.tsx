import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Mail, MapPin, Send, Headset } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const services = [
  'Domain Registration',
  'Web Hosting',
  'VPS Hosting',
  'Web Development',
  'General Inquiry',
];

const ContactSection = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: 'Message sent!',
      description: 'We\'ll get back to you within 24 hours.',
    });
    setFormData({ name: '', email: '', service: '', message: '' });
  };

  return (
    <section id="contact" className="section-padding relative bg-transparent">
      
      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">
            Let's{' '}
            <span className="gradient-text">talk</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Ready to get started? Reach out and we'll help you find the perfect solution.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Form */}
          <div className="glass-card-premium p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2 text-foreground">
                  Name
                </label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="bg-background/50 border-border focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2 text-foreground">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="bg-background/50 border-border focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label htmlFor="service" className="block text-sm font-medium mb-2 text-foreground">
                  Service
                </label>
                <Select
                  value={formData.service}
                  onValueChange={(value) => setFormData({ ...formData, service: value })}
                >
                  <SelectTrigger className="bg-background/50 border-border focus:border-primary">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {services.map((service) => (
                      <SelectItem 
                        key={service} 
                        value={service}
                        className="focus:bg-primary/10"
                      >
                        {service}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2 text-foreground">
                  Message
                </label>
                <Textarea
                  id="message"
                  placeholder="Tell us about your project..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                  rows={5}
                  className="bg-background/50 border-border focus:border-primary resize-none transition-colors"
                />
              </div>

              <Button type="submit" variant="hero" size="lg" className="w-full">
                <Send size={18} />
                Send Message
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col justify-center">
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-bold font-display mb-4 text-foreground">
                  Get in touch
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Have a question or need help? Our team is here to assist you with any inquiries about our services.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'rgba(168, 85, 247, 0.1)',
                      border: '1px solid rgba(168, 85, 247, 0.2)',
                    }}
                  >
                    <Mail size={24} className="text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1 text-foreground">Email us</h4>
                    <a href="mailto:support@atherin.cc" className="text-muted-foreground hover:text-primary transition-colors">
                      support@atherin.cc
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'rgba(168, 85, 247, 0.1)',
                      border: '1px solid rgba(168, 85, 247, 0.2)',
                    }}
                  >
                    < Headset size={24} className="text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1 text-foreground">Whatsapp</h4>
                    <a href="https://web.whatsapp.com/send?phone=8801410777515" className="text-muted-foreground hover:text-primary transition-colors">
                      +8801410777515
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'rgba(168, 85, 247, 0.1)',
                      border: '1px solid rgba(168, 85, 247, 0.2)',
                    }}
                  >
                    <MapPin size={24} className="text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1 text-foreground">Location</h4>
                    <p className="text-muted-foreground">
                      3rd floor, Mashjid Market, Baneshwar<br />
                      Puthia, Rajshahi
                    </p>
                  </div>
                </div>
              </div>

              {/* Response time */}
              <div className="glass-card-premium p-6 mt-8">
                <p className="text-sm text-muted-foreground">
                  <span className="text-foreground font-semibold">Average response time:</span>
                  <br />
                  Less than 2 hours during business hours
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
