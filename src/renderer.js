import './Views/dashboard.css';
import { DashboardController } from './Controllers/DashboardController.js';

console.log('Renderer process started');

document.addEventListener('DOMContentLoaded', () => {
    // Inicia o controlador assim que a tela carrega
    const dashboard = new DashboardController();
});