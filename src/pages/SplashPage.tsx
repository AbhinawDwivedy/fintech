import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import CustomEase from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

const SplashPage = () => {
  const navigate = useNavigate();
  const loaderRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const counterRef = useRef<HTMLParagraphElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    CustomEase.create("hop", "0.9, 0, 0.1, 1");

    // Setup for SVG Loader "Orbiting" Text
    const textPaths = document.querySelectorAll(".loader svg textPath");

    const startTextLengths = Array.from(textPaths).map((tp) =>
      parseFloat(tp.getAttribute("textLength") || "0")
    );

    const startTextOffsets = Array.from(textPaths).map((tp) =>
      parseFloat(tp.getAttribute("startOffset") || "0")
    );

    const targetTextLengths = [4000, 3500, 3250, 3000, 2500, 2000, 1500, 1250];
    const orbitRadii = [775, 700, 625, 550, 475, 400, 325, 250];

    const maxOrbitRadius = orbitRadii[0];
    const maxAnimDuration = 3.0;
    const minAnimDuration = 2.0;

    // Animate SVG Loader Paths
    textPaths.forEach((textPath, index) => {
      const animationDelay = (textPaths.length - 1 - index) * 0.1;
      const currentOrbitRadius = orbitRadii[index];

      const currentDuration = minAnimDuration +
        (currentOrbitRadius / maxOrbitRadius) * (maxAnimDuration - minAnimDuration);

      const pathLength = 2 * Math.PI * currentOrbitRadius * 3;
      const textLengthIncrease = targetTextLengths[index] - startTextLengths[index];
      const offsetAdjustment = (textLengthIncrease / 2 / pathLength) * 100;
      const targetOffset = startTextOffsets[index] - offsetAdjustment;

      gsap.to(textPath, {
        attr: {
          textLength: targetTextLengths[index],
          startOffset: targetOffset + "%",
        },
        duration: currentDuration,
        delay: animationDelay,
        ease: "power2.inOut",
        yoyo: true,
        repeat: -1,
        repeatDelay: 0,
      });
    });

    // Global SVG Rotation Animation
    let loaderRotation = 0;
    function animateRotation() {
      const spinDirection = Math.random() < 0.5 ? 1 : -1;
      loaderRotation += 25 * spinDirection;

      gsap.to(svgRef.current, {
        rotation: loaderRotation,
        duration: 2,
        ease: "power2.inOut",
        onComplete: animateRotation,
      });
    }
    animateRotation();

    // Loader Outro
    const orbitTextElements = document.querySelectorAll(".orbit-text");
    gsap.set(orbitTextElements, { opacity: 0 });

    const orbitTextsReversed = Array.from(orbitTextElements).reverse();

    gsap.to(orbitTextsReversed, {
      opacity: 1,
      duration: 0.75,
      stagger: 0.125,
      ease: "power1.out",
    });

    const count = { value: 0 };

    gsap.to(count, {
      value: 100,
      duration: 4,
      delay: 1,
      ease: "power1.out",
      onUpdate: function () {
        if (counterRef.current) {
          counterRef.current.textContent = Math.floor(count.value).toString();
        }
      },
      onComplete: function () {
        gsap.to(counterRef.current, {
          opacity: 0,
          duration: 0.5,
          delay: 1,
        });

        gsap.to(orbitTextsReversed, {
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          delay: 1.5,
          ease: "power1.out",
          onComplete: function () {
            gsap.to(loaderRef.current, {
              opacity: 0,
              duration: 1,
              onComplete: () => {
                setIsLoaded(true);
                navigate('/home');
              },
            });
          },
        });
      },
    });

    return () => {
      gsap.killTweensOf("*");
    };
  }, [navigate]);

  if (isLoaded) return null;

  return (
    <div
      ref={loaderRef}
      className="loader fixed top-0 left-0 w-full h-screen flex justify-center items-center bg-[#d1d9b8] text-[#0f0f0f] z-50"
    >
      <svg
        ref={svgRef}
        className="w-[85%] h-[85%] max-w-full max-h-full"
        viewBox="-425 -425 1850 1850"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path id="loader-orbit-1" d="M 500,-275 A 775,775 0 0,1 500,1275 A 775,775 0 0,1 500,-275 A 775,775 0 0,1 500,1275 A 775,775 0 0,1 500,-275 A 775,775 0 0,1 500,1275 A 775,775 0 0,1 499.99,-275" fill="none" />
        <path id="loader-orbit-2" d="M 500,-200 A 700,700 0 0,1 500,1200 A 700,700 0 0,1 500,-200 A 700,700 0 0,1 500,1200 A 700,700 0 0,1 500,-200 A 700,700 0 0,1 500,1200 A 700,700 0 0,1 499.99,-200" fill="none" />
        <path id="loader-orbit-3" d="M 500,-125 A 625,625 0 0,1 500,1125 A 625,625 0 0,1 500,-125 A 625,625 0 0,1 500,1125 A 625,625 0 0,1 500,-125 A 625,625 0 0,1 500,1125 A 625,625 0 0,1 499.99,-125" fill="none" />
        <path id="loader-orbit-4" d="M 500,-50 A 550,550 0 0,1 500,1050 A 550,550 0 0,1 500,-50 A 550,550 0 0,1 500,1050 A 550,550 0 0,1 500,-50 A 550,550 0 0,1 500,1050 A 550,550 0 0,1 499.99,-50" fill="none" />
        <path id="loader-orbit-5" d="M 500,25 A 475,475 0 0,1 500,975 A 475,475 0 0,1 500,25 A 475,475 0 0,1 500,975 A 475,475 0 0,1 500,25 A 475,475 0 0,1 500,975 A 475,475 0 0,1 499.99,25" fill="none" />
        <path id="loader-orbit-6" d="M 500,100 A 400,400 0 0,1 500,900 A 400,400 0 0,1 500,100 A 400,400 0 0,1 500,900 A 400,400 0 0,1 500,100 A 400,400 0 0,1 500,900 A 400,400 0 0,1 499.99,100" fill="none" />
        <path id="loader-orbit-7" d="M 500,175 A 325,325 0 0,1 500,825 A 325,325 0 0,1 500,175 A 325,325 0 0,1 500,825 A 325,325 0 0,1 500,175 A 325,325 0 0,1 500,825 A 325,325 0 0,1 499.99,175" fill="none" />
        <path id="loader-orbit-8" d="M 500,250 A 250,250 0 0,1 500,750 A 250,250 0 0,1 500,250 A 250,250 0 0,1 500,750 A 250,250 0 0,1 500,250 A 250,250 0 0,1 500,750 A 250,250 0 0,1 499.99,250" fill="none" />

        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-1" startOffset="30%" textLength="300">Clarity</textPath></text>
        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-2" startOffset="31%" textLength="280">Guardian</textPath></text>
        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-3" startOffset="33%" textLength="240">Checkout</textPath></text>
        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-4" startOffset="32%" textLength="260">Payment</textPath></text>
        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-5" startOffset="30%" textLength="290">Tracking</textPath></text>
        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-6" startOffset="31%" textLength="200">Smart</textPath></text>
        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-7" startOffset="33%" textLength="210">Modern</textPath></text>
        <text className="orbit-text fill-[#0f0f0f] uppercase text-[2.75rem] font-medium"><textPath href="#loader-orbit-8" startOffset="32%" textLength="190">Secure</textPath></text>
      </svg>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <p ref={counterRef} className="text-[2rem] uppercase font-medium">0</p>
      </div>
    </div>
  );
};

export default SplashPage;
