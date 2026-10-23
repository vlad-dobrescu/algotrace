import type { Transition } from 'motion/react';

/**
 * One easing curve for everything that moves on the canvas: a quick start and a long, soft landing,
 * so a step reads as one motion that settles instead of a jump. Always a tween: Motion would
 * otherwise pick a spring (with overshoot) for x / y / scale when only a duration is given.
 */
export const EASE = [0.32, 0.72, 0, 1] as const;

export const tween = (duration: number, delay = 0): Transition => ({ type: 'tween', ease: EASE, duration, delay });
