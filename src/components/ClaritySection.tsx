import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import styles from './ClaritySection.module.css';

// Data for the section
const items = [
  { char: 'C', label: 'Consent', img: '/images/c.png' },
  { char: 'L', label: 'Live Tracking', img: '/images/l.png' },
  { char: 'A', label: 'Adaptive UI', img: '/images/a.png' },
  { char: 'R', label: 'Real-time UX', img: '/images/r.png' },
  { char: 'I', label: 'Intelligence', img: '/images/i.png' },
  { char: 'T', label: 'Transparency', img: '/images/t.png' },
  { char: 'Y', label: 'Your Control', img: '/images/y.png' },
];

export const ClaritySection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<(HTMLDivElement | null)[]>([]);

  // Split text helper component
  const SplitText = ({ text, className }: { text: string; className?: string }) => (
    <h1 className={className}>
      {text.split('').map((char, i) => (
        <span key={i} className={`${styles.letter} letter`}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h1>
  );

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      // Elements
      const defaultLetters = gsap.utils.toArray(`.${styles.name}.default .letter`);
      const allImages = gsap.utils.toArray(`.${styles.img}`);

      // Initial State
      // Default letters should be visible
      gsap.set(defaultLetters, { y: '0%', opacity: 1 });

      // Setup interaction for each image
      allImages.forEach((img: any, index) => {
        const correspondingName = namesRef.current[index];
        if (!correspondingName) return;

        const activeLetters = correspondingName.querySelectorAll('.letter');

        // Initial state for active letters: hidden down
        gsap.set(activeLetters, { y: '100%', opacity: 0 });

        img.addEventListener('mouseenter', () => {
          // Expand Image
          gsap.to(img, {
            width: 140,
            height: 140,
            padding: 0,
            duration: 0.5,
            ease: 'power4.out',
          });

          // HIDE Default Letters (Go UP)
          gsap.to(defaultLetters, {
            y: '-100%',
            opacity: 0,
            duration: 0.5,
            ease: 'power4.out',
            stagger: { each: 0.02, from: 'center' },
            overwrite: true,
          });

          // SHOW Active Letters (Come from DOWN -> Center)
          gsap.to(activeLetters, {
            y: '0%',
            opacity: 1,
            duration: 0.5,
            ease: 'power4.out',
            stagger: { each: 0.02, from: 'center' },
            overwrite: true,
          });
        });

        img.addEventListener('mouseleave', () => {
          // Shrink Image
          gsap.to(img, {
            width: 70,
            height: 70,
            padding: 5,
            duration: 0.5,
            ease: 'power4.out',
          });

          // SHOW Default Letters (Come back from UP -> Center)
          gsap.to(defaultLetters, {
            y: '0%',
            opacity: 1,
            duration: 0.5,
            ease: 'power4.out',
            stagger: { each: 0.02, from: 'center' },
            delay: 2, // Wait 2 seconds before showing default text
            overwrite: true,
          });

          // HIDE Active Letters (Go back DOWN)
          gsap.to(activeLetters, {
            y: '100%',
            opacity: 0,
            duration: 0.5,
            ease: 'power4.out',
            stagger: { each: 0.02, from: 'center' },
          });
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className={styles.section} ref={containerRef}>
      <div className={styles.profileImages}>
        {items.map((item, index) => (
          <div key={index} className={styles.img}>
            <img src={item.img} alt={item.label} />
          </div>
        ))}
      </div>

      <div className={styles.profileNames}>
        {/* Default Name "CLARITY" */}
        <div className={`${styles.name} ${styles.default} default`}>
          <SplitText text="CLARITY" />
        </div>

        {/* Individual Item Names */}
        {items.map((item, index) => (
          <div
            key={index}
            className={styles.name}
            ref={(el) => { namesRef.current[index] = el; }}
          >
            <SplitText text={item.label} />
          </div>
        ))}
      </div>
    </section>
  );
};
