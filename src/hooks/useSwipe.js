import { useCallback, useRef } from 'react';

const SWIPE_THRESHOLD = 50;
const SWIPE_VELOCITY_THRESHOLD = 0.3;

export function useSwipe(onSwipeLeft, onSwipeRight) {
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 });
  const touchEndRef = useRef({ x: 0, y: 0, time: 0 });

  const handleTouchStart = useCallback((event) => {
    const touch = event.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  }, []);

  const handleTouchMove = useCallback((event) => {
    const touch = event.touches[0];
    touchEndRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  }, []);

  const handleTouchEnd = useCallback(() => {
    const deltaX = touchEndRef.current.x - touchStartRef.current.x;
    const deltaY = touchEndRef.current.y - touchStartRef.current.y;
    const deltaTime = touchEndRef.current.time - touchStartRef.current.time;

    // Check if it's more horizontal than vertical
    if (Math.abs(deltaX) < Math.abs(deltaY)) {
      return;
    }

    // Check minimum distance
    if (Math.abs(deltaX) < SWIPE_THRESHOLD) {
      return;
    }

    // Check velocity
    const velocity = Math.abs(deltaX) / deltaTime;
    if (velocity < SWIPE_VELOCITY_THRESHOLD) {
      return;
    }

    if (deltaX > 0) {
      onSwipeRight?.();
    } else {
      onSwipeLeft?.();
    }
  }, [onSwipeLeft, onSwipeRight]);

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
  };
}
