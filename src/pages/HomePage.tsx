import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Lightbulb, Sparkles, TrendingDown, Shield, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ClaritySection } from '@/components/ClaritySection';

gsap.registerPlugin(ScrollTrigger);

const HomePage = () => {
  const navigate = useNavigate();

  const howItWorks = [
    {
      icon: Eye,
      title: 'Track Eye Movement',
      description: 'Eye movements are monitored during checkout using your webcam',
    },
    {
      icon: Lightbulb,
      title: 'Detect Confusion',
      description: 'Confusion patterns are detected in real time using AI',
    },
    {
      icon: Sparkles,
      title: 'Adapt Interface',
      description: 'UI adapts to provide clarity instantly when confusion occurs',
    },
  ];

  const whyItMatters = [
    {
      icon: TrendingDown,
      title: 'Reduce Cart Abandonment',
      description: 'Proactive assistance keeps users in the checkout flow',
    },
    {
      icon: Shield,
      title: 'Improve Trust',
      description: 'Transparent pricing builds customer confidence',
    },
    {
      icon: CreditCard,
      title: 'Prevent Disputes',
      description: 'Clear information reduces chargebacks and confusion',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 gradient-dark" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="relative container mx-auto px-4 py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Eye className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary-foreground/80">Eye-Tracking Powered</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
              Detecting Checkout Confusion{' '}
              <span className="text-gradient">Before It Causes Abandonment</span>
            </h1>

            <p className="text-lg md:text-xl text-primary-foreground/70 mb-10 max-w-2xl mx-auto">
              Our intelligent system monitors eye patterns during checkout, detects confusion in real-time,
              and adapts the UI to help users complete their purchase with confidence.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Button
                onClick={() => navigate('/signin')}
                size="lg"
                className="gradient-primary text-primary-foreground px-8 py-6 text-lg font-semibold rounded-xl glow hover:opacity-90 transition-opacity"
              >
                Try Now
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Clarity Team Section */}
      <ClaritySection />

      {/* Spotlight Mask Reveal Section */}
      <section className="spotlight relative w-full h-screen bg-[#101010] overflow-hidden">
        <div className="header-base absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-[90%] md:w-1/2 z-1">
          <h1 className="text-4xl md:text-7xl font-black text-white uppercase leading-[0.85] tracking-tight font-['Barlow_Condensed']">
            Where Frames Fade Into Fate
          </h1>
        </div>

        <div className="spotlight-images absolute top-0 left-0 w-full h-[300vh] flex flex-col justify-between translate-y-[5%] will-change-transform">
          {[...Array(5)].map((_, rowIndex) => (
            <div key={rowIndex} className="row w-full p-8 flex gap-8">
              {[...Array(4)].map((_, colIndex) => {
                const imgNum = (rowIndex * 4 + colIndex) % 3 + 1;
                const hasImg = (rowIndex + colIndex) % 2 === 0;
                return (
                  <div key={colIndex} className="img-cell flex-1 aspect-[5/7] overflow-hidden bg-[#222]">
                    {hasImg && (
                      <img
                        src={`/images/bg${imgNum}.png`}
                        alt=""
                        className="w-full h-full object-cover opacity-30 grayscale saturate-0"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mask-container absolute top-0 left-0 w-full h-screen overflow-hidden z-10 pointer-events-none">
          <div className="mask-img w-full h-full">
            <img
              src="/images/reveal.png"
              alt="Reveal Image"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="header-mask absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-[90%] md:w-forced z-1">
            <h1 className="mask-reveal-text text-4xl md:text-7xl font-black text-white uppercase leading-[0.85] tracking-tight font-['Barlow_Condensed'] opacity-0">
              The Evolution of Clarity
            </h1>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A seamless three-step process that runs entirely in your browser
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <div className="glass-card glass-card-hover rounded-2xl p-8 h-full text-center">
                  <div className="w-16 h-16 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-6 group-hover:glow transition-all duration-300">
                    <item.icon className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why It Matters */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why It Matters
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Real business impact from intelligent checkout assistance
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {whyItMatters.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="glass-card glass-card-hover rounded-2xl p-8 h-full">
                  <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center mb-6">
                    <item.icon className="w-6 h-6 text-success" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="gradient-dark rounded-3xl p-12 md:p-16 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
            </div>
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Ready to Reduce Checkout Confusion?
              </h2>
              <p className="text-primary-foreground/70 mb-8 max-w-xl mx-auto">
                Experience the demo as a shopper or explore the merchant analytics dashboard.
              </p>
              <Button
                onClick={() => navigate('/signin')}
                size="lg"
                className="bg-primary-foreground text-navy hover:bg-primary-foreground/90 px-8 py-6 text-lg font-semibold rounded-xl"
              >
                Get Started
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

// Add styles and animations at the end of the file
const HomePageWrapper = () => {
  useEffect(() => {
    // Dynamic import for Lenis to avoid SSR issues if any
    const initAnimations = async () => {
      try {
        const { default: Lenis } = await import('lenis');

        const lenis = new Lenis();
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);

        const spotlightImages = document.querySelector(".spotlight-images") as HTMLElement;
        const maskContainer = document.querySelector(".mask-container") as HTMLElement;
        const maskImage = document.querySelector(".mask-img") as HTMLElement;
        const maskText = document.querySelector(".mask-reveal-text") as HTMLElement;

        if (!spotlightImages || !maskContainer) return;

        const spotlightHeight = spotlightImages.offsetHeight;
        const vh = window.innerHeight;
        const initialOffset = spotlightHeight * 0.05;
        const totalMovement = spotlightHeight + initialOffset + vh;

        ScrollTrigger.create({
          trigger: ".spotlight",
          start: "top top",
          end: `+=${vh * 6}`,
          pin: true,
          pinSpacing: true,
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;

            // Background movement
            if (progress <= 0.5) {
              const moveProg = progress / 0.5;
              const startY = 5;
              const endY = -(totalMovement / spotlightHeight) * 100;
              const currentY = startY + (endY - startY) * moveProg;
              gsap.set(spotlightImages, { y: `${currentY}%` });
            }

            // Mask revealing
            if (progress >= 0.25 && progress <= 0.75) {
              const maskProg = (progress - 0.25) / 0.5;
              const maskSize = `${maskProg * 650}%`;
              const imgScale = 1.8 - (maskProg * 0.8);

              maskContainer.style.setProperty("-webkit-mask-size", maskSize);
              maskContainer.style.setProperty("mask-size", maskSize);
              gsap.set(maskImage, { scale: imgScale });
            } else if (progress < 0.25) {
              maskContainer.style.setProperty("-webkit-mask-size", "0%");
              maskContainer.style.setProperty("mask-size", "0%");
              gsap.set(maskImage, { scale: 1.8 });
            } else if (progress > 0.75) {
              maskContainer.style.setProperty("-webkit-mask-size", "650%");
              maskContainer.style.setProperty("mask-size", "650%");
              gsap.set(maskImage, { scale: 1 });
            }

            // Text reveal (word by word logic simplified)
            if (progress >= 0.7 && progress <= 0.95) {
              const textProg = (progress - 0.7) / 0.25;
              gsap.set(maskText, {
                opacity: textProg,
                y: 20 * (1 - textProg)
              });
            } else if (progress < 0.7) {
              gsap.set(maskText, { opacity: 0 });
            } else {
              gsap.set(maskText, { opacity: 1 });
            }
          }
        });
      } catch (e) {
        console.error("Failed to init animations", e);
      }
    };

    initAnimations();

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap");
        
        .mask-container {
          -webkit-mask: url("/star-svgrepo-com.svg") center/contain no-repeat;
          mask: url("/star-svgrepo-com.svg") center/contain no-repeat;
          -webkit-mask-size: 0%;
          mask-size: 0%;
        }
      `}</style>
      <HomePage />
    </>
  );
};

export default HomePageWrapper;
