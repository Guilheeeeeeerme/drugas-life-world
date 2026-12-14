import { mountShell } from './ui/shell';
import './ui/styles.css';
import type { Screen } from './world/types';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Game root is missing');

const shell = mountShell(root, navigate);
let activeScreen: Screen = 'title';

function navigate(screen: Screen): void {
  activeScreen = screen;
  shell.render(activeScreen);
}

navigate(activeScreen);
