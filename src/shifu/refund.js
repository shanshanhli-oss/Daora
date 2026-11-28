export function refund(current, event) {
  if (event === 'line-drop') return 'refunded';
  if (!current && event === 'submit') return 'submitted';
  if (current === 'submitted' && event === 'review') return 'under-review';
  if (current === 'under-review' && ['refunded', 'not-refunded'].includes(event)) return event;
  return current;
}
