import type { Attachment } from 'svelte/attachments';
import type { Direction } from '@fangluw/arcade-core';

export function swipe(onswipe: (direction: Direction) => void, minDistance = 30): Attachment<HTMLElement> {
	return (element) => {
		let start: { x: number; y: number } | null = null;

		function handleDown(event: PointerEvent) {
			if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
			if (event.target instanceof Element && event.target.closest('button, a, input')) return;
			start = { x: event.clientX, y: event.clientY };
			element.setPointerCapture(event.pointerId);
		}

		function handleUp(event: PointerEvent) {
			if (!start || !event.isPrimary) return;
			const dx = event.clientX - start.x;
			const dy = event.clientY - start.y;
			start = null;

			if (Math.max(Math.abs(dx), Math.abs(dy)) < minDistance) return;
			if (Math.abs(dx) > Math.abs(dy)) onswipe(dx > 0 ? 'right' : 'left');
			else onswipe(dy > 0 ? 'down' : 'up');
		}

		function handleCancel() {
			start = null;
		}

		element.addEventListener('pointerdown', handleDown);
		element.addEventListener('pointerup', handleUp);
		element.addEventListener('pointercancel', handleCancel);

		return () => {
			element.removeEventListener('pointerdown', handleDown);
			element.removeEventListener('pointerup', handleUp);
			element.removeEventListener('pointercancel', handleCancel);
		};
	};
}
