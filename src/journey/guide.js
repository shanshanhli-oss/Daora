import './guide.css';
import idle from './hulu-idle.png';
import speak from './hulu-speak.png';
import point from './hulu-point.png';
import burst from './hulu-burst.png';

export function journeyGuide(label, message, pose = 'idle', open = false) {
  return `<details class="journey-guide" data-pose="${pose}"${open ? ' open' : ''}>
    <summary aria-label="${label}"><img class="guide-idle" src="${({ burst, point, idle })[pose] || idle}" alt="">
    <img class="guide-speak" src="${speak}" alt=""></summary>
    <p class="guide-message">${message}</p>
  </details>`;
}
