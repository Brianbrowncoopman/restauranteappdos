import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, 
  IonDatetime, IonDatetimeButton, IonModal, IonList, IonItem, IonLabel, 
  IonButton, IonIcon, AlertController, IonListHeader 
} from '@ionic/angular/standalone';
import { FooterBrbcComponent } from '../../componets/footer-brbc/footer-brbc.component';
import { Database, ref, remove } from '@angular/fire/database';
import { addIcons } from 'ionicons';
import { 
  trashOutline, alertCircleOutline, cashOutline, 
  documentTextOutline, clipboardOutline, thermometerOutline, 
  restaurantOutline, cartOutline 
} from 'ionicons/icons';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-datos',
  templateUrl: './datos.page.html',
  styleUrls: ['./datos.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, 
    IonDatetime, IonDatetimeButton, IonModal, IonList, IonItem, IonLabel, 
    IonButton, IonIcon, IonListHeader, CommonModule, FormsModule, FooterBrbcComponent 
  ]
})
export class DatosPage implements OnInit {
  private database: Database = inject(Database);
  private alertCtrl = inject(AlertController);

  constructor(
    private router: Router,
    private authService: AuthService,
    
  ) {
    addIcons({ 
      trashOutline, alertCircleOutline, cashOutline, 
      documentTextOutline, clipboardOutline, thermometerOutline, 
      restaurantOutline, cartOutline 
    });
  }

  async ngOnInit() {
    const perfil = await firstValueFrom(this.authService.userProfile$);
    if (!perfil || perfil.rol !== 'admin') {
      this.router.navigate(['/home']);

      const alert = await this.alertCtrl.create({
        header: 'Acceso Denegado',
        message: 'Solo el administrador puede gestionar la base de datos.',
        buttons: ['OK']
      });
      await alert.present();
    }
  }

  cambiarFecha(event: any) {
    console.log('Fecha seleccionada:', event.detail.value);
  }

  async confirmarBorrado(nodo: string, titulo: string) {
    const alert = await this.alertCtrl.create({
      header: `¿Borrar ${titulo}?`,
      message: `Esta acción eliminará TODOS los registros de ${titulo} de forma permanente. No se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'BORRAR TODO',
          role: 'destructive',
          handler: () => this.borrarNodo(nodo)
        }
      ]
    });
    await alert.present();
  }

  async borrarNodo(nodo: string) {
    const dbRef = ref(this.database, nodo);
    try {
      await remove(dbRef);
      const success = await this.alertCtrl.create({
        header: 'Eliminado',
        message: 'Los datos han sido borrados correctamente.',
        buttons: ['OK']
      });
      await success.present();
    } catch (error) {
      console.error("Error al borrar:", error);
    }
  }
}
