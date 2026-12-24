import { useCallback, useEffect, useRef, useState } from "react";
import { assets, heroSlides } from "../assets/assets";
import { HeaderSkeleton } from "./Shimmer";

const Header = () => {
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState({});
  const [isLongPressed, setIsLongPressed] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const lockAxisRef = useRef(null);
  const longPressTimerRef = useRef(null);
  const activeMouseDragRef = useRef(false);

  const isPaused = isLongPressed || isDragging;

  const markSlideLoaded = useCallback((idx) => {
    setLoadedSlides((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
  }, []);

  useEffect(() => {
    let isMounted = true;
    const firstImg = new Image();
    firstImg.src = heroSlides[0];

    const onFirstReady = () => {
      if (!isMounted) return;
      markSlideLoaded(0);
      setHeroLoaded(true);

      heroSlides.slice(1).forEach((src, offset) => {
        const idx = offset + 1;
        const img = new Image();
        img.decoding = "async";
        img.src = src;
        if (img.complete) {
          markSlideLoaded(idx);
        } else {
          img.onload = () => isMounted && markSlideLoaded(idx);
          img.onerror = () => isMounted && markSlideLoaded(idx);
        }
      });
    };

    if (firstImg.complete) {
      onFirstReady();
    } else {
      firstImg.onload = onFirstReady;
      firstImg.onerror = onFirstReady;
    }

    return () => {
      isMounted = false;
    };
  }, [markSlideLoaded]);

  useEffect(() => {
    if (!heroLoaded || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [heroLoaded, isPaused, resetTick]);

  useEffect(() => {
    return () => clearTimeout(longPressTimerRef.current);
  }, []);

  const commitSwipe = (offset) => {
    const threshold = 40;
    if (offset <= -threshold) {
      setCurrentIndex((prev) => (prev + 1) % heroSlides.length);
      setResetTick((prev) => prev + 1);
    } else if (offset >= threshold) {
      setCurrentIndex(
        (prev) => (prev - 1 + heroSlides.length) % heroSlides.length
      );
      setResetTick((prev) => prev + 1);
    }
    setDragOffset(0);
    setIsDragging(false);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0 || e.target.closest("a, button")) return;
    activeMouseDragRef.current = true;
    startXRef.current = e.clientX;
    setDragOffset(0);

    clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      setIsLongPressed(true);
    }, 250);
  };

  const handleMouseMove = (e) => {
    if (!activeMouseDragRef.current) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > 6) {
      clearTimeout(longPressTimerRef.current);
      setIsLongPressed(false);
      setIsDragging(true);
      setDragOffset(dx);
    }
  };

  const handleMouseUp = () => {
    clearTimeout(longPressTimerRef.current);
    setIsLongPressed(false);
    if (!activeMouseDragRef.current) return;
    activeMouseDragRef.current = false;
    commitSwipe(dragOffset);
  };

  const handleTouchStart = (e) => {
    if (e.target.closest("a, button")) return;
    const touch = e.touches[0];
    startXRef.current = touch.clientX;
    startYRef.current = touch.clientY;
    lockAxisRef.current = null;
    setDragOffset(0);

    clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      setIsLongPressed(true);
    }, 250);
  };

  const handleTouchMove = (e) => {
    const touch = e.touches[0];
    const dx = touch.clientX - startXRef.current;
    const dy = touch.clientY - startYRef.current;

    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      clearTimeout(longPressTimerRef.current);
    }

    if (!lockAxisRef.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      lockAxisRef.current =
        Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical";
    }

    if (lockAxisRef.current === "horizontal") {
      setIsDragging(true);
      setIsLongPressed(false);
      setDragOffset(dx);
    }
  };

  const handleTouchEnd = () => {
    clearTimeout(longPressTimerRef.current);
    setIsLongPressed(false);
    if (lockAxisRef.current === "horizontal") {
      commitSwipe(dragOffset);
    } else {
      setDragOffset(0);
      setIsDragging(false);
    }
    lockAxisRef.current = null;
  };

  if (!heroLoaded) {
    return <HeaderSkeleton />;
  }

  return (
    <div className="w-full max-w-[960px] mx-auto">
      <div
        onMouseLeave={handleMouseUp}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="relative rounded-lg overflow-hidden bg-[#09090b] w-full aspect-video select-none cursor-grab active:cursor-grabbing"
      >
        {isLongPressed && (
          <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white/90 text-[11px] pointer-events-none">
            Paused
          </div>
        )}

        <div
          className={`absolute inset-0 flex will-change-transform transform-gpu ${
            isDragging
              ? "transition-none"
              : "transition-transform duration-700 ease-out"
          }`}
          style={{
            transform: `translate3d(calc(-${currentIndex * 100}% + ${dragOffset}px), 0, 0)`,
          }}
        >
          {heroSlides.map((slideSrc, idx) => (
            <div
              key={idx}
              className="w-full h-full shrink-0 relative bg-[#09090b] flex items-center"
            >
              <img
                src={slideSrc}
                alt={`TrainWise banner ${idx + 1}`}
                draggable={false}
                loading={idx <= 1 ? "eager" : "lazy"}
                decoding="async"
                onLoad={() => markSlideLoaded(idx)}
                className={`absolute inset-0 w-full h-full object-contain object-center transition-opacity duration-500 pointer-events-none ${
                  loadedSlides[idx] ? "opacity-100" : "opacity-0"
                }`}
              />

              {idx === 0 && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent pointer-events-none" />
                  <div className="relative z-10 w-full px-4 sm:px-7 md:px-10 lg:px-14">
                    <div className="w-[56%] sm:w-[52%] flex flex-col items-start justify-center gap-2 sm:gap-2.5 md:gap-3 lg:gap-4">
                      <p className="text-[13px] sm:text-xl md:text-2xl lg:text-[38px] text-[#f97000] font-semibold leading-[1.15]">
                        Book Online Training Sessions <br /> With Fitness Experts
                      </p>

                      <p className="sm:hidden text-[10px] leading-tight text-white/90 line-clamp-2">
                        Certified trainers ready for your next workout.
                      </p>

                      <div className="hidden sm:flex flex-col lg:flex-row items-start lg:items-center gap-1.5 md:gap-2 lg:gap-3 text-white text-[11px] md:text-xs lg:text-sm font-light">
                        <img
                          draggable={false}
                          className="w-16 md:w-20 lg:w-24 shrink-0"
                          src={assets.group_profiles}
                          alt="group profiles"
                        />
                        <p className="leading-snug">
                          Easily browse through our list of certified fitness
                          trainers and book your sessions hassle-free.
                        </p>
                      </div>

                      <a
                        className="inline-flex items-center gap-1.5 sm:gap-2 bg-white px-3 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2 lg:px-7 lg:py-3 rounded-full text-gray-700 text-[10px] sm:text-xs lg:text-sm font-medium hover:scale-105 transition-transform duration-150"
                        href="#speciality"
                      >
                        Book Appointment{" "}
                        <img
                          draggable={false}
                          className="w-2.5 sm:w-3"
                          src={assets.arrow_icon}
                          alt="arrow icon"
                        />
                      </a>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Header;
