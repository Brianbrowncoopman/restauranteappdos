import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FooterBrbcComponent } from '../../componets/footer-brbc/footer-brbc.component';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, 
  IonDatetime, IonDatetimeButton, IonModal, IonGrid, IonRow, IonCol, 
  IonInput, IonButton, IonIcon, IonFab, IonFabButton, AlertController 
} from '@ionic/angular/standalone';
import { Database, ref, set } from '@angular/fire/database';
import { addIcons } from 'ionicons';
import { addOutline, trashOutline, saveOutline } from 'ionicons/icons';

@Component({
  selector: 'app-inventario',
  templateUrl: './inventario.page.html',
  styleUrls: ['./inventario.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, 
    FooterBrbcComponent, IonButtons, IonBackButton, IonDatetime, 
    IonDatetimeButton, IonModal, IonGrid, IonRow, IonCol, IonInput, 
    IonButton, IonIcon, IonFab, IonFabButton
  ]
})
export class InventarioPage implements OnInit {
  private database: Database = inject(Database);
  private alertCtrl = inject(AlertController);

  fechaActualISO: string = new Date().toISOString();
  items: any[] = [
    { nombre: '', cantidad: 0, valorUnitario: 0 }
  ];

  constructor() {
    addIcons({ addOutline, trashOutline, saveOutline });
  }

  ngOnInit() {}

  // --- LÓGICA DE INPUTS ---
  
  // Limpia el cero cuando el usuario hace clic en el input
  clearZero(obj: any, key: string) {
    if (obj[key] === 0) obj[key] = null;
  }

  // Si el usuario deja vacío, vuelve a poner cero
  setZero(obj: any, key: string) {
    if (obj[key] === null || obj[key] === undefined) obj[key] = 0;
  }

  agregarFila() {
    this.items.push({ nombre: '', cantidad: 0, valorUnitario: 0 });
  }

  eliminarFila(index: number) {
    if (this.items.length > 1) {
      this.items.splice(index, 1);
    }
  }

  get totalInventario() {
    return this.items.reduce((acc, item) => acc + (item.cantidad * item.valorUnitario), 0);
  }

  // --- PERSISTENCIA BBDD ---

  async guardarInventario() {
    const fecha = new Date(this.fechaActualISO);
    const mesAnio = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
    
    // Ruta en Firebase: inventarios/2024-05
    const inventarioRef = ref(this.database, `inventarios/${mesAnio}`);
    
    try {
      await set(inventarioRef, {
        ultimaActualizacion: new Date().toISOString(),
        items: this.items,
        totalNeto: this.totalInventario
      });

      const alert = await this.alertCtrl.create({
        header: 'Éxito',
        message: `Inventario de ${mesAnio} guardado correctamente.`,
        buttons: ['OK']
      });
      await alert.present();

    } catch (error) {
      console.error("Error al guardar:", error);
    }
  }
}
