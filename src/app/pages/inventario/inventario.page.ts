import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FooterBrbcComponent } from '../../componets/footer-brbc/footer-brbc.component';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, 
  IonDatetime, IonDatetimeButton, IonModal, IonGrid, IonRow, IonCol, 
  IonInput, IonButton, IonIcon, IonFab, IonFabButton, AlertController,
  IonSegment, IonSegmentButton, IonLabel, IonList, IonItem, IonNote,
  IonSelect, IonSelectOption // Añadidos para el selector de Centro de Costo
} from '@ionic/angular/standalone';
import { Database, ref, set, get, push } from '@angular/fire/database';
import { addIcons } from 'ionicons';
import { 
  addOutline, trashOutline, saveOutline, listOutline, 
  createOutline, chevronForwardOutline, closeOutline,
  chevronDownOutline // Añadido para el icono del select
} from 'ionicons/icons';

@Component({
  selector: 'app-inventario',
  templateUrl: './inventario.page.html',
  styleUrls: ['./inventario.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, 
    FooterBrbcComponent, IonButtons, IonBackButton, IonDatetime, 
    IonDatetimeButton, IonModal, IonGrid, IonRow, IonCol, IonInput, 
    IonButton, IonIcon, IonFab, IonFabButton, IonSegment, IonSegmentButton, 
    IonLabel, IonList, IonItem, IonNote, IonSelect, IonSelectOption
  ]
})
export class InventarioPage implements OnInit {
  private database: Database = inject(Database);
  private alertCtrl = inject(AlertController);

  // Variables para el detalle del historial
  invSeleccionado: any = null; 
  isModalDetalleOpen: boolean = false;

  segmentoActual: string = 'toma';
  fechaActualISO: string = new Date().toISOString();
  
  // Inicializamos con el campo centroCosto
  items: any[] = [
    { nombre: '', cantidad: 0, valorUnitario: 0, centroCosto: 'cocina' }
  ];

  // Corregida la definición del array (faltaba el = y el tipo)
  centrosDeCosto: string[] = ['bar', 'administracion', 'cocina', 'aseo', 'descartables'];

  historialInventarios: any[] = [];

  constructor() {
    addIcons({ 
      addOutline, trashOutline, saveOutline, listOutline, 
      createOutline, chevronForwardOutline, closeOutline, chevronDownOutline
    });
  }

  ngOnInit() {
    this.cargarHistorial();
  }

  // --- GESTIÓN DE MODAL DETALLE ---
  verDetalle(inv: any) {
    this.invSeleccionado = inv;
    this.isModalDetalleOpen = true;
  }

  // --- CARGA DE DATOS ---
  async cargarHistorial() {
    const dbRef = ref(this.database, 'inventarios');
    try {
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        const listaTemporal: any[] = [];

        Object.keys(data).forEach(mes => {
          Object.keys(data[mes]).forEach(idUnico => {
            listaTemporal.push({
              id: idUnico,
              mesGrupo: mes,
              ...data[mes][idUnico]
            });
          });
        });

        this.historialInventarios = listaTemporal.sort((a, b) => 
          new Date(b.fechaToma).getTime() - new Date(a.fechaToma).getTime()
        );
      }
    } catch (error) {
      console.error("Error cargando historial:", error);
    }
  }

  // --- LÓGICA DE TABLA (TOMA) ---
  clearZero(obj: any, key: string) {
    if (obj[key] === 0) obj[key] = null;
  }

  setZero(obj: any, key: string) {
    if (obj[key] === null || obj[key] === undefined) obj[key] = 0;
  }

  agregarFila() {
    this.items.push({ nombre: '', cantidad: 0, valorUnitario: 0, centroCosto: 'cocina' });
  }

  eliminarFila(index: number) {
    if (this.items.length > 1) {
      this.items.splice(index, 1);
    }
  }

  get totalInventario() {
    return this.items.reduce((acc, item) => acc + (item.cantidad * item.valorUnitario), 0);
  }

  // --- GUARDADO EN FIREBASE ---
  async guardarInventario() {
    const fecha = new Date(this.fechaActualISO);
    const mesAnio = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
    const inventarioMesRef = ref(this.database, `inventarios/${mesAnio}`);
    

    const resumenPorCC = { cocina: 0, bar: 0, administracion: 0, aseo: 0, descartables: 0 };
    
    this.items.forEach(item => {
      const cc = item.centroCosto as keyof typeof resumenPorCC;
      if (resumenPorCC[cc] !== undefined) {
        resumenPorCC[cc] += (item.cantidad * item.valorUnitario);
      }
    });

    try {
      const nuevoInventarioRef = push(inventarioMesRef);

      await set(nuevoInventarioRef, {
        fechaToma: this.fechaActualISO,
        ultimaActualizacion: new Date().toISOString(),
        items: this.items,
        totalNeto: this.totalInventario,
        resumenPorCentroCosto: resumenPorCC
      });

      const alert = await this.alertCtrl.create({
        header: 'Éxito',
        message: `Inventario guardado en el historial de ${mesAnio}.`,
        buttons: ['OK']
      });
      await alert.present();

      // Resetear formulario con la estructura correcta
      this.items = [{ nombre: '', cantidad: 0, valorUnitario: 0, centroCosto: 'cocina' }];
      this.cargarHistorial();
      this.segmentoActual = 'historial';

    } catch (error) {
      console.error("Error al guardar:", error);
    }
  }
}
