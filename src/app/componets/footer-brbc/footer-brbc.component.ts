import { Component, inject } from '@angular/core'; 
import { IonFooter, IonToolbar, IonButton, IonIcon } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth'; 
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer-brbc',
  standalone: true,
  imports: [IonFooter, IonToolbar, IonButton, IonIcon, CommonModule],
  templateUrl: './footer-brbc.component.html',
  styleUrls: ['./footer-brbc.component.scss']
})
export class FooterBrbcComponent {
  private authService = inject(AuthService);

  constructor() {
    addIcons({ logOutOutline });
  }

  enviarWhatsApp() {
    const telefono = "56951397667";
    const mensaje = encodeURIComponent("Hola Brian, necesito soporte con la App Restaurante.");
    const url = `https://wa.me/${telefono}?text=${mensaje}`;
    
    window.open(url, '_blank');
  }

  async salir() {
    if (window.confirm('¿Cerrar sesión en el sistema?')) {
      await this.authService.logout();
    }
  }
}