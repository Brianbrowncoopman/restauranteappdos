import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FooterBrbcComponent } from '../componets/footer-brbc/footer-brbc.component';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonGrid, IonRow, IonCol, IonCard, IonCardHeader, 
  IonCardTitle, IonIcon, IonCardSubtitle,IonLabel ,IonCardContent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { AuthService } from '../services/auth';
import { CommonModule } from '@angular/common';
import { thermometerOutline, cubeOutline, cashOutline, restaurantOutline, documentTextOutline, cartOutline, statsChartOutline, analyticsOutline, clipboardOutline } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, CommonModule,
    IonGrid, IonRow, IonCol, IonCard, IonCardHeader, IonCardContent,
    IonCardTitle, IonIcon, IonCardSubtitle, FooterBrbcComponent,IonLabel
  ],
})
export class HomePage {

  public authService = inject(AuthService); 
  private router = inject(Router);

  constructor() {
    // Registrar los iconos para Standalone
    addIcons({restaurantOutline,cashOutline,thermometerOutline,statsChartOutline,cartOutline,analyticsOutline,clipboardOutline,cubeOutline,documentTextOutline});
  }

  navegar(ruta: string) {
    this.router.navigate([`/${ruta}`]);
  }
}
